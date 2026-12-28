// Emploi du temps : des heures de cours qui reviennent chaque semaine, ou une semaine sur deux (A et B).
import * as store from '../core/store.js'; import { uid, dayKey, parseDay, addDays, startOfDay } from '../core/util.js'; import { color } from './tasks.js';
export const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
export const monday = (t = Date.now()) => addDays(startOfDay(t), -((new Date(t).getDay() + 6) % 7));
const S = () => store.state, order = (a, b) => a.start.localeCompare(b.start) || (a.end || '').localeCompare(b.end || '');
export const all = () => Object.values(S().lessons);
export const alternates = () => all().some(l => l.week);
// Semaine A ou B : l'élève fixe la lettre d'une semaine, les autres se déduisent. Comptée en jours, pour ne pas dépendre du changement d'heure.
const weekNo = t => Math.round((Date.UTC(...(d => [d.getFullYear(), d.getMonth(), d.getDate()])(new Date(monday(t)))) / 864e5 - 4) / 7);
export const letter = (t = Date.now()) => (weekNo(t) + (S().profile.weekA || 0)) % 2 ? 'B' : 'A';
export const setLetter = (t, l) => { if (letter(t) !== l) { S().profile.weekA = ((S().profile.weekA || 0) + 1) % 2; store.changed(); } };
export const on = t => { const d = (new Date(t).getDay() + 6) % 7, l = letter(t); return all().filter(x => x.day === d && (!x.week || x.week === l)).sort(order); };
export function next(now = Date.now()) { const hm = new Date(now).toTimeString().slice(0, 5); for (let i = 0; i < 8; i++) { const t = addDays(startOfDay(now), i), l = on(t).find(x => i > 0 || (x.end || x.start) > hm); if (l) return { lesson: l, day: dayKey(t), now: i === 0 && l.start <= hm }; } return null; }
export function save(o) { const id = o.id || uid('l'), l = { subject: '', day: 0, start: '08:00', end: '', room: '', week: null, ...S().lessons[id], ...o, id, updatedAt: Date.now() }; if (l.end && l.end <= l.start) l.end = ''; S().lessons[id] = l; if (l.subject) color(l.subject); store.changed(); return l; }
export function remove(id) { const l = S().lessons[id]; store.forget(id); delete S().lessons[id]; store.changed(); return l; }
export function putBack(l) { delete S().gone[l.id]; save({ ...l }); }
export const same = o => all().some(l => l.day === o.day && l.start === o.start && l.subject === o.subject && (l.week || null) === (o.week || null));
export const hour = t => t ? t.replace(/^0/, '').replace(':', '\u00a0h\u00a0').replace(/\u00a0h\u00a000$/, '\u00a0h') : '';
export const days = (offset = 0, now = Date.now()) => { const m = addDays(monday(now), offset * 7); return Array.from({ length: 7 }, (_, i) => addDays(m, i)); };
export { dayKey, parseDay };
