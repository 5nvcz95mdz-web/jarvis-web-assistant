// L'écran « Préparer un contrôle » : une date, un temps par jour, puis un plan que l'élève peut suivre, comprendre et refaire.
import { L } from '../core/locale.js'; import { html, raw, $, $$, icon, plural, toast, fmtDate } from './dom.js';
import { views, actions, signal } from './registry.js';
import * as store from '../core/store.js';
import * as tasks from '../organize/tasks.js';
import { prepare, agenda, again, TEAM } from '../learning/prepare.js';
import { dayKey, daysUntil, parseDay } from '../core/util.js';
import { cap } from '../core/text.js';
import { active } from '../ai/sources.js';
import { noCourse, sourceLink, pill, bar } from './shared.js';
import { covArt, trail } from './covers.js';
import { play, cascade } from './motion.js';
import { launch } from './exam.js';
import { beginPlan } from './session.js';
import { render, go } from './app.js';

const MIN = [15, 20, 30, 45, 60], ICON = { lecteur: 'texte', reperage: 'graph', synthese: 'bulb', cartes: 'cards', questions: 'help', verification: 'check', planning: 'plan' };
let run = null, form = {};
const usable = () => store.courses().filter(c => c.kind !== 'lecture' && c.analysis.notions.length);
const kitOf = c => c.kit && (c.kit.date == null || c.kit.date >= dayKey()) ? c.kit : null;
// Ce que les assistants reçoivent : l'état réel de l'élève, rien d'inventé.
const input = (c, k) => ({ course: c, cards: store.courseCards(c.id), info: store.info, evidence: store.state.evidence, profile: store.state.profile, stats: store.state.stats, recent: Object.fromEntries(Object.entries(store.state.taught).map(([i, v]) => [i, v.recent || []])), date: k.date, minutes: k.minutes, scope: k.scope });
const known = c => new Set(c.analysis.notions.map(n => n.id));
export const kitPlan = c => { const have = known(c); return agenda({ ...input(c, c.kit), order: c.kit.order.filter(i => have.has(i)) }); };
const mark = c => [active(c).map(d => d.id).join(), c.docs.reduce((a, d) => a + d.blocks.length, 0)].join('/');
// Les contrôles déjà préparés et encore à venir, le plus proche d'abord.
export const kits = () => usable().filter(kitOf).sort((a, b) => (a.kit.date || '9').localeCompare(b.kit.date || '9'));
export const countdown = d => { const n = daysUntil(d); return n == null ? 'Sans date' : n === 0 ? 'C’est aujourd’hui' : n === 1 ? 'C’est demain' : `Dans ${n} jours`; };

function setup(c) {
  const f = form.id === c.id ? form : form = { id: c.id, date: c.examDate && c.examDate >= dayKey() ? c.examDate : c.kit?.date >= dayKey() ? c.kit.date : '', minutes: c.kit?.minutes || store.state.profile.minutes || 30, scope: c.kit?.scope || null }, ch = c.analysis.chapters.filter(x => x.notionIds.length), mins = MIN.includes(f.minutes) ? MIN : [...MIN, f.minutes].sort((a, b) => a - b);
  return html`<form class="kitform panel" data-submit="kit-make" data-id="${c.id}">${usable().length > 1 ? html`<label class="field">Cours<select id="kit-course" data-change="kit-course">${usable().map(x => html`<option value="${x.id}" ${raw(x === c ? 'selected' : '')}>${x.title}</option>`)}</select></label>` : ''}
    <label class="field">Date du contrôle<input type="date" id="kit-date" value="${f.date}" min="${dayKey()}"><small>Laisse vide si tu ne la connais pas encore.</small></label>
    <fieldset class="segs"><legend>Temps par jour</legend>${mins.map(m => html`<label><input type="radio" name="kit-min" value="${m}" ${raw(m === f.minutes ? 'checked' : '')}><span>${m} min</span></label>`)}</fieldset>
    ${ch.length > 1 ? html`<fieldset class="chaps"><legend>Chapitres au programme</legend><div class="chips">${ch.map(x => html`<label class="chip"><input type="checkbox" name="kit-ch" value="${x.id}" ${raw(!f.scope || f.scope.includes(x.id) ? 'checked' : '')}>${x.title}</label>`)}</div></fieldset>` : ''}
    <button class="btn main big">${icon('spark')}Préparer mon contrôle</button></form>`;
}
// L'équipe au travail : chaque ligne se remplit quand l'assistant a vraiment fini.
const crew = steps => html`<ol class="crew">${TEAM.map((a, i) => { const s = steps[i]; return html`<li class="${s ? s.failed ? 'ko' : 'ok' : ''}" data-i="${i}"><i class="tile">${icon(ICON[a.id])}</i><div><b>${a.name}</b><p>${s ? s.say : a.does}</p></div></li>`; })}</ol>`;
const KIND = { notion: 'bulb', rappel: 'cards', revision: 'cards', examen: 'timer' };
const rows = d => { const l = []; for (const i of d.items) { if (i.kind === 'notion') l.push([i.kind, i.title]); else if (i.kind === 'rappel') l.push([i.kind, i.titles.length > 2 ? `Rappel de ${i.titles.length} notions` : `Rappel : ${i.titles.join(', ')}`]); else if (i.kind === 'revision') l.push([i.kind, i.title]); else l.push([i.kind, 'Examen blanc']); } return l; };
const dayCard = (d, i, n) => { const l = rows(d); return html`<li class="${i === 0 ? 'now' : ''} ${d.items.some(x => x.kind === 'examen') ? 'mock' : ''} ${l.length ? '' : 'souffle'}"><header><b>${i === 0 ? 'Aujourd’hui' : i === 1 ? 'Demain' : fmtDate(d.t, { weekday: 'long' })}</b><small>${fmtDate(d.t, { day: 'numeric', month: 'short' })}</small></header>${l.length ? html`<ul>${l.slice(0, 4).map(([k, t]) => html`<li class="${k}">${icon(KIND[k], 17)}<span>${t}</span></li>`)}${l.length > 4 ? html`<li class="more">et ${plural(l.length - 4, 'autre')}</li>` : ''}</ul><footer>${d.minutes} min</footer>` : html`<p>${n - 1 === i ? 'Relis l’essentiel, prépare tes affaires, couche-toi tôt.' : 'Rien de prévu : souffle.'}</p>`}</li>`; };

function result(c, k) {
  const have = known(c), p = kitPlan(c), ex = daysUntil(k.date), byId = new Map(c.analysis.notions.map(n => [n.id, n])), all = c.analysis.notions.filter(n => !k.scope || k.scope.includes(n.chapterId)), st = all.map(n => store.info(n).status), by = Object.fromEntries(['maitrisee', 'encours', 'oubliee', 'fragile', 'nouvelle'].map(x => [x, st.filter(y => y === x).length])), good = by.maitrisee + by.encours, today = p.days[0], must = k.must.filter(m => have.has(m.id)), old = k.mark && k.mark !== mark(c), doubts = [...k.steps.filter(s => s.id !== 'planning').flatMap(s => s.doubts), ...(p.late.length ? [`${k.minutes} minutes par jour ne suffisent pas pour tout voir : il resterait ${p.late.slice(0, 4).map(n => n.title).join(', ')}${p.late.length > 4 ? '…' : ''}.${p.enough ? ` Avec ${p.enough} minutes, tout tient.` : ' Commence par le début : c’est rangé par importance.'}`] : [])], work = today?.items.length;
  return html`<section class="hero kit">${trail(Math.min(7, Math.max(2, ex || 5)))}<div><h2>${countdown(k.date)}</h2><p>${k.date ? html`<span>${cap(fmtDate(parseDay(k.date)))}.</span> ` : ''}<span>${good} notion${good > 1 ? 's' : ''} sur ${all.length} en bonne voie.</span> <span>${work ? `Aujourd’hui : ${today.minutes} minutes.` : ex === 0 ? 'Relis l’essentiel, puis réponds à quelques questions.' : 'Rien d’obligatoire aujourd’hui.'}</span></p><div class="kbar">${bar(by, all.length)}</div><div class="row wrap">${ex === 0 ? '' : html`<button class="btn sun" data-act="kit-go" data-id="${c.id}">${icon('play')}${work ? 'Commencer la séance' : 'Prendre de l’avance'}</button>`}${k.qs.length ? html`<button class="btn ${ex === 0 ? 'sun' : 'ghost'}" data-act="kit-quiz" data-id="${c.id}">M’entraîner</button>` : ''}<button class="btn ghost" data-act="kit-mock" data-id="${c.id}">Examen blanc</button></div></div></section>
  ${old ? html`<p class="note">Tes sources ont changé depuis cette préparation. <button class="link" data-act="kit-redo" data-id="${c.id}">La refaire</button></p>` : ''}
  ${ex === 0 ? '' : html`<h2>Jour par jour</h2><ol class="jours" tabindex="0" aria-label="Le plan, jour par jour">${p.days.slice(0, 21).map((d, i, l) => dayCard(d, i, k.date && l.length === ex ? l.length : -1))}${k.date && p.days.length <= 21 ? html`<li class="end">${icon('flag', 30)}<b>Contrôle</b><small>${fmtDate(parseDay(k.date), { weekday: 'long', day: 'numeric', month: 'long' })}</small></li>` : ''}</ol><p class="small">Le plan suit tes réponses : une notion sue disparaît, une notion ratée revient. Les rappels à venir sont une prévision.</p>`}
  <div class="kcols">${must.length ? html`<section><h2>À savoir</h2><p class="small">Dis chaque définition dans ta tête, puis ouvre pour vérifier.</p><div class="must">${must.map(m => html`<details><summary><b>${m.title}</b>${m.id === k.key ? html`<em>La clé du chapitre</em>` : ''}${pill(store.info(byId.get(m.id)).status)}</summary><p>${m.text}</p><p class="small">${sourceLink(m.src, 'Voir le passage')} <a href="#notion--${m.id}">Ouvrir la notion</a></p></details>`)}</div></section>` : ''}
  <section>${k.ess.length ? html`<h2>L’essentiel du cours</h2><ol class="ess panel">${k.ess.map(e => html`<li>${e.text} ${sourceLink(e.src, 'Passage')}</li>`)}</ol>` : ''}${doubts.length ? html`<h2>À vérifier</h2><ul class="doubts">${doubts.map(d => html`<li>${icon('info', 20)}<span>${d}</span></li>`)}</ul>` : ''}</section></div>
  <details class="more made"><summary>Comment ce plan a été fait</summary>${crew(k.steps)}<p class="small">Fait sur ton appareil en ${(k.steps.reduce((a, s) => a + s.ms, 0) / 1000).toLocaleString(L.tag, { maximumFractionDigits: 2 })} seconde, sans IA en ligne : rien n’a été envoyé.</p>${k.out.length ? html`<h3>Retiré par la vérification</h3><ul class="plain">${k.out.map(o => html`<li>${o.what} <small>${o.why}</small></li>`)}</ul>` : ''}</details>
  <div class="row wrap"><button class="btn" data-act="kit-redo" data-id="${c.id}">Changer la date ou le temps</button><button class="btn" data-act="kit-stop" data-id="${c.id}">Arrêter cette préparation</button></div>`;
}
views.preparer = { nav: 'reviser', wide: true,
  render(id) {
    const cs = usable(); if (!cs.length) return html`<a class="up" href="#reviser">${icon('back')}Réviser</a><h1 tabindex="-1">Préparer un contrôle</h1>${noCourse()}`;
    const c = cs.find(x => x.id === id) || kits()[0] || cs[0], k = kitOf(c), busy = run?.id === c.id, others = kits().filter(x => x !== c);
    const head = html`<a class="up" href="#${id ? `c--${c.id}` : 'reviser'}">${icon('back')}${id ? 'Le cours' : 'Réviser'}</a>`;
    if (busy) return html`${head}<h1 tabindex="-1">Je prépare ton contrôle</h1><p class="lead">« ${c.title} »</p>${crew(run.steps)}<p class="small" role="status" id="kit-live"></p>`;
    if (k && !form.redo) return html`${head}<h1 tabindex="-1">${c.title}</h1>${result(c, k)}${others.length ? html`<h2>Tes autres contrôles</h2><ul class="rows">${others.map(x => html`<li><a href="#preparer--${x.id}" data-s="reviser"><i class="tile lg">${icon('flag')}</i><span><b>${x.title}</b><small>${countdown(x.kit.date)}</small></span></a></li>`)}</ul>` : ''}`;
    return html`${head}<h1 tabindex="-1">Préparer un contrôle</h1><p class="lead">Donne la date et ton temps. Je relis ton cours, je choisis l’essentiel, j’écris les questions et je répartis tout jour par jour.</p><div class="kset">${setup(c)}<div class="kside">${covArt(c)}${crew([])}</div></div>`;
  } };
const read = f => { form = { id: f.dataset.id, date: $('#kit-date', f)?.value || '', minutes: +($('[name=kit-min]:checked', f)?.value || 30), scope: null, redo: form.redo }; const ch = $$('[name=kit-ch]', f), on = ch.filter(x => x.checked).map(x => x.value); if (ch.length && on.length < ch.length) form.scope = on; return { some: !ch.length || on.length > 0 }; };
actions['kit-course'] = el => { form = {}; go('preparer--' + el.value); };
actions['kit-redo'] = el => { form = { redo: true }; render(true); $('#view h1')?.focus?.({ preventScroll: true }); window.scrollTo(0, 0); };
actions['kit-make'] = async f => {
  const c = store.state.courses[f.dataset.id], { some } = read(f); if (!some) return toast('Choisis au moins un chapitre.'); if (form.date && form.date < dayKey()) return toast('Cette date est déjà passée.'); if (run) return;
  const k = { date: form.date || null, minutes: form.minutes, scope: form.scope }, mine = run = { id: c.id, steps: [] }; render(true); window.scrollTo(0, 0);
  // Une image dessinée entre deux assistants, jamais d'attente ajoutée. Onglet caché : on continue sans attendre l'écran.
  const breathe = () => new Promise(ok => { const t = setTimeout(ok, 60); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); ok(); })); });
  const tell = (i, { state, step }) => { if (step) mine.steps[i] = step; const li = $(`.crew [data-i="${i}"]`); if (!li) return; li.className = state === 'go' ? 'go' : step.failed ? 'ko' : 'ok'; if (step) { $('p', li).textContent = step.say; play($('.tile', li), [{ scale: '.8' }, { scale: '1' }], { d: 'move', ease: 'spring' }); $('#kit-live').textContent = `${TEAM[i].name} : ${step.say}`; } };
  const r = await prepare(input(c, k), { tell, breathe, stopped: () => run !== mine || !store.state.courses[c.id] }); if (run === mine) run = null; if (!r) return;
  if (!r.ok) { render(true); return toast(r.steps.at(-1).say + ' Ajoute un document ou choisis d’autres chapitres.'); }
  for (const card of r.fresh) store.state.cards[card.id] = card; const { ok, fresh, ...kit } = r; Object.assign(c, { kit: { ...kit, mark: mark(c) }, updatedAt: Date.now() }); store.state.profile.minutes = k.minutes;
  // La date vit au même endroit que les autres contrôles : l'agenda et la séance du jour la suivent.
  if (k.date) { const t = tasks.all().find(t => t.id === c.examTask) || tasks.all().find(t => t.courseId === c.id && t.type === 'controle' && !t.done && t.date >= dayKey()); tasks.save({ ...(t ? { id: t.id } : { type: 'controle', title: `Contrôle : ${c.title}`, subject: c.subject || '' }), courseId: c.id, date: k.date }); }
  store.changed(); form = {}; signal('kit'); if (location.hash.startsWith('#preparer')) { if (location.hash !== `#preparer--${c.id}`) return go('preparer--' + c.id); render(); cascade($$('.jours>li')); } else toast('Ton contrôle est préparé', () => go('preparer--' + c.id), 'Voir');
};
actions['kit-stop'] = el => { const c = store.state.courses[el.dataset.id], k = c.kit; delete c.kit; c.updatedAt = Date.now(); store.changed(); form = {}; render(); toast('Préparation arrêtée. Tes cartes et ta progression restent.', () => { c.kit = k; c.updatedAt = Date.now(); store.changed(); go('preparer--' + c.id); render(true); }); };
actions['kit-go'] = el => { const c = store.state.courses[el.dataset.id], days = kitPlan(c).days, d = days.find(d => d.items.some(i => i.kind !== 'examen')); if (!d) return actions['kit-quiz'](el); beginPlan(c, d.items); };
// La première fois, les questions déjà vérifiées. Ensuite, de nouvelles, vérifiées de la même façon.
actions['kit-quiz'] = el => { const c = store.state.courses[el.dataset.id], k = c.kit, qs = k.used ? again(input(c, k)) : k.qs; k.used = true; store.changed(); if (!qs.length) return toast('Ce cours est trop court pour en tirer des questions.'); launch({ c, qs, timed: false }); };
actions['kit-mock'] = el => { const c = store.state.courses[el.dataset.id], qs = again(input(c, c.kit)); if (qs.length < 2) return toast('Ce cours est trop court pour un examen.'); launch({ c, qs, timed: true }); };
