// Fabrication et rangement des épisodes. Un seul se fabrique à la fois ; on peut l'écouter dès les premières répliques prêtes.
import * as store from '../core/store.js'; import * as db from '../core/db.js'; import * as notes from '../notebook/pages.js'; import { uid } from '../core/util.js'; import { episode, lasting } from './podcast.js'; import { renderFile, fileEngine, engine } from './voice.js';
export const all = courseId => Object.values(store.state.episodes).filter(e => !courseId || e.courseId === courseId).sort((a, b) => b.createdAt - a.createdAt), get = id => store.state.episodes[id];
const queue = [], subs = new Set(); export const job = { id: null, done: 0, lines: [], ctl: null, error: '', failed: null }; export const onJob = f => subs.add(f); const say = () => subs.forEach(f => f(job));
export function create(course, opt) {
  const p = store.state.profile, e = episode(course, { ...opt, info: store.info }); if (!e) return null; const id = uid('e'), t = Date.now(), E = engine(p);
  store.state.episodes[id] = { id, courseId: course.id, title: e.title, format: e.format, detail: opt.detail || 'normal', chapterId: opt.chapterId || null, minutes: opt.minutes, weak: !!opt.weak, docs: opt.docs || null, lines: e.lines, notions: e.notions, rest: e.rest, marks: null, duration: null, audio: null, at: 0, line: 0, by: 'cours', createdAt: t, updatedAt: t }; store.changed();
  if (E.kind === 'naturelle') produce(id); return id;
}
export const about = e => e.duration ? Math.max(1, Math.round(e.duration / 60)) : lasting(e.lines), waiting = id => queue.includes(id);
// Fabrique le fichier. Avec une voix de l'appareil, le navigateur ne donne pas le son : il faut la voix naturelle, ou la voix robotique intégrée.
export function produce(id) { const e = get(id); if (!e || e.audio || job.id === id || queue.includes(id)) return; queue.push(id); if (!job.id) next(); else say(); }
async function next() {
  const id = queue.shift(), e = id && get(id); if (!id) return; if (!e) return next(); const waiters = []; Object.assign(job, { id, done: 0, error: '', failed: null, ctl: new AbortController(), lines: [], waiters }); say(); const signal = job.ctl.signal, profile = { ...store.state.profile };
  try {
    const r = await renderFile(e.lines, { profile, signal, onLine: (i, b) => { job.lines[i] = b; waiters[i]?.forEach(f => f.ok(b)); }, onProgress: k => { job.done = k; say(); } }); if (!get(id)) throw new DOMException('Annulé', 'AbortError');
    const audio = await notes.addFile(r.blob), x = get(id); if (!x) { await db.del(audio, 'blobs'); throw new DOMException('Annulé', 'AbortError'); } Object.assign(x, { audio, ext: r.ext, size: r.blob.size, marks: r.marks.map(m => +m.start.toFixed(2)), duration: r.duration, voice: r.engine, updatedAt: Date.now() }); store.changed();
  } catch (x) { waiters.flat().forEach(f => f?.no(x)); if (x.name !== 'AbortError') { console.warn(x); job.error = x.message; job.failed = id; } }
  job.id = null; say(); next();
}
// Son d'une réplique pendant la fabrication : tout de suite si elle est prête, sinon dès qu'elle l'est.
export const line = i => job.lines[i] ? Promise.resolve(job.lines[i]) : new Promise((ok, no) => (job.waiters[i] ||= []).push({ ok, no }));
export function cancel(id) { const i = queue.indexOf(id); if (i >= 0) { queue.splice(i, 1); return say(); } if (job.id === id) job.ctl.abort(); }
// Le fichier son reste jusqu'au prochain ménage : la suppression peut s'annuler.
export function remove(id) { const e = get(id); if (!e) return null; cancel(id); store.forget(id); delete store.state.episodes[id]; store.changed(); return e; }
export function putBack(e) { delete store.state.gone[e.id]; store.state.episodes[e.id] = { ...e, updatedAt: Date.now() }; store.changed(); }
export const canFile = () => fileEngine(store.state.profile).kind;
