import test from 'node:test'; import assert from 'node:assert/strict'; import { chiffres } from '../../src/voice/chiffres.js';
test('ce que l’élève dit en lettres redevient des chiffres', () => {
  for (const [a, b] of [['en mille neuf cent quatorze', 'en 1914'], ['mille sept cent quatre-vingt-neuf, la Révolution', '1789, la Révolution'], ['vingt et un degrés', '21 degrés'], ['soixante et onze ans', '71 ans'], ['deux mille vingt-six', '2026'], ['trois virgule cinq litres', '3,5 litres'], ['cinq pour cent des cas', '5 % des cas'], ['quatre-vingt-dix-neuf pour cent', '99 %'], ['trois cent mille personnes', '300000 personnes']]) assert.equal(chiffres(a), b);
});
test('un petit nombre seul, un article ou un million restent en lettres', () => { for (const t of ['Il y a deux reins et un cœur.', 'un million de Français', 'Un, deux, trois']) assert.equal(chiffres(t), t); });
