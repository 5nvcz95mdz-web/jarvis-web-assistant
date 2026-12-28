import test from 'node:test'; import assert from 'node:assert/strict';
import * as g from '../../src/notebook/geometry.js'; import { docText, docImages, wordCount } from '../../src/notebook/doc-text.js'; import { paper } from '../../src/notebook/papers.js';
const wave = (x1, y1, x2, y2, n = 40, a = 0) => Array.from({ length: n + 1 }, (_, i) => [x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n + a * Math.sin(i), .5]);
// Tremblement reproductible, pour ressembler à un geste réel.
const shaky = (pts, a = 2) => pts.map(([x, y], i) => [x + a * Math.sin(i * 12.9), y + a * Math.cos(i * 7.3), .5]);
const poly = (c, n = 20) => c.flatMap((a, i) => { const b = c[(i + 1) % c.length]; return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }).concat([c[0]]);

test('un tracé enregistré garde ses positions à un dixième près', () => { const pts = [[12.34, 56.78, .333], [999.96, 1413.94, 1]], back = g.pointsOf({ p: g.pack(pts) }); back.forEach((q, i) => { assert.ok(Math.abs(q[0] - pts[i][0]) <= .051 && Math.abs(q[1] - pts[i][1]) <= .051 && Math.abs(q[2] - pts[i][2]) <= .0051); }); });
test('formes redressées : droite, cercle, ellipse, rectangle, triangle, angle', () => {
  assert.equal(g.recognise(shaky(wave(100, 100, 400, 260))).kind, 'droite');
  const h = g.recognise(shaky(wave(100, 100, 400, 104), 1)); assert.equal(h.pts[0][1], h.pts[1][1], 'une droite presque horizontale devient horizontale');
  const c = g.recognise(shaky([...g.ellipse(300, 300, 90, 88), [390, 300]])); assert.equal(c.kind, 'ellipse'); const b = g.bboxOf(c.pts); assert.ok(Math.abs(b.w - b.h) < 2, 'presque rond devient rond');
  assert.equal(g.recognise(shaky([...g.ellipse(300, 300, 160, 70), [460, 300]])).kind, 'ellipse');
  assert.equal(g.recognise(shaky(poly([[100, 100], [400, 105], [398, 300], [102, 296]]))).kind, 'rectangle');
  assert.equal(g.recognise(shaky(poly([[200, 100], [320, 300], [80, 300]]))).kind, 'triangle');
  assert.equal(g.recognise(shaky([...wave(100, 100, 100, 300), ...wave(100, 300, 300, 300)], 1)).kind, 'angle');
});
test('l’écriture ordinaire n’est pas transformée en forme', () => { assert.equal(g.recognise(wave(100, 100, 260, 100, 60, 25)), null); assert.equal(g.recognise([[1, 1], [4, 3], [6, 2]]), null); });
test('gomme précise : coupe au milieu, laisse les bouts, ignore ce qui est loin', () => {
  const l = wave(0, 0, 200, 0, 20), r = g.cut(l, [100, -10], [100, 10], 10); assert.equal(r.length, 2); assert.ok(r[0].at(-1)[0] < 91 && r[1][0][0] > 109); assert.equal(g.cut(l, [100, 50], [120, 50], 10), null); assert.deepEqual(g.cut([[5, 5, .5]], [5, 5], [5, 5], 8), []);
});
test('gomme rapide : un passage entre deux points éloignés est bien détecté', () => assert.ok(g.hits([[0, 0], [300, 0]], [150, -200], [150, 200], 2)));
test('gomme sur une forme fermée : reste un seul morceau', () => { const sq = [[0, 0], [100, 0], [100, 100], [0, 100]], r = g.cut(sq, [100, 50], [100, 50], 10, true); assert.equal(r.length, 1); });
test('lasso : dedans, dehors, contour creux', () => { const u = [[0, 0], [100, 0], [100, 100], [60, 100], [60, 40], [40, 40], [40, 100], [0, 100]]; assert.ok(g.inPolygon(u, 20, 80)); assert.ok(!g.inPolygon(u, 50, 80)); assert.ok(!g.inPolygon(u, 150, 10)); });
test('papiers : chaque modèle dessine bien quelque chose, sauf la page blanche', () => { for (const k of ['seyes', 'ligne', 'petits', 'maths', 'cornell']) assert.ok(paper(k, 1000, 1414).lines.length > 3, k); assert.ok(paper('points', 1000, 1414).dots.length); const b = paper('blanc', 1000, 1414); assert.equal((b.lines?.length || 0) + (b.dots?.length || 0), 0); });
test('page au clavier : titres, listes, tableau, formule et images lisibles par l’analyse', () => {
  const t = s => ({ type: 'text', text: s }), p = (...c) => ({ type: 'paragraph', content: c }), doc = { type: 'doc', content: [{ type: 'heading', attrs: { level: 2 }, content: [t('Le cœur')] }, p(t('Loi : '), { type: 'math', attrs: { tex: 'Q = F' } }), { type: 'bulletList', content: [{ type: 'listItem', content: [p(t('un')), { type: 'bulletList', content: [{ type: 'listItem', content: [p(t('un bis'))] }] }] }] }, { type: 'table', content: [{ type: 'tableRow', content: [{ type: 'tableCell', content: [p(t('A'))] }, { type: 'tableCell', content: [p(t('B'))] }] }] }, { type: 'image', attrs: { file: 'f1' } }] };
  const x = docText(doc); for (const s of ['## Le cœur', 'Loi : Q = F', '- un', '- un bis', 'A | B']) assert.ok(x.includes(s), s + ' dans ' + x); assert.deepEqual(docImages(doc), ['f1']); assert.equal(docText(null), ''); assert.equal(wordCount('L’été, 3 mots'), 4);
});
