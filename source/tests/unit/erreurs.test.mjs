// Aucune erreur technique ne s'affiche telle quelle.
import test from 'node:test'; import assert from 'node:assert/strict'; import { explain } from '../../src/core/errors.js'; import { refuse } from '../../src/document/kind.js';
test('un refus garde sa cause et sa solution, même avec un nom comme iPhone', () => { const x = explain(refuse('Ce fichier vient de l’iPhone.', 'Enregistre-le en PDF.')); assert.equal(x.t, 'Ce fichier vient de l’iPhone. Enregistre-le en PDF.'); });
test('nos phrases passent, les messages du navigateur jamais', () => {
  assert.equal(explain(new Error('Ce modèle est trop gros.')).t, 'Ce modèle est trop gros.');
  for (const e of [new TypeError('Cannot read properties of undefined (reading \'x\')'), new Error('Unexpected token < in JSON at position 0'), new Error('wasm streaming compile failed'), new DOMException('The operation failed', 'UnknownError'), null, undefined, 'texte', { message: 'x is not a function' }]) { const t = explain(e).t; assert.match(t, /^[A-ZÀ-Ý]/); assert.doesNotMatch(t, /undefined|token|JSON|wasm|operation|function/); }
  assert.match(explain(new DOMException('x', 'QuotaExceededError')).t, /place/); assert.match(explain(new RangeError('Array buffer allocation failed')).t, /mémoire/); assert.match(explain(new TypeError('Failed to fetch')).t, /wifi/);
});
