import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { toBlocks, analyze } from '../../src/document/analyze.js';
import { makeCards } from '../../src/learning/cards.js';
import { buildExam, correct, followUp } from '../../src/learning/exam.js';
import { assess, hints } from '../../src/pedagogy/feedback.js';
import { mastery } from '../../src/pedagogy/mastery.js';
import { choose, recordOutcome, adaptDifficulty } from '../../src/pedagogy/selector.js';
import { SKILLS, ACTIVITIES, REFS } from '../../src/pedagogy/skills.js';
import { schedule, isDue, recall, GRADE } from '../../src/planning/memory.js';
import { plan, needBreak } from '../../src/planning/planner.js';
import { TOPICS, makeExercise, check, supportStage } from '../../src/learning/practice.js';
import { sheet, script, glossary } from '../../src/learning/course.js';
import { diff } from '../../src/learning/diff.js';
import { rng, DAY, dayKey, addDays } from '../../src/core/util.js';
import { Search } from '../../src/core/text.js';
const fx = f => fs.readFileSync(new URL('../fixtures/' + f, import.meta.url), 'utf8');
const mk = (f, o = {}) => { const docs = [{ id: 'd1', name: f, blocks: toBlocks(typeof f === 'string' && f.endsWith('.txt') ? fx(f) : f) }]; const c = { id: 'c1', title: 'Cours', subject: '', docs, ...o }; c.analysis = analyze(docs, c); c.cards = makeCards(c); return c; };
const simple = mk('simple.txt'), complexe = mk('complexe.txt');
const N = (c, t) => c.analysis.notions.find(n => n.title.toLowerCase().includes(t));
const M = (o = {}) => ({ score: .5, dims: { reconnaissance: null, rappel: null, comprehension: null, application: null, raisonnement: null }, status: 'encours', recurring: false, falseCertainty: 0, weakest: null, n: 2, ...o });

test('cours simple : notions, définitions, exemples, provenance', () => {
  for (const t of ['photosynthèse', 'chlorophylle', 'chloroplastes', 'sève brute', 'sève élaborée', 'stomates']) assert.ok(N(simple, t)?.def, 'définition manquante : ' + t);
  assert.ok(N(simple, 'sève élaborée').examples.length);
  for (const n of simple.analysis.notions) if (n.def) { const b = simple.docs[0].blocks.find(b => b.id === n.def.src.block); assert.ok(b.text.toLowerCase().includes(n.def.text.slice(0, 25).toLowerCase())); }
  assert.ok(simple.analysis.causes.length >= 1); assert.equal(simple.analysis.lists[0].items.length, 3);
});
test('cours complexe : prérequis, formules, tableau, relations, lacunes signalées', () => {
  assert.ok(N(complexe, 'insuffisance').def); assert.ok(N(complexe, 'système rénine').prereq.includes(N(complexe, 'volémie').id));
  assert.ok(complexe.analysis.formulas.some(f => f.text.includes('Fc × VES'))); assert.equal(complexe.analysis.tables[0].rows.length, 3);
  assert.ok(complexe.analysis.relations.length); assert.ok(complexe.analysis.gaps.some(g => /schéma/.test(g.text)));
});
test('document incomplet : signalé, rien d’inventé', () => { const c = mk('Mitose\n\nà compléter'); assert.ok(c.analysis.gaps.length >= 1); assert.equal(c.cards.length, 0); assert.equal(buildExam(c).length, 0); });
test('cartes : récupération active, réponse présente dans la source', () => {
  assert.ok(simple.cards.length >= 12); const src = strip(simple.docs[0].blocks.map(b => b.text).join(' '));
  for (const c of simple.cards.filter(c => c.type !== 'liste')) assert.ok(src.includes(strip(c.back).replace(/[.]$/, '').slice(0, 30)), c.back);
  for (const c of simple.cards.filter(c => c.type === 'trou')) assert.ok(c.front.includes('_____') && !c.front.includes(c.back));
});
const strip = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
test('réponse juste, partielle, fausse, contresens, confusion, valeur', () => {
  const e = N(simple, 'chlorophylle').def.text;
  assert.equal(assess('c’est un pigment de couleur verte qui absorbe la lumière', e).verdict, 'juste');
  const photo = N(simple, 'photosynthèse').def.text, p = assess('les plantes utilisent la lumière', photo, { title: 'photosynthèse' }); assert.equal(p.verdict, 'partiel'); assert.ok(p.missing.length);
  assert.equal(assess('un os du pied', e).verdict, 'faux'); assert.equal(assess('', e).cause.id, 'oubli');
  assert.equal(assess('un pigment qui libère la lumière verte', e).cause.id, 'contresens');
  const others = [{ id: 'x', title: 'Stomates', text: N(simple, 'stomates').def.text }];
  assert.equal(assess('des ouvertures microscopiques sous les feuilles', e, { others }).cause.id, 'confusion');
  assert.equal(assess('supérieure à 30 %', 'supérieure à 50 %').cause.id, 'valeur');
  assert.ok(assess('un os du pied', e, { confidence: 3 }).cause.falseCertainty); assert.equal(hints(e).length, 3);
});
test('une bonne réponse le jour même ne donne jamais « maîtrisée »', () => {
  const t = Date.now(), same = Array.from({ length: 12 }, (_, i) => ({ t: t + i * 1e4, dim: 'rappel', ok: 1, gap: 1e4 }));
  assert.notEqual(mastery(same, t).status, 'maitrisee');
  const later = [...same.slice(0, 2), { t: t + 2 * DAY, dim: 'rappel', ok: 1, gap: 2 * DAY }, { t: t + 7 * DAY, dim: 'comprehension', ok: 1, gap: 5 * DAY }];
  assert.equal(mastery(later, t + 7 * DAY, .95).status, 'maitrisee');
  assert.equal(mastery([...later, { t: t + 20 * DAY, dim: 'rappel', ok: 0, gap: 13 * DAY }], t + 20 * DAY, .9).status, 'oubliee');
});
test('erreur ponctuelle ou récurrente', () => { const t = 1e12, f = k => ({ t: t + k * DAY, dim: 'rappel', ok: 0, gap: DAY }), g = k => ({ ...f(k), ok: 1 }); assert.equal(mastery([g(1), f(2), g(3)]).recurring, false); const m = mastery([g(1), f(2), f(3)]); assert.equal(m.recurring, true); });
test('sélecteur : dépend de la nature, de l’état et change après échecs répétés', () => {
  const base = { levelId: 'tle' }, q = (nature, m, o) => choose({ notion: { nature }, m: M(m), ...base, ...o });
  assert.equal(q('vocabulaire', {}).skill === 'langues' || q('vocabulaire', {}).skill === 'memorisation', true);
  assert.equal(q('concept', { status: 'nouvelle', n: 0 }).skill, 'comprehension'); assert.equal(q('procedure', { status: 'nouvelle', n: 0 }).skill, 'pratique');
  assert.equal(q('fait', { status: 'oubliee' }).skill, 'memorisation');
  const a = q('concept', { recurring: true, status: 'fragile' }, { recent: ['comprehension'] }); assert.notEqual(a.skill, 'comprehension'); assert.ok(a.reasons.some(r => /change/.test(r)));
  assert.equal(q('fait', { n: 5 }, { examDays: 3 }).skill, 'examens');
});
test('le sélecteur apprend des résultats différés, prudemment', () => {
  const s = {}, get = () => choose({ notion: { nature: 'concept' }, m: M({ status: 'encours', dims: { ...M().dims, comprehension: .7, rappel: .7 } }), levelId: 'tle', stats: s }).ranking.find(r => r.id === 'comprehension').v;
  const v0 = get(); recordOutcome(s, 'comprehension', 'concept', 0); assert.ok(v0 - get() < .05); for (let i = 0; i < 12; i++) recordOutcome(s, 'comprehension', 'concept', 0); assert.ok(v0 - get() > .2);
});
test('skills : structure complète, activités et références existantes', () => { assert.equal(SKILLS.length, 10); for (const s of SKILLS) { for (const f of ['id', 'name', 'goal', 'methods', 'when', 'prereq', 'params', 'success', 'limits', 'combine']) assert.ok(s[f], s.id + f); s.activities.forEach(a => assert.ok(ACTIVITIES[a])); s.refs.forEach(r => assert.ok(REFS[r], r)); s.combine.forEach(c => assert.ok(SKILLS.some(x => x.id === c))); } });
test('FSRS : intervalles croissants, oubli, plafond avant examen', () => {
  let t = new Date(2027, 0, 4, 10).getTime(), c = {}, gaps = []; for (let i = 0; i < 6; i++) { c.fsrs = schedule(c, GRADE.good, t); gaps.push(c.fsrs.due - t); t = c.fsrs.due; }
  assert.ok(gaps[5] > gaps[3] && gaps[3] > gaps[1]); assert.ok(recall(c, t) > .85 && recall(c, t) < .95);
  const f = schedule(c, GRADE.again, t); assert.ok(f.due - t < DAY);
  const exam = dayKey(addDays(t, 6)), e = schedule(c, GRADE.easy, t, { exam }); assert.ok(e.due < addDays(t, 6)); assert.ok(isDue({ fsrs: e }, addDays(t, 6)));
});
test('planning : prérequis avant, budget respecté, fatigue, réorganisation après évaluation', () => {
  const now = new Date(2027, 0, 4, 9).getTime(), c = { ...complexe, level: 'med', examDate: dayKey(addDays(now, 10)) }, st = {}, info = n => st[n.id] || M({ status: 'nouvelle', score: 0, n: 0 });
  const args = { courses: [c], cards: [], info, profile: { level: 'med', minutes: 45 }, stats: {}, now }; const p = plan(args);
  assert.ok(p.days[0].items.length >= 2); for (const d of p.days) assert.ok(d.items.filter(i => i.kind !== 'examen').reduce((a, i) => a + i.min, 0) <= 45 + 1);
  const order = p.days.flatMap(d => d.items).filter(i => i.kind === 'notion').map(i => i.notionId), v = N(c, 'volémie').id, r = N(c, 'système rénine').id; assert.ok(order.indexOf(v) < order.indexOf(r));
  assert.ok(p.days.slice(10).every(d => !d.items.length)); assert.ok(p.days.some(d => d.items.some(i => i.kind === 'examen')));
  assert.ok(plan({ ...args, profile: { level: 'med', minutes: 45, fatigue: 2 } }).days[0].minutes < p.days[0].minutes);
  const lastId = order.at(-1); for (const n of c.analysis.notions) st[n.id] = M({ status: 'encours', score: .7, last: 0 }); st[lastId] = M({ status: 'fragile', score: .1, recurring: true, last: 0 });
  assert.equal(plan(args).days[0].items.find(i => i.kind === 'notion').notionId, lastId);
});
test('pause : seulement si le bloc est fini ou si les résultats chutent', () => { const b = { work: 25, rest: 5 }, ok = Array(10).fill({ ok: 1, ms: 5e3 }); assert.equal(needBreak(ok, 0, b, 7 * 6e4), null); assert.ok(needBreak([...ok, ...Array(5).fill({ ok: 0, ms: 5e3 })], 0, b, 7 * 6e4)); assert.ok(needBreak([], 0, b, 26 * 6e4)); });
test('examen : questions, correction, notion à revoir, nouvelle question', () => {
  for (const [c, types] of [[simple, ['qcm', 'trou', 'ouverte', 'pourquoi']], [complexe, ['qrm', 'qcm', 'ouverte', 'cas']]]) for (let s = 0; s < 40; s++) {
    const ex = buildExam(c, { count: 10, types, choices: 5, rand: rng(s), cards: c.cards }); assert.ok(ex.length >= 8);
    for (const q of ex) {
      if (q.options) { const ok = q.options.map((o, i) => o.ok ? i : -1).filter(i => i >= 0); assert.ok(ok.length && ok.length < q.options.length, q.type); if (q.type === 'qcm') assert.equal(ok.length, 1); assert.equal(correct(q, ok, c).ok, 1); const bad = q.options.findIndex(o => !o.ok), r = correct(q, [bad], c, 3); assert.ok(r.ok < 1 && r.cause && r.explain); }
      else { assert.equal(correct(q, q.expected, c).ok, 1, q.type + q.q + q.expected); assert.equal(correct(q, '', c).ok, 0); }
      assert.ok(q.src?.block);
    }
    assert.ok(followUp(ex[0], c, c.cards, rng(s)));
  }
});
test('exercices : 200 tirages par type, réponse et étapes cohérentes', () => { for (const t of TOPICS) for (let i = 0; i < 200; i++) { const e = makeExercise(t.id, rng(i)); assert.ok(check(e, String(e.a)), t.id); assert.ok(!check(e, 'zz')); assert.ok(!check(e, '')); assert.ok(e.steps.at(-1).replace(/\s/g, '').includes(String(e.a).replace('.', ',').replace(/\s/g, '')) || e.steps.at(-1).includes(String(e.a)), t.id + JSON.stringify(e)); } assert.equal(supportStage([]), 'exemple'); assert.equal(supportStage([1, 1]), 'seul'); assert.equal(supportStage([1, 0, 0]), 'exemple'); });
test('supports : fiche, glossaire, scripts audio', () => { assert.ok(sheet(simple).length); assert.ok(sheet(simple, 0)[0].notions.length); assert.ok(glossary(simple).length >= 6); for (const m of ['cours', 'dialogue', 'questions', 'rapide']) assert.ok(script(simple, m).length > 5); assert.ok(script(simple, 'dialogue').some(l => l.who === 1)); });
test('recherche de passage', () => { const s = new Search(simple.docs[0].blocks); assert.ok(/pigment/.test(s.find('à quoi sert la chlorophylle ?')[0].item.text)); assert.equal(s.find('révolution française').length, 0); });
test('dictée', () => { assert.equal(diff('Les chats dorment.', 'Les chats dorment.').errors, 0); const d = diff('Les chats dorment.', 'Les chat dorment.'); assert.equal(d.errors, 1); assert.deepEqual(d.parts.find(p => p.want), { want: 'chats', got: 'chat' }); });
test('adaptation de la difficulté', () => { assert.equal(adaptDifficulty(2, [1, 1, 1, 1], 'lycee'), 3); assert.equal(adaptDifficulty(2, [0, 0, 1, 0], 'lycee'), 1); });

test('un contraire n’est jamais pris pour une faute de frappe', async () => {
  const { near, stems } = await import('../../src/core/text.js'), n = (a, b) => near(stems(a)[0], stems(b)[0]);
  for (const [a, b] of [['hypertension', 'hypotension'], ['abduction', 'adduction'], ['absorption', 'adsorption'], ['hyperkaliémie', 'hypokaliémie'], ['mitose', 'méiose'], ['artère', 'artériole'], ['afférent', 'efférent'], ['systolique', 'diastolique'], ['nitrite', 'nitrate'], ['sulfite', 'sulfate'], ['hydrophile', 'hydrophobe'], ['maximum', 'minimum'], ['intracellulaire', 'intercellulaire'], ['prégnance', 'postgnance'], ['endogène', 'exogène'], ['tachycardie', 'bradycardie'], ['lactase', 'lactose'], ['glucagon', 'glycogène']]) assert.equal(n(a, b), false, `${a} / ${b}`);
  for (const [a, b] of [['chlorophylle', 'chlorophile'], ['photosynthèse', 'fotosynthèse'], ['noyau', 'noyaux'], ['oxygène', 'oxigene'], ['mitochondrie', 'mitochondries']]) assert.equal(n(a, b), true, `${a} / ${b}`);
});
test('deux notions proches restent séparées', async () => {
  const { analyze, toBlocks } = await import('../../src/document/analyze.js');
  const a = analyze([{ id: 'd', name: 'x', blocks: toBlocks('L’hypertension est une pression artérielle trop élevée.\n\nL’hypotension est une pression artérielle trop basse.\n\nL’abduction est un mouvement qui écarte un membre du corps.\n\nL’adduction est un mouvement qui rapproche un membre du corps.') }], {});
  assert.equal(a.notions.length, 4);
});
