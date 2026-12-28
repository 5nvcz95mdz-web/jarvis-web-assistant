// La leçon guidée, les trois nouveaux rôles, les podcasts, la discussion avec les sources et l'oral.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFile } from 'node:fs/promises';
import { toBlocks, analyze } from '../../src/document/analyze.js'; import { makeCards } from '../../src/learning/cards.js'; import { reply } from '../../src/ai/teacher.js'; import { ideas, inText } from '../../src/ai/common.js'; import * as pod from '../../src/learning/podcast.js'; import { verify, find } from '../../src/ai/sources.js'; import { pieces, tidy } from '../../src/voice/natural.js'; import { spoken, choice } from '../../src/voice/parole.js'; import { strip, stems } from '../../src/core/text.js';
const T = { simple: await readFile(new URL('../fixtures/simple.txt', import.meta.url), 'utf8'), complexe: await readFile(new URL('../fixtures/complexe.txt', import.meta.url), 'utf8') };
const mk = (k = 'simple') => { const c = { id: 'c', title: 'Cours', level: '3e', docs: [{ id: 'd', name: 'Cours', blocks: toBlocks(T[k]) }] }; c.analysis = analyze(c.docs, c); return c; }, seq = (i = 1) => () => (i = (i * 16807 + 11) % 2147483647) / 2147483647;
const talk = (c, role, seed) => { const h = { messages: [], ctx: {} }, env = { info: () => ({ score: 0, last: 0, n: 0, status: 'nouvelle' }), profile: { level: '3e' }, rand: seq(seed), role, cards: makeCards(c) }; return async t => { const r = await reply(c, h, t, env); return Object.assign(r, { h }); }; };
const inside = (c, t) => { const k = new Set(stems(c.docs.flatMap(d => d.blocks).map(b => b.text).join(' '))); return stems(t).filter(w => !k.has(w)); };

test('la leçon demande avant d’expliquer, puis change d’explication après une erreur', async () => {
  const say = talk(mk(), 'prof'), a = await say('Fais-moi une leçon'); assert.match(a.q, /photosynthèse/i); assert.doesNotMatch(a.text, /processus par lequel/); const b = await say('je sais pas'); assert.match(b.text, /processus par lequel/); assert.ok(b.q);
  const d = await say('un pigment vert'); assert.notEqual(d.text, b.text); assert.match(d.text, /chlorophylle/i); assert.equal([].concat(d.evidence || [])[0]?.ok, 0);
});
test('un mot mal écrit ou mal entendu désigne quand même la bonne notion', async () => {
  for (const w of ['chlorophyle', 'chlorophile', 'clorophylle']) { const r = await talk(mk(), 'prof')(`Fais-moi une leçon sur la ${w}.`); assert.match(r.q, /chlorophylle/i, w); assert.match(r.text, /^On apprend/, w); }
  const c = mk(); c.docs[0].blocks.push({ id: 'z', type: 'p', text: 'La chlorophyte est une algue.' }); assert.deepEqual(inText(c, 'Parle-moi de la chlorophyte'), [], 'un mot du cours n’est jamais pris pour une faute');
  assert.deepEqual(inText(mk(), 'la photosphère du soleil'), [], 'un autre mot n’est pas une faute'); assert.equal(inText(mk(), 'la chlorophylle et la photosynthese').length, 2);
});
test('demander une autre leçon pendant une leçon change de sujet', async () => {
  const say = talk(mk(), 'prof'); await say('Fais-moi une leçon'); const r = await say('Fais-moi une leçon sur la chlorophylle'); assert.match(r.q, /chlorophylle/i); assert.match(r.text, /On apprend/); assert.equal([].concat(r.evidence || []).length, 0, 'ce n’est pas une réponse');
});
test('une bonne réponse fait avancer la leçon et laisse une preuve', async () => {
  const say = talk(mk(), 'prof'); await say('Fais-moi une leçon'); await say('je sais pas'); const r = await say('Les plantes vertes fabriquent leur matière organique avec la lumière, l’eau et le dioxyde de carbone'); const e = [].concat(r.evidence || [])[0]; assert.ok(e.ok >= .5, JSON.stringify(e)); assert.ok(r.q);
});
test('une question pendant la leçon est traitée, puis la leçon reprend', async () => {
  const say = talk(mk(), 'prof'); await say('Fais-moi une leçon'); await say('je sais pas'); const r = await say('C’est quoi un stomate ?'); assert.match(r.text, /ouvertures/); assert.match(r.q || '', /reprend/i);
});
test('une leçon va jusqu’au bilan sans jamais boucler', async () => {
  for (const k of ['simple', 'complexe']) { const say = talk(mk(k), 'prof', 7); let r = await say('Fais-moi une leçon'), n = 0; while (r.h.ctx.lesson && n++ < 60) r = await say(r.choices ? r.choices[n % r.choices.length] : n % 3 ? 'je sais pas' : 'la lumière'); assert.ok(n < 60, k); }
});
test('le vulgarisateur, l’expert et le débatteur ne se conduisent pas pareil', async () => {
  const c = mk(), l = await Promise.all(['vulgarisateur', 'expert', 'debatteur'].map(r => talk(c, r)('la photosynthèse'))); assert.equal(new Set(l.map(r => r.text)).size, 3); for (const r of l) assert.ok(r.text.length > 20 && (r.q || r.choices));
});
test('les morceaux d’une définition restent des phrases', () => { assert.deepEqual(ideas('Un pigment vert qui absorbe la lumière.').map(x => x.x), ['Un pigment vert.', 'il absorbe la lumière.']); });

test('chaque format de podcast tient sa durée et ne dit rien d’étranger au cours', () => {
  for (const k of ['simple', 'complexe']) { const c = mk(k); for (const f of pod.FORMATS) for (const minutes of [3, 10]) { const e = pod.episode(c, { format: f.id, minutes }); assert.ok(e.lines.length > 5, f.id); assert.ok(e.lines.every(l => l.text.trim() && [0, 1].includes(l.who))); assert.ok(pod.lasting(e.lines) <= minutes + 1, `${f.id} ${minutes}: ${pod.lasting(e.lines)}`); assert.doesNotMatch(e.lines.map(l => l.text).join(' '), /undefined|null|NaN|\bqu'(?=[^aeiouyhéèêàâîôûœ])/i); } }
});
test('les sources : une phrase appuyée passe, une phrase inventée est signalée', () => {
  const c = mk(), facts = c.docs[0].blocks.filter(b => b.type !== 'h').map(b => ({ text: b.text, src: { doc: 'd', block: b.id } })), v = verify('La chlorophylle absorbe la lumière. Les plantes ont été inventées à Rome en 1200.', facts), flat = JSON.stringify(v); assert.match(flat, /Rome/); assert.ok(find(c, 'À quoi servent les stomates ?'));
});
test('le texte à lire est coupé en morceaux courts, sans rien perdre', () => { const t = T.complexe.replace(/\s+/g, ' ').trim(), p = pieces(t); assert.ok(p.every(x => x.length <= 260)); assert.ok(strip(p.join(' ')).replace(/\W/g, '').length >= strip(t).replace(/\W/g, '').length * .98); });
test('les silences du début et de la fin sont retirés', () => { const d = new Float32Array(48000); for (let i = 20000; i < 24000; i++) d[i] = .3; const x = tidy(d, 24000); assert.ok(x.length < 9000 && x.length >= 4000); });

test('une réponse écrite devient des répliques à dire', () => {
  const l = spoken({ text: 'Voici :\n• un pigment\n1. La sève\n2. Le stomate', q: 'La ____ est verte.', choices: ['chlorophylle', 'racine'] }).map(x => x.text); assert.deepEqual(l, ['Voici :', 'un pigment', 'Premièrement, La sève', 'Deuxièmement, Le stomate', 'La , trou, est verte.', 'Réponse A : chlorophylle', 'Réponse B : racine']);
});
test('à l’oral, on désigne un choix par sa lettre, son rang ou ses mots', () => {
  const c = ['un pigment vert qui absorbe la lumière', 'un liquide riche en sucres', 'une ouverture sous la feuille']; for (const [t, i] of [['B', 1], ['réponse bé', 1], ['La troisième.', 2], ['la première', 0], ['la dernière', 2], ['c’est un liquide avec des sucres', 1], ['une ouverture', 2], ['C.', 2]]) assert.equal(choice(t, c), c[i], t); assert.equal(choice('je ne sais pas', c), 'je ne sais pas');
});
test('ce qui est dit dans un podcast vient du cours', () => { const c = mk(), e = pod.episode(c, { format: 'duo', minutes: 5 }); const src = e.lines.filter(l => l.src); assert.ok(src.length > 2); for (const l of src.slice(0, 6)) assert.ok(inside(c, l.text).length <= 6, l.text); });
