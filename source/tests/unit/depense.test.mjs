import { test } from 'node:test'; import assert from 'node:assert/strict'; import { usage, cost, allowed, CAP } from '../../src/ai/providers.js';
const at = new Date(2026, 11, 28, 12), net = { url: 'https://ia.test/v1', model: 'x' };
test('un service jamais utilisé part de zéro', () => { const u = usage(net, at); assert.deepEqual([u.today, u.n, u.inp, u.out], [0, 0, 0, 0]); assert(allowed(net)); });
test('la limite du jour arrête les envois, et repart le lendemain', () => {
  const now = usage(net), c = { ...net, use: { ...now, today: CAP, n: 40 } }; assert(!allowed(c)); assert(allowed({ ...c, cap: CAP + 1 }));
  assert.equal(usage({ ...net, use: { day: '2026-12-27', month: '2026-12', today: 30, n: 30, inp: 9, out: 9 } }, at).today, 0); assert.equal(usage({ ...net, use: { day: '2026-12-27', month: '2026-12', today: 30, n: 30, inp: 9, out: 9 } }, at).n, 30);
  assert.equal(usage({ ...net, use: { day: '2026-11-30', month: '2026-11', today: 3, n: 30, inp: 9, out: 9 } }, at).n, 0, 'nouveau mois'); });
test('un serveur sur l’ordinateur n’a pas de limite', () => assert(allowed({ url: 'http://localhost:11434/v1', use: { ...usage(net), today: 999 } })));
test('la dépense suit les deux prix, et reste inconnue sans prix', () => { const u = { inp: 2e6, out: 5e5 }; assert.equal(cost({ ...net, pin: 1, pout: 4 }, u), 4); assert.equal(cost(net, u), null); });
