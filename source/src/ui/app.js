// Point d'entrée : navigation, rendu et actions globales.
import * as store from '../core/store.js'; import * as db from '../core/db.js'; import * as llm from '../ai/llm.js';
import '../privacy/monitor.js';
import { html, raw, $, $$, icon, toast } from './dom.js';
import { views, actions, leave } from './registry.js';
import './home.js'; import './course.js'; import './session.js'; import './teacher.js'; import './exam.js'; import './media.js'; import './progress.js'; import './settings.js'; import './practice.js';
const NAV = [['accueil', 'home', 'Aujourd’hui'], ['cours', 'book', 'Cours'], ['prof', 'chat', 'Prof'], ['cartes', 'cards', 'Cartes'], ['examens', 'exam', 'Examens'], ['calcul', 'calc', 'Exercices'], ['ecouter', 'ear', 'Écouter'], ['video', 'video', 'Vidéo'], ['planning', 'plan', 'Planning'], ['progres', 'chart', 'Progrès'], ['reglages', 'gear', 'Réglages']];
const MAIN = ['accueil', 'cours', 'prof', 'examens', 'plus'];
export const route = () => decodeURIComponent(location.hash.slice(1)) || 'accueil';
let last = null, y = {};
export function render(keep = false) {
  const p = store.state.profile, r = route(), [name, ...rest] = r.split('--'), root = document.documentElement;
  if (p.theme === 'auto') root.removeAttribute('data-theme'); else root.dataset.theme = p.theme; root.classList.toggle('big', !!p.big); root.classList.toggle('spaced', !!p.spaced);
  const first = !p.level, v = first && name !== 'reglages' ? views.bienvenue : views[name] || views.accueil, cur = v.nav || name;
  if (last !== null && last !== r) { y[last] = scrollY; leave.forEach(f => f(r)); }
  $('#rail').innerHTML = html`<a class="logo" href="#accueil"><i></i>Learning OS</a><nav aria-label="Navigation principale">${NAV.map(([id, ic, t]) => html`<a href="#${id}" ${raw(cur === id ? 'aria-current="page"' : '')}>${icon(ic)}<span>${t}</span></a>`)}</nav><p class="foot">Tout reste sur cet appareil.</p>`;
  $('#tabs').innerHTML = html`${MAIN.map(id => id === 'plus' ? ['plus', 'chart', 'Plus'] : NAV.find(n => n[0] === id)).map(([id, ic, t]) => html`<a href="#${id}" ${raw(cur === id || id === 'plus' && !MAIN.includes(cur) ? 'aria-current="page"' : '')}>${icon(ic)}<span>${t}</span></a>`)}`;
  document.body.classList.toggle('focus', !!v.focus || first);
  const top = scrollY, view = $('#view'); view.innerHTML = String(v.render(...rest)); v.after?.(view, ...rest);
  if (last !== r) { scrollTo(0, 0); if (last !== null) $('h1', view)?.focus({ preventScroll: true }); } else if (keep) scrollTo(0, top); last = r;
  document.title = ($('h1', view)?.textContent || 'Aujourd’hui') + ' · Learning OS';
}
views.plus = { render: () => html`<h1 tabindex="-1">Tous les outils</h1><div class="tools">${NAV.filter(n => !MAIN.includes(n[0])).map(([id, ic, t]) => html`<a href="#${id}">${icon(ic)}<span>${t}</span></a>`)}</div>` };
export const go = h => { if (route() === h) render(); else location.hash = h; };
actions.go = el => go(el.dataset.to);
addEventListener('hashchange', () => render());
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; if (el.tagName === 'A' || el.tagName === 'BUTTON') e.preventDefault(); actions[el.dataset.act]?.(el, e); });
document.addEventListener('submit', e => { const f = e.target.closest('form[data-submit]'); if (f) { e.preventDefault(); actions[f.dataset.submit]?.(f, e); } });
document.addEventListener('change', e => { const el = e.target.closest('[data-change]'); if (el) actions[el.dataset.change]?.(el, e); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g[data-act]')) { e.preventDefault(); actions[e.target.dataset.act](e.target, e); } if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && e.target.form) e.target.form.requestSubmit(); views[route().split('--')[0]]?.key?.(e); });
for (const ev of ['dragover', 'drop']) document.addEventListener(ev, e => { e.preventDefault(); if (ev === 'drop' && e.dataTransfer.files.length) { const i = $('input[type=file][data-drop]'); if (i) { i.files = e.dataTransfer.files; i.dispatchEvent(new Event('change', { bubbles: true })); } } });
document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && store.flush()); addEventListener('pagehide', () => store.flush());
llm.onStatus(() => { const r = route().split('--')[0]; if (r === 'reglages' || r === 'prof') views[r].status?.(); });
export const confirmBox = (text, yes = 'Supprimer') => new Promise(ok => { const d = $('#dialog'); d.innerHTML = html`<form method="dialog"><p>${text}</p><div class="row end"><button value="" class="btn">Annuler</button><button value="1" class="btn danger">${yes}</button></div></form>`; d.returnValue = ''; d.onclose = () => ok(d.returnValue === '1'); d.showModal(); });
globalThis.LOS = { store, llm, render };
(async () => { await store.load(); render(); if (!db.persistent) toast('Ce navigateur refuse le stockage local : exporte tes données avant de fermer.'); navigator.storage?.persist?.().catch(() => {}); if (globalThis.LOS_ASSETS && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {}); document.body.dataset.ready = '1'; })();
