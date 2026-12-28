// Point d'entrée : navigation, rendu et actions globales.
import * as store from '../core/store.js'; import * as db from '../core/db.js'; import * as llm from '../ai/llm.js'; import * as notes from '../notebook/pages.js'; import * as books from '../notebook/books.js'; import * as recorder from '../notebook/recorder.js'; import * as tasks from '../organize/tasks.js'; import { isDue } from '../planning/memory.js';
import '../privacy/monitor.js';
import { html, raw, $, $$, icon, toast, fmtDate } from './dom.js';
import { views, actions, leave } from './registry.js'; import { closePop, confirmBox } from './overlay.js'; export { confirmBox };
import './home.js'; import './library.js'; import './notebook.js'; import './agenda.js'; import './focus.js'; import './palette.js'; import './course.js'; import './session.js'; import './teacher.js'; import './exam.js'; import './media.js'; import './progress.js'; import './settings.js'; import './practice.js'; import './review.js'; import { tip } from './start.js'; import './help.js'; import './plates.js'; import './annals.js'; import './notes.js';
// Sept espaces de couleur, trois espaces discrets. [écran, couleur, icône, nom, à quoi ça sert]
export const SPACES = [
  ['accueil', 'jour', 'home', 'Aujourd’hui', 'Ta journée en un coup d’œil'],
  ['cahiers', 'cahiers', 'notebook', 'Cahiers', 'Écrire au stylet ou au clavier, annoter un PDF'],
  ['cours', 'cours', 'book', 'Cours', 'Tes leçons, changées en fiches et en questions'],
  ['reviser', 'reviser', 'cards', 'Réviser', 'Séance du jour, cartes, schémas, examens, exercices'],
  ['prof', 'prof', 'chat', 'Prof', 'Poser une question, te faire expliquer ou interroger'],
  ['agenda', 'agenda', 'plan', 'Agenda', 'Devoirs, contrôles et révisions prévues'],
  ['concentration', 'focus', 'timer', 'Concentration', 'Minuteur, horloge et temps passé'],
], LOW = [['progres', 'range', 'chart', 'Progrès', 'Ce que tu sais, et ce qui marche chez toi'], ['aide', 'range', 'help', 'Aide', 'Guides illustrés et problèmes courants'], ['reglages', 'range', 'gear', 'Réglages', 'Ta classe, l’affichage, la sauvegarde']];
const KEY = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
// Un écran sans onglet à lui appartient à un espace : on garde sa couleur et son onglet.
const HOME = { cahier: 'cahiers', notes: 'cahiers', c: 'cours', ajouter: 'cours', notion: 'cours', cartes: 'reviser', schemas: 'reviser', frises: 'reviser', schema: 'reviser', examens: 'reviser', annales: 'reviser', epreuve: 'reviser', resultat: 'reviser', calcul: 'reviser', ecouter: 'reviser', video: 'reviser', seance: 'reviser', planning: 'agenda', depart: 'accueil', bienvenue: 'accueil' };
const ALL = [...SPACES, ...LOW], TABS = ['accueil', 'cahiers', 'reviser', 'prof'], spaceOf = id => ALL.find(x => x[0] === id)?.[1] || 'range';
export const destinations = [...ALL.map(x => [x[0], x[2], x[3]]), ['cartes', 'cards', 'Cartes'], ['schemas', 'image', 'Schémas à légender'], ['examens', 'exam', 'Examens et annales'], ['calcul', 'calc', 'Exercices'], ['ecouter', 'ear', 'Écouter'], ['video', 'video', 'Vidéo'], ['planning', 'steps', 'Révisions prévues']];
const dueCards = () => Object.values(store.state.cards).filter(k => isDue(k)).length;
const decode = s => { try { return decodeURIComponent(s); } catch { return s; } };
export const route = () => decode(location.hash.slice(1)) || 'accueil';
let last = null, drawn = null;
const LOGO = raw('<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="5" width="9" height="7" rx="2.5" fill="#ffd84d"/><rect x="2" y="13" width="9" height="7" rx="2.5" fill="#8ecbf3"/><rect x="2" y="21" width="9" height="7" rx="2.5" fill="#ffab8a"/><rect x="7" y="2" width="23" height="28" rx="5" fill="#fff"/><path d="M12.5 10h12M12.5 15h12M12.5 20h7" stroke="#17463c" stroke-width="2" stroke-linecap="round"/></svg>');
const count = { agenda: () => tasks.late().length, reviser: () => dueCards() }, NOUN = { agenda: 'en retard', reviser: 'à revoir' };
const link = (cur, [id, sp, ic, t]) => { const n = count[id]?.() || 0; return html`<a href="#${id}" data-s="${sp}" title="${t}" ${raw(cur === id ? 'aria-current="page"' : '')}><i class="tile">${icon(ic)}</i><span>${t}</span>${n ? html`<b class="badge">${n > 99 ? '99+' : n}<span class="sr"> ${NOUN[id]}</span></b>` : ''}</a>`; };
export function applyTheme() { const p = store.state.profile, root = document.documentElement; if (p.theme === 'auto') root.removeAttribute('data-theme'); else root.dataset.theme = p.theme; root.classList.toggle('big', !!p.big); root.classList.toggle('spaced', !!p.spaced); }
export function render(keep = false) {
  const p = store.state.profile, r = route(), [asked, ...rest] = r.split('--'), name = views[asked] ? asked : 'accueil', first = !p.level, v = first && name !== 'reglages' ? views.bienvenue : views[name], cur = v.nav || name, moved = last !== r; applyTheme(); closePop(false);
  if (last !== null && moved) leave.forEach(f => f(r));
  // Un écran qui sait se mettre à jour tout seul (le cahier) n'est pas redessiné : le trait en cours n'est jamais perdu.
  if (drawn === v && v.update?.(...rest)) { last = r; return; }
  const tab = HOME[name] || (ALL.some(x => x[0] === cur) ? cur : name); shell(tab);
  document.body.classList.toggle('focus', !!v.focus || first); document.body.classList.toggle('full', !!v.full); document.body.dataset.view = first ? 'bienvenue' : name; document.body.dataset.space = first ? 'jour' : spaceOf(tab);
  const top = scrollY, view = $('#view'); view.className = v.wide ? 'wide' : ''; if (moved && last !== null && !v.full) slide(view, tab); view.innerHTML = String(v.render(...rest)); drawn = v; if (name === tab) { const t = tip(tab), h = String(t) && $('.head', view); if (h) h.insertAdjacentHTML('afterend', String(t)); } v.after?.(view, ...rest);
  if (moved) { scrollTo(0, 0); if (last !== null) $('h1', view)?.focus({ preventScroll: true }); } else if (keep) scrollTo(0, top); last = r; titleOf(view);
}
// Le menu n'est réécrit que si quelque chose y change : le doigt ne perd jamais son appui, et la couleur glisse d'un onglet à l'autre.
let railWas = '', tabsWas = '', at = 0;
function shell(cur) {
  const rail = String(html`<div class="railin"><a class="logo" href="#accueil" title="Aujourd’hui">${LOGO}<span>Learning OS</span></a><button class="seek" data-act="palette" title="Rechercher (${KEY})">${icon('search', 20)}<span>Rechercher</span><kbd>${KEY}</kbd></button><nav aria-label="Espaces">${SPACES.map(x => link(cur, x))}</nav><nav class="low" aria-label="Progrès, aide et réglages">${LOW.map(x => link(cur, x))}</nav></div><div class="edge"></div>`), top = $('.railin')?.scrollTop || 0;
  if (rail !== railWas) { $('#rail').innerHTML = railWas = rail; $('.railin').scrollTop = top; }
  const tabs = String(html`${TABS.map(id => link(cur, ALL.find(n => n[0] === id)))}${link(TABS.includes(cur) ? '' : 'plus', ['plus', spaceOf(cur), 'menu', 'Menu'])}`); if (tabs !== tabsWas) $('#tabs').innerHTML = tabsWas = tabs;
}
// La page glisse dans le sens du menu : vers le bas si l'on descend dans les intercalaires.
function slide(view, tab) { const k = ALL.findIndex(x => x[0] === tab), d = k < at ? -12 : 12; at = k; view.style.setProperty('--dy', d + 'px'); view.classList.add('enter'); clearTimeout(slide.t); slide.t = setTimeout(() => view.classList.remove('enter'), 300); }
export const titleOf = (view = $('#view')) => { document.title = ($('h1', view)?.textContent || 'Aujourd’hui') + ' · Learning OS'; };
// Change l'adresse sans empiler l'historique : tourner vingt pages ne demande pas vingt retours.
export const setRoute = h => { history.replaceState(null, '', '#' + h); last = route(); };
const row = ([id, sp, ic, t, d]) => html`<li><a href="#${id}" data-s="${sp}"><i class="tile lg">${icon(ic)}</i><span><b>${t}</b><small>${d}</small></span></a></li>`;
views.plus = { render: () => html`<h1 tabindex="-1">Menu</h1><button class="seek wideseek" data-act="palette">${icon('search', 20)}<span>Rechercher partout</span></button><ul class="rows">${[...SPACES.filter(x => !TABS.includes(x[0])), ...LOW].map(row)}</ul>` };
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
