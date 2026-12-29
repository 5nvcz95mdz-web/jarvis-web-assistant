// La corbeille des cours. Supprimer un cours l'y range avec ses cartes, ses réponses et ses créations ; il en ressort entier pendant trente jours.
import * as store from './store.js';
import { DAY } from './util.js';
export const KEEP = 30;

const pickBy = (o, f) => Object.fromEntries(Object.entries(o).filter(([k, v]) => f(v, k)));
const idsOf = (list, id) => Object.values(list).filter(x => x.courseId === id).map(x => x.id);

function collect(id) {
  const s = store.state, course = s.courses[id], ns = new Set([...course.analysis.notions, ...(course.own || [])].map(n => n.id)), mine = x => x.courseId === id, known = (_, k) => ns.has(k);
  return { id, t: Date.now(), title: course.title, course, cards: pickBy(s.cards, mine), plates: pickBy(s.plates, mine), episodes: pickBy(s.episodes, mine), chats: pickBy(s.chats, (_, k) => k === id || k.startsWith(id + ':')),
    evidence: s.evidence.filter(e => ns.has(e.notionId)), exams: s.exams.filter(mine), taught: pickBy(s.taught, known), marks: pickBy(s.marks, known), links: { notebooks: idsOf(s.notebooks, id), banks: idsOf(s.banks, id), tasks: idsOf(s.tasks, id) } };
}
export function discard(id) { const bag = structuredClone(collect(id)); store.removeCourse(id); store.state.bin[id] = bag; store.changed(); return bag; }
export const all = () => Object.values(store.state.bin).sort((a, b) => b.t - a.t);
export const left = (b, now = Date.now()) => Math.max(0, KEEP - Math.floor((now - b.t) / DAY));

export function restore(id) {
  const s = store.state, b = s.bin[id]; if (!b) return null; const now = Date.now(), fresh = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { ...v, updatedAt: now }]));
  delete s.bin[id]; for (const k of [id, ...Object.keys(b.plates), ...Object.keys(b.episodes)]) delete s.gone[k];
  s.courses[id] = { ...b.course, updatedAt: now }; Object.assign(s.cards, b.cards); Object.assign(s.plates, fresh(b.plates)); Object.assign(s.episodes, fresh(b.episodes)); Object.assign(s.chats, b.chats); Object.assign(s.taught, b.taught); Object.assign(s.marks, b.marks);
  const seen = new Set(s.evidence.map(e => e.t + e.notionId + e.dim)); s.evidence = [...s.evidence, ...b.evidence.filter(e => !seen.has(e.t + e.notionId + e.dim))].sort((x, y) => x.t - y.t);
  s.exams = [...s.exams, ...b.exams.filter(e => !s.exams.some(x => x.id === e.id))].sort((x, y) => x.t - y.t);
  // Les cahiers, sujets et devoirs retrouvent leur cours, sauf ceux qui en ont changé entre-temps.
  for (const k of ['notebooks', 'banks', 'tasks']) for (const i of b.links[k]) if (s[k][i] && !s[k][i].courseId) s[k][i].courseId = id;
  store.changed(); return s.courses[id];
}
// Pour de bon. Les images et les sons qui ne servent plus nulle part partent au prochain ménage (notes.sweep).
export function drop(id) { if (!store.state.bin[id]) return; delete store.state.bin[id]; store.forget('bin:' + id); store.changed(); }
export const filesOf = b => [...Object.values(b.cards), ...Object.values(b.plates)].map(x => x.image).concat(Object.values(b.episodes).map(e => e.audio)).filter(Boolean);
export const purge = (now = Date.now()) => { for (const b of all()) if (now - b.t > KEEP * DAY) drop(b.id); };
