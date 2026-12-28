import test from 'node:test'; import assert from 'node:assert/strict';
import { toBlocks, analyze } from '../../src/document/analyze.js'; import { makeCards } from '../../src/learning/cards.js'; import { reply } from '../../src/ai/teacher.js'; import { ROLES, hello } from '../../src/ai/roles.js';
const T = `La photosynthèse\n\nLa photosynthèse est le processus par lequel les plantes fabriquent du glucose grâce à la lumière. La chlorophylle est un pigment vert qui capte la lumière du soleil. Le stomate est un petit orifice de la feuille par lequel entre le dioxyde de carbone. La sève élaborée est un liquide sucré qui transporte le glucose dans toute la plante. Une plante privée de lumière dépérit car elle ne fabrique plus de glucose.`;
const mk = () => { const c = { id: 'c', title: 'La photosynthèse', level: '6e', docs: [{ id: 'd', name: 'Cours', blocks: toBlocks(T) }] }; c.analysis = analyze(c.docs, c); return c; };
const env = { info: () => ({ score: 0, last: 0, n: 0 }), profile: { level: '6e' }, rand: (() => { let i = 0; return () => (i = (i * 16807 + 11) % 2147483647) / 2147483647; })() };
const say = (c, h, role, text, o) => reply(c, h, text, { ...env, role, ...o }), H = () => ({ messages: [], ctx: {} });
test('chaque rôle se présente et se conduit autrement', () => { assert.equal(ROLES.length, 6); assert.equal(new Set(ROLES.map(r => hello(r.id, 'X'))).size, 6); });
test('le tuteur demande un essai et ne donne pas la réponse', async () => {
  const c = mk(), h = H(), a = await say(c, h, 'tuteur', 'C’est quoi la chlorophylle ?'); assert.match(a.text, /sais déjà/); assert.doesNotMatch(a.text, /pigment/);
  const b = await say(c, h, 'tuteur', 'je sais pas'); assert.doesNotMatch(b.text, /pigment vert/); const d = await say(c, h, 'tuteur', 'un pigment vert qui capte la lumière'); assert.match(d.text, /^Oui/); assert.equal(d.evidence.ok, 1);
  const p = await say(c, H(), 'prof', 'C’est quoi la chlorophylle ?'); assert.match(p.text, /pigment/);
  const e = await say(c, H(), 'tuteur', 'Résous 3x + 5 = 20'); assert.match(e.text, /Qu’est-ce qu’on cherche/); assert.doesNotMatch(e.text, /\b5\b.*=.*x/);
});
test('l’examinateur ne commente rien avant la fin et note sur 20', async () => {
  const c = mk(), h = H(); let r = await say(c, h, 'examinateur', 'Commencer l’oral'); assert.match(r.text, /Question 1 sur/); const n = h.ctx.oral.qs.length;
  assert.match((await say(c, h, 'examinateur', 'un indice')).text, /Pas d’aide/);
  for (let i = 0; i < n; i++) { const q = h.ctx.oral.qs[h.ctx.oral.i], good = q.options ? q.options.find(o => o.ok).t : q.expected; r = await say(c, h, 'examinateur', i === 0 ? 'je passe' : good); if (i < n - 1) { assert.match(r.text, /^C’est noté/); assert.ok(!r.evidence); } }
  assert.match(r.text, /sur 20/); assert.equal(r.evidence.length, n); assert.equal(r.evidence[0].ok, 0); assert.ok(r.evidence.slice(1).every(e => e.ok === 1), r.text); assert.equal(h.ctx.oral, null);
});
test('le coach de mémorisation règle la date des cartes', async () => {
  const c = mk(), cards = makeCards(c).map((k, i) => ({ ...k, id: 'k' + i })), seen = [], grade = (k, g) => { seen.push(g); k.fsrs = { due: Date.now() + 864e5, last_review: 1 }; return k; }, h = H();
  let r = await say(c, h, 'memoire', 'Commencer', { cards, grade }); assert.match(r.text, /Carte 1 sur/); const k = cards.find(x => x.id === h.ctx.mem.ids[0]); r = await say(c, h, 'memoire', k.back, { cards, grade }); assert.match(r.text, /^Oui\./); assert.match(r.text, /demain/);
  await say(c, h, 'memoire', 'Une astuce', { cards, grade }); await say(c, h, 'memoire', 'je ne sais pas', { cards, grade }); assert.deepEqual(seen, ['good', 'again']);
});
test('le correcteur compare au cours et reconnaît une deuxième version', async () => {
  const c = mk(), h = H(), a = await say(c, h, 'correcteur', 'La chlorophylle est dans les feuilles des arbres. Napoléon est mort à Sainte-Hélène.'); assert.match(a.text, /Chlorophylle : (à revoir|en partie)/); assert.match(a.text, /Pas vérifiable/); assert.match(a.text, /Napoléon/);
  const b = await say(c, h, 'correcteur', 'La chlorophylle est un pigment vert. Il capte la lumière du soleil.'); assert.match(b.text, /Deuxième lecture/); assert.match(b.text, /juste/); assert.match(b.text, /Bien ajouté/);
  assert.equal((await say(c, H(), 'correcteur', 'Le chat dort sur le tapis du salon toute la journée.')).origin, 'absent');
});
test('le créateur fabrique le nombre et le type demandés, corrigé après un essai', async () => {
  const c = mk(), h = H(), a = await say(c, h, 'createur', '3 questions faciles'); assert.equal(h.ctx.set.l.length, 3); assert.ok(a.take); assert.match((await say(c, h, 'createur', 'Le corrigé')).text, /As-tu essayé/); assert.match((await say(c, h, 'createur', 'Le corrigé')).text, /^Corrigé/);
  const m = await say({ ...mk(), docs: [], analysis: { chapters: [], notions: [], formulas: [], causes: [], relations: [] } }, H(), 'createur', '4 calculs faciles'); assert.match(m.text, /4\. /);
});
