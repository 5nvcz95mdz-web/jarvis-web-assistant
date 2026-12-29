// État de l'application et règles de mise à jour. L'interface n'écrit jamais directement dans la base.
import * as db from './db.js';
import { uid, DAY, startOfDay, dayKey } from './util.js';
import { analyze } from '../document/analyze.js';
import { makeCards } from '../learning/cards.js';
import { mastery } from '../pedagogy/mastery.js';
import { recordOutcome } from '../pedagogy/selector.js';
import { schedule, recall, GRADE, isNew } from '../planning/memory.js';
import { plan } from '../planning/planner.js';
import { bandOf } from './levels.js';
import { strip } from './text.js';
export const VERSION = 2;
export const blank = () => ({
  v: VERSION,
  profile: { level: null, minutes: 30, fatigue: 0, fatigueDay: null, theme: 'auto', big: false, spaced: false, solid: false, voice: null, rate: 1, tips: [], start: 'on', clock: null, mode: 'simple' },
  courses: {}, cards: {}, evidence: [], sessions: [], stats: {}, taught: {}, exams: [], chats: {}, practice: {},
  // Learning OS 3 : cahiers, organisation, concentration
  folders: {}, notebooks: {}, tasks: {}, lessons: {}, subjects: {}, gone: {}, plates: {}, banks: {}, episodes: {}, marks: {}, bin: {},
  focus: { work: 25, short: 5, long: 15, every: 4, auto: false, sound: true, notify: false, ambient: 'aucun', goal: 50 }, focusLog: [], timer: null,
  board: null, ink: null, ai: null, tour: null, device: null, lastBackup: null, startedAt: null,
});
export let state = blank();
const subs = new Set(); export const onChange = f => { subs.add(f); return () => subs.delete(f); };
let timer = null, last = 0, saving = Promise.resolve(), rev = 0, writing = 0; const reloads = new Set();
export const onReload = f => reloads.add(f);
export const pending = () => timer !== null;
export const unsaved = () => timer === null && !writing ? [] : [['state', { state, rev }]];
export const flush = () => {
  clearTimeout(timer); timer = null; writing++; last = Date.now(); // tout de suite si rien n'a été écrit depuis un quart de seconde, sinon au bout de ce délai
  return saving = saving.then(async () => {
    const r = await db.commit('state', structuredClone(state), rev, other => { mergeState(migrate(other)); return structuredClone(state); });
    if (r) { rev = r.rev; if (r.merged) { memo.clear(); reloads.forEach(f => f()); } }
  }).finally(() => { writing--; });
};
export function changed() { memo.clear(); subs.forEach(f => f()); if (timer === null) timer = setTimeout(flush, Math.max(0, last + 250 - Date.now())); }
export function migrate(s) {
  const b = blank(), out = { ...b, ...s, profile: { ...b.profile, ...s?.profile }, focus: { ...b.focus, ...s?.focus }, v: VERSION };
  // Le menu simple est pour les nouveaux : celui qui avait déjà ses habitudes garde le menu complet.
  if (s?.profile?.level && !s.profile.mode) out.profile.mode = 'complet';
  for (const k of ['folders', 'notebooks', 'tasks', 'lessons', 'subjects', 'gone', 'plates', 'banks', 'episodes', 'marks', 'bin']) out[k] ||= {};
  // Jusqu'à la 3.1, une tâche créée par le formulaire était rangée sans identifiant : la suivante l'écrasait et on ne pouvait pas la cocher.
  for (const [k, t] of Object.entries(out.tasks)) if (!t.id || t.id !== k) { delete out.tasks[k]; t.id = 't' + (t.createdAt || 0).toString(36) + 'r'; out.tasks[t.id] = t; const c = out.courses[t.courseId]; if (c && (t.type === 'controle' || t.type === 'examen') && c.examDate === t.date) c.examTask = t.id; }
  return out;
}
export async function load() {
  const s = await db.get('state');
  // Avant la première ouverture avec le nouveau format, on garde une copie intacte de l'ancien.
  if (s && (s.v || 1) < VERSION) await db.set('state-v' + (s.v || 1), s);
  if (s) state = migrate(s); rev = await db.get('state-rev') || 0;
  const late = (await db.deposits('state'))['']; if (late?.state) { state = migrate(late.state); rev = late.rev; await flush(); await db.settled('state'); } // fermeture en plein travail
  state.device ||= uid('a'); state.startedAt ||= Date.now();
  if (state.profile.fatigueDay !== startOfDay()) state.profile.fatigue = 0; return state;
}
// Au retour sur l'application : reprend ce qu'un autre onglet a enregistré.
export async function refresh() {
  if (timer) return flush(); const r = await db.get('state-rev') || 0; if (r === rev) return;
  const s = await db.get('state'); if (!s || timer) return; state = migrate(s); rev = r; memo.clear(); reloads.forEach(f => f());
}
export const forget = id => { state.gone[id] = Date.now(); };

const memo = new Map();
export function info(n, now = Date.now()) {
  if (memo.has(n.id)) return memo.get(n.id);
  const ev = state.evidence.filter(e => e.notionId === n.id), cards = Object.values(state.cards).filter(c => c.notionId === n.id && !isNew(c));
  const r = cards.length ? cards.reduce((a, c) => a + recall(c, now), 0) / cards.length : null, m = mastery(ev, now, r);
  m.last = ev.length ? Math.max(...ev.map(e => e.t)) : 0; m.retr = r; m.cards = cards.length;
  // Ce que l'élève dit de lui-même compte jusqu'à sa prochaine réponse, et ne vaut jamais « maîtrisée ».
  const k = state.marks[n.id]; if (k && k.t >= m.last) { m.said = k.v; if (k.v === 'su' && m.status !== 'maitrisee') { m.status = 'encours'; m.score = Math.max(m.score, .75); } if (k.v === 'revoir') { m.status = 'fragile'; m.score = Math.min(m.score, .2); } } memo.set(n.id, m); return m;
}
export const mark = (id, v) => { if (v) state.marks[id] = { v, t: Date.now() }; else delete state.marks[id]; changed(); };
// Oublier les réponses données sur une notion. L'heure est gardée, pour qu'une sauvegarde plus ancienne ne les ramène pas.
export function unlearn(id) { const old = { ev: state.evidence.filter(e => e.notionId === id), taught: state.taught[id], mark: state.marks[id] }, k = 'su:' + id; state.evidence = state.evidence.filter(e => e.notionId !== id); delete state.taught[id]; delete state.marks[id]; state.gone[k] = Date.now(); changed(); return () => { delete state.gone[k]; state.evidence = [...state.evidence, ...old.ev].sort((a, b) => a.t - b.t); if (old.taught) state.taught[id] ||= old.taught; if (old.mark) state.marks[id] ||= old.mark; changed(); }; }
export const courses = () => Object.values(state.courses).sort((a, b) => b.createdAt - a.createdAt);
export const courseCards = id => Object.values(state.cards).filter(c => c.courseId === id);
export const notionOf = id => { for (const c of Object.values(state.courses)) { const n = c.analysis.notions.find(n => n.id === id) || c.own?.find(n => n.id === id); if (n) return { c, n }; } return null; };
export const blockOf = src => { for (const c of Object.values(state.courses)) for (const d of c.docs) if (d.id === src?.doc) { const b = d.blocks.find(b => b.id === src.block); if (b) return { c, d, b }; } return null; };

// Ajoute un document et refait l'analyse. Les notions déjà connues gardent leur identifiant, donc leur historique.
export function rebuild(course) {
  const old = course.analysis?.notions || [], a = analyze(course.docs, course), map = {};
  for (const n of a.notions) { const o = old.find(x => x.k === n.k); if (o) map[n.id] = o.id; }
  const re = i => map[i] || i;
  for (const n of a.notions) { n.id = re(n.id); n.prereq = n.prereq.map(re); n.related = n.related.map(re); }
  for (const r of a.relations) { r.a = re(r.a); r.b = re(r.b); }
  for (const c of a.chapters) c.notionIds = c.notionIds.map(re);
  course.analysis = a;
  const have = new Map(courseCards(course.id).map(c => [strip(c.front), c])), fresh = makeCards(course), keep = new Set();
  for (const c of fresh) { if (course.skip?.includes(strip(c.front))) continue; const o = have.get(strip(c.front)); if (o) { keep.add(o.id); if (!o.edited) { o.back = c.back; o.src = c.src; } } else state.cards[c.id] = c; }
  // On ne supprime que les cartes automatiques jamais étudiées qui ne correspondent plus au cours.
  for (const o of have.values()) if (!keep.has(o.id) && o.origin === 'cours' && !o.edited && isNew(o)) delete state.cards[o.id];
}
export function addCourse({ title, subject = '', level, examDate = null, docs, kind = 'cours' }) {
  const c = { id: uid('c'), title, subject, level: level || state.profile.level, examDate, docs, kind, createdAt: Date.now() };
  rebuild(c); state.courses[c.id] = c; changed(); return c;
}
// Le texte lu peut être corrigé : les fiches, les cartes et les questions sont refaites, l'historique reste.
export function editText(id, change) { const c = state.courses[id]; for (const d of c.docs) for (const b of d.blocks) { const t = change(b, d); if (t != null && t !== b.text) b.text = t; } for (const d of c.docs) d.blocks = d.blocks.filter(b => b.text.trim() || b.type === 'table'); rebuild(c); memo.clear(); changed(); return c; }
export function addDocs(id, docs) { const c = state.courses[id]; c.docs.push(...docs); rebuild(c); changed(); return c; }
export function removeCourse(id) { forget(id); const ids = new Set([...state.courses[id].analysis.notions, ...(state.courses[id].own || [])].map(n => n.id)); delete state.courses[id]; for (const k of Object.keys(state.chats)) if (k === id || k.startsWith(id + ':')) delete state.chats[k]; for (const c of Object.values(state.cards)) if (c.courseId === id) delete state.cards[c.id]; for (const p of Object.values(state.plates)) if (p.courseId === id) { forget(p.id); delete state.plates[p.id]; } for (const e of Object.values(state.episodes)) if (e.courseId === id) { forget(e.id); delete state.episodes[e.id]; } for (const n of [...Object.values(state.notebooks), ...Object.values(state.banks)]) if (n.courseId === id) n.courseId = null; for (const t of Object.values(state.tasks)) if (t.courseId === id) t.courseId = null; state.evidence = state.evidence.filter(e => !ids.has(e.notionId)); state.exams = state.exams.filter(e => e.courseId !== id); changed(); }

// Toute réponse passe ici : trace, maîtrise et efficacité différée de la méthode qui avait servi à apprendre.
export function record({ notionId, dim, ok, conf = null, hints = 0, ms = 0, skill = null, cause = null, difficulty = 2, t = Date.now(), source = '' }) {
  const prev = state.evidence.filter(e => e.notionId === notionId), last = prev.length ? Math.max(...prev.map(e => e.t)) : null, gap = last ? t - last : 0;
  state.evidence.push({ t, notionId, dim, ok, conf, hints, ms, gap, skill, cause: cause?.id || null, with: cause?.with, difficulty, source });
  const tg = state.taught[notionId];
  if (tg && !tg.measured && t - tg.t >= .75 * DAY && dim !== 'reconnaissance') { const f = notionOf(notionId); if (f) recordOutcome(state.stats, tg.skill, f.n.nature, ok); tg.measured = true; }
  if (state.evidence.length > 20000) state.evidence.splice(0, 2000);
  changed(); return { gap };
}
export function taught(notionId, skill) { const tg = state.taught[notionId]; state.taught[notionId] = { skill, t: Date.now(), measured: false, recent: [...(tg?.recent || []), skill].slice(-4) }; changed(); }
export function gradeCard(card, grade, o = {}) {
  const c = state.cards[card.id], course = state.courses[c.courseId], now = Date.now();
  c.fsrs = schedule(c, GRADE[grade], now, { retention: bandOf(course.level).retention, exam: course.examDate });
  record({ notionId: c.notionId, dim: c.dim || 'rappel', ok: grade === 'again' ? 0 : grade === 'hard' ? .5 : 1, skill: 'memorisation', source: 'carte', ...o }); return c;
}
export function today(horizon = 14) {
  const recent = Object.fromEntries(Object.entries(state.taught).map(([k, v]) => [k, v.recent || []]));
  // Un contrôle préparé et pas encore passé fixe l'ordre des notions de son cours.
  const focus = Object.fromEntries(courses().filter(c => c.kit?.order?.length && (c.examDate == null || c.examDate >= dayKey())).map(c => [c.id, c.kit.order]));
  return plan({ courses: courses().filter(c => c.kind !== 'lecture'), cards: Object.values(state.cards), info, profile: state.profile, stats: state.stats, recent, horizon, focus });
}

// Fusion de deux états (autre onglet, autre appareil). Rien n'est effacé, sauf ce qui a été supprimé volontairement (state.gone).
const newer = (mine, theirs, k) => !mine || (theirs[k] || 0) > (mine[k] || 0);
export function mergeState(o) {
  const gone = state.gone = { ...o.gone, ...state.gone }, alive = (id, t = 0) => !gone[id] || gone[id] < t;
  for (const [id, c] of Object.entries(o.courses)) if (alive(id) && (!state.courses[id] || c.docs.length > state.courses[id].docs.length || (c.docs.length === state.courses[id].docs.length && newer(state.courses[id], c, 'updatedAt')))) state.courses[id] = c;
  for (const [id, c] of Object.entries(o.cards)) if (alive(id) && alive(c.courseId)) { const m = state.cards[id]; if (!m || (c.fsrs?.last_review || 0) > (m.fsrs?.last_review || 0)) state.cards[id] = c; }
  const union = (list, extra, key) => { const seen = new Set(list.map(key)); return [...list, ...extra.filter(x => !seen.has(key(x)))]; };
  state.evidence = union(state.evidence, o.evidence, e => e.t + e.notionId + e.dim).filter(e => !(gone['su:' + e.notionId] >= e.t)).sort((a, b) => a.t - b.t);
  state.exams = union(state.exams, o.exams, e => e.id); state.sessions = union(state.sessions, o.sessions, s => s.t); state.focusLog = union(state.focusLog, o.focusLog || [], f => f.t).sort((a, b) => a.t - b.t);
  for (const [id, t] of Object.entries(o.taught)) if (newer(state.taught[id], t, 't')) state.taught[id] = t;
  for (const [id, m] of Object.entries(o.marks || {})) if (!(gone['su:' + id] >= m.t) && newer(state.marks[id], m, 't')) state.marks[id] = m;
  for (const [id, h] of Object.entries(o.practice)) if ((h?.length || 0) > (state.practice[id]?.length || 0)) state.practice[id] = h;
  for (const [id, h] of Object.entries(o.chats)) if ((h?.messages?.length || 0) > (state.chats[id]?.messages?.length || 0)) state.chats[id] = h;
  for (const k of ['folders', 'tasks', 'lessons', 'plates', 'banks', 'episodes']) for (const [id, x] of Object.entries(o[k] || {})) if (alive(id, x.updatedAt) && newer(state[k][id], x, 'updatedAt')) state[k][id] = x;
  for (const [n, x] of Object.entries(o.subjects)) state.subjects[n] ??= x;
  for (const [id, x] of Object.entries(o.notebooks)) {
    if (!alive(id, x.updatedAt)) continue; const m = state.notebooks[id]; if (!m) { state.notebooks[id] = x; continue; }
    const [a, b] = newer(m, x, 'updatedAt') ? [x, m] : [m, x], bin = a.bin || [], have = new Set([...a.pages, ...bin].map(p => p.id)), pages = [...a.pages, ...b.pages.filter(p => !have.has(p.id))].filter(p => !gone[p.id]), kept = new Set(pages.map(p => p.id));
    const recs = union((a.recs || []), b.recs || [], r => r.id).filter(r => !gone[r.id]).map(r => { const o = (b.recs || []).find(x => x.id === r.id); const full = x => (x.file ? 1e9 : 0) + x.marks.length * 1e5 + x.dur; return o && full(o) > full(r) ? o : r; });
    state.notebooks[id] = { ...a, ...(recs.length || a.recs ? { recs } : {}), pages, bin: [...bin, ...(b.bin || []).filter(p => !have.has(p.id))].filter(p => !gone[p.id] && !kept.has(p.id)) };
  }
  for (const id of Object.keys(gone)) for (const k of ['courses', 'cards', 'tasks', 'lessons', 'folders', 'notebooks', 'plates', 'banks', 'episodes']) if (state[k][id] && !alive(id, state[k][id].updatedAt)) delete state[k][id];
  for (const [id, b] of Object.entries(o.bin || {})) if (!state.courses[id] && !gone['bin:' + id]) state.bin[id] ??= b;
  state.tour ||= o.tour || null; if (!state.profile.level && o.profile.level) state.profile = { ...o.profile };
}
export function merge(o) { mergeState(o); changed(); }
export async function wipeAll() { clearTimeout(timer); timer = null; await saving; await db.wipe(); state = blank(); rev = 0; state.device = uid('a'); state.startedAt = Date.now(); memo.clear(); subs.forEach(f => f()); }
