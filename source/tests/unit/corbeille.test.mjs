// Supprimer un cours ne perd rien pendant trente jours ; effacer pour de bon efface vraiment.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as store from '../../src/core/store.js'; import * as bin from '../../src/core/bin.js'; import { toBlocks } from '../../src/document/analyze.js'; import { DAY } from '../../src/core/util.js';
const text = fs.readFileSync(new URL('../fixtures/simple.txt', import.meta.url), 'utf8'), S = () => store.state;
const fill = () => {
  const c = store.addCourse({ title: 'Plantes', subject: 'SVT', level: '5e', docs: [{ id: 'd1', name: 'x', blocks: toBlocks(text) }] }), n = c.analysis.notions[0]; store.record({ notionId: n.id, dim: 'rappel', ok: 1, t: Date.now() - 1000 }); store.record({ notionId: n.id, dim: 'rappel', ok: 0 });
  S().episodes.e1 = { id: 'e1', courseId: c.id, title: 'Podcast', audio: 'f-son', createdAt: 1, updatedAt: 1 }; S().plates.p1 = { id: 'p1', courseId: c.id, image: 'f-image', updatedAt: 1 }; S().tasks.t1 = { id: 't1', courseId: c.id, title: 'DM' }; S().notebooks.n1 = { id: 'n1', courseId: c.id, pages: [] }; S().chats[c.id] = { messages: [1, 2] }; S().chats[c.id + ':sources'] = { messages: [3] }; S().exams.push({ id: 'x1', courseId: c.id, t: 5 }); return c.id;
};
const photo = id => { const s = S(); return JSON.stringify([Object.keys(s.courses), Object.keys(s.cards).sort(), s.evidence.length, Object.keys(s.episodes), Object.keys(s.plates), Object.keys(s.chats).sort(), s.exams.length, s.tasks.t1.courseId, s.notebooks.n1.courseId, s.courses[id]?.analysis.notions.length]); };
test('supprimer puis récupérer rend exactement le même cours', () => {
  const id = fill(), before = photo(id); bin.discard(id); assert(!S().courses[id]); assert.equal(S().evidence.length, 0); assert.equal(Object.keys(S().cards).length, 0); assert.equal(S().tasks.t1.courseId, null); assert.equal(bin.all()[0].title, 'Plantes'); assert.equal(bin.left(bin.all()[0]), 30);
  assert.deepEqual(bin.filesOf(S().bin[id]).sort(), ['f-image', 'f-son']); assert(bin.restore(id)); assert.equal(photo(id), before); assert.equal(bin.all().length, 0); assert(!S().gone[id]);
});
test('un cours récupéré n’est pas effacé par une ancienne sauvegarde qui l’avait supprimé', () => { const id = Object.keys(S().courses)[0]; bin.discard(id); const old = structuredClone(S()); bin.restore(id); for (const k of Object.keys(old.gone)) old.gone[k] -= 5; store.merge(old); assert(S().courses[id]); assert(S().episodes.e1 && S().plates.p1); assert(!S().bin[id], 'il n’est pas aussi dans la corbeille'); });
test('un devoir rattaché ailleurs entre-temps garde son nouveau cours', () => { const id = Object.keys(S().courses)[0]; bin.discard(id); S().tasks.t1.courseId = 'autre'; bin.restore(id); assert.equal(S().tasks.t1.courseId, 'autre'); });
test('après trente jours, ou sur demande, il ne reste rien, même en fusionnant un autre appareil', () => {
  const id = Object.keys(S().courses)[0]; bin.discard(id); bin.purge(Date.now() + 29 * DAY); assert.equal(bin.all().length, 1); const other = structuredClone(S()); bin.purge(Date.now() + 31 * DAY); assert.equal(bin.all().length, 0); store.merge(other); assert.equal(bin.all().length, 0); assert(!S().courses[id]); assert.equal(bin.restore(id), null);
});
