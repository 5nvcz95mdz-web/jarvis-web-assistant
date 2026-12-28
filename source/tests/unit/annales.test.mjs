import test from 'node:test'; import assert from 'node:assert/strict'; import { parse, ready, toExam } from '../../src/learning/annals.js'; import { labels, hit } from '../../src/learning/plates.js';
const show = q => q.options.map((o, i) => o.ok ? String.fromCharCode(65 + i) : '').join('');
test('QCM étiquetés, réponse sous chaque question, explication', () => {
  const [s] = parse(`Question 1 : Parmi les propositions suivantes concernant le cœur, lesquelles sont exactes ?
A. Il possède quatre cavités
B. Le ventricule gauche éjecte le sang dans l'artère
pulmonaire
C) L'oreillette droite reçoit les veines caves
D. Il est innervé
E. Il est situé dans l'abdomen
Réponses : A, C et D
Explication : le ventricule gauche éjecte dans l'aorte.

Question 2 (QRU) : La valve mitrale sépare :
A. Oreillette et ventricule gauches
B. Oreillette et ventricule droits
Réponse : A`);
  assert.equal(s.questions.length, 2); const [a, b] = s.questions; assert.equal(show(a), 'ACD'); assert.equal(a.options[1].t, "Le ventricule gauche éjecte le sang dans l'artère pulmonaire"); assert.match(a.why, /aorte/); assert.equal(a.one, false); assert.equal(show(b), 'A'); assert(ready(a) && ready(b)); assert.match(b.q, /^La valve mitrale/);
});
test('sujet numéroté et grille de réponses à la fin', () => {
  const [s] = parse(`Contrôle de SVT\n1. Où a lieu la photosynthèse ?\na) Dans les racines\nb) Dans les chloroplastes\nc) Dans le sol\n\n2. Quels gaz sont échangés ?\na) Dioxygène\nb) Hélium\nc) Dioxyde de carbone\n\nCorrigé\n1. B\n2. A, C`);
  assert.equal(s.questions.length, 2); assert.deepEqual(s.questions.map(show), ['B', 'AC']); assert.equal(s.questions[0].q, 'Où a lieu la photosynthèse ?'); assert.match(s.intro, /Contrôle de SVT/);
  assert.deepEqual(parse(`QCM 1 : Un ?\nA. x1\nB. y1\nQCM 2 : Deux ?\nA. x2\nB. y2\nC. z2\nRéponses\n1-B 2-ABC`)[0].questions.map(show), ['B', 'ABC']); assert.equal(show(parse('1. Un ?\na) x\nb) y\nc) z\nd) t\nRéponse : b, c et d')[0].questions[0]), 'BCD'); assert.equal(show(parse('Question 1 : Un ?\nA. x\nB. y\nC. z\nRéponse : B Dans tous les cas, y convient.')[0].questions[0]), 'B');
});
test('dossier progressif : énoncé, information ajoutée, question ouverte', () => {
  const [s] = parse(`Dossier progressif n°1 : Un homme de 60 ans consulte pour une douleur thoracique.
Il fume depuis 30 ans.

Question 1 : Quel examen demandez-vous en premier ?
A. Un électrocardiogramme
B. Une radiographie du genou
Réponse : A

L'électrocardiogramme montre un sus-décalage du segment ST.

Question 2 : Quel diagnostic évoquez-vous ?
Réponse : Un infarctus du myocarde`);
  assert(s.deep); assert.match(s.intro, /60 ans.*fume/); assert.equal(s.questions.length, 2); assert.match(s.questions[1].ctx, /sus-décalage/); assert.equal(s.questions[1].expected, 'Un infarctus du myocarde');
  const own = { id: 'o1' }, e = toExam({ sets: [s] }, { analysis: { notions: [{ id: 'n1', k: 'infarctu' }] } }, () => own); assert.equal(e.length, 2); assert(e[0].lock); assert.equal(e[1].story.length, 2); assert.equal(e[1].type, 'ouverte'); assert.equal(e[0].notionId, 'o1');
});
test('réponses marquées dans les propositions', () => {
  assert.equal(show(parse('QCM 1 : Vrai ou faux ?\nA. Un (V)\nB. Deux (F)\nC. Trois (V)')[0].questions[0]), 'AC'); assert.equal(show(parse('Question 1 : Choisir.\n☐ Un\n☑ Deux\n☐ Trois')[0].questions[0]), 'B'); assert.equal(show(parse('Question 1 : Choisir.\nA. Un\nB. Deux *\nC. Trois')[0].questions[0]), 'B');
  const q = parse('Question 1 : Choisir.\nA. Un\nB. Deux\nCorrection\nA. Faux, trop petit\nB. Vrai')[0].questions[0]; assert.equal(show(q), 'B'); assert.match(q.why, /trop petit/);
});
test('rien n’est inventé quand la réponse manque', () => { const [s] = parse('Question 1 : Quelle est la capitale ?\nA. Paris\nB. Rome\nQuestion 2 : Expliquez.'); assert.deepEqual(s.questions.map(ready), [false, false]); assert.equal(parse('Un simple paragraphe sans question.\nEncore une phrase.').length, 0); assert.equal(parse('').length, 0); });
test('légendes d’un schéma : regroupement des lignes, titre écarté, doigt proche', () => {
  const w = (text, x0, y0, x1, y1, confidence = 90) => ({ text, confidence, bbox: { x0, y0, x1, y1 } }), r = labels([[w('Le', 300, 10, 340, 50), w('Rein', 350, 10, 430, 50)], [w('Cortex', 10, 100, 70, 120), w('—', 80, 108, 180, 110), w('Médullaire', 700, 100, 800, 120)], [w('Artère', 10, 200, 60, 220)], [w('rénale', 10, 226, 62, 246)], [w('Uretère', 10, 400, 80, 420)], [w('|||', 300, 300, 310, 330, 20)]], 1000, 700);
  assert.equal(r.title, 'Le Rein'); assert.deepEqual(r.zones.map(z => z.name).sort(), ['Artère rénale', 'Cortex', 'Médullaire', 'Uretère']); const z = [{ id: 'a', x: .1, y: .1, w: .1, h: .05 }, { id: 'b', x: .5, y: .5, w: 0, h: 0 }]; assert.equal(hit(z, 210, 60, 1000, 500).id, 'a'); assert.equal(hit(z, 520, 262, 1000, 500).id, 'b'); assert.equal(hit(z, 800, 400, 1000, 500), null);
});
