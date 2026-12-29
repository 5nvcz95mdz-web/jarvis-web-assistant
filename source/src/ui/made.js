// « Tes créations » : l'historique du Studio. La liste se lit dans ce qui existe vraiment (épisodes, séries de questions, contrôles, fiches gardées) ; chaque ligne s'ouvre, se refait, se supprime, et la suppression s'annule.
import { L } from '../core/locale.js'; import { html, icon, plural, toast, fmtDate } from './dom.js';
import { actions } from './registry.js';
import * as store from '../core/store.js';
import * as ep from '../learning/episodes.js';
import { FORMATS } from '../learning/podcast.js';
import { buildExam } from '../learning/exam.js';
import { bandOf } from '../core/levels.js';
import { uid, DAY, startOfDay } from '../core/util.js';
import { keptBook } from './keep.js';
import { countdown } from './prepare.js';
import { menu, ask } from './overlay.js';
import { launch } from './exam.js';
import { render, go } from './app.js';

const mark = s => (Math.round(s * 200) / 10).toLocaleString(L.tag), fmt = id => FORMATS.find(f => f.id === id) || FORMATS[0];
const day = t => { const d = Math.round((startOfDay() - startOfDay(t)) / DAY); return d <= 0 ? 'aujourd’hui' : d === 1 ? 'hier' : d < 7 ? `il y a ${d} jours` : `le ${fmtDate(t, { day: 'numeric', month: 'long' })}`; };
const LIST = {
  episode: cid => ep.all(cid).map(e => ({ id: e.id, cid: e.courseId, t: e.createdAt, icon: fmt(e.format).icon, title: e.title, sub: `Podcast, ${ep.about(e)} min`, href: `episode--${e.id}` })),
  serie: cid => store.state.exams.filter(e => (!cid || e.courseId === cid) && store.state.courses[e.courseId]).map(e => ({ id: e.id, cid: e.courseId, t: e.t, icon: e.timed ? 'timer' : 'check', title: e.name || e.title || (e.timed ? 'Examen blanc' : 'Série de questions'), sub: `${plural(e.qs.length, 'question')}, ${mark(e.score)} sur 20`, href: `resultat--${e.id}` })),
  controle: cid => store.courses().filter(c => c.kit && (!cid || c.id === cid)).map(c => ({ id: c.id, cid: c.id, t: c.kit.t, icon: 'flag', title: 'Préparation du contrôle', sub: countdown(c.kit.date), href: `preparer--${c.id}` })),
  fiche: cid => store.courses().filter(c => !cid || c.id === cid).flatMap(c => { const nb = keptBook(c.id); return nb && !nb.deletedAt ? nb.pages.filter(p => p.title).map(p => ({ id: p.id, cid: c.id, t: p.t || nb.createdAt || nb.updatedAt || 0, icon: 'notebook', title: p.title, sub: 'Dans ton cahier de fiches', href: `cahier--${nb.id}--${p.id}` })) : []; }),
};
export const made = (cid = null) => Object.entries(LIST).flatMap(([kind, f]) => f(cid).map(x => ({ ...x, kind }))).sort((a, b) => b.t - a.t);
const row = x => html`<li data-f="m${x.id}"><a href="#${x.href}"><i class="tile lg">${icon(x.icon)}</i><span><b>${x.title}</b><small>${x.sub}, ${day(x.t)}</small></span></a><button class="ib" data-act="made-more" data-k="${x.kind}" data-id="${x.id}" data-c="${x.cid}" aria-haspopup="menu" aria-label="Options : ${x.title}">${icon('more')}</button></li>`;
let whole = false;
export const shelfMade = (cid = null, max = 6) => { const l = made(cid); return l.length ? html`<section class="made2" aria-label="Tes créations"><h2>${cid ? 'Déjà créé' : 'Tes créations'}</h2><ul class="rows ${cid ? 'one' : ''}">${l.slice(0, whole ? 60 : max).map(row)}</ul>${l.length > max ? html`<button class="link" data-act="made-all" aria-expanded="${String(whole)}">${whole ? 'Voir moins' : `Tout voir (${l.length})`}</button>` : ''}</section>` : ''; };
actions['made-all'] = () => { whole = !whole; render(true); };

const fresh = q => ({ ...q, id: uid('q') }), series = id => store.state.exams.find(e => e.id === id);
const gone = (text, back) => { store.changed(); render(true); toast(text, () => { back(); store.changed(); render(true); }); };
const REMOVE = {
  episode: id => { const e = ep.remove(id); gone('Épisode supprimé', () => ep.putBack(e)); },
  serie: id => { const l = store.state.exams, i = l.findIndex(e => e.id === id), [e] = l.splice(i, 1); gone('Série supprimée. Tes réponses restent comptées.', () => l.splice(i, 0, e)); },
  controle: id => actions['kit-stop']({ dataset: { id } }),
};
const AGAIN = {
  episode: (id, c) => { const e = ep.get(id), n = ep.create(c, { format: e.format, minutes: e.minutes, detail: e.detail, chapterId: e.chapterId, weak: e.weak, docs: e.docs }); if (n) go('episode--' + n); else toast('Ce cours n’a plus assez de notions pour un épisode.'); },
  serie: (id, c) => { const e = series(id); launch({ c, qs: e.qs.map(r => fresh(r.q)), timed: !!e.timed }); },
  controle: (id, c) => { go('preparer--' + c.id); actions['kit-redo'](); },
};
actions['made-more'] = el => {
  const { k, id, c: cid } = el.dataset, c = store.state.courses[cid], x = made(cid).find(x => x.kind === k && x.id === id); if (!x || !c) return;
  menu(el, [{ t: 'Ouvrir', i: 'fwd', run: () => go(x.href) },
    k === 'serie' && { t: 'Refaire les mêmes questions', i: 'undo', run: () => AGAIN.serie(id, c) },
    k === 'serie' && { t: 'Nouvelles questions, mêmes notions', i: 'spark', run: () => { const e = series(id), ids = [...new Set(e.qs.map(r => r.q.notionId))], qs = buildExam(c, { count: e.qs.length, types: [...new Set(e.qs.map(r => r.q.type))].filter(t => t !== 'zone'), choices: bandOf(c.level).choices, notionIds: ids, cards: store.courseCards(c.id) }); if (!qs.length) return toast('Pas d’autre question possible sur ces notions.'); launch({ c, qs, timed: !!e.timed }); } },
    k === 'episode' && { t: 'Refaire un épisode pareil', i: 'undo', run: () => AGAIN.episode(id, c) }, k === 'controle' && { t: 'Refaire la préparation', i: 'undo', run: () => AGAIN.controle(id, c) },
    k !== 'controle' && k !== 'fiche' && { t: 'Renommer', i: 'edit', run: () => rename(k, id) },
    REMOVE[k] && null, REMOVE[k] && { t: k === 'controle' ? 'Arrêter la préparation' : 'Supprimer', i: 'trash', danger: true, run: () => REMOVE[k](id) }], x.title);
};
async function rename(k, id) { const o = k === 'episode' ? ep.get(id) : series(id), key = k === 'episode' ? 'title' : 'name', r = await ask({ title: 'Renommer', yes: 'Enregistrer', body: html`<label class="field">Nom<input name="t" maxlength="80" required value="${o[key] || o.title || ''}"></label>` }); if (!r?.t?.trim()) return; o[key] = r.t.trim(); o.updatedAt = Date.now(); store.changed(); render(true); }
