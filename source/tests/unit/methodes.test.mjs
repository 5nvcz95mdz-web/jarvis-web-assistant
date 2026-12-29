import test from 'node:test'; import assert from 'node:assert/strict';
import { dateIn, events, puzzle, inOrder } from '../../src/learning/timeline.js'; import { parse, compute, trend, show, order, say } from '../../src/learning/simulate.js'; import { bridges } from '../../src/learning/bridges.js';
const course = (id, subject, notions, blocks = []) => ({ id, title: id, subject, docs: [{ id: 'd' + id, blocks: blocks.map((t, i) => ({ id: 'b' + i, type: 'p', text: t })) }], analysis: { notions } });
test('les dates du cours sont lues, les quantités non', () => {
  assert.equal(dateIn('Le 14 juillet 1789, prise de la Bastille').show, '14 juillet 1789'); assert.equal(dateIn('La guerre dure de 1914 à 1918').show, '1914 à 1918'); assert.equal(dateIn('1939-45 : guerre').show, '1939 à 1945'); assert.equal(dateIn('en 52 av. J.-C.').at, -52); assert(dateIn('au XIXe siècle').at > 1800); assert.equal(dateIn('Il y avait 1500 soldats'), null); assert.equal(dateIn('Une distance de 1200 km'), null); assert.equal(dateIn('Le cœur bat'), null);
  assert(dateIn('5 mai 1789').at < dateIn('14 juillet 1789').at);
});
test('la frise garde le fait et sa source', () => {
  const e = events(course('h', 'Histoire', [], ['En 1916, la bataille de Verdun fait des centaines de milliers de victimes.', 'L’armistice est signé le 11 novembre 1918.', '28 juin 1914 : assassinat de François-Ferdinand à Sarajevo', 'Un texte sans date.']));
  assert.deepEqual(e.map(x => x.show), ['28 juin 1914', '1916', '11 novembre 1918']); assert.equal(e[0].text, 'Assassinat de François-Ferdinand à Sarajevo'); assert.equal(e[1].text, 'La bataille de Verdun fait des centaines de milliers de victimes'); assert.equal(e[2].text, 'L’armistice est signé'); assert.equal(e[2].src.block, 'b1');
  for (let i = 0; i < 40; i++) { const p = puzzle(e); assert.equal(p.good.length, 3); assert(!p.mix.every((x, k) => x === p.good[k]), 'toujours mélangé'); } assert.equal(puzzle(e.slice(0, 2)), null); assert.equal(inOrder(e), 1); assert.equal(inOrder([...e].reverse()), 0);
});
test('une formule du cours se calcule sans exécuter de code', () => {
  const f = parse('Dc = Fc × VES'); assert.deepEqual(f.vars, ['Fc', 'VES']); assert.equal(compute(f.tree, { Fc: 70, VES: .07 }).toFixed(1), '4.9'); assert.equal(trend(f, { Fc: 2, VES: 3 }, 'Fc').ratio, 2);
  assert.equal(compute(parse('E = m × c²').tree, { m: 2, c: 3 }), 18); assert.equal(compute(parse('A = 2(x + 1) - 3').tree, { x: 4 }), 7); assert.equal(compute(parse('v = d / t').tree, { d: 10, t: 4 }), 2.5); assert.equal(compute(parse('y = a^2^3').tree, { a: 2 }), 256); assert.equal(compute(parse('S = 8 - a - b').tree, { a: 2, b: 3 }), 3); assert.equal(trend(parse('v = d / t'), { d: 10, t: 4 }, 't').dir, -1);
  for (const bad of ['a = b = c', 'x = alert(1); y', 'H2O', 'a = ', 'a = {}', 'a = b [c]', 'x = x + 1', 'Triple Entente = France, RU, Russie']) assert.equal(parse(bad), null, bad); assert.equal(show(1 / 0), 'impossible'); assert.equal(show(2.5), '2,5');
});
test('un pont entre deux cours cite une phrase existante', () => {
  const n = (id, title, k, t) => ({ id, title, k, def: { text: t }, sentences: [] }), a = course('svt', 'SVT', [n('1', 'Photosynthèse', 'photosynthe', 'Fabrication de matière')]), b = course('chimie', 'Chimie', [n('2', 'Photosynthèse', 'photosynthe', 'Réaction qui utilise la lumière'), n('3', 'Lumière', 'lumier', 'Onde')]);
  const r = bridges(a, [a, b]); assert.equal(r.length, 1); assert.equal(r[0].text, 'Réaction qui utilise la lumière'); assert.equal(r[0].course.id, 'chimie'); assert.deepEqual(bridges(a, [a]), []);
});
test('Le calcul pas à pas suit l’ordre des opérations, et π n’est pas une lettre à régler', () => {
  const go = (t, x) => { const f = parse(t); return order(f.tree).map(o => say(o, x)); };
  assert.deepEqual(go('Ec = 1/2 × m × v²', { m: 4, v: 3 }), ['Divise 1 par 2 : 0,5.', 'Multiplie 0,5 par 4 : 2.', 'Mets 3 au carré : 9.', 'Multiplie 2 par 9 : 18.']);
  assert.deepEqual(go('x = (a + b) × c', { a: 2, b: 3, c: 4 }), ['Additionne 2 et 3 : 5.', 'Multiplie 5 par 4 : 20.']); assert.deepEqual(go('T = √(l/g)', { l: 8, g: 2 }), ['Divise 8 par 2 : 4.', 'Prends la racine carrée de 4 : 2.']);
  const c = parse('A = 2πr'); assert.deepEqual(c.vars, ['r']); assert.equal(compute(c.tree, { r: 1 }).toFixed(3), '6.283'); const p = parse('Puissance : P = U × I'); assert.equal(p.name, 'P'); assert.deepEqual(p.vars, ['U', 'I']);
});
