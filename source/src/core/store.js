// État de l'application et règles de mise à jour. L'interface n'écrit jamais directement dans la base.
import * as db from './db.js';
import { uid, DAY, startOfDay } from './util.js';
import { analyze } from '../document/analyze.js';
import { makeCards } from '../learning/cards.js';
import { mastery } from '../pedagogy/mastery.js';
import { recordOutcome } from '../pedagogy/selector.js';
import { schedule, recall, GRADE, isNew } from '../planning/memory.js';
import { plan } from '../planning/planner.js';
import { bandOf } from './levels.js';
import { strip } from './text.js';
export const VERSION = 1;
export const blank = () => ({ v: VERSION, profile: { level: null, minutes: 30, fatigue: 0, fatigueDay: null, theme: 'auto', big: false, spaced: false, voice: null, rate: 1 }, courses: {}, cards: {}, evidence: [], sessions: [], stats: {}, taught: {}, exams: [], chats: {}, practice: {} });
export let state = blank();
const subs = new Set(); export const onChange = f => { subs.add(f); return () => subs.delete(f); };
let timer = null, saving = Promise.resolve();
export const flush = () => { clearTimeout(timer); timer = null; const snap = structuredClone(state); return saving = saving.then(() => db.set('state', snap)); };
export function changed() { memo.clear(); subs.forEach(f => f()); clearTimeout(timer); timer = setTimeout(flush, 250); }
export function migrate(s) { const b = blank(); return { ...b, ...s, profile: { ...b.profile, ...s?.profile }, v: VERSION }; }
export async function load() { const s = await db.get('state'); if (s) state = migrate(s); if (state.profile.fatigueDay !== startOfDay()) state.profile.fatigue = 0; return state; }

const memo = new Map();
export function info(n, now = Date.now()) {
  if (memo.has(n.id)) return memo.get(n.id);
  const ev = state.evidence.filter(e => e.notionId === n.id), cards = Object.values(state.cards).filter(c => c.notionId === n.id && !isNew(c));
  const r = cards.length ? cards.reduce((a, c) => a + recall(c, now), 0) / cards.length : null, m = mastery(ev, now, r);
  m.last = ev.length ? Math.max(...ev.map(e => e.t)) : 0; m.retr = r; m.cards = cards.length; memo.set(n.id, m); return m;
}
export const courses = () => Object.values(state.courses).sort((a, b) => b.createdAt - a.createdAt);
export const courseCards = id => Object.values(state.cards).filter(c => c.courseId === id);
export const notionOf = id => { for (const c of Object.values(state.courses)) { const n = c.analysis.notions.find(n => n.id === id); if (n) return { c, n }; } return null; };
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
  for (const c of fresh) { const o = have.get(strip(c.front)); if (o) { keep.add(o.id); if (!o.edited) { o.back = c.back; o.src = c.src; } } else state.cards[c.id] = c; }
  // On ne supprime que les cartes automatiques jamais étudiées qui ne correspondent plus au cours.
  for (const o of have.values()) if (!keep.has(o.id) && o.origin === 'cours' && !o.edited && isNew(o)) delete state.cards[o.id];
}
export function addCourse({ title, subject = '', level, examDate = null, docs, kind = 'cours' }) {
  const c = { id: uid('c'), title, subject, level: level || state.profile.level, examDate, docs, kind, createdAt: Date.now() };
  rebuild(c); state.courses[c.id] = c; changed(); return c;
}
export function addDocs(id, docs) { const c = state.courses[id]; c.docs.push(...docs); rebuild(c); changed(); return c; }
export function removeCourse(id) { const ids = new Set(state.courses[id].analysis.notions.map(n => n.id)); delete state.courses[id]; delete state.chats[id]; for (const c of Object.values(state.cards)) if (c.courseId === id) delete state.cards[c.id]; state.evidence = state.evidence.filter(e => !ids.has(e.notionId)); state.exams = state.exams.filter(e => e.courseId !== id); changed(); }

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
  return plan({ courses: courses().filter(c => c.kind !== 'lecture'), cards: Object.values(state.cards), info, profile: state.profile, stats: state.stats, recent, horizon });
}

// Export, import et fusion : sert de sauvegarde et de synchronisation manuelle entre appareils, sans serveur.
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, ub = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const derive = async (pw, salt) => crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' }, await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
export async function exportData(pw) {
  const body = JSON.stringify(state); if (!pw) return JSON.stringify({ app: 'learning-os', v: VERSION, data: state });
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), k = await derive(pw, salt);
  return JSON.stringify({ app: 'learning-os', v: VERSION, enc: 'AES-256-GCM, PBKDF2-SHA256 310000', salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(body)))) });
}
export async function readExport(text, pw) {
  let j; try { j = JSON.parse(text); } catch { throw new Error('Ce fichier n’est pas une sauvegarde Learning OS.'); }
  if (j.app !== 'learning-os') throw new Error('Ce fichier n’est pas une sauvegarde Learning OS.');
  if (!j.enc) return migrate(j.data); if (!pw) throw new Error('Cette sauvegarde est protégée : entre son mot de passe.');
  try { return migrate(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ub(j.iv) }, await derive(pw, ub(j.salt)), ub(j.data))))); } catch { throw new Error('Mot de passe incorrect ou fichier abîmé.'); }
}
export function merge(o) {
  for (const [id, c] of Object.entries(o.courses)) if (!state.courses[id] || c.docs.length > state.courses[id].docs.length) state.courses[id] = c;
  for (const [id, c] of Object.entries(o.cards)) { const m = state.cards[id]; if (!m || (c.fsrs?.last_review || 0) > (m.fsrs?.last_review || 0)) state.cards[id] = c; }
  const seen = new Set(state.evidence.map(e => e.t + e.notionId + e.dim)); state.evidence = [...state.evidence, ...o.evidence.filter(e => !seen.has(e.t + e.notionId + e.dim))].sort((a, b) => a.t - b.t);
  const ex = new Set(state.exams.map(e => e.id)); state.exams.push(...o.exams.filter(e => !ex.has(e.id)));
  const se = new Set(state.sessions.map(s => s.t)); state.sessions.push(...o.sessions.filter(s => !se.has(s.t)));
  for (const [id, t] of Object.entries(o.taught)) if (!state.taught[id] || state.taught[id].t < t.t) state.taught[id] = t;
  if (!state.profile.level) state.profile = o.profile; changed();
}
export const replace = s => { state = s; changed(); };
export async function wipeAll() { clearTimeout(timer); await saving; await db.wipe(); state = blank(); memo.clear(); subs.forEach(f => f()); }
