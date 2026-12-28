import test, { beforeEach } from 'node:test'; import assert from 'node:assert/strict';
import { parseEntry, when } from '../../src/organize/dates.js'; import * as store from '../../src/core/store.js'; import * as tasks from '../../src/organize/tasks.js'; import * as timer from '../../src/organize/timer.js'; import { dayKey, addDays, startOfDay } from '../../src/core/util.js'; import { toBlocks } from '../../src/document/analyze.js';
const NOW = new Date(2026, 11, 28, 15, 0).getTime(); // lundi
beforeEach(() => { const b = store.blank(); for (const k of Object.keys(store.state)) delete store.state[k]; Object.assign(store.state, b, { device: 'a1' }); });
test('dates écrites en français', () => {
  const T = [['Contrôle de maths vendredi à 10h', '2027-01-01', '10:00', 'controle', 'Mathématiques'], ['Rendre le DM de SVT demain', '2026-12-29', null, 'devoir', 'SVT'], ['Exposé dans 2 semaines', '2027-01-11', null, 'devoir', ''], ['Partiel d’anatomie le 12 mars', '2027-03-12', null, 'examen', 'Anatomie'], ['Interro le 5', '2027-01-05', null, 'controle', ''], ['DM pour le 03/02', '2027-02-03', null, 'devoir', ''], ['Lire lundi', '2027-01-04', null, 'devoir', ''], ['Brevet le 1er juillet 2027', '2027-07-01', null, 'examen', ''], ['Rdv après-demain à 14h30', '2026-12-30', '14:30', 'evenement', ''], ['Objectif 15 de moyenne en anglais', null, null, 'objectif', 'Anglais'], ['TP de chimie le 31/12', '2026-12-31', null, 'evenement', 'Physique-chimie'], ['Faire les exercices 3 et 4 page 52', null, null, 'devoir', ''], ['Lire chapitre 3', null, null, 'devoir', '']];
  for (const [s, date, time, type, subject] of T) { const r = parseEntry(s, NOW); assert.deepEqual([r.date, r.time, r.type, r.subject], [date, time, type, subject], s); assert.ok(r.title); }
  assert.equal(parseEntry('Contrôle de maths vendredi à 10h', NOW).title, 'Contrôle de maths'); assert.equal(parseEntry('DM le 31 février', NOW).date, null, 'date impossible refusée'); assert.equal(when('2026-12-27', NOW), 'hier');
});
test('un contrôle lié à un cours donne sa date au planning, et la retire une fois fait', () => {
  const c = store.addCourse({ title: 'Cours', docs: [{ id: 'd', name: 'x', blocks: toBlocks('Le noyau est l’organite qui contient l’ADN.') }] }), d = dayKey(addDays(startOfDay(), 5)), t = tasks.save({ title: 'Contrôle', type: 'controle', date: d, courseId: c.id });
  assert.equal(c.examDate, d); assert.ok(store.today(14).days.some(x => x.exams.length)); tasks.toggle(t.id); assert.equal(c.examDate, null); tasks.toggle(t.id); assert.equal(c.examDate, d); const gone = tasks.remove(t.id); assert.equal(c.examDate, null); tasks.putBack(gone); assert.equal(tasks.open().length, 1);
});
test('fichier calendrier : format, accents, lignes coupées, rappel', () => {
  const s = tasks.ics([{ id: 't1', type: 'controle', title: 'Maths, chapitre 3 ; fonctions', date: '2027-01-01', time: '10:00', notes: 'é'.repeat(80) }, { id: 't2', type: 'devoir', title: 'DM', date: '2027-01-31' }, { id: 't3', type: 'devoir', title: 'sans date' }]);
  assert.match(s, /^BEGIN:VCALENDAR\r\n/); assert.equal(s.match(/BEGIN:VEVENT/g).length, 2); assert.match(s, /SUMMARY:Contrôle : Maths\\, chapitre 3 \\; fonctions/); assert.match(s, /DTSTART:20270101T100000\r\nDTEND:20270101T110000/); assert.match(s, /DTSTART;VALUE=DATE:20270131\r\nDTEND;VALUE=DATE:20270201/); assert.match(s, /TRIGGER:-P1D/); for (const l of s.split('\r\n')) assert.ok(new TextEncoder().encode(l).length <= 75, l);
});
test('minuteur : reste juste après une mise en veille, compte le temps prévu', () => {
  timer.start('travail'); const t = store.state.timer; t.at -= 10 * 6e4; t.t0 -= 10 * 6e4; assert.equal(Math.round(timer.left() / 6e4), 15); timer.pause(); const l = timer.left(); assert.equal(timer.left(t, Date.now() + 9e6), l, 'la pause arrête le temps'); timer.resume();
  store.state.timer.at -= 5 * 36e5; const r = timer.tick(); assert.equal(r.to, 'courte'); assert.equal(store.state.focusLog.length, 1); assert.equal(store.state.focusLog[0].ms, 25 * 6e4, 'cinq heures de veille ne comptent pas'); assert.equal(store.state.timer.at, null);
});
test('minuteur : grande pause après quatre blocs, bloc trop court ignoré', () => { for (let i = 0; i < 4; i++) { timer.start('travail'); store.state.timer.at -= 25 * 6e4; const r = timer.tick(); assert.equal(r.to, i === 3 ? 'longue' : 'courte'); store.state.timer.at = Date.now() - 20 * 6e4; timer.tick(); } const n = store.state.focusLog.length; timer.start('travail'); timer.stop(); assert.equal(store.state.focusLog.length, n); });
test('statistiques de concentration : jour, semaine, jours de suite', () => { for (const [d, m] of [[0, 30], [1, 20], [2, 10], [4, 60]]) store.state.focusLog.push({ t: addDays(startOfDay(), -d) + 36e5, ms: m * 6e4, full: true, label: 'Maths' }); const s = timer.stats(); assert.equal(s.today, 30 * 6e4); assert.equal(s.week, 120 * 6e4); assert.equal(s.streak, 3); assert.deepEqual(s.subjects[0], ['Maths', 120 * 6e4]); assert.equal(timer.spent(125 * 6e4), '2 h 05'); assert.equal(timer.clock(61000), '1:01'); });

const other = f => { const o = structuredClone(store.state); f(o); return o; };
test('fusion : deux onglets qui travaillent en même temps ne perdent rien', () => {
  tasks.save({ id: 'ta', title: 'A' }); const o = other(o => { o.tasks.tb = { ...o.tasks.ta, id: 'tb', title: 'B' }; o.evidence.push({ t: 5, notionId: 'n', dim: 'rappel', ok: 1 }); o.focusLog.push({ t: 9, ms: 6e5 }); }); tasks.save({ id: 'tc', title: 'C' }); store.state.evidence.push({ t: 6, notionId: 'n', dim: 'rappel', ok: 0 }); store.mergeState(o);
  assert.deepEqual(Object.keys(store.state.tasks).sort(), ['ta', 'tb', 'tc']); assert.deepEqual(store.state.evidence.map(e => e.t), [5, 6]); assert.equal(store.state.focusLog.length, 1); store.mergeState(o); assert.equal(store.state.evidence.length, 2, 'fusionner deux fois ne double rien');
});
test('fusion : ce qui est supprimé reste supprimé, la modification la plus récente gagne', () => {
  tasks.save({ id: 'ta', title: 'vieux' }); tasks.save({ id: 'tb', title: 'à jeter' }); const o = other(o => { o.tasks.ta.title = 'récent'; o.tasks.ta.updatedAt += 1000; }); store.state.tasks.tb.updatedAt = o.tasks.tb.updatedAt = Date.now() - 50; tasks.remove('tb'); store.mergeState(o); assert.equal(store.state.tasks.ta.title, 'récent'); assert.equal(store.state.tasks.tb, undefined);
});
test('fusion des cahiers : pages des deux côtés gardées, page supprimée non ressuscitée', () => {
  const nb = { id: 'nb1', title: 'X', updatedAt: 10, pages: [{ id: 'p1' }, { id: 'p2' }] }; store.state.notebooks.nb1 = structuredClone(nb); const o = other(o => { o.notebooks.nb1.pages.push({ id: 'p3' }); o.notebooks.nb1.updatedAt = 30; }); const m = store.state.notebooks.nb1; m.pages = [{ id: 'p1' }, { id: 'p4' }]; m.updatedAt = 20; store.forget('p2'); store.mergeState(o);
  assert.deepEqual(store.state.notebooks.nb1.pages.map(p => p.id).sort(), ['p1', 'p3', 'p4']);
});
test('fusion des cahiers : une page mise à la corbeille n’apparaît pas deux fois', () => {
  store.state.notebooks.nb1 = { id: 'nb1', updatedAt: 20, pages: [{ id: 'p1' }], bin: [{ id: 'p2', t: 1, index: 1 }] }; store.mergeState(other(o => { o.notebooks.nb1 = { id: 'nb1', updatedAt: 10, pages: [{ id: 'p1' }, { id: 'p2' }], bin: [{ id: 'p9', t: 1, index: 0 }] }; })); const n = store.state.notebooks.nb1; assert.deepEqual(n.pages.map(p => p.id), ['p1']); assert.deepEqual(n.bin.map(p => p.id).sort(), ['p2', 'p9']);
});
test('ancien état de la version 1 : complété sans rien perdre', () => { const s = store.migrate({ v: 1, profile: { level: '3e', minutes: 45 }, courses: { c1: { id: 'c1' } }, cards: {}, evidence: [{ t: 1 }], sessions: [], stats: {}, taught: {}, exams: [], chats: {}, practice: {} }); assert.equal(s.v, 2); assert.equal(s.profile.minutes, 45); assert.ok(s.courses.c1 && s.evidence.length === 1); assert.deepEqual(s.notebooks, {}); assert.equal(s.focus.work, 25); });
test('tâche du formulaire : un identifiant à elle, même quand on n’en donne pas', () => {
  store.state.tasks = {}; const a = tasks.save({ id: undefined, title: 'DM' }), b = tasks.save({ id: undefined, title: 'Exposé' }); assert.ok(a.id && b.id && a.id !== b.id); assert.equal(Object.keys(store.state.tasks).length, 2); assert.ok(tasks.toggle(a.id).done);
});
test('tâche rangée sans identifiant par une version passée : réparée à l’ouverture', () => {
  const make = () => ({ courses: { c1: { id: 'c1', examDate: '2027-01-08' } }, tasks: { undefined: { type: 'examen', title: 'Partiel', courseId: 'c1', date: '2027-01-08', createdAt: 1798430330849, updatedAt: 1 }, t2: { id: 't2', title: 'DM' } } }), s = store.migrate(make()), ids = Object.keys(s.tasks);
  assert.equal(ids.length, 2); assert.ok(!('undefined' in s.tasks)); for (const k of ids) assert.equal(s.tasks[k].id, k); assert.equal(s.tasks[s.courses.c1.examTask].title, 'Partiel'); assert.deepEqual(Object.keys(store.migrate(make()).tasks), ids, 'même identifiant sur deux appareils');
});
