// « Prépare mon contrôle » : chaque assistant fait son travail, le vérificateur ne laisse rien passer, le planning suit la date.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { toBlocks, analyze } from '../../src/document/analyze.js'; import { makeCards } from '../../src/learning/cards.js';
import { prepare, agenda, flaw, backed, scoped, TEAM } from '../../src/learning/prepare.js'; import { mastery } from '../../src/pedagogy/mastery.js'; import { plan } from '../../src/planning/planner.js';
import { rng, dayKey, addDays, DAY } from '../../src/core/util.js';
const fx = f => fs.readFileSync(new URL('../fixtures/' + f, import.meta.url), 'utf8'), now = new Date(2026, 9, 5, 10).getTime(), day = n => dayKey(addDays(now, n));
const mk = (text, o = {}) => { const c = { id: 'c1', title: 'Cours', subject: '', level: '3e', docs: [{ id: 'd1', name: 'cours', blocks: toBlocks(text) }], ...o }; c.analysis = analyze(c.docs, c); return c; };
const cardsOf = c => makeCards(c).map(k => ({ ...k, fsrs: { state: 0, due: now } })), blank = () => mastery([], now);
const go = (c, o = {}, x = {}) => prepare({ course: c, cards: cardsOf(c), info: blank, profile: { level: '3e' }, date: day(9), minutes: 20, now, rand: rng(4), ...o }, x);

test('les sept assistants passent dans l’ordre, avec une phrase et une durée mesurée', async () => {
  const seen = []; let t = 0; const r = await go(mk(fx('simple.txt')), {}, { tell: (i, s) => seen.push(i + s.state), clock: () => t += 5 });
  assert(r.ok); assert.deepEqual(r.steps.map(s => s.id), TEAM.map(a => a.id)); assert.deepEqual(seen.slice(0, 4), ['0go', '0ok', '1go', '1ok']); for (const s of r.steps) { assert(s.say.length > 5, s.id); assert.equal(s.ms, 5); }
});
test('tout ce qui est retenu se retrouve dans le cours', async () => {
  for (const f of ['simple.txt', 'complexe.txt']) { const c = mk(fx(f)), r = await go(c), text = b => c.docs[0].blocks.find(x => x.id === b).text; assert(r.qs.length >= 6); for (const e of [...r.ess, ...r.must]) assert(backed(e.text, text(e.src.block)), e.text); for (const q of r.qs) assert.equal(flaw(q, text(q.src.block)), null, q.q); }
});
test('le vérificateur retire une question truquée et la remplace', async () => {
  const c = mk(fx('simple.txt')), bad = { id: 'x', type: 'ouverte', dim: 'comprehension', notionId: c.analysis.notions[0].id, q: 'Explique avec tes mots : la photosynthèse.', expected: 'Un phénomène découvert en 1912 par des moines de Bourgogne.', explain: '', src: c.analysis.notions[0].def.src };
  const team = TEAM.map(a => a.id !== 'questions' ? a : { ...a, run: x => { const r = a.run(x); x.qs[0] = bad; return r; } }), r = await go(c, {}, { team });
  assert(!r.qs.some(q => q.id === 'x')); assert(r.out.some(o => /pas été retrouvée/.test(o.why))); assert.match(r.steps.find(s => s.id === 'verification').say, /retiré/);
});
test('les défauts d’un QCM sont reconnus un par un', () => {
  const q = (options, o = {}) => ({ type: 'qcm', q: 'Quel terme correspond à : une plante ?', expected: 'arbre', options, ...o }), p = 'Un arbre est une plante.';
  assert.equal(flaw(q([{ t: 'arbre', ok: true }, { t: 'chat' }, { t: 'pierre' }]), p), null); assert.match(flaw(q([{ t: 'arbre', ok: true }, { t: 'chat', ok: true }]), p), /exactement une/); assert.match(flaw(q([{ t: 'arbre', ok: true }, { t: 'Arbre' }]), p), /identiques/); assert.match(flaw(q([{ t: 'arbre', ok: true }, { t: 'arbre fruitier' }]), p), /recouvrent/);
  assert.match(flaw({ type: 'trou', q: 'Complète : Elle tourne en _____ heures.', expected: '24', explain: 'Elle tourne en 24 heures.' }, 'Elle tourne en 24 heures.'), /de quoi parle/); assert.match(flaw({ type: 'trou', q: 'Complète : La Terre tourne, la _____ est ronde.', expected: 'Terre', explain: 'x' }, ''), /écrite dans la question/);
});
test('un nombre ou une négation qui change fait rejeter la phrase', () => { const p = 'L’eau bout à 100 degrés au niveau de la mer.'; assert(backed('L’eau bout à 100 degrés', p)); assert(!backed('L’eau bout à 90 degrés', p)); assert(!backed('L’eau ne bout pas à 100 degrés', p)); });
test('une panne d’un assistant n’arrête pas les autres', async () => {
  const log = console.error; console.error = () => {}; const team = TEAM.map(a => a.id !== 'synthese' ? a : { ...a, run() { throw new Error('panne'); } }), r = await go(mk(fx('simple.txt')), {}, { team }); console.error = log;
  assert(r.ok); assert(r.steps[2].failed); assert.match(r.steps[2].say, /a échoué/); assert(r.qs.length > 3);
});
test('sans notion au programme, on s’arrête et on le dit', async () => { const r = await go(mk('bonjour\n\nà demain')); assert.equal(r.ok, false); assert.equal(r.steps.length, 1); assert.match(r.steps[0].say, /Aucune notion/); });
test('le choix des chapitres limite les notions, les phrases et les questions', async () => {
  const c = mk('# Volcans\n\nUn volcan est une ouverture de la croûte terrestre.\n\nLe magma est une roche fondue sous la surface.\n\nLa lave est un magma qui a perdu ses gaz.\n\n# Séismes\n\nUn séisme est une vibration du sol.\n\nLe foyer est le lieu où les roches cassent.\n\nL’épicentre est le point situé juste au-dessus du foyer.'), [a, b] = c.analysis.chapters; assert(b, 'deux chapitres');
  const r = await go(c, { scope: [b.id] }), ids = new Set(b.notionIds); assert(r.order.length && r.order.every(i => ids.has(i))); assert(r.qs.every(q => ids.has(q.notionId))); assert(!scoped(c, [b.id]).some(d => d.blocks.some(x => /volcan/i.test(x.text)))); assert(r.ess.every(e => !/volcan|magma/i.test(e.text)));
});
test('le calendrier rappelle un, trois et sept jours après, et pas d’examen blanc deux jours de suite', async () => {
  const c = mk(fx('complexe.txt')), r = await go(c), a = agenda({ course: c, date: day(9), minutes: 20, order: r.order, info: blank, cards: cardsOf(c), profile: { level: '3e' }, now }), first = a.days[0].items.filter(i => i.kind === 'notion').map(i => i.notionId);
  for (const d of [1, 3, 7]) assert(first.every(i => a.days[d].items.some(x => x.kind === 'rappel' && x.notionIds.includes(i))), 'rappel au jour ' + d);
  const mocks = a.days.map((d, i) => d.items.some(x => x.kind === 'examen') ? i : -1).filter(i => i >= 0); assert.deepEqual(mocks, [7]); for (const d of a.days) assert(d.minutes <= 30, d.minutes + ' min');
});
test('trop peu de temps : c’est dit, avec le temps qui suffirait', () => {
  const c = mk(fx('complexe.txt')), order = c.analysis.notions.map(n => n.id), a = agenda({ course: c, date: day(2), minutes: 15, order, info: blank, cards: cardsOf(c), profile: { level: 'l1' }, now }); assert(a.late.length); assert([null, 20, 30, 45, 60, 75, 90].includes(a.enough)); if (a.enough) assert(a.enough > 15);
});
test('la séance du jour suit l’ordre du contrôle préparé, puis le reste du cours', () => {
  const c = mk(fx('complexe.txt'), { examDate: day(6) }), ids = c.analysis.notions.map(n => n.id), order = [ids[6], ids[4]], p = plan({ courses: [c], cards: [], info: blank, profile: { level: 'l1', minutes: 45 }, stats: {}, now, focus: { c1: order } }), got = p.days.flatMap(d => d.items.filter(i => i.kind === 'notion').map(i => i.notionId));
  assert.deepEqual(got.slice(0, 2), order); assert.equal(new Set(got).size, got.length); assert(got.length > 2);
});
