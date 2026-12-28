// Devoirs, contrôles, examens, objectifs. Un contrôle lié à un cours donne sa date au planning de révision.
import * as store from '../core/store.js'; import { uid, dayKey, parseDay, DAY, startOfDay } from '../core/util.js'; import { TYPES } from './dates.js';
const S = () => store.state; const isTest = t => t.type === 'controle' || t.type === 'examen';
export const all = () => Object.values(S().tasks);
const order = (a, b) => (a.date || '9999').localeCompare(b.date || '9999') || (a.time || '99').localeCompare(b.time || '99') || a.createdAt - b.createdAt;
export const open = () => all().filter(t => !t.done).sort(order);
export const done = () => all().filter(t => t.done).sort((a, b) => b.done - a.done);
export const on = key => all().filter(t => t.date === key).sort(order);
export const upcoming = (days = 14, now = Date.now()) => open().filter(t => t.date && parseDay(t.date) <= startOfDay(now) + days * DAY);
export const late = (now = Date.now()) => open().filter(t => t.date && t.date < dayKey(now));
export function save(o) {
  const id = o.id || uid('t'), old = S().tasks[id], t = { type: 'devoir', subject: '', courseId: null, date: null, time: null, done: null, minutes: null, notes: '', createdAt: Date.now(), ...old, ...o, id, updatedAt: Date.now() };
  S().tasks[t.id] = t; if (t.subject) color(t.subject); link(t, old); store.changed(); return t;
}
export function link(t, old) { // la date du prochain contrôle devient la date d'examen du cours
  for (const id of new Set([t.courseId, old?.courseId])) { const c = id && S().courses[id]; if (!c) continue; const next = all().filter(x => x.courseId === id && isTest(x) && !x.done && x.date && x.date >= dayKey()).sort(order)[0]; if (next) { c.examDate = next.date; c.examTask = next.id; } else if (c.examTask) { c.examDate = null; delete c.examTask; } c.updatedAt = Date.now(); }
}
export function toggle(id) { const t = S().tasks[id]; t.done = t.done ? null : Date.now(); t.updatedAt = Date.now(); link(t); store.changed(); return t; }
export function remove(id) { const t = S().tasks[id]; store.forget(id); delete S().tasks[id]; link({ ...t, courseId: null }, t); store.changed(); return t; }
export function putBack(t) { delete S().gone[t.id]; save({ ...t }); }
const HUES = ['#7650c9', '#2b69d9', '#1c9aa0', '#2f9b62', '#e8772e', '#d23a4b', '#df6399', '#b78a00', '#27408b', '#6d7280'];
export function color(subject) { if (!subject) return '#6d7280'; const s = S().subjects; if (!s[subject]) { const used = Object.values(s).map(x => x.color); s[subject] = { color: HUES.find(h => !used.includes(h)) || HUES[Object.keys(s).length % HUES.length] }; } return s[subject].color; }
export const subjects = () => [...new Set([...Object.keys(S().subjects), ...Object.values(S().courses).map(c => c.subject), ...all().map(t => t.subject), ...Object.values(S().notebooks).filter(n => !n.deletedAt).map(n => n.subject)].filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));

// Calendrier du téléphone : fichier .ics avec rappel la veille. C'est lui qui prévient quand l'application est fermée.
const e = s => String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
const fold = l => { const b = new TextEncoder().encode(l); if (b.length <= 73) return l; let out = '', cur = '', n = 0; for (const ch of l) { const k = new TextEncoder().encode(ch).length; if (n + k > 73) { out += cur + '\r\n '; cur = ''; n = 1; } cur += ch; n += k; } return out + cur; };
export function ics(list, now = new Date()) {
  const st = now.toISOString().replace(/[-:]|\.\d+/g, ''), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Learning OS//FR', 'CALSCALE:GREGORIAN'];
  for (const t of list) { if (!t.date) continue; const d = t.date.replace(/-/g, ''), next = dayKey(parseDay(t.date) + DAY * 1.2).replace(/-/g, '');
    L.push('BEGIN:VEVENT', `UID:${t.id}@learning-os`, `DTSTAMP:${st}`); if (t.time) { const [h, m] = t.time.split(':').map(Number), end = new Date(parseDay(t.date)); end.setHours(h, m + (t.minutes || 60)); const f = x => `${dayKey(x).replace(/-/g, '')}T${String(x.getHours()).padStart(2, '0')}${String(x.getMinutes()).padStart(2, '0')}00`; L.push(`DTSTART:${d}T${t.time.replace(':', '')}00`, `DTEND:${f(end)}`); } else L.push(`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next}`);
    L.push(`SUMMARY:${e(`${TYPES[t.type]} : ${t.title}`)}`); const more = [t.subject, t.notes].filter(Boolean).join('\n'); if (more) L.push(`DESCRIPTION:${e(more)}`); L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${e(t.title)}`, `TRIGGER:${t.time ? '-P1D' : '-PT6H'}`, 'END:VALARM', 'END:VEVENT'); }
  return L.concat('END:VCALENDAR').map(fold).join('\r\n') + '\r\n';
}
