// Minuteur. Tout repose sur des heures enregistrées, jamais sur un compteur : il reste juste après un rechargement ou une mise en veille.
import * as store from '../core/store.js'; import { dayKey, addDays, startOfDay } from '../core/util.js';
const S = () => store.state, subs = new Set(); export const onTimer = f => { subs.add(f); return () => subs.delete(f); }; const tell = e => subs.forEach(f => f(e));
export const PHASE = { travail: 'Travail', courte: 'Pause', longue: 'Grande pause', libre: 'Temps libre' };
const len = p => ({ travail: S().focus.work, courte: S().focus.short, longue: S().focus.long })[p] * 6e4;
export const get = () => S().timer;
export const elapsed = (t = get(), now = Date.now()) => t ? t.acc + (t.at ? now - t.at : 0) : 0;
export const left = (t = get(), now = Date.now()) => t?.dur ? Math.max(0, t.dur - elapsed(t, now)) : null;
export const running = () => !!get()?.at;
export function start(phase = 'travail', o = {}) { S().timer = { phase, dur: phase === 'libre' ? null : o.dur || len(phase), acc: 0, at: Date.now(), t0: Date.now(), round: o.round ?? S().timer?.round ?? 0, taskId: o.taskId ?? S().timer?.taskId ?? null, courseId: o.courseId ?? S().timer?.courseId ?? null, label: o.label ?? S().timer?.label ?? '' }; store.changed(); tell('start'); }
export function pause() { const t = get(); if (!t?.at) return; t.acc += Date.now() - t.at; t.at = null; store.changed(); tell('pause'); }
export function resume() { const t = get(); if (!t || t.at) return; t.at = Date.now(); store.changed(); tell('resume'); }
export function extend(min = 5) { const t = get(); if (t?.dur) { t.dur += min * 6e4; store.changed(); tell('change'); } }
const log = (t, ms, full) => { if ((t.phase === 'travail' || t.phase === 'libre') && ms >= 6e4) S().focusLog.push({ t: t.t0, ms: Math.round(ms), full, mode: t.phase, taskId: t.taskId, courseId: t.courseId, label: t.label }); if (S().focusLog.length > 6000) S().focusLog.splice(0, 1000); };
export function stop() { const t = get(); if (!t) return; log(t, elapsed(t), false); S().timer = null; store.changed(); tell('stop'); }
// Passe à la phase suivante. Si l'appareil a dormi, la durée comptée est la durée prévue, pas le temps de sommeil.
export function advance(now = Date.now()) {
  const t = get(); if (!t?.dur) return null; const over = elapsed(t, now) - t.dur, ended = over >= 0, ms = Math.min(elapsed(t, now), t.dur); log(t, ms, ended);
  const work = t.phase === 'travail', round = work ? t.round + (ended ? 1 : 0) : t.phase === 'longue' ? 0 : t.round, next = work ? (round > 0 && round % S().focus.every === 0 ? 'longue' : 'courte') : 'travail', auto = S().focus.auto && over < 12e4;
  S().timer = { phase: next, dur: len(next), acc: 0, at: !ended || auto ? now : null, t0: now, round, taskId: t.taskId, courseId: t.courseId, label: t.label, fresh: ended && !auto }; store.changed(); return { ended, from: t.phase, to: next, over };
}
export function tick(now = Date.now()) { const t = get(); if (t?.at && t.dur && elapsed(t, now) >= t.dur) { const r = advance(now); tell('end'); return r; } return null; }
export const clock = ms => { const s = Math.max(0, Math.round(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return `${h ? h + ':' : ''}${String(m).padStart(h ? 2 : 1, '0')}:${String(s % 60).padStart(2, '0')}`; };
export const spent = ms => { const m = Math.round(ms / 6e4); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`; };

export function stats(now = Date.now(), days = 7) {
  const log = S().focusLog, by = {}; for (const f of log) by[dayKey(f.t)] = (by[dayKey(f.t)] || 0) + f.ms; const t0 = startOfDay(now), row = Array.from({ length: days }, (_, i) => { const t = addDays(t0, i - days + 1); return { t, key: dayKey(t), ms: by[dayKey(t)] || 0 }; });
  let streak = 0, d = by[dayKey(now)] ? t0 : addDays(t0, -1); while (by[dayKey(d)]) { streak++; d = addDays(d, -1); }
  const subj = {}; for (const f of log) if (f.t >= addDays(t0, -29)) { const k = S().courses[f.courseId]?.title || S().tasks[f.taskId]?.subject || f.label || 'Sans matière'; subj[k] = (subj[k] || 0) + f.ms; }
  return { today: by[dayKey(now)] || 0, week: row.slice(-7).reduce((a, r) => a + r.ms, 0), row, streak, full: log.filter(f => f.full && dayKey(f.t) === dayKey(now)).length, by, subjects: Object.entries(subj).sort((a, b) => b[1] - a[1]).slice(0, 6) };
}
