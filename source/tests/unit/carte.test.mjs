// La carte des connaissances : dispositions, liens, et surtout ce qu'elle a le droit de conclure.
import test from 'node:test'; import assert from 'node:assert/strict';
import { place, links, seed } from '../../src/learning/graph.js'; import { brain, why, holes, mixes, keystone, pathTo, sky } from '../../src/learning/brain.js'; import { DAY } from '../../src/core/util.js';
const N = (id, prereq = [], related = []) => ({ id, title: id.toUpperCase(), k: id, prereq, related, sentences: [], examples: [], main: true, def: { text: id + ' est une notion.' } });
const C = (id, notions, relations = []) => ({ id, title: 'Cours ' + id, subject: 'Maths', analysis: { notions, relations, causes: [], chapters: [], formulas: [] } });
const M = (status, n = 3, o = {}) => ({ status, n, score: .5, dims: {}, delayed: null, last: Date.now(), ...o });
const make = (cs, st, x = {}) => brain({ courses: cs, info: n => st[n.id] || M('nouvelle', 0), ...x });

test('la même liste de notions donne toujours la même disposition, dans le cadre', () => {
  const ids = Array.from({ length: 24 }, (_, i) => 'n' + i), e = ids.slice(1).map((x, i) => [ids[Math.floor(i / 3)], x]), a = place(ids, e, { ratio: 1.5 }), b = place(ids, e, { ratio: 1.5 });
  assert.deepEqual([...a], [...b]); for (const [x, y] of a.values()) assert(x >= 0 && x <= 1 && y >= 0 && y <= 1); assert.notEqual(seed('a'), seed('b'));
  const P = [...a.values()]; let near = 9; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) near = Math.min(near, Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1])); assert(near > .03, 'deux étoiles se superposent : ' + near.toFixed(3));
});
test('zéro, une ou deux notions ne font pas échouer la disposition', () => { assert.equal(place([], []).size, 0); assert.deepEqual(place(['a'], []).get('a'), [.5, .5]); for (const [x, y] of place(['a', 'b'], [['a', 'b'], ['a', 'z']]).values()) assert(Number.isFinite(x) && Number.isFinite(y)); });
test('un lien n’est compté qu’une fois, et la base passe avant le simple lien', () => { const l = links(C('c', [N('a', [], ['b']), N('b', ['a'], ['a'])], [{ a: 'a', b: 'b', verb: 'produit' }])); assert.equal(l.length, 1); assert.equal(l[0].k, 'base'); assert.deepEqual([l[0].a, l[0].b], ['a', 'b']); });
test('une seule bonne réponse ne suffit jamais à parler de maîtrise', () => {
  const G = make([C('c', [N('a')])], { a: M('encours', 1) }, { evidence: [{ t: Date.now(), notionId: 'a', ok: 1, dim: 'rappel' }] }), t = why(G.by.get('a')); assert.match(t, /trop tôt pour conclure/); assert.doesNotMatch(t, /maîtris|retenu/i);
});
test('la phrase dit le jour même quand rien n’a été réussi un autre jour', () => { const G = make([C('c', [N('a')])], { a: M('encours', 3) }, { evidence: [1, 1, 1].map(ok => ({ t: Date.now(), notionId: 'a', ok, dim: 'rappel' })) }); assert.match(why(G.by.get('a')), /3 bonnes réponses le jour même/); });
test('la maîtrise compte les réussites d’un autre jour, sans indice', () => {
  const ev = [{ ok: 1, gap: 2 * DAY, dim: 'rappel' }, { ok: 1, gap: 3 * DAY, dim: 'comprehension' }, { ok: 1, gap: 2 * DAY, dim: 'rappel', hints: 1 }, { ok: 1, gap: 9 * DAY, dim: 'reconnaissance' }].map(e => ({ t: Date.now(), notionId: 'a', ...e }));
  const G = make([C('c', [N('a')])], { a: M('maitrisee', 4, { delayed: 1 }) }, { evidence: ev }); assert.match(why(G.by.get('a')), /^2 bonnes réponses au moins un jour après/);
});
test('une notion jamais travaillée n’est pas dite fragile', () => { const G = make([C('c', [N('a')])], {}); assert.match(why(G.by.get('a')), /pas encore travaillée/); assert.equal(G.count('nouvelle'), 1); });
test('une base manquante n’est signalée que si l’élève bute sur ce qui en dépend', () => {
  const cs = [C('c', [N('a'), N('b', ['a']), N('d', ['a'])])]; assert.equal(holes(make(cs, {})).length, 0, 'rien de travaillé, rien à signaler');
  const h = holes(make(cs, { b: M('fragile'), d: M('encours') })); assert.equal(h.length, 1); assert.equal(h[0].x.id, 'a'); assert.deepEqual(h[0].blocks.map(x => x.id).sort(), ['b', 'd']); assert.equal(holes(make(cs, { a: M('maitrisee'), b: M('fragile') })).length, 0);
});
test('une confusion demande au moins deux erreurs', () => {
  const cs = [C('c', [N('a'), N('b')])], e = n => Array.from({ length: n }, () => ({ t: 1, notionId: 'a', ok: 0, cause: 'confusion', with: 'b' })); assert.equal(mixes(make(cs, { a: M('fragile') }, { evidence: e(1) })).length, 0); const m = mixes(make(cs, { a: M('fragile') }, { evidence: e(2) })); assert.equal(m.length, 1); assert.equal(m[0].n, 2);
});
test('le chemin conseillé commence par les bases et ne tourne pas en rond', () => {
  const G = make([C('c', [N('a', ['c']), N('b', ['a']), N('c', ['b'])])], {}), p = pathTo(G.by.get('b')).map(x => x.id); assert.equal(p.at(-1), 'b'); assert.equal(new Set(p).size, p.length); assert(p.length <= 6);
  const H = make([C('c', [N('a'), N('b', ['a']), N('d', ['b'])])], { a: M('maitrisee') }); assert.deepEqual(pathTo(H.by.get('d')).map(x => x.id), ['b', 'd'], 'une base acquise n’est pas remise sur le chemin');
});
test('la notion clé est celle qui en débloque le plus et dont les bases tiennent', () => { const G = make([C('c', [N('a'), N('b', ['a']), N('d', ['a']), N('e', ['b'])])], {}); assert.equal(keystone(G).id, 'a'); assert.equal(keystone(make([C('c', [N('a'), N('b')])], {})), null); });
test('les constellations de plusieurs cours ne se chevauchent pas', () => {
  const cs = Array.from({ length: 7 }, (_, i) => C('c' + i, Array.from({ length: 3 + i * 4 }, (_, j) => N(`x${i}y${j}`)))), s = sky(make(cs, {}), 1.5); assert.equal(s.zones.length, 7);
  for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) { const a = s.zones[i], b = s.zones[j]; assert(Math.hypot(a.x - b.x, a.y - b.y) > (a.r + b.r) * .98, `${i} et ${j}`); } assert(s.box.every(Number.isFinite));
});
