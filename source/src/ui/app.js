// Point d'entrée : navigation, rendu et actions globales.
import * as store from '../core/store.js'; import * as db from '../core/db.js'; import * as llm from '../ai/llm.js'; import * as notes from '../notebook/pages.js'; import * as books from '../notebook/books.js'; import * as recorder from '../notebook/recorder.js';
import '../privacy/monitor.js';
import { html, raw, $, $$, icon, toast, fmtDate } from './dom.js';
import { views, actions, leave } from './registry.js'; import { closePop, confirmBox } from './overlay.js'; export { confirmBox };
import './home.js'; import './library.js'; import './notebook.js'; import './agenda.js'; import './focus.js'; import './palette.js'; import './course.js'; import './session.js'; import './teacher.js'; import './exam.js'; import './media.js'; import './progress.js'; import './settings.js'; import './practice.js'; import './plates.js'; import './annals.js';
const NAV = [
  ['', [['accueil', 'home', 'Aujourd’hui'], ['cahiers', 'notebook', 'Cahiers'], ['agenda', 'plan', 'Agenda'], ['concentration', 'timer', 'Concentration']]],
  ['Apprendre', [['cours', 'book', 'Cours'], ['prof', 'chat', 'Prof'], ['cartes', 'cards', 'Cartes'], ['examens', 'exam', 'Examens'], ['calcul', 'calc', 'Exercices']]],
  ['Plus', [['ecouter', 'ear', 'Écouter'], ['video', 'video', 'Vidéo'], ['progres', 'chart', 'Progrès'], ['reglages', 'gear', 'Réglages']]],
];
const KEY = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
const ALL = NAV.flatMap(g => g[1]), MAIN = ['accueil', 'cahiers', 'cours', 'agenda', 'plus']; export const destinations = ALL;
const decode = s => { try { return decodeURIComponent(s); } catch { return s; } };
export const route = () => decode(location.hash.slice(1)) || 'accueil';
let last = null, drawn = null;
const link = (cur, [id, ic, t]) => html`<a href="#${id}" title="${t}" ${raw(cur === id ? 'aria-current="page"' : '')}>${icon(ic)}<span>${t}</span></a>`;
export function applyTheme() { const p = store.state.profile, root = document.documentElement; if (p.theme === 'auto') root.removeAttribute('data-theme'); else root.dataset.theme = p.theme; root.classList.toggle('big', !!p.big); root.classList.toggle('spaced', !!p.spaced); }
export function render(keep = false) {
  const p = store.state.profile, r = route(), [name, ...rest] = r.split('--'), first = !p.level, v = first && name !== 'reglages' ? views.bienvenue : views[name] || views.accueil, cur = v.nav || name, moved = last !== r; applyTheme(); closePop(false);
  if (last !== null && moved) leave.forEach(f => f(r));
  // Un écran qui sait se mettre à jour tout seul (le cahier) n'est pas redessiné : le trait en cours n'est jamais perdu.
  if (drawn === v && v.update?.(...rest)) { last = r; return; }
  $('#rail').innerHTML = html`<a class="logo" href="#accueil" title="Aujourd’hui"><i></i><span>Learning OS</span></a><button class="seek" data-act="palette" title="Rechercher (${KEY})">${icon('search', 20)}<span>Rechercher</span><kbd>${KEY}</kbd></button><nav aria-label="Navigation principale">${NAV.map(([g, l]) => html`${g ? html`<h2>${g}</h2>` : ''}${l.map(x => link(cur, x))}`)}</nav><p class="foot">${globalThis.LOS_REMOTE ? 'Mode connecté' : 'Tout reste sur cet appareil.'}</p>`;
  $('#tabs').innerHTML = html`${MAIN.map(id => id === 'plus' ? link(MAIN.includes(cur) ? '' : 'plus', ['plus', 'grid', 'Plus']) : link(cur, ALL.find(n => n[0] === id)))}`;
  document.body.classList.toggle('focus', !!v.focus || first); document.body.classList.toggle('full', !!v.full); document.body.dataset.view = first ? 'bienvenue' : name;
  const top = scrollY, view = $('#view'); view.className = v.wide ? 'wide' : ''; view.innerHTML = String(v.render(...rest)); drawn = v; v.after?.(view, ...rest);
  if (moved) { scrollTo(0, 0); if (last !== null) $('h1', view)?.focus({ preventScroll: true }); } else if (keep) scrollTo(0, top); last = r; titleOf(view);
}
export const titleOf = (view = $('#view')) => { document.title = ($('h1', view)?.textContent || 'Aujourd’hui') + ' · Learning OS'; };
// Change l'adresse sans empiler l'historique : tourner vingt pages ne demande pas vingt retours.
export const setRoute = h => { history.replaceState(null, '', '#' + h); last = route(); };
views.plus = { render: () => html`<h1 tabindex="-1">Tous les outils</h1><button class="seek wideseek" data-act="palette">${icon('search', 20)}<span>Rechercher partout</span></button>${NAV.map(([g, l]) => { const x = l.filter(n => !MAIN.includes(n[0])); return x.length ? html`<div class="tools">${x.map(([id, ic, t]) => html`<a href="#${id}">${icon(ic)}<span>${t}</span></a>`)}</div>` : ''; })}` };
export const go = h => { if (route() === h) { drawn = null; render(); } else location.hash = h; };
actions.go = el => go(el.dataset.to);
addEventListener('hashchange', () => render());
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; if (el.tagName === 'A' || el.tagName === 'BUTTON') e.preventDefault(); actions[el.dataset.act]?.(el, e); });
document.addEventListener('submit', e => { const f = e.target.closest('form[data-submit]'); if (f) { e.preventDefault(); actions[f.dataset.submit]?.(f, e); } });
document.addEventListener('change', e => { const el = e.target.closest('[data-change]'); if (el) actions[el.dataset.change]?.(el, e); });
document.addEventListener('input', e => { const el = e.target.closest('[data-input]'); if (el) actions[el.dataset.input]?.(el, e); });
document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !e.shiftKey && !e.altKey) { e.preventDefault(); return actions.palette(); } if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g[data-act]')) { e.preventDefault(); actions[e.target.dataset.act](e.target, e); } if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && e.target.form) e.target.form.requestSubmit(); if (!$('#dialog').open) views[route().split('--')[0]]?.key?.(e); });
for (const ev of ['dragover', 'drop']) document.addEventListener(ev, e => { if (e.defaultPrevented) return; e.preventDefault(); if (ev === 'drop' && e.dataTransfer.files.length) { const i = $('input[type=file][data-drop]'); if (i) { i.files = e.dataTransfer.files; i.dispatchEvent(new Event('change', { bubbles: true })); } } });
// Tout est écrit avant que l'application passe en arrière-plan ; au retour, on reprend ce qu'un autre onglet a pu changer.
const saveAll = () => { db.urgent([...store.unsaved(), ...notes.unsaved()]); notes.flushAll(); store.flush(); };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveAll(); else store.refresh(); }); addEventListener('pagehide', saveAll);
addEventListener('beforeunload', saveAll); // Chromium peut ouvrir la nouvelle page avant d'annoncer à l'ancienne qu'elle disparaît
store.onReload(() => { if (!$('#dialog').open && !document.activeElement?.matches('input,textarea,[contenteditable=true]')) render(true); });
db.onProblem(t => toast(t));
llm.onStatus(() => { const r = route().split('--')[0]; if (r === 'reglages' || r === 'prof') views[r].status?.(); });
// iPhone, iPad et Android ne réduisent pas la page quand le clavier s'ouvre : ils la recouvrent. On mesure donc la hauteur qui reste.
const vv = globalThis.visualViewport; let kb = false; function keyboard() {
  const full = Math.max(innerHeight, document.documentElement.clientHeight), on = vv.scale < 1.02 && full - vv.height > 60 && !!document.activeElement?.matches('input,textarea,select,[contenteditable=true]'), was = kb; kb = on; document.body.toggleAttribute('data-kb', on);
  if (on) document.documentElement.style.setProperty('--h', Math.round(vv.height) + 'px'); else document.documentElement.style.removeProperty('--h'); if (on && (document.body.classList.contains('full') || route() === 'prof')) scrollTo(0, 0); if (on || was) dispatchEvent(new CustomEvent('clavier', { detail: on }));
}
vv?.addEventListener('resize', keyboard); vv?.addEventListener('scroll', () => kb && keyboard()); document.addEventListener('focusout', () => kb && setTimeout(keyboard, 60));
// Images rangées dans la base : <img data-file="…"> est rempli après l'affichage.
// L'image d'un schéma est gardée d'un affichage à l'autre : sans cela, elle clignoterait à chaque réponse.
const kept = new Map(), keep1 = (id, i) => { kept.set(id, i); if (kept.size > 4) { const [k, o] = kept.entries().next().value; if (o.isConnected) return; kept.delete(k); URL.revokeObjectURL(o.src); } };
export const hydrate = root => $$('img[data-file]:not([src])', root).forEach(async i => {
  const id = i.dataset.file; if (i.closest('.plate')) { const o = kept.get(id); if (o && !o.isConnected) { o.alt = i.alt; return i.replaceWith(o); } const b = await notes.file(id); if (!b) return i.replaceWith('Image absente'); i.src = URL.createObjectURL(b); return keep1(id, i); }
   const b = await notes.file(i.dataset.file); if (b) { i.src = URL.createObjectURL(b); i.onload = () => URL.revokeObjectURL(i.src); } else i.replaceWith('Image absente'); });
globalThis.LOS = { store, llm, render, notes, books, db, actions };
async function worker() {
  if (!globalThis.LOS_ASSETS || !('serviceWorker' in navigator)) return;
  try { const reg = await navigator.serviceWorker.register('./sw.js'), offer = w => { if (!w || !navigator.serviceWorker.controller) return; const b = $('#update'); b.hidden = false; b.onclick = async () => { b.disabled = true; await recorder.stop(); await notes.flushAll(); await store.flush(); navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); w.postMessage('activer'); }; };
    offer(reg.waiting); reg.addEventListener('updatefound', () => { const w = reg.installing; w.addEventListener('statechange', () => w.state === 'installed' && offer(w)); }); } catch {}
}
(async () => {
  try { await store.load(); await notes.recover(); const n = await recorder.recover(); if (n) setTimeout(() => toast('Un enregistrement interrompu a été récupéré'), 600); } catch (e) { console.error(e); }
  render(); if (!db.persistent) toast('Ce navigateur refuse le stockage local : enregistre une sauvegarde avant de fermer.'); worker(); document.body.dataset.ready = '1';
  // Demander un stockage durable n'a de sens qu'une fois qu'il y a quelque chose à garder.
  if (store.courses().length || books.all().length) navigator.storage?.persist?.().catch(() => {}); setTimeout(() => books.purge().then(() => notes.sweep()).catch(() => {}), 8000);
})();
