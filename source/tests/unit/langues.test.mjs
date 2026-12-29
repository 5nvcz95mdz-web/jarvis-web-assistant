// Traduction de l'interface : ce qui est traduit l'est bien, ce qui vient d'un cours ne l'est jamais.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { translator } from '../../src/i18n/engine.js'; import { tables } from '../../src/i18n/table.js'; import { logical } from '../../build/logique.mjs';
const T = tables(readFileSync(new URL('../../src/i18n/textes.tsv', import.meta.url), 'utf8')), en = translator(T.en, 'en'), es = translator(T.es, 'es'), ar = translator(T.ar, 'ar');
test('un texte connu est traduit, avec ou sans espace insécable', () => { assert.equal(en('Réviser'), 'Review'); assert.equal(en('Tu es en quelle classe\u00a0?'), 'What grade are you in?'); assert.equal(es('Mes cours'), 'Mis cursos'); assert.equal(ar('Accueil'), 'الرئيسية'); });
test('les nombres gardent leur place et leur pluriel', () => { assert.equal(en('1 carte'), '1 card'); assert.equal(en('0 carte'), '0 cards'); assert.equal(en('12 cartes'), '12 cards'); assert.equal(ar('1 carte'), 'بطاقة واحدة'); assert.equal(ar('2 cartes'), 'بطاقتان'); assert.equal(ar('5 cartes'), '5 بطاقات'); assert.equal(ar('12 cartes'), '12 بطاقة'); });
test('le contenu d’un cours n’est jamais traduit', () => { for (const t of ['La photosynthèse est le processus par lequel les plantes fabriquent du glucose grâce à la lumière, à l’eau et au dioxyde de carbone.', 'Atomes et molécules', 'le point h', 'Chloroplaste', 'La cellule produit de l’énergie. Elle a besoin de dioxygène.', 'Sel et poivre, sucre et eau']) for (const f of [en, es, ar]) assert.equal(f(t), null, t); });
test('un nom de cours reste tel quel dans une phrase traduite', () => { assert.equal(en('Que veux-tu faire avec « La photosynthèse » ?'), 'What do you want to do with “La photosynthèse”?'); });
test('des phrases collées ou une énumération sont traduites en entier, ou pas du tout', () => { assert.equal(en('La corbeille est vide. Rien de noté ce jour.'), 'The bin is empty. Nothing noted that day.'); assert.equal(en('2 maîtrisées, 1 fragile'), '2 mastered, 1 shaky'); assert.equal(en('La corbeille est vide. Le chat dort.'), null); });
test('chaque texte existe dans les trois langues, avec les mêmes valeurs', () => {
  for (const [k, v] of Object.entries(T.en)) { const n = (k.match(/\{#?\}/g) || []).length; for (const l of ['en', 'es', 'ar']) { const x = T[l][k]; assert.ok(x, k); if (typeof x === 'string') { for (const m of x.matchAll(/\{(\d+)\}/g)) assert.ok(+m[1] <= n, k); assert.ok((x.match(/\{\d*\}/g) || []).length <= n, `${l} : ${k}`); assert.doesNotMatch(x, /\{#\}/, k); } } }
});
test('l’arabe est bien écrit en arabe', () => { const latin = Object.entries(T.ar).filter(([, v]) => typeof v === 'string' && !/[\u0600-\u06ff]/.test(v) && /\p{L}{3}/u.test(v)).map(x => x[0]); assert.deepEqual(latin.filter(k => !/Gemini|BTS|Prépa/.test(k)), []); });
test('la feuille de style se retourne sans toucher à ce qui est centré', () => {
  assert.equal(logical('.a{left:3px;margin-right:2px}'), '.a{inset-inline-start:3px;margin-inline-end:2px}'); assert.equal(logical('.a{padding:1px 2px 3px 4px}'), '.a{padding-block:1px 3px;padding-inline:4px 2px}');
  assert.equal(logical('.a{left:50%;margin-left:-4px}'), '.a{left:50%;margin-left:-4px}'); assert.equal(logical('.a{background:url("data:x;left:2px")}'), '.a{background:url("data:x;left:2px")}');
});
