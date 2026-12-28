// Lecture d'un calendrier .ics (téléphone, Google Agenda, espace numérique de l'école). Sépare ce qui revient chaque semaine de ce qui a une seule date.
import { dayKey, startOfDay, DAY } from '../core/util.js';
const BY = { MO: 0, TU: 1, WE: 2, TH: 3, FR: 4, SA: 5, SU: 6 }, un = s => s.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1').trim();
function date(v, params) { const m = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?/.exec(v); if (!m) return null; const [, y, mo, d, h, mi, , z] = m, whole = h == null || /VALUE=DATE(;|$)/.test(params); return { t: z ? Date.UTC(y, mo - 1, d, h, mi) : new Date(+y, mo - 1, +d, +(h || 0), +(mi || 0)).getTime(), whole }; }
export function parseIcs(text) {
  if (!/BEGIN:VCALENDAR/i.test(text)) return null; const out = []; let e = null, skip = 0;
  for (const line of text.replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n')) {
    if (/^BEGIN:VEVENT/i.test(line)) { e = {}; continue; } if (/^END:VEVENT/i.test(line)) { if (e?.start && e.title && !/^CANCELLED$/i.test(e.status || '')) out.push(e); e = null; continue; }
    if (!e) continue; if (/^BEGIN:/i.test(line)) { skip++; continue; } if (/^END:/i.test(line)) { skip--; continue; } if (skip) continue;
    const m = /^([A-Z-]+)((?:;[^:"]*(?:"[^"]*")?[^:"]*)*):(.*)$/i.exec(line); if (!m) continue; const [, k, params, v] = m;
    if (/^SUMMARY$/i.test(k)) e.title = un(v); else if (/^DTSTART$/i.test(k)) e.start = date(v, params); else if (/^DTEND$/i.test(k)) e.end = date(v, params); else if (/^LOCATION$/i.test(k)) e.room = un(v); else if (/^RRULE$/i.test(k)) e.rule = Object.fromEntries(v.split(';').map(x => x.split('='))); else if (/^STATUS$/i.test(k)) e.status = v.trim();
  }
  return out;
}
const hm = t => new Date(t).toTimeString().slice(0, 5), dow = t => (new Date(t).getDay() + 6) % 7, wk = t => Math.floor((startOfDay(t) - dow(t) * DAY) / DAY / 7 + .5);
// letterOf(t) donne la semaine A ou B d'une date : fournie par l'emploi du temps.
export function sort(events, now = Date.now(), letterOf = () => 'A') {
  const lessons = [], dates = [], groups = new Map(), today = startOfDay(now), base = e => ({ subject: e.title.split(/\s+[-–|]\s+|\n/)[0].trim().slice(0, 60), room: (e.room || '').slice(0, 40) });
  for (const e of events) {
    const r = e.rule; if (r && r.FREQ === 'WEEKLY' && !e.start.whole) { const u = r.UNTIL && date(r.UNTIL, ''); if (u && u.t < today) continue; const step = +(r.INTERVAL || 1); if (step <= 2) { for (const d of (r.BYDAY ? r.BYDAY.split(',').map(x => BY[x.slice(-2)]).filter(x => x != null) : [dow(e.start.t)])) lessons.push({ ...base(e), day: d, start: hm(e.start.t), end: e.end ? hm(e.end.t) : '', week: step === 2 ? letterOf(e.start.t) : null }); continue; } }
    if (e.start.whole) { if (e.start.t >= today) dates.push({ title: e.title, date: dayKey(e.start.t), time: null }); continue; }
    const k = [base(e).subject, dow(e.start.t), hm(e.start.t)].join('|'); (groups.get(k) || groups.set(k, []).get(k)).push(e);
  }
  for (const l of groups.values()) { const w = [...new Set(l.map(e => wk(e.start.t)))].sort((a, b) => a - b), e = l[0]; if (w.length >= 3) { const odd = w.slice(1).every((x, i) => (x - w[i]) % 2 === 0); lessons.push({ ...base(e), day: dow(e.start.t), start: hm(e.start.t), end: e.end ? hm(e.end.t) : '', week: odd ? letterOf(e.start.t) : null }); } else for (const x of l) if (x.start.t >= today) dates.push({ title: x.title, date: dayKey(x.start.t), time: hm(x.start.t) }); }
  const seen = new Set(); return { lessons: lessons.filter(l => { const k = JSON.stringify([l.subject, l.day, l.start, l.week]); return !seen.has(k) && seen.add(k); }).sort((a, b) => a.day - b.day || a.start.localeCompare(b.start)), dates: dates.sort((a, b) => a.date.localeCompare(b.date)) };
}
