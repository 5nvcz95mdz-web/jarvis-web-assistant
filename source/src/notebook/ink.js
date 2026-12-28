// Zone d'écriture : stylet, doigt, souris. Deux calques : la page (calque fixe) et le geste en cours (calque vif).
import * as G from './geometry.js'; import { drawPage, drawItem, paint, shape, outline, svgPath, polyPath, prepare, itemBox } from './render.js'; import { pdfPage } from './pdf-pages.js'; import { uid, clamp } from '../core/util.js';
export const PULL = 90; const HOLD = 520, TAP = 7, DPR = () => Math.min(2, devicePixelRatio || 1);
const el = (cls) => { const c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); return c; };

export class InkView {
  constructor(host, { prefs, on = {} }) {
    this.host = host; this.prefs = prefs; this.on = on; this.base = el('ink-base'); this.live = el('ink-live'); host.append(this.base, this.live);
    this.bctx = this.base.getContext('2d'); this.lctx = this.live.getContext('2d'); this.v = { k: 1, x: 0, y: 0 }; this.touches = new Map(); this.undoList = []; this.redoList = []; this.penAt = 0; this.top = this.low = 0; this.off = new AbortController();
    const o = { signal: this.off.signal, passive: false };
    host.addEventListener('pointerdown', e => this.down(e), o); host.addEventListener('pointermove', e => this.move(e), o); host.addEventListener('pointerup', e => this.up(e), o); host.addEventListener('pointercancel', e => this.cancel(e), o);
    host.addEventListener('pointerleave', () => { if (!this.act) { this.hover = null; this.drawLive(); } }, o); host.addEventListener('wheel', e => this.wheel(e), o); host.addEventListener('contextmenu', e => e.preventDefault(), o);
    // Safari : sans cela, le stylet sélectionne du texte, ouvre la loupe ou fait défiler la page.
    for (const t of ['touchstart', 'touchmove']) host.addEventListener(t, e => { if (e.target.closest('canvas')) e.preventDefault(); }, o); for (const t of ['gesturestart', 'gesturechange', 'selectstart']) host.addEventListener(t, e => { if (!e.target.closest('textarea')) e.preventDefault(); }, o);
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host);
  }
  destroy() { this.off.abort(); this.ro.disconnect(); cancelAnimationFrame(this.raf); cancelAnimationFrame(this.glide); clearTimeout(this.sharp); clearTimeout(this.hold); this.base.width = this.live.width = 0; this.base.remove(); this.live.remove(); }

  // --- Page, zoom et position
  async open(page) {
    this.finish(); this.page = page; this.undoList = []; this.redoList = []; this.sel = null; this.pdf = null; page.items ||= []; page.strokes ||= []; this.seq = Math.max(0, ...page.strokes.map(s => s.z || 0), ...page.items.map(i => i.z || 0)); this.resize(true); this.history(); this.on.select?.(null);
    await prepare(page); if (this.page === page) { this.dirtyAll(); await this.sharpen(); }
  }
  resize(refit = false) {
    const r = this.host.getBoundingClientRect(), css = getComputedStyle(this.host); if (!r.width || !r.height) return; const top = parseFloat(css.paddingTop) || 0, low = parseFloat(css.paddingBottom) || 0, changed = r.width !== this.W || r.height !== this.H || top !== this.top || low !== this.low, wide = r.width !== this.W; this.W = r.width; this.H = r.height; this.top = top; this.low = low; const d = this.d = DPR();
    if (changed || !this.base.width) for (const c of [this.base, this.live]) { c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); c.style.width = r.width + 'px'; c.style.height = r.height + 'px'; }
    if (!this.page) return; if (refit || (wide && this.mode !== 'libre') || (changed && this.mode === 'page')) this.fit(this.mode || 'largeur'); else if (changed) { this.clampView(); this.changedView(); } this.dirtyAll(); // le clavier qui s'ouvre ne doit pas changer le zoom
  }
  // La page passe sous les barres en verre, mais commence en dessous : la marge intérieure de la zone dit combien de place elles prennent en haut et en bas.
  get gap() { return this.W > 700 ? 28 : 8; }
  get y0() { return this.top + (this.top && this.W > 700 ? 12 : this.gap); }
  fit(mode = 'largeur') { this.mode = mode; const m = this.gap, w = Math.min(this.W - 2 * m, mode === 'page' ? Infinity : 1080), k = mode === 'page' ? Math.min(w / this.page.w, (this.H - this.top - this.low - 2 * m) / this.page.h) : w / this.page.w; this.v = { k, x: (this.W - this.page.w * k) / 2, y: this.y0 }; this.clampView(); this.changedView(); }
  clampView() { const { k } = this.v, w = this.page.w * k, h = this.page.h * k, m = this.gap, room = this.H - this.top - this.low; this.v.x = w + 2 * m <= this.W ? (this.W - w) / 2 : clamp(this.v.x, this.W - w - m, m); this.v.y = h + 2 * m <= room ? this.mode === 'page' ? this.top + (room - h) / 2 : this.y0 : clamp(this.v.y, this.H - this.low - h - 90, this.y0); }
  changedView() { this.dirtyAll(); this.on.view?.(this.v); this.place(); clearTimeout(this.sharp); this.sharp = setTimeout(() => this.sharpen(), 160); }
  zoomAt(cx, cy, k) { k = clamp(k, .2, 8); const p = this.toPage(cx, cy); this.mode = 'libre'; this.v = { k, x: cx - p[0] * k, y: cy - p[1] * k }; this.clampView(); this.changedView(); }
  zoom(f) { this.zoomAt(this.W / 2, (this.H + this.top - this.low) / 2, this.v.k * f); }
  pan(dx, dy) { this.v.x += dx; this.v.y += dy; this.clampView(); this.changedView(); }
  // Reprend la vue de la page précédente : zoom, position, et bas de page si on revient en arrière.
  look({ mode, k, x, y }, bottom = false) { if (mode === 'libre') { this.mode = mode; this.v = { k, x, y: y ?? this.y0 }; } else if (mode) this.fit(mode); if (y != null) this.v.y = y; if (bottom) this.v.y = -1e6; this.clampView(); this.changedView(); }
  listen(r, t) { const n = r ? this.page?.strokes.filter(s => s.r === r && s.a > t).length + this.page?.items.filter(s => s.r === r && s.a > t).length : -1; const was = this.hear; this.hear = r ? { r, t, n } : null; if ((was?.n ?? -1) !== n || was?.r !== r) this.dirtyAll(); }
  toPage(x, y) { return [(x - this.v.x) / this.v.k, (y - this.v.y) / this.v.k]; }
  toScreen(b) { const { k, x, y } = this.v; return { x: b.x * k + x, y: b.y * k + y, w: b.w * k, h: b.h * k }; }
  async sharpen() { const p = this.page; if (!p?.pdf) return; const want = this.v.k * this.d; if (this.pdf && this.pdfK >= want * .98) return; try { const c = await pdfPage(p.pdf.file, p.pdf.page, Math.min(3, want)); if (this.page === p) { this.pdf = c; this.pdfK = want; this.dirtyAll(); } } catch { this.on.error?.('Le fond PDF de cette page est illisible.'); } }

  // --- Dessin
  dirtyAll() { this.stale = true; this.request(); }
  request() { this.raf ||= requestAnimationFrame(() => { this.raf = 0; if (this.stale) this.drawBase(); this.drawLive(); }); }
  frame(ctx) { const d = this.d, { k, x, y } = this.v; ctx.setTransform(k * d, 0, 0, k * d, x * d, y * d); }
  drawBase() {
    this.stale = false; const c = this.bctx, p = this.page; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.base.width, this.base.height); if (!p) return; this.frame(c); c.save(); c.beginPath(); c.rect(0, 0, p.w, p.h); c.clip();
    const [x, y] = this.toPage(0, 0); drawPage(c, this.view || p, { pdf: this.pdf, skip: this.lifted, dim: this.hear && (s => s.r === this.hear.r && s.a > this.hear.t), area: { x, y, w: this.W / this.v.k, h: this.H / this.v.k } }); c.restore();
  }
  drawLive() {
    const c = this.lctx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.live.width, this.live.height); if (!this.page) return; this.frame(c); const k = this.v.k, a = this.act;
    if (a?.type === 'trait') { c.save(); c.beginPath(); c.rect(0, 0, this.page.w, this.page.h); c.clip(); const s = a.style; if (a.shape) paint(c, { ...s, line: true }, new Path2D(polyPath(a.shape.pts, a.shape.close))); else paint(c, s, new Path2D(svgPath(outline(a.next ? [...a.pts, ...a.next] : a.pts, s, false)))); c.restore(); }
    if (a?.type === 'lasso') { c.strokeStyle = '#1e6ef4'; c.lineWidth = 1.8 / k; c.setLineDash([6 / k, 5 / k]); c.beginPath(); a.pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); c.setLineDash([]); }
    if (a?.type === 'cadre') { const b = a.box; if (b) { c.fillStyle = a.fill; c.globalAlpha = .6; c.fillRect(b.x, b.y, b.w, b.h); c.globalAlpha = 1; } }
    if (this.sel) {
      const m = this.sel.move; c.save(); if (m) { c.translate(m.ox + m.dx, m.oy + m.dy); c.scale(m.s, m.s); c.translate(-m.ox, -m.oy); for (const i of this.sel.items) if (i.type === 'image') drawItem(c, i); for (const s of this.sel.strokes) paint(c, s, shape(s).path); for (const i of this.sel.items) if (i.type !== 'image') drawItem(c, i); }
      const b = this.sel.box, z = k * (m?.s || 1); c.strokeStyle = '#1e6ef4'; c.lineWidth = 1.6 / z; c.setLineDash([6 / z, 5 / z]); c.strokeRect(b.x, b.y, b.w, b.h); c.setLineDash([]); c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x + b.w, b.y + b.h, 8 / z, 0, 7); c.fill(); c.stroke(); c.restore();
    }
    if (this.hover && (!a || a.type === 'gomme') && this.tool === 'gomme') { const r = this.radius(); c.strokeStyle = '#6b6385'; c.lineWidth = 1.4 / k; c.fillStyle = '#ffffff80'; c.beginPath(); c.arc(...this.hover, r, 0, 7); c.fill(); c.stroke(); }
    else if (this.hover && !a && this.pens() && this.hoverPen) { c.fillStyle = this.style().c; c.beginPath(); c.arc(...this.hover, Math.max(1.2 / k, this.style().s / 2), 0, 7); c.fill(); }
  }
  // Après un trait : on l'ajoute au calque fixe sans tout redessiner.
  stamp(s) { if (this.stale) return; const c = this.bctx; this.frame(c); c.save(); c.beginPath(); c.rect(0, 0, this.page.w, this.page.h); c.clip(); paint(c, s, shape(s).path); c.restore(); }

  // --- Outils
  get tool() { return this.prefs.tool; }
  pens() { return ['stylo', 'plume', 'feutre', 'surligneur'].includes(this.tool); }
  style(tool = this.tool) { const p = this.prefs.pens[tool] || this.prefs.pens.stylo; return { tool: this.prefs.pens[tool] ? tool : 'stylo', c: p.c, s: p.s }; }
  radius() { return Math.max(4, this.prefs.eraser.s / 2 / Math.max(.6, Math.min(1.6, this.v.k))); }
  at(e) { const r = this.box ||= this.host.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  fingerPans() { return this.prefs.finger === 'deplace' || (this.prefs.finger !== 'dessine' && this.prefs.penSeen); }

  down(e) {
    if (e.target.closest('.ink-ui,textarea')) return; if (e.target.closest('canvas') === null && e.target !== this.host) return; e.preventDefault(); cancelAnimationFrame(this.glide); this.box = this.host.getBoundingClientRect(); const s = this.at(e);
    this.on.touch?.(); if (e.pointerType === 'pen') { this.penAt = e.timeStamp; if (!this.prefs.penSeen) { this.prefs.penSeen = true; this.on.pen?.(); } if (this.touches.size) { this.touches.clear(); this.pinch = null; if (this.act?.touch) this.drop(); } }
    if (e.pointerType === 'touch') {
      if (this.act?.pen || e.timeStamp - this.penAt < 350) return; // paume posée pendant l'écriture
      this.touches.set(e.pointerId, s); if (this.touches.size === 1) this.first = { t: e.timeStamp, n: 1, moved: 0 }; else if (this.first) this.first.n = this.touches.size;
      if (this.touches.size === 2) { this.drop(); const [a, b] = [...this.touches.values()]; this.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, k: this.v.k, at: this.toPage((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; try { this.host.setPointerCapture(e.pointerId); } catch {} return; }
      if (this.touches.size > 2) return;
    } else if (this.act) return;
    try { this.host.setPointerCapture(e.pointerId); } catch {}
    const p = this.toPage(...s), common = { id: e.pointerId, start: s, from: p, t: e.timeStamp, pen: e.pointerType === 'pen', touch: e.pointerType === 'touch', moved: 0, at: this.on.stamp?.() }, eraser = e.button === 5 || (e.buttons & 32), pan = this.tool === 'main' || (e.pointerType === 'mouse' && (e.button === 1 || this.space)) || (common.touch && this.fingerPans());
    if (pan) { this.act = { ...common, type: 'main', last: s, speed: [0, 0] }; return; }
    if (e.button === 2 && !common.pen) return;
    const tool = eraser ? 'gomme' : this.tool;
    if (this.sel && tool === 'lasso') { const b = this.sel.box, h = 22 / this.v.k; if (Math.hypot(p[0] - b.x - b.w, p[1] - b.y - b.h) < h) { this.lift(); this.act = { ...common, type: 'taille', d0: Math.hypot(b.w, b.h) || 1 }; return; } if (G.inBox(b, ...p)) { this.lift(); this.act = { ...common, type: 'deplace' }; return; } }
    if (this.sel) this.select(null);
    if (tool === 'gomme') { this.act = { ...common, type: 'gomme', last: p, gone: new Set(), made: new Map() }; this.view = { ...this.page }; this.hover = p; this.erase(p); }
    else if (tool === 'lasso') this.act = { ...common, type: 'lasso', pts: [p] };
    else if (tool === 'texte') this.act = { ...common, type: 'texte' };
    else if (tool === 'cache') this.act = { ...common, type: 'cadre', fill: this.prefs.tape };
    else if (tool === 'forme') this.act = { ...common, type: 'trait', forme: this.prefs.shape, style: { ...this.style('stylo'), c: this.prefs.pens.stylo.c }, pts: [p], shape: { pts: [p, p], close: false } };
    else { const st = this.style(); this.act = { ...common, type: 'trait', style: { ...st, sim: !common.pen && st.tool !== 'feutre' && st.tool !== 'surligneur' }, pts: [[...p, common.pen ? e.pressure || .3 : .5]] }; this.armHold(s); }
    this.request();
  }
  armHold(s) { clearTimeout(this.hold); if (this.prefs.straighten === false) return; this.holdAt = s; this.hold = setTimeout(() => { const a = this.act; if (a?.type !== 'trait' || a.shape || a.pts.length < 6) return; const r = a.style.tool === 'surligneur' ? { kind: 'droite', pts: G.snapLine(a.pts[0], a.pts.at(-1)), close: false } : G.recognise(a.pts); if (r) { a.shape = r; a.held = true; this.request(); } }, HOLD); }
  move(e) {
    const s = this.at(e);
    if (e.pointerType === 'touch' && this.touches.has(e.pointerId)) { this.touches.set(e.pointerId, s); if (this.pinch && this.touches.size >= 2) { const [a, b] = [...this.touches.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, g = this.pinch, k = clamp(g.k * d / g.d, .2, 8); if (this.first) this.first.moved = Math.max(this.first.moved, Math.abs(d - g.d), Math.hypot(cx - g.at[0] * g.k - this.v.x, 0) > 400 ? 99 : 0); if (Math.abs(k / this.v.k - 1) > .002) this.mode = 'libre'; const old = this.toPage(cx, cy); if (this.first) this.first.moved += Math.hypot(old[0] - g.at[0], old[1] - g.at[1]) * this.v.k * .5; this.v = { k, x: cx - g.at[0] * k, y: cy - g.at[1] * k }; const wy = this.v.y; this.clampView(); this.changedView(); g.over = Math.abs(d / g.d - 1) < .2 ? wy - this.v.y : 0; this.on.pull?.(g.over); return; } }
    const a = this.act;
    if (!a) { if (e.pointerType !== 'touch') { this.hover = this.toPage(...s); this.hoverPen = e.pointerType === 'pen'; this.request(); } return; }
    if (a.id !== e.pointerId) return; const p = this.toPage(...s); a.moved = Math.max(a.moved, Math.hypot(s[0] - a.start[0], s[1] - a.start[1])); if (e.pointerType === 'pen') this.penAt = e.timeStamp;
    if (a.type === 'main') { const dx = s[0] - a.last[0], dy = s[1] - a.last[1], dt = Math.max(1, e.timeStamp - (a.lt || e.timeStamp - 16)); a.speed = [dx / dt, dy / dt]; a.lt = e.timeStamp; a.last = s; if (a.moved > 3) { const y = this.v.y; this.pan(dx, dy); a.over = Math.abs(this.v.y - y) > .5 ? 0 : (a.over || 0) + dy; this.on.pull?.(a.over); } return; }
    if (a.type === 'trait') {
      if (a.forme) { const f = a.forme, b = a.from, X = Math.min(b[0], p[0]), Y = Math.min(b[1], p[1]), w = Math.abs(p[0] - b[0]), h = Math.abs(p[1] - b[1]); a.shape = f === 'ligne' ? { pts: G.snapLine(b, p) } : f === 'fleche' ? { pts: G.arrow(...G.snapLine(b, p)) } : f === 'ellipse' ? { pts: G.ellipse(X + w / 2, Y + h / 2, w / 2, h / 2), close: true } : f === 'triangle' ? { pts: [[X + w / 2, Y], [X + w, Y + h], [X, Y + h]], close: true } : { pts: [[X, Y], [X + w, Y], [X + w, Y + h], [X, Y + h]], close: true }; }
      else if (a.held) { if (a.shape.kind === 'droite') a.shape.pts = G.snapLine(a.shape.pts[0], p); }
      else {
        const list = e.getCoalescedEvents?.() || [], ev = list.length ? list : [e], gap = .55 / this.v.k;
        for (const q of ev) { const [x, y] = this.toPage(...this.at(q)), l = a.pts.at(-1); if (Math.hypot(x - l[0], y - l[1]) >= gap) a.pts.push([x, y, a.pen ? q.pressure || l[2] : .5]); }
        a.next = a.pen ? (e.getPredictedEvents?.() || []).slice(0, 3).map(q => [...this.toPage(...this.at(q)), q.pressure || .5]) : null;
        if (Math.hypot(s[0] - this.holdAt[0], s[1] - this.holdAt[1]) > 5) this.armHold(s);
      }
    }
    if (a.type === 'gomme') { this.hover = p; this.erase(p); }
    if (a.type === 'lasso') a.pts.push(p);
    if (a.type === 'cadre' && a.moved > TAP) { const b = G.bboxOf([a.from, p]), h = Math.max(36, b.h); a.box = { x: b.x, y: b.h < 36 ? b.y - (36 - b.h) / 2 : b.y, w: b.w, h }; }
    if (a.type === 'deplace') { this.sel.move.dx = p[0] - a.from[0]; this.sel.move.dy = p[1] - a.from[1]; this.place(); }
    if (a.type === 'taille') { const b = this.sel.box; this.sel.move.s = clamp(Math.hypot(Math.max(4, p[0] - b.x), Math.max(4, p[1] - b.y)) / a.d0, .15, 8); this.place(); }
    this.request();
  }
  erase(p) {
    const a = this.act, r = this.radius(), box = G.grow(G.bboxOf([a.last, p]), r), v = this.view; let hit = false; const strokes = [];
    const only = this.prefs.eraser.only; for (const s of v.strokes) { const c = shape(s); if ((only && s.tool !== 'surligneur') || !G.meets(c.box, box)) { strokes.push(s); continue; }
      if (this.prefs.eraser.mode === 'trait') { if (G.hits(c.pts, a.last, p, r + s.s / 2, s.close)) { hit = true; a.gone.add(s.id); } else strokes.push(s); }
      else { const parts = G.cut(c.pts, a.last, p, r + s.s / 4, s.close); if (!parts) strokes.push(s); else { hit = true; const src = a.made.get(s.id) || s.id; if (a.made.has(s.id)) a.made.delete(s.id); else a.gone.add(s.id); for (const q of parts) { const n = { ...s, id: uid('s'), p: G.pack(q), close: false }; a.made.set(n.id, src); strokes.push(n); } } } }
    const items = v.items.filter(i => { const h = i.type === 'tape' && !only && this.prefs.eraser.mode === 'trait' && G.inBox(i, ...p); if (h) { hit = true; a.gone.add(i.id); } return !h; });
    if (hit) { this.view = { ...v, strokes, items }; this.stale = true; } a.last = p;
  }
  up(e) {
    if (e.pointerType === 'touch') { this.touches.delete(e.pointerId); if (this.pinch) { if (this.touches.size < 2) { const f = this.first, over = this.pinch.over || 0; this.pinch = null; this.on.pull?.(0); if (Math.abs(over) > PULL) { this.first = null; return this.on.turn?.(over < 0 ? 1 : -1); } if (!this.touches.size || f) { if (f && f.moved < 9 && e.timeStamp - f.t < 280) { if (f.n === 2) this.undo(); else if (f.n === 3) this.redo(); this.first = null; } } this.changedView(); } return; } }
    const a = this.act; if (!a || a.id !== e.pointerId) return; clearTimeout(this.hold); const s = this.at(e), p = this.toPage(...s), tap = a.moved < TAP && e.timeStamp - a.t < 450; this.act = null; if (a.over) this.on.pull?.(0);
    if (tap && this.hear && a.type !== 'gomme') { const near = [...this.page.strokes].reverse().find(s => s.r === this.hear.r && G.hits(shape(s).pts, p, p, 14 / this.v.k + s.s / 2, s.close)); if (near) { this.on.hear?.(near.a); return this.request(); } }
    // Toucher un cache le soulève ou le repose, quel que soit l'outil.
    if (tap && a.type !== 'gomme') { const t = [...this.page.items].reverse().find(i => i.type === 'tape' && G.inBox(i, ...p)); if (t && a.type !== 'deplace') { this.commit([t], [{ ...t, open: !t.open }], false); this.on.tape?.(!t.open); this.request(); return; } }
    if (a.type === 'main') { if (tap && e.pointerType === 'touch') { if (this.lastTap && e.timeStamp - this.lastTap < 320) { this.lastTap = 0; this.mode === 'page' ? this.fit('largeur') : this.fit('page'); } else this.lastTap = e.timeStamp; }
      else { const [dx, dy] = [s[0] - a.start[0], s[1] - a.start[1]], over = this.page.w * this.v.k > this.W + 2; if (!over && Math.abs(dx) > 80 && Math.abs(dx) > 2 * Math.abs(dy)) return this.on.turn?.(dx < 0 ? 1 : -1); if (Math.abs(a.over || 0) > PULL) return this.on.turn?.(a.over < 0 ? 1 : -1); this.slide(a.speed); } return this.request(); }
    if (a.type === 'trait') { const sh = a.shape; if (a.forme && a.moved < TAP) return this.request(); const pts = sh ? sh.pts : a.pts.length > 1 ? a.pts : [a.pts[0], [a.pts[0][0] + .4, a.pts[0][1] + .4, a.pts[0][2]]], st = { id: uid('s'), ...a.style, p: G.pack(pts), z: ++this.seq, ...a.at }; if (!st.sim) delete st.sim; if (sh) { st.line = true; if (sh.close) st.close = true; delete st.sim; } this.stamp(st); this.commit([], [st], false); this.request(); return; }
    if (a.type === 'gomme') { const v = this.view; this.view = null; if (a.gone.size) this.commit([...this.page.strokes, ...this.page.items].filter(o => a.gone.has(o.id)), v.strokes.filter(o => a.made.has(o.id))); if (a.pen) this.hover = null; }
    if (a.type === 'lasso') { if (tap || a.pts.length < 4) this.pickAt(p); else this.selectIn(a.pts); }
    if (a.type === 'texte') this.textAt(p);
    if (a.type === 'cadre' && a.box?.w > 14) this.commit([], [{ id: uid('i'), type: 'tape', ...a.box, c: this.prefs.tape, open: false, z: ++this.seq }]);
    if (a.type === 'deplace' || a.type === 'taille') { if (a.moved < 2) { this.settle(false); if (tap && this.sel?.items.length === 1 && !this.sel.strokes.length && this.sel.items[0].type === 'text') this.on.text?.(this.sel.items[0]); } else this.settle(true); }
    this.request();
  }
  cancel(e) { this.touches.delete(e.pointerId); if (this.touches.size < 2) this.pinch = null; this.on.pull?.(0); if (this.act?.id === e.pointerId) this.drop(); }
  drop() { clearTimeout(this.hold); if (this.act?.type === 'deplace' || this.act?.type === 'taille') this.settle(false); this.act = null; if (this.view) { this.view = null; this.stale = true; } this.request(); }
  finish() { this.drop(); this.touches.clear(); this.pinch = null; if (this.sel) this.select(null); }
  slide([vx, vy]) { cancelAnimationFrame(this.glide); if (matchMedia('(prefers-reduced-motion:reduce)').matches || Math.hypot(vx, vy) < .15) return; let t = performance.now(); const step = n => { const dt = Math.min(32, n - t); t = n; vx *= .996 ** dt * .97; vy *= .996 ** dt * .97; this.pan(vx * dt, vy * dt); if (Math.hypot(vx, vy) > .03) this.glide = requestAnimationFrame(step); }; this.glide = requestAnimationFrame(step); }
  wheel(e) { if (e.target.closest('.ink-ui,textarea')) return; e.preventDefault(); this.box = this.host.getBoundingClientRect(); if (e.ctrlKey || e.metaKey) this.zoomAt(...this.at(e), this.v.k * Math.exp(-e.deltaY * .01)); else this.pan(-e.deltaX, -e.deltaY); }

  // --- Modifications, toutes annulables
  commit(before, after, redraw = true, remember = true) {
    if (remember) { this.undoList.push({ before, after }); if (this.undoList.length > 300) this.undoList.shift(); this.redoList = []; }
    const out = new Set(before.map(o => o.id)), add = new Map(after.map(o => [o.id, o])), p = this.page;
    for (const [k, own] of [['strokes', o => !o.type], ['items', o => o.type]]) { const mine = [...add.values()].filter(own); if (!mine.length && !p[k].some(o => out.has(o.id))) continue; const seen = new Set(), list = []; for (const o of p[k]) { if (add.has(o.id)) { list.push(add.get(o.id)); seen.add(o.id); } else if (!out.has(o.id)) list.push(o); } const late = mine.filter(o => !seen.has(o.id)); list.push(...late); if (late.some(o => (o.z || 0) < (list[list.length - late.length - 1]?.z || 0))) list.sort((a, b) => (a.z || 0) - (b.z || 0)); p[k] = list; }
    if (redraw) this.dirtyAll(); this.history(); this.on.change?.(p);
  }
  history() { this.on.history?.(this.undoList.length > 0, this.redoList.length > 0); }
  undo() { const o = this.undoList.pop(); if (!o) return; this.select(null); this.redoList.push(o); this.commit(o.after, o.before, true, false); this.history(); }
  redo() { const o = this.redoList.pop(); if (!o) return; this.select(null); this.undoList.push(o); this.commit(o.before, o.after, true, false); this.history(); }

  // --- Sélection
  selectIn(poly) { const strokes = this.page.strokes.filter(s => { const pts = shape(s).pts; return pts.filter(p => G.inPolygon(poly, p[0], p[1])).length >= pts.length * .6; }), items = this.page.items.filter(i => { const b = itemBox(i); return G.inPolygon(poly, b.x + b.w / 2, b.y + b.h / 2); }); this.select(strokes.length || items.length ? { strokes, items } : null); }
  pickAt(p) { const it = [...this.page.items].reverse().find(i => G.inBox(itemBox(i), ...p)); if (it && it.type !== 'image') return this.select({ strokes: [], items: [it] }); const st = [...this.page.strokes].reverse().find(s => G.meets(shape(s).box, { x: p[0], y: p[1], w: 0, h: 0 }) && G.hits(shape(s).pts, p, p, 8 / this.v.k + s.s / 2, s.close)); this.select(st ? { strokes: [st], items: [] } : it ? { strokes: [], items: [it] } : null); }
  selectAll() { this.select({ strokes: [...this.page.strokes], items: [...this.page.items] }); }
  select(sel) { if (this.sel?.move) this.settle(false); if (sel && !sel.strokes.length && !sel.items.length) sel = null; if (sel) sel.box = G.union([...sel.strokes.map(s => shape(s).box), ...sel.items.map(itemBox)]); this.sel = sel; this.lifted = null; this.place(); this.request(); }
  place() { this.on.select?.(this.sel, this.sel && this.toScreen(this.movedBox())); }
  movedBox() { const { box: b, move: m } = this.sel; return m ? { x: b.x + m.dx, y: b.y + m.dy, w: b.w * m.s, h: b.h * m.s } : b; }
  lift() { const b = this.sel.box; this.sel.move = { ox: b.x, oy: b.y, dx: 0, dy: 0, s: 1 }; this.lifted = new Set([...this.sel.strokes, ...this.sel.items].map(o => o.id)); this.dirtyAll(); }
  settle(keep) { const s = this.sel, m = s?.move; if (!m) return; delete s.move; this.lifted = null; if (!keep) { this.dirtyAll(); return this.place(); } const next = this.moved(s, m); this.commit([...s.strokes, ...s.items], [...next.strokes, ...next.items]); this.select(next); }
  moved(s, m, fresh = false) { const X = x => m.ox + m.dx + (x - m.ox) * m.s, Y = y => m.oy + m.dy + (y - m.oy) * m.s, id = o => fresh ? { id: uid(o.type ? 'i' : 's'), z: ++this.seq } : {}; return { strokes: s.strokes.map(o => ({ ...o, ...id(o), s: Math.round(o.s * m.s * 100) / 100, p: G.pack(shape(o).pts.map(q => [X(q[0]), Y(q[1]), q[2]])) })), items: s.items.map(o => ({ ...o, ...id(o), x: X(o.x), y: Y(o.y), w: o.w * m.s, ...(o.h ? { h: o.h * m.s } : {}), ...(o.type === 'text' ? { s: Math.round(o.s * m.s * 10) / 10 } : {}) })) }; }
  duplicate() { const s = this.sel; if (s) this.paste(s, 26); }
  paste(s, off = 0, at = null) { const b = s.box, m = { ox: b.x, oy: b.y, dx: at ? at[0] - b.x - b.w / 2 : off, dy: at ? at[1] - b.y - b.h / 2 : off, s: 1 }, next = this.moved(s, m, true); this.commit([], [...next.strokes, ...next.items]); this.select(next); }
  removeSelection() { const s = this.sel; if (!s) return; this.select(null); this.commit([...s.strokes, ...s.items], []); }
  recolor(c) { const s = this.sel; if (!s) return; const next = { strokes: s.strokes.map(o => ({ ...o, c })), items: s.items.map(o => o.type === 'image' ? o : { ...o, c }) }; this.commit([...s.strokes, ...s.items], [...next.strokes, ...next.items]); this.select(next); }

  // --- Objets
  center() { return this.toPage(this.W / 2, (this.H + this.top - this.low) / 2); }
  textAt(p) { const hit = [...this.page.items].reverse().find(i => i.type === 'text' && G.inBox(G.grow(itemBox(i), 6), ...p)); if (hit) return this.on.text?.(hit); const s = this.prefs.text.s; this.on.text?.({ id: uid('i'), type: 'text', x: clamp(p[0], 0, this.page.w - 120), y: p[1] - s * .8, w: Math.min(460, this.page.w - p[0] - 20), text: '', s, c: this.prefs.pens.stylo.c, z: ++this.seq, ...this.on.stamp?.(), fresh: true }); }
  putText(item, text) { const { fresh, ...o } = item, t = text.replace(/\s+$/, ''); if (fresh) { if (t) this.commit([], [{ ...o, text: t }]); } else if (!t) this.commit([o], []); else if (t !== o.text || item.w !== this.page.items.find(i => i.id === o.id)?.w) this.commit([this.page.items.find(i => i.id === o.id)], [{ ...o, text: t }]); }
  hide(id) { this.lifted = id ? new Set([id]) : null; this.dirtyAll(); }
  async addImage(id, w, h) { const max = Math.min(620, this.page.w * .7), k = Math.min(1, max / w, this.page.h * .6 / h), c = this.center(), i = { id: uid('i'), type: 'image', file: id, w: w * k, h: h * k, z: ++this.seq }; i.x = clamp(c[0] - i.w / 2, 0, this.page.w - i.w); i.y = clamp(c[1] - i.h / 2, 0, Math.max(0, this.page.h - i.h)); this.page.items = [...this.page.items]; await prepare({ items: [i] }); this.commit([], [i]); this.select({ strokes: [], items: [i] }); }
  tapes(open) { const t = this.page.items.filter(i => i.type === 'tape' && i.open !== open); if (t.length) this.commit(t, t.map(i => ({ ...i, open }))); return this.page.items.filter(i => i.type === 'tape').length; }
}
