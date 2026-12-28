// Visites guidées : le vrai écran, le vrai bouton, un vrai geste à la fois. Rien n'est coché sans avoir été constaté.
// L'élève garde la main : la page reste utilisable, il peut passer, revenir, mettre en pause et reprendre un autre jour.
import { html, raw, $, $$, icon, toast } from './dom.js'; import { views, actions, hooks, signal, onSignal } from './registry.js'; import * as notes from '../notebook/pages.js'; import * as store from '../core/store.js'; import { TOURS, byId, facts } from './tours.js'; import { route, go, render } from './app.js'; import { menu } from './overlay.js';
const S = () => store.state.tour ||= { ch: null, i: 0, on: false, log: {}, ended: {}, hide: false }, key = (c, s) => c.id + '.' + s.id;
let box = null, ring = null, timer = null, run = null; // run : ce qui ne vit que le temps de l'étape affichée
const now = () => { const t = store.state.tour, c = t?.on && byId(t.ch); return c ? { t, c, s: c.steps[t.i], n: c.steps.length } : null; };
const val = (v, ...a) => typeof v === 'function' ? v(...a) : v;
const visible = e => { if (!e || e.disabled) return false; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility !== 'hidden'; };
const seek = names => { for (const n of names) { const e = $$(`[data-tour~="${n}"]`).find(visible); if (e) return { e, n }; } return null; };
const ctx = () => ({ r: route().split('--'), sig: run.sig, data: run.data, found: null });

function begin() { const x = now(); if (!x) return stop(); x.t.from ||= facts(); run = { fresh: true, sig: new Set(), data: {}, t0: Date.now(), ok: false, help: false, key: '', scrolled: '' }; const had = x.s.had?.(facts()); run.had = had || ''; run.back = x.t.log[key(x.c, x.s)]?.how === 'fait'; clearInterval(timer); timer = setInterval(tick, 350); tick(); }
function stop() { clearInterval(timer); timer = null; run = null; box?.remove(); ring?.remove(); box = ring = null; document.body.removeAttribute('data-tour-on'); }
const log = how => { const x = now(), k = key(x.c, x.s); if (x.t.log[k]?.how !== 'fait') x.t.log[k] = { how, t: Date.now() }; };
const move = d => { const x = now(); x.t.i += d; x.t.from = null; if (x.t.i >= x.n) { x.t.i = x.n - 1; x.t.on = false; x.t.ended[x.c.id] = Date.now(); store.changed(); stop(); return done(x.c); } store.changed(); begin(); $('#tour h2')?.focus({ preventScroll: true }); };

function tick() {
  const x = now(); if (!x || !run) return stop(); if (!store.state.profile.level || !x.t.from) return;
  const c = ctx(), met = !run.ok && !!x.s.done(facts(), x.t.from, c);
  // Déjà vrai avant d'avoir rien fait : ce n'est pas une réussite. Il faut l'avoir vu devenir vrai.
  if (met && run.fresh && !run.back) run.had ||= 'C’est déjà le cas. Tu peux continuer.'; if (met && !run.fresh) { run.ok = true; log('fait'); store.changed(); } if (!met) run.fresh = false;
  // Du geste le plus proche du but au plus lointain : la première consigne qui convient à l'écran affiché.
  let hop = null, hit = null; if (!run.ok) for (const h of [...x.s.hops].reverse()) if (h[0](c)) { hop = h; hit = seek(h[1]); if (hit || !h[1].length) break; }
  c.found = hit?.n; const say = run.ok ? val(x.s.ok, c) : hop ? val(hop[2], c) : '', late = !run.ok && Date.now() - run.t0 > 45000; if (late && !run.help) run.help = 'tard';
  const last = hop && hop === x.s.hops.at(-1), aid = !run.ok && x.s.aid?.[2](c) && (hit?.n !== 'ajouter-pret' && hit?.n !== 'prof-pret') ? x.s.aid : null;
  // Quand il faut agir n'importe où sur la page, la fiche se réduit à une ligne : elle ne doit rien cacher.
  run.wide = !!hop && !hop[1].length; const mini = run.wide && !run.help && (run.small ||= Date.now() - (run.t1 ||= Date.now()) > 5000), k = [x.c.id, x.t.i, run.ok, say, run.help, !!aid, last, mini, run.had].join('|');
  if (k !== run.key) { run.key = k; draw(x, { say, aid, last, mini }); } run.el = hit?.e; place(hit?.e, c);
}
function draw({ t, c, s, n }, { say, aid, last, mini }) {
  if (!box) { box = document.createElement('section'); box.id = 'tour'; box.setAttribute('aria-label', 'Visite guidée'); ring = document.createElement('div'); ring.id = 'tour-ring'; ring.setAttribute('aria-hidden', 'true'); document.body.append(ring, box); document.body.setAttribute('data-tour-on', ''); box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); actions['tour-pause'](); } }); }
  const focus = box.contains(document.activeElement) ? document.activeElement.dataset.act : null; box.className = run.ok ? 'ok' : mini ? 'mini' : '';
  box.innerHTML = html`<header><span class="tstep">${c.t}, ${t.i + 1} sur ${n}</span><span class="tdots" aria-hidden="true">${c.steps.map((x, i) => html`<i class="${i === t.i ? 'here' : t.log[key(c, x)]?.how || ''}"></i>`)}</span><button class="ib" data-act="tour-menu" aria-label="Options de la visite" aria-haspopup="menu">${icon('more', 20)}</button><button class="ib" data-act="tour-pause" aria-label="Mettre la visite en pause">${icon('x', 20)}</button></header>
    <h2 tabindex="-1">${run.ok ? html`${icon('check')}C’est fait` : s.t}</h2>${run.ok ? '' : html`<p class="long">${s.d}</p>${s.ex ? html`<p class="long ex">${s.ex}</p>` : ''}${run.had ? html`<p class="long had">${run.had}</p>` : ''}`}
    <p class="tsay" role="status">${run.ok ? '' : icon('fwd', 18)}<span>${say}</span></p>${run.help && !run.ok ? html`<p class="long thelp"><b>Autre façon de le dire.</b> ${s.fix}</p>` : ''}
    <footer>${t.i ? html`<button class="link" data-act="tour-back">Précédent</button>` : ''}<span class="grow"></span>${run.ok ? '' : html`${aid ? html`<button class="btn sm" data-act="${aid[1]}">${aid[0]}</button>` : !last ? html`<button class="btn sm" data-act="tour-go">M’y emmener</button>` : run.help ? '' : html`<button class="btn sm" data-act="tour-help">Ça coince</button>`}`}<button class="btn sm ${run.ok || run.had || run.back ? 'main' : ''}" data-act="tour-next">${run.ok || run.had || run.back ? t.i === n - 1 ? 'Terminer' : 'Suivant' : 'Passer'}</button></footer>`;
  if (focus) $(`[data-act="${focus}"]`, box)?.focus({ preventScroll: true });
}
// La fiche se pose là où elle ne cache pas l'élément montré ; sur téléphone, en haut ou en bas.
function place(e, c) {
  if (!box) return; const off = $('#dialog').open; box.hidden = off; const full = document.body.classList.contains('full'); if (off || !e) { ring.hidden = true; } else {
    const id = run.key; if (run.scrolled !== id) { run.scrolled = id; const r = e.getBoundingClientRect(), low = phone() ? innerHeight * .45 : 40; if ((r.top < 70 || r.bottom > innerHeight - low || r.left < 0 || r.right > innerWidth) && !e.closest('#tabs,#rail,.nbtop')) e.scrollIntoView({ block: r.top < 70 || r.bottom > innerHeight - low ? phone() ? 'start' : 'center' : 'nearest', inline: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
    const r = e.getBoundingClientRect(), m = 6; ring.hidden = false; ring.className = full || c.r[0] === 'seance' ? 'soft' : ''; Object.assign(ring.style, { left: r.left - m + 'px', top: r.top - m + 'px', width: r.width + 2 * m + 'px', height: r.height + 2 * m + 'px', borderRadius: Math.min(30, (parseFloat(getComputedStyle(e).borderTopLeftRadius) || 12) + m) + 'px' });
  }
  if (off) return; const b = box.getBoundingClientRect(), r = !ring.hidden && e.getBoundingClientRect(), W = innerWidth, H = innerHeight, g = 18; box.style.cssText = '';
  if (phone()) { const tabs = $('#tabs').getBoundingClientRect(), floor = tabs.height && visible($('#tabs')) ? H - tabs.top + 8 : 12, top = r && !e.closest('#tabs') && r.bottom > H - floor - b.height - 8 && r.top > b.height + 40 || document.body.hasAttribute('data-kb') || full && !(r && r.top < b.height + 40) || box.className === 'mini'; box.dataset.at = top ? 'haut' : 'bas'; box.style[top ? 'top' : 'bottom'] = top ? 'max(8px,env(safe-area-inset-top))' : floor + 'px'; return; }
  const spots = r ? [[r.right + g, r.top], [r.left - b.width - g, r.top], [r.left, r.bottom + g], [r.left, r.top - b.height - g]] : [], fit = spots.find(([x, y], i) => (i < 2 ? x > 8 && x + b.width < W - 8 : y > 8 && y + b.height < H - 8)), [x, y] = fit || (box.className === 'mini' ? [(W - b.width) / 2, 12] : [W - b.width - 20, H - b.height - 20]);
  box.style.left = Math.max(12, Math.min(W - b.width - 12, x)) + 'px'; box.style.top = Math.max(12, Math.min(H - b.height - 12, y)) + 'px';
}
const phone = () => innerWidth < 700;
hooks.push(() => run && tick()); store.onChange(() => run && setTimeout(() => run && tick())); onSignal((n, d) => { if (!run) return; run.sig.add(n); if (d) run.data[n] = d; tick(); });
for (const ev of ['scroll', 'resize']) addEventListener(ev, () => run && requestAnimationFrame(() => { const x = run && now(); if (x && box) place(run.el?.isConnected ? run.el : null, ctx()); }), { passive: true });
addEventListener('pointerdown', e => { if (run?.wide && !run.small && !box?.contains(e.target)) { run.small = true; tick(); } }, true);
notes.onSaved(s => s === 'attente' && signal('ecrit'));

actions['tour-start'] = el => { const c = byId(el.dataset.id || 'essentiel'), t = S(); if (!c) return; stop(); const again = t.ch === c.id && !t.ended[c.id] && t.i > 0 && !el.dataset.zero; Object.assign(t, { ch: c.id, on: true, paused: false, hide: false, from: null }); if (!again) { t.i = 0; for (const s of c.steps) delete t.log[key(c, s)]; } delete t.ended[c.id]; store.changed(); if (!again) go(val(c.id === 'essentiel' ? 'accueil' : c.steps[0].go)); setTimeout(begin, 120); };
actions['tour-next'] = () => { if (!run.ok) log(run.had || run.back ? 'vu' : 'passe'); move(1); }; actions['tour-back'] = () => move(-1);
actions['tour-go'] = () => { const x = now(); go(val(x.s.go)); }; actions['tour-help'] = () => { run.help = 'demande'; tick(); };
actions['tour-pause'] = () => { const t = S(); t.on = false; t.paused = true; store.changed(); stop(); if (route() === 'accueil') render(true); toast('Visite en pause.', () => actions['tour-resume'](), 'Reprendre'); };
actions['tour-resume'] = () => { const t = S(); if (!byId(t.ch)) return; t.on = true; t.paused = false; store.changed(); if (route() === 'accueil') render(true); begin(); };
actions['tour-menu'] = el => { const x = now(); menu(el, [run.ok || !box.classList.contains('mini') ? false : { t: 'Revoir l’explication', i: 'help', run: actions['tour-help'] }, run.ok ? false : { t: 'Passer cette étape', i: 'fwd', run: actions['tour-next'] }, { t: 'Recommencer cette visite', i: 'undo', run: () => actions['tour-start']({ dataset: { id: x.c.id, zero: '1' } }) }, { t: 'Mettre en pause', i: 'pause', sub: 'Tu la retrouves sur l’accueil et dans Aide', run: actions['tour-pause'] }, { t: 'Arrêter la visite', i: 'x', run: () => { Object.assign(S(), { on: false, paused: false, hide: true }); store.changed(); stop(); if (route() === 'accueil') render(true); toast('Toutes les visites restent dans Aide.'); } }], 'Options de la visite'); };
actions['tour-hide'] = () => { Object.assign(S(), { hide: true, paused: false }); store.changed(); render(true); toast('Toutes les visites restent dans Aide.'); };

// Fin d'une visite : ce qui a vraiment été fait, ce qui a été passé, et la suite possible.
const NEXT = { essentiel: ['studio', 'horsligne', 'cahiers'], ranger: ['studio'], cahiers: ['agenda'], studio: ['ecouter', 'reviser'], reviser: ['agenda'], ecouter: ['reviser'], agenda: ['reviser'], horsligne: ['donnees'], ia: ['horsligne'], donnees: ['horsligne'] };
function done(c) { location.hash = 'visite--' + c.id; }
views.visite = { nav: 'aide', render(id) { const c = byId(id), t = store.state.tour; if (!c) return html`<h1 tabindex="-1">Visite introuvable</h1><p><a href="#aide">Voir toutes les visites</a></p>`; const how = s => t?.log[key(c, s)]?.how, n = c.steps.filter(s => how(s) === 'fait').length, sug = (NEXT[id] || []).map(byId).filter(x => !t?.ended[x.id]);
  return html`<a class="up" href="#aide">${icon('back')}Aide</a><header class="ghead" data-s="${c.s}"><i class="tile lg">${icon(c.i)}</i><div><h1 tabindex="-1">${n === c.steps.length ? 'Tu l’as fait' : 'Visite terminée'}</h1><p>${c.t}</p></div></header><p class="lead">${n === c.steps.length ? 'Tu as fait chaque geste toi-même.' : n ? `${n} ${n > 1 ? 'étapes faites' : 'étape faite'} en vrai, sur ${c.steps.length}. Tu peux reprendre les autres quand tu veux.` : 'Tu as regardé sans essayer. Relance la visite quand tu auras un moment.'}</p><ul class="list">${c.steps.map(s => html`<li><div><b>${s.t}</b><small>${{ fait: 'Fait', vu: 'Déjà fait avant', passe: 'Passé' }[how(s)] || 'Pas encore'}</small></div>${how(s) === 'fait' || how(s) === 'vu' ? icon('check') : ''}</li>`)}</ul><div class="row wrap"><a class="btn main" href="#accueil">Aller à l’accueil</a><button class="btn" data-act="tour-start" data-id="${c.id}" data-zero="1">Recommencer</button></div>${sug.length ? html`<h2>Pour aller plus loin</h2>${tourList(sug)}` : ''}`; } };
export const tourState = c => { const t = store.state.tour; if (!t) return ''; if (t.ended[c.id]) return 'faite'; return t.ch === c.id && (t.on || t.paused) ? 'en cours' : ''; };
export const tourList = (l = TOURS) => html`<ul class="rows">${l.map(c => { const k = tourState(c); return html`<li><button data-act="tour-start" data-id="${c.id}" data-s="${c.s}"><i class="tile lg">${icon(c.i)}</i><span><b>${c.t}</b><small>${c.d}</small></span><em>${k || `${c.min} min`}</em></button></li>`; })}</ul>`;
// La carte de l'accueil : commencer, reprendre, ou ne plus la voir.
export function tourCard() {
  const t = store.state.tour, c = byId(t?.ch); if (t?.on || t?.hide) return ''; if (t?.paused && c) return html`<section class="start" aria-label="Visite guidée"><div class="startl"><span class="pie" style="--k:${t.i / c.steps.length}" aria-hidden="true"></span><p><b>Visite en pause : ${c.t}</b><small>Étape ${t.i + 1} sur ${c.steps.length}, « ${c.steps[t.i].t} ».</small></p><button class="btn sm main" data-act="tour-resume">Reprendre</button><button class="link" data-act="tour-hide">Ne plus afficher</button></div></section>`;
  if (t?.ended.essentiel) return ''; return html`<section class="start" aria-label="Visite guidée"><div class="startl"><i class="tile lg">${icon('star')}</i><p><b>Découvre l’app en t’en servant</b><small>Une visite guidée : tu fais les vrais gestes, je t’accompagne. 4 minutes, en pause quand tu veux.</small></p><button class="btn sm main" data-act="tour-start" data-id="essentiel">Commencer</button><button class="link" data-act="tour-hide">Plus tard</button></div></section>`;
}
// Au redémarrage de l'application, une visite en cours reprend à la même étape.
export const wake = () => { if (now()) begin(); };
