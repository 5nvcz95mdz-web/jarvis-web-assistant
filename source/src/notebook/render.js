// Dessin d'une page : papier, PDF, images, tracés, zones de texte, caches. Utilisé par l'écran, les miniatures, l'OCR et l'export d'image.
import { getStroke } from 'perfect-freehand'; import { pointsOf, bboxOf, grow } from './geometry.js'; import { drawPaper } from './papers.js'; import { file } from './pages.js'; import { pdfPage } from './pdf-pages.js';
const SHAPE = { stylo: { thinning: .32, smoothing: .5, streamline: .32 }, plume: { thinning: .72, smoothing: .55, streamline: .38 }, feutre: { thinning: 0, smoothing: .5, streamline: .35 }, surligneur: { thinning: 0, smoothing: .5, streamline: .45 } };
export const outline = (pts, s, last = true) => getStroke(pts, { size: s.s, simulatePressure: !!s.sim, last, ...SHAPE[s.tool] });
const f = n => Math.round(n * 100) / 100;
export function svgPath(o) { if (o.length < 3) return ''; let d = `M${f(o[0][0])} ${f(o[0][1])}Q`; for (let i = 0; i < o.length; i++) { const [a, b] = o[i], [c, e] = o[(i + 1) % o.length]; d += `${f(a)} ${f(b)} ${f((a + c) / 2)} ${f((b + e) / 2)} `; } return d + 'Z'; }
export const polyPath = (pts, close) => 'M' + pts.map(p => `${f(p[0])} ${f(p[1])}`).join('L') + (close ? 'Z' : '');
export const strokePath = s => s.line ? polyPath(pointsOf(s), s.close) : svgPath(outline(pointsOf(s), s));
const cache = new WeakMap();
export function shape(s) { let c = cache.get(s); if (!c) { const pts = pointsOf(s); c = { pts, box: grow(bboxOf(pts), s.s), path: new Path2D(strokePath(s)) }; cache.set(s, c); } return c; }
export function paint(ctx, s, path) {
  const hi = s.tool === 'surligneur'; ctx.save(); if (hi) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha *= .75; }
  if (s.line) { ctx.strokeStyle = s.c; ctx.lineWidth = s.s; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(path); } else { ctx.fillStyle = s.c; ctx.fill(path); } ctx.restore();
}
export const TEXT_FONT = '"Atkinson Hyperlegible Next",sans-serif', LEAD = 1.35;
const ruler = () => ruler.ctx ??= document.createElement('canvas').getContext('2d');
export function wrapText(item) {
  const c = ruler(); c.font = `${item.b ? 700 : 400} ${item.s}px ${TEXT_FONT}`; const out = [];
  for (const para of item.text.split('\n')) { let l = ''; for (let w of para.split(' ')) { while (c.measureText(w).width > item.w) { let n = w.length; while (n > 1 && c.measureText(w.slice(0, n)).width > item.w) n--; if (l) { out.push(l); l = ''; } out.push(w.slice(0, n)); w = w.slice(n); } const t = l ? l + ' ' + w : w; if (l && c.measureText(t).width > item.w) { out.push(l); l = w; } else l = t; } out.push(l); } return out;
}
export const textHeight = item => wrapText(item).length * item.s * LEAD;
const bitmaps = new Map();
export async function bitmap(id) { if (!bitmaps.has(id)) { if (bitmaps.size > 24) bitmaps.delete(bitmaps.keys().next().value); bitmaps.set(id, file(id).then(b => b ? createImageBitmap(b) : null).catch(() => null)); } return bitmaps.get(id); }
const ready = new Map(); // images déjà décodées, dessinées sans attendre
export async function prepare(page) { await Promise.all((page.items || []).filter(i => i.type === 'image' && !ready.has(i.file)).map(async i => { const b = await bitmap(i.file); if (b) { if (ready.size > 24) ready.delete(ready.keys().next().value); ready.set(i.file, b); } })); }
export function drawItem(ctx, i) {
  if (i.type === 'image') { const b = ready.get(i.file); if (b) ctx.drawImage(b, i.x, i.y, i.w, i.h); else { ctx.fillStyle = '#eee9f7'; ctx.fillRect(i.x, i.y, i.w, i.h); } }
  if (i.type === 'text') { ctx.fillStyle = i.c; ctx.font = `${i.b ? 700 : 400} ${i.s}px ${TEXT_FONT}`; ctx.textBaseline = 'alphabetic'; wrapText(i).forEach((l, k) => ctx.fillText(l, i.x, i.y + i.s * (1 + k * LEAD))); }
  if (i.type === 'tape') { ctx.save(); if (i.open) { ctx.strokeStyle = i.c; ctx.lineWidth = 2; ctx.setLineDash([8, 7]); ctx.strokeRect(i.x, i.y, i.w, i.h); } else { ctx.fillStyle = i.c; ctx.fillRect(i.x, i.y, i.w, i.h); ctx.beginPath(); ctx.rect(i.x, i.y, i.w, i.h); ctx.clip(); ctx.strokeStyle = '#ffffff59'; ctx.lineWidth = 7; ctx.beginPath(); for (let x = i.x - i.h; x < i.x + i.w; x += 26) { ctx.moveTo(x, i.y + i.h); ctx.lineTo(x + i.h, i.y); } ctx.stroke(); } ctx.restore(); }
}
export const itemBox = i => ({ x: i.x, y: i.y, w: i.w, h: i.type === 'text' ? textHeight(i) : i.h });
// `skip` : objets en cours de déplacement. `area` : partie visible, pour ne dessiner que l'utile.
export function drawPage(ctx, page, { background = true, pdf = null, skip = null, area = null, tapes = true, ink = true, dim = null } = {}) {
  if (background) { if (page.pdf) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, page.w, page.h); if (pdf) ctx.drawImage(pdf, 0, 0, page.w, page.h); } else drawPaper(ctx, page.paper, page.w, page.h); }
  for (const i of page.items) if (i.type === 'image' && !skip?.has(i.id)) drawItem(ctx, i);
  if (ink) for (const s of page.strokes) { if (skip?.has(s.id)) continue; const c = shape(s); if (area && (c.box.x > area.x + area.w || c.box.x + c.box.w < area.x || c.box.y > area.y + area.h || c.box.y + c.box.h < area.y)) continue; if (dim?.(s)) { ctx.save(); ctx.globalAlpha = .14; paint(ctx, s, c.path); ctx.restore(); } else paint(ctx, s, c.path); }
  for (const i of page.items) if (i.type === 'text' && !skip?.has(i.id)) { ctx.save(); if (dim?.(i)) ctx.globalAlpha = .14; drawItem(ctx, i); ctx.restore(); }
  if (tapes) for (const i of page.items) if (i.type === 'tape' && !skip?.has(i.id)) drawItem(ctx, i);
}
export async function toCanvas(page, width, o = {}) {
  const c = document.createElement('canvas'), k = width / page.w; c.width = Math.round(width); c.height = Math.round(page.h * k); await prepare(page); const pdf = page.pdf && o.background !== false ? await pdfPage(page.pdf.file, page.pdf.page, k).catch(() => null) : null;
  const ctx = c.getContext('2d'); if (o.background === false) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); } if (o.crop) { c.width = Math.round(o.crop.w * k); c.height = Math.round(o.crop.h * k); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.translate(-o.crop.x * k, -o.crop.y * k); } ctx.scale(k, k); drawPage(ctx, page, { ...o, pdf }); return c;
}
export const toBlob = (c, type = 'image/jpeg', q = .82) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('image vide')), type, q));
