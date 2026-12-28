import test from 'node:test'; import assert from 'node:assert/strict'; import { zipSync, strToU8 } from 'fflate';
import { sniff, decode, open, pdfTrouble } from '../../src/document/kind.js'; import { bare } from '../../src/core/text.js';
const B = (...x) => new Uint8Array(x.flatMap(v => typeof v === 'string' ? [...v].map(c => c.charCodeAt(0)) : v)), file = (name, b) => ({ name, size: b.length, arrayBuffer: async () => b.slice().buffer });
test('le contenu décide du type, pas le nom', () => {
  assert.equal(sniff(B('%PDF-1.7')), 'pdf'); assert.equal(sniff(B([239, 187, 191], '\n%PDF-1.4')), 'pdf', 'octets parasites au début'); assert.equal(sniff(B('PK', [3, 4], 'xx')), 'zip'); assert.equal(sniff(B([0xFF, 0xD8, 0xFF])), 'image'); assert.equal(sniff(B([0, 0, 0, 24], 'ftypheic')), 'image'); assert.equal(sniff(B([0, 0, 0, 24], 'ftypmp42')), 'media');
  assert.equal(sniff(B('\r\n<!DOCTYPE html><html>')), 'html'); assert.equal(sniff(B('<html>')), 'html'); assert.equal(sniff(B('Le HTML est un langage')), 'text'); assert.equal(sniff(B('BM est une abréviation')), 'text', 'un texte qui commence par BM'); assert.equal(sniff(B([1, 2, 0, 5])), 'inconnu');
});
test('les accents survivent aux anciens codages', () => { assert.equal(decode(B([0xE9, 0x74, 0xE9])), 'été'); assert.equal(decode(new TextEncoder().encode('été')), 'été'); assert.equal(decode(B([0xFF, 0xFE, 0xE9, 0, 0x74, 0])), 'ét'); });
test('le titre perd ses extensions, pas ses points', () => { assert.equal(bare('Fiche - révision.docx.pdf'), 'Fiche - révision'); assert.equal(bare('Chap. 2 M. Martin.PDF'), 'Chap. 2 M. Martin'); assert.equal(bare('e\u0301te\u0301.pdf'), 'été'); assert.equal(bare(undefined), ''); });
test('un refus dit pourquoi et quoi faire', async () => {
  for (const [n, b] of [['a.pdf', B([])], ['a.zip', zipSync({ 'a.txt': strToU8('a') })], ['a.docx', B('PK', [3, 4], 'coupé')], ['a.pages', zipSync({ 'Index/Document.iwa': B([1]) })], ['a.doc', B([0xD0, 0xCF, 0x11, 0xE0, 1])], ['a.bin', B([1, 2, 3])]]) await assert.rejects(open(file(n, b)), e => e.constructor === Error && e.why.length > 10 && e.fix.length > 20 && e.message === `${e.why} ${e.fix}`, n);
  await assert.rejects(open({ name: 'nuage.pdf', size: 9, arrayBuffer: async () => { throw new Error('NotReadableError'); } }), e => /iCloud/.test(e.fix)); assert.match(pdfTrouble({ name: 'PasswordException', message: 'No password given' }).why, /mot de passe/); assert.match(pdfTrouble({ message: 'Invalid PDF structure.' }).why, /abîmé/);
});
