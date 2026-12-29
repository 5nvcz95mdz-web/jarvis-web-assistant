// Point d'entrée : navigation, rendu et actions globales.
import * as store from '../core/store.js'; import * as db from '../core/db.js'; import * as llm from '../ai/llm.js'; import * as notes from '../notebook/pages.js'; import * as books from '../notebook/books.js'; import * as recorder from '../notebook/recorder.js'; import * as tasks from '../organize/tasks.js'; import { isDue } from '../planning/memory.js';
import '../privacy/monitor.js';
import { html, raw, $, $$, icon, toast, fmtDate } from './dom.js';
import { speakIn, tongue, say, LANGS, current } from './langue.js'; import { views, actions, leave, hooks } from './registry.js'; import { menu, closePop, confirmBox } from './overlay.js'; export { confirmBox }; import { teach, pass, morph, swapTab, play } from './motion.js'; import { fondState, drift } from './fond.js';
import './library.js'; import './notebook.js'; import './agenda.js'; import './focus.js'; import './palette.js'; import './course.js'; import './session.js'; import './teacher.js'; import './oral.js'; import './exam.js'; import './podcasts.js'; import './media.js'; import './progress.js'; import './settings.js'; import './practice.js'; import * as bin from '../core/bin.js'; import './review.js'; import './prepare.js'; import { tip } from './start.js'; import { wake } from './tour.js'; import { visited } from './home.js'; import './voice.js'; import * as natural from '../voice/natural.js'; import * as ear from '../voice/ear.js'; import './help.js'; import './offline.js'; import './memory.js'; import './brain.js'; import './connections.js'; import './plates.js'; import './annals.js'; import './notes.js';
// Les espaces, dans l'ordre du menu. [écran, couleur, icône, nom, à quoi ça sert]. « Mes cours » et « Studio » parlent des mêmes documents : même couleur.
export const SPACES = [
  ['accueil', 'jour', 'home', 'Accueil', 'Où tu en es, et quoi faire maintenant'],
  ['cours', 'cours', 'book', 'Mes cours', 'Tes documents, rangés par matière'],
  ['prof', 'prof', 'chat', 'Prof', 'Poser une question, te faire expliquer ou interroger'],
  ['reviser', 'reviser', 'cards', 'Réviser', 'Séance du jour, cartes, schémas, examens, exercices'],
  ['studio', 'cours', 'spark', 'Studio', 'Changer un cours en fiche, podcast, quiz ou vidéo animée'],
  ['cahiers', 'cahiers', 'notebook', 'Cahiers', 'Écrire au stylet ou au clavier, annoter un PDF'],
  ['agenda', 'agenda', 'plan', 'Agenda', 'Devoirs, contrôles et révisions prévues'],
  ['concentration', 'focus', 'timer', 'Concentration', 'Minuteur, horloge et temps passé'],
], LOW = [['progres', 'range', 'chart', 'Progrès', 'Ta carte des connaissances, ce qui tient et ce qui résiste'], ['connexions', 'range', 'plug', 'Connexions IA', 'Choisir et relier une IA, facultatif'], ['horsligne', 'range', 'wifi', 'Sans internet', 'Ce qui marche sans wifi, et comment te préparer'], ['aide', 'range', 'help', 'Aide', 'Visites guidées, guides et problèmes courants'], ['reglages', 'range', 'gear', 'Réglages', 'Ta classe, l’affichage, la sauvegarde']];
// Menu simple : l'essentiel, plus les outils où l'élève a déjà rangé quelque chose. Rien n'est supprimé, tout reste dans « Tous les outils ».
export const simple = () => store.state.profile.mode === 'simple';
const USED = { cahiers: () => books.all().length > 0, agenda: () => Object.keys(store.state.tasks).length > 0 || Object.keys(store.state.lessons).length > 0 }, CORE = ['accueil', 'cours', 'prof', 'reviser'];
const inMenu = ([id]) => !simple() || CORE.includes(id) || !!USED[id]?.(), LESS = ['aide', 'reglages'];
const KEY = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
// Un écran sans onglet à lui appartient à un espace : on garde sa couleur et son onglet.
const HOME = { cahier: 'cahiers', notes: 'cahiers', c: 'cours', ajouter: 'cours', notion: 'cours', cartes: 'reviser', schemas: 'reviser', frises: 'reviser', schema: 'reviser', examens: 'reviser', annales: 'reviser', epreuve: 'reviser', resultat: 'reviser', calcul: 'reviser', ecouter: 'reviser', episode: 'cours', video: 'reviser', seance: 'reviser', visite: 'aide', planning: 'agenda', depart: 'accueil', bienvenue: 'accueil', plus: 'plus' };
const ALL = [...SPACES, ...LOW], TABS = ['accueil', 'cours', 'prof', 'reviser'], spaceOf = id => ALL.find(x => x[0] === id)?.[1] || 'range';
export const destinations = [...ALL.map(x => [x[0], x[2], x[3]]), ['plus', 'menu', 'Tous les outils'], ['cartes', 'cards', 'Cartes'], ['schemas', 'image', 'Schémas à légender'], ['examens', 'exam', 'Examens et annales'], ['calcul', 'calc', 'Exercices'], ['ecouter', 'ear', 'Podcasts'], ['video', 'video', 'Vidéo'], ['planning', 'steps', 'Révisions prévues'], ['cerveau', 'graph', 'Carte de tes connaissances'], ['memoire', 'bulb', 'Ce que l’application a retenu de toi'], ['reglages--prof', 'chat', 'Régler le prof'], ['reglages--sauvegarde', 'archive', 'Sauvegarde']];
const dueCards = () => Object.values(store.state.cards).filter(k => isDue(k)).length;
const decode = s => { try { return decodeURIComponent(s); } catch { return s; } };
export const route = () => decode(location.hash.slice(1)) || 'accueil';
let last = null, drawn = null;
const LOGO = raw('<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="lg" x1=".1" y1="0" x2=".9" y2="1"><stop stop-color="#a99cff"/><stop offset=".5" stop-color="#6257dd"/><stop offset="1" stop-color="#2f4fb4"/></linearGradient><radialGradient id="lh" cx=".86" cy=".1" r=".7"><stop stop-color="#c8f0fa" stop-opacity=".85"/><stop offset="1" stop-color="#c8f0fa" stop-opacity="0"/></radialGradient></defs><rect width="32" height="32" rx="8.5" fill="url(#lg)"/><rect width="32" height="32" rx="8.5" fill="url(#lh)"/><circle cx="22.8" cy="10.6" r="6" fill="#fff" fill-opacity=".2"/><path d="M8.6 17l5.2 5.4 9-11.8" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="8.6" cy="17" r="2.1" fill="#fff"/><circle cx="13.8" cy="22.4" r="2.6" fill="#fff"/><circle cx="22.8" cy="10.6" r="3.5" fill="#fff"/></svg>');
const count = { agenda: () => tasks.late().length, reviser: () => dueCards() }, NOUN = { agenda: 'en retard', reviser: 'à revoir' };
const link = (cur, [id, sp, ic, t]) => { const n = count[id]?.() || 0; return html`<a href="#${id}" data-s="${sp}" data-tour="nav-${id}" title="${t}" ${raw(cur === id ? 'aria-current="page"' : '')}><i class="tile">${icon(ic)}</i><span>${t}</span>${n ? html`<b class="badge">${n > 99 ? '99+' : n}<span class="sr"> ${NOUN[id]}</span></b>` : ''}</a>`; };
export function applyTheme() { const p = store.state.profile, root = document.documentElement; if (p.theme === 'auto') root.removeAttribute('data-theme'); else root.dataset.theme = p.theme; root.classList.toggle('big', !!p.big); root.classList.toggle('spaced', !!p.spaced); root.classList.toggle('solid', !!p.solid); root.classList.toggle('calm', !!p.calm); root.dataset.fond = p.fond || 'vivant'; fitText(); sky(); }
// Le texte suit la taille choisie sur l'iPhone ou l'iPad, jusqu'à la limite où les écrans tiennent encore.
function fitText() { const root = document.documentElement; root.style.fontSize = ''; if (parseFloat(getComputedStyle(root).fontSize) > 23) root.style.fontSize = '23px'; }
// La barre d'état prend la teinte du haut de la page.
const dark = matchMedia('(prefers-color-scheme:dark)'), hex = (e, n) => { const v = getComputedStyle(e).getPropertyValue(n).trim().slice(1), h = v.length === 3 ? [...v].map(c => c + c).join('') : v; return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
function sky() { const t = document.documentElement.dataset.theme, night = t ? t === 'dark' : dark.matches, a = hex(document.body, '--' + (document.body.dataset.space || 'range')), b = hex(document.body, '--page'), k = document.body.classList.contains('full') ? 0 : night ? .2 : .14; $('meta[name=theme-color]').content = '#' + a.map((v, i) => Math.round(v * k + b[i] * (1 - k)).toString(16).padStart(2, '0')).join(''); }
dark.addEventListener('change', () => sky());
// Rien ne s'affiche avant que les dépôts de la dernière fermeture soient repris : une page de cahier montrée trop tôt serait l'ancienne, et le trait suivant l'écraserait.
let booted = false;
// L'élève peut demander que l'application s'ouvre toujours sur la page qui peut joindre ses IA.
const withAi = () => { try { return !!globalThis.LOS_ASSETS && !globalThis.LOS_REMOTE && !!store.state.ai?.open && location.protocol !== 'file:' && !sessionStorage.getItem('los-prive'); } catch { return false; } };
export function render(keep = false) {
  if (!booted) return;
  const p = store.state.profile, r = route(), [asked, ...rest] = r.split('--'), name = views[asked] ? asked : 'accueil', first = !p.level, v = first && name !== 'reglages' ? views.bienvenue : views[name], cur = v.nav || name, moved = last !== r; applyTheme(); closePop(false);
  if (last !== null && moved) leave.forEach(f => f(r));
  // Un écran qui sait se mettre à jour tout seul (le cahier) n'est pas redessiné : le trait en cours n'est jamais perdu.
  if (drawn === v && v.update?.(...rest)) { last = r; return; }
  const tab = HOME[name] || (ALL.some(x => x[0] === cur) ? cur : name); shell(tab);
  const top = scrollY, view = $('#view'), from = last, wasFull = document.body.classList.contains('full'), way = moved && from !== null ? heading(view, r, tab) : ''; if (way) { if (spots.size > 60) spots.clear(); spots.set(from, top); }
  const put = h => { document.body.classList.toggle('focus', !!v.focus || first); document.body.classList.toggle('full', !!v.full); document.body.dataset.view = first ? 'bienvenue' : name; document.body.dataset.space = first ? 'jour' : spaceOf(tab); sky(); view.className = v.wide ? 'wide' : ''; view.innerHTML = h; tongue(view); settled(); }, settled = () => { drawn = v; if (name === tab) { const t = tip(tab), h = String(t) && $('.head', view); if (h) h.insertAdjacentHTML('afterend', String(t)); }
  // La hauteur se règle avant la fin de l'écran : celui qui ouvre un passage précis a ensuite le dernier mot.
  const spot = way === 'arriere' && spots.get(r) || 0; if (moved) scrollTo(0, spot); v.after?.(view, ...rest); tongue(view);
  if (moved) { if (spot && scrollY !== spot) scrollTo(0, spot); if (last !== null) $('h1', view)?.focus({ preventScroll: true }); } else if (keep) scrollTo(0, top); last = r; titleOf(view); const on = $('.subtabs [aria-current]', view); if (on) on.parentElement.scrollLeft = on.offsetLeft - on.parentElement.offsetLeft - 60; }, out = String(v.render(...rest));
  if (!way) moved ? put(out) : teach(view, () => morph(view, () => put(out))); else if (way === 'onglet') swapTab(view, () => put(out)); else pass(view, out, put, { way, flat: !!v.full, bare: wasFull }); if (way) drift(way);
  if (moved) visited(r); hooks.forEach(f => f(r));
}
// Le menu n'est réécrit que si quelque chose y change : le doigt ne perd jamais son appui, et la couleur glisse d'un onglet à l'autre.
let railWas = '', tabsWas = '', at = 0;
function shell(cur) {
  const rail = String(html`<div class="railin"><a class="logo" href="#accueil" title="Accueil">${LOGO}<span>Learning OS</span></a><button class="seek" data-act="palette" title="Rechercher (${KEY})">${icon('search', 20)}<span>Rechercher</span><kbd>${KEY}</kbd></button><nav aria-label="Espaces">${SPACES.filter(x => inMenu(x) || x[0] === cur).map(x => link(cur, x))}</nav><nav class="low" aria-label="${simple() ? 'Outils, aide et réglages' : 'Progrès, connexions, aide et réglages'}">${simple() ? link(cur, ['plus', 'range', 'menu', 'Tous les outils']) : ''}${LOW.filter(x => simple() ? LESS.includes(x[0]) || x[0] === cur : x[0] !== 'horsligne' || x[0] === cur).map(x => link(cur, x))}</nav></div>`), top = $('.railin')?.scrollTop || 0;
  if (rail !== railWas) { $('#rail').innerHTML = railWas = rail; $('.railin').scrollTop = top; }
  const tabs = String(html`${TABS.map(id => link(cur, ALL.find(n => n[0] === id)))}${link(TABS.includes(cur) ? '' : 'plus', ['plus', spaceOf(cur), 'menu', 'Menu'])}`); if (!$('#tabs .items')) $('#tabs').innerHTML = html`<div class="cap"><i class="lens"></i><div class="items"></div></div><button class="find" data-act="palette" aria-label="Rechercher">${icon('search', 25)}</button>`; if (tabs !== tabsWas) $('#tabs .items').innerHTML = tabsWas = tabs; const lens = $('#tabs .lens'), i = String(TABS.includes(cur) ? TABS.indexOf(cur) : TABS.length), was = lens.style.getPropertyValue('--i'); if (was !== i) { lens.style.setProperty('--i', i); if (was) play(lens, [{ scale: '1 1' }, { scale: '1.24 .86', offset: .3 }, { scale: '1 1' }], { d: 'page', ease: 'out' }); }
}
// D'où l'on vient décide du mouvement : entrer dans un cours avance, en sortir recule, changer d'onglet passe à côté. En revenant, on retrouve la hauteur où l'on était.
const spots = new Map(), upOf = v => $('.up', v)?.getAttribute('href')?.slice(1);
function heading(view, r, tab) {
  const k = ALL.findIndex(x => x[0] === tab), was = at, up = upOf(view), part = s => s.split('--').slice(0, 2).join('--'); at = k; if ($('.subtabs', view) && part(last) === part(r) && r.startsWith('c--')) return 'onglet';
  if (up !== undefined && (up === r || up.startsWith(r + '--'))) return 'arriere'; if (HOME[r.split('--')[0]]) return 'avant'; if (HOME[last.split('--')[0]] && k === was) return 'arriere'; return r.includes('--') && k === was ? 'avant' : k < was ? 'retour' : 'suite';
}
export const titleOf = (view = $('#view')) => { const t = $('h1:not(.date)', view)?.textContent || say('Accueil'); document.title = t + ' · Learning OS'; $('#mini').textContent = t; low(); };
// Quand le grand titre est passé sous le haut de l'écran, le petit prend sa place. Le toucher ramène en haut.
let tick = 0; const low = () => { tick = 0; const h = $('#view h1'); document.body.toggleAttribute('data-low', !!h && h.getBoundingClientRect().bottom < 12); };
addEventListener('scroll', () => { tick ||= requestAnimationFrame(low); }, { passive: true }); $('#mini').addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
// Change l'adresse sans empiler l'historique : tourner vingt pages ne demande pas vingt retours.
export const setRoute = h => { history.replaceState(null, '', '#' + h); last = route(); };
const row = ([id, sp, ic, t, d]) => html`<li><a href="#${id}" data-s="${sp}" data-tour="row-${id}"><i class="tile lg">${icon(ic)}</i><span><b>${t}</b><small>${d}</small></span></a></li>`;
const GROUPS = [['Travailler', ['studio', 'cahiers', 'agenda', 'concentration', 'progres']], ['L’application', ['connexions', 'horsligne', 'aide', 'reglages']]];
views.plus = { render: () => html`<header class="head"><h1 tabindex="-1">Tous les outils</h1></header><button class="seek wideseek" data-act="palette">${icon('search', 20)}<span>Rechercher partout</span></button>${GROUPS.map(([t, l]) => html`<h2>${t}</h2><ul class="rows">${l.map(id => row(ALL.find(x => x[0] === id)))}</ul>`)}<section class="panel modes"><h2>Menu</h2>${modePick()}</section>` };
// Changer de menu ne touche à aucune donnée : c'est seulement ce qui est affiché.
export const modePick = () => html`<div class="seg" role="group" aria-label="Taille du menu">${[['simple', 'Simple'], ['complet', 'Complet']].map(([k, t]) => html`<button data-act="mode" data-v="${k}" aria-pressed="${String((store.state.profile.mode || 'complet') === k)}">${t}</button>`)}</div><p class="small">${simple() ? 'Le menu montre l’essentiel, et les outils où tu as déjà rangé quelque chose. Tout le reste est sur cette page.' : 'Le menu montre tous les espaces, et l’accueil se range comme tu veux.'} Changer n’efface rien.</p>`;
actions.mode = el => { store.state.profile.mode = el.dataset.v; store.changed(); render(true); $(`[data-act=mode][data-v=${el.dataset.v}]`)?.focus({ preventScroll: true }); toast(simple() ? 'Menu simple. Tout ton travail est toujours là.' : 'Menu complet.'); };
export const go = h => { if (route() === h) { drawn = null; render(); } else location.hash = h; };
actions.go = el => go(el.dataset.to);
// Changer de langue repart d'une page neuve : tout a été écrit avant, et on revient au même endroit.
actions['p-lang'] = async el => { const l = el.dataset.v || el.value; if (l === current()) return; if (recorder.current()) { toast('Termine d’abord l’enregistrement en cours.'); return render(true); } store.state.profile.lang = l; store.changed(); await notes.flushAll(); await store.flush(); location.reload(); };
export const langPick = () => html`<div class="seg langs" role="group" aria-label="Langue">${Object.entries(LANGS).map(([k, t]) => html`<button data-act="p-lang" data-v="${k}" lang="${k}" translate="no" aria-pressed="${String(current() === k)}">${t}</button>`)}</div>`;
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
globalThis.LOS = { store, llm, natural, ear, render, notes, books, db, actions, fondState, menu };
async function worker() {
  if (!globalThis.LOS_ASSETS || !('serviceWorker' in navigator)) return;
  try { const reg = await navigator.serviceWorker.register('./sw.js'), offer = w => { if (!w || !navigator.serviceWorker.controller) return; const b = $('#update'); b.hidden = false; b.onclick = async () => { b.disabled = true; await recorder.stop(); await notes.flushAll(); await store.flush(); navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); w.postMessage('activer'); }; };
    offer(reg.waiting); reg.addEventListener('updatefound', () => { const w = reg.installing; w.addEventListener('statechange', () => w.state === 'installed' && offer(w)); }); } catch {}
}
(async () => {
  try { await store.load(); await speakIn(store.state.profile.lang); if (withAi()) return location.replace('./connecte.html' + location.hash); await natural.init(); await ear.init(); await notes.recover(); const n = await recorder.recover(); if (n) setTimeout(() => toast('Un enregistrement interrompu a été récupéré'), 600); } catch (e) { console.error(e); }
  booted = true; render(); wake(); if (!db.persistent) toast('Ce navigateur refuse le stockage local : enregistre une sauvegarde avant de fermer.'); worker(); document.body.dataset.ready = '1';
  // Demander un stockage durable n'a de sens qu'une fois qu'il y a quelque chose à garder.
  if (store.courses().length || books.all().length) navigator.storage?.persist?.().catch(() => {}); setTimeout(() => books.purge().then(() => { bin.purge(); return notes.sweep(); }).catch(() => {}), 8000);
})();
