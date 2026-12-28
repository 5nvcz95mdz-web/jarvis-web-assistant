import test from 'node:test'; import assert from 'node:assert/strict';
import { parseIcs, sort } from '../../src/organize/ical.js'; import * as week from '../../src/organize/week.js'; import * as store from '../../src/core/store.js';
const ev = (s, t, o = '') => `BEGIN:VEVENT\r\nSUMMARY:${t}\r\nDTSTART${s}\r\n${o}END:VEVENT\r\n`, cal = x => `BEGIN:VCALENDAR\r\nVERSION:2.0\r\n${x}END:VCALENDAR\r\n`, now = new Date(2026, 8, 7, 9).getTime(); // lundi 7 septembre 2026
test('un calendrier illisible n’est pas un calendrier', () => { assert.equal(parseIcs('<html>'), null); assert.deepEqual(parseIcs(cal('')), []); });
test('règle hebdomadaire, une semaine sur deux, lignes repliées et virgules échappées', () => {
  const r = sort(parseIcs(cal(ev(';TZID=Europe/Paris:20260907T080000', 'Maths\\, groupe 1 - M. X', 'DTEND;TZID=Europe/Paris:20260907T090000\r\nLOCATION:Salle\r\n  12\r\nRRULE:FREQ=WEEKLY;BYDAY=MO,TH\r\nBEGIN:VALARM\r\nSUMMARY:non\r\nEND:VALARM\r\n') + ev(':20260908T100000', 'Latin', 'RRULE:FREQ=WEEKLY;INTERVAL=2\r\n') + ev(':20250908T100000', 'Vieux', 'RRULE:FREQ=WEEKLY;UNTIL=20260101T000000Z\r\n'))), now, () => 'B');
  assert.deepEqual(r.lessons.map(l => [l.subject, l.day, l.start, l.end, l.room, l.week]), [['Maths, groupe 1', 0, '08:00', '09:00', 'Salle 12', null], ['Latin', 1, '10:00', '', '', 'B'], ['Maths, groupe 1', 3, '08:00', '09:00', 'Salle 12', null]]);
});
test('des dates répétées deviennent un emploi du temps, les autres des rendez-vous', () => {
  const l = ['07', '14', '21', '28'].map(d => ev(`:202609${d}T140000`, 'Histoire')).join('') + ['08', '22'].map(d => ev(`:202609${d}T090000`, 'Sortie')).join('') + ev(';VALUE=DATE:20261212', 'Bac blanc') + ev(';VALUE=DATE:20200101', 'Passé'), r = sort(parseIcs(cal(l)), now);
  assert.deepEqual(r.lessons.map(x => [x.subject, x.day, x.week]), [['Histoire', 0, null]]); assert.deepEqual(r.dates.map(x => [x.title, x.date, x.time]), [['Sortie', '2026-09-08', '09:00'], ['Sortie', '2026-09-22', '09:00'], ['Bac blanc', '2026-12-12', null]]);
});
test('semaines A et B : la lettre alterne, y compris au changement d’heure et au nouvel an', () => {
  Object.assign(store.state, store.blank()); let t = new Date(2026, 8, 7, 12).getTime(), prev = null; for (let i = 0; i < 60; i++) { const d = new Date(2026, 8, 7 + 7 * i, 12).getTime(), l = week.letter(d); assert.equal(week.letter(new Date(2026, 8, 13 + 7 * i, 23).getTime()), l); if (prev) assert.notEqual(l, prev); prev = l; }
  week.setLetter(t, 'B'); assert.equal(week.letter(t), 'B'); week.setLetter(t, 'A'); assert.equal(week.letter(t), 'A');
  const a = week.save({ subject: 'Latin', day: 0, start: '10:00', end: '09:00', week: 'A' }), b = week.save({ subject: 'Grec', day: 0, start: '08:00', week: 'B' }); assert.equal(a.end, ''); assert.deepEqual(week.on(t).map(l => l.subject), ['Latin']); assert.deepEqual(week.on(t + 7 * 864e5).map(l => l.subject), ['Grec']); assert.ok(b);
  assert.equal(week.next(new Date(2026, 8, 7, 11).getTime()).lesson.subject, 'Grec'); assert.equal(week.next(new Date(2026, 8, 7, 9).getTime()).lesson.subject, 'Latin'); week.remove(a.id); assert.equal(week.on(t).length, 0); clearTimeout();
});
