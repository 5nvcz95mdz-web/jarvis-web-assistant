// Cahiers, dossiers, pages : tout ce qui touche à l'organisation. Aucune suppression n'est définitive avant 30 jours.
import * as store from '../core/store.js'; import { uid, DAY } from '../core/util.js'; import * as pages from './pages.js'; import { toBlocks } from '../document/analyze.js'; import { Search } from '../core/text.js';
export const COLORS = { rouge: '#d23a4b', orange: '#e8772e', jaune: '#f0b91f', vert: '#2f9b62', sapin: '#1e6a55', turquoise: '#1c9aa0', bleu: '#2b69d9', marine: '#27408b', violet: '#7650c9', rose: '#df6399', gris: '#6d7280' };
export const COVERS = { uni: 'Unie', bande: 'Bande', carreaux: 'Carreaux', pois: 'Pois', vagues: 'Vagues' };
const S = () => store.state;
export const all = () => Object.values(S().notebooks);
export const visible = () => all().filter(n => !n.deletedAt);
export const list = ({ archived = false, folder } = {}) => visible().filter(n => !!n.archived === archived && (folder === undefined || (n.folderId || null) === folder)).sort((a, b) => !!b.pinned - !!a.pinned || (b.openedAt || b.updatedAt) - (a.openedAt || a.updatedAt));
export const recent = (n = 4) => visible().filter(x => !x.archived).sort((a, b) => (b.openedAt || b.updatedAt) - (a.openedAt || a.updatedAt)).slice(0, n);
export const get = id => { const n = S().notebooks[id]; return n && !n.deletedAt ? n : null; };
export const changed = nb => { nb.updatedAt = Date.now(); store.changed(); };
const metaOf = p => ({ id: p.id, kind: p.kind, title: p.title || '', chapter: null, fav: false });

export async function create({ title = 'Nouveau cahier', color = 'marine', pattern = 'uni', paper = 'seyes', kind = 'ink', folderId = null, courseId = null, subject = '', landscape = false, first = true } = {}) {
  const nb = { id: uid('n'), title, cover: { color, pattern }, paper, kind, landscape, folderId, courseId, subject, fav: false, pinned: false, archived: false, createdAt: Date.now(), updatedAt: Date.now(), openedAt: Date.now(), pages: [] };
  S().notebooks[nb.id] = nb; if (first) await addPage(nb.id, { kind }); else store.changed(); return nb;
}
export async function addPage(nbId, { kind, paper, after, page } = {}) {
  const nb = S().notebooks[nbId], size = nb.landscape ? { w: pages.A4.h, h: pages.A4.w } : pages.A4, p = page || pages.blankPage(kind || nb.kind || 'ink', { paper: paper || nb.paper, ...size });
  await pages.add(p); const i = after ? nb.pages.findIndex(x => x.id === after) + 1 : nb.pages.length; nb.pages.splice(i, 0, metaOf(p)); changed(nb); return p;
}
export async function duplicatePage(nbId, id) { const nb = S().notebooks[nbId], p = await pages.load(id), i = nb.pages.findIndex(x => x.id === id), copy = { ...structuredClone(p), id: uid('p'), v: {}, createdAt: Date.now(), updatedAt: Date.now() }; await pages.add(copy); nb.pages.splice(i + 1, 0, { ...nb.pages[i], id: copy.id, chapter: null, fav: false }); changed(nb); return copy; }
export function movePage(nbId, id, to) { const nb = S().notebooks[nbId], i = nb.pages.findIndex(x => x.id === id); if (i < 0 || to < 0 || to >= nb.pages.length) return; nb.pages.splice(to, 0, ...nb.pages.splice(i, 1)); changed(nb); }
export function trashPage(nbId, id) { const nb = S().notebooks[nbId], i = nb.pages.findIndex(x => x.id === id); if (i < 0) return null; const [meta] = nb.pages.splice(i, 1); (nb.bin ||= []).push({ ...meta, t: Date.now(), index: i }); changed(nb); return meta; }
export function restorePage(nbId, id) { const nb = S().notebooks[nbId], i = (nb.bin || []).findIndex(x => x.id === id); if (i < 0) return; const [{ t, index, ...meta }] = nb.bin.splice(i, 1); nb.pages.splice(Math.min(index, nb.pages.length), 0, meta); changed(nb); }
export async function duplicate(id) { const nb = S().notebooks[id], copy = await create({ ...nb, title: nb.title + ' (copie)', color: nb.cover.color, pattern: nb.cover.pattern, first: false }); for (const m of nb.pages) { const p = await pages.load(m.id); if (!p) continue; const q = { ...structuredClone(p), id: uid('p'), v: {} }; await pages.add(q); copy.pages.push({ ...m, id: q.id }); } changed(copy); return copy; }
export const trash = id => { const nb = S().notebooks[id]; nb.deletedAt = Date.now(); changed(nb); };
export const restore = id => { const nb = S().notebooks[id]; delete nb.deletedAt; changed(nb); };
export const trashed = () => all().filter(n => n.deletedAt).sort((a, b) => b.deletedAt - a.deletedAt);
export async function destroy(id) { const nb = S().notebooks[id]; store.forget(id); delete S().notebooks[id]; store.changed(); for (const p of [...nb.pages, ...(nb.bin || [])]) await pages.remove(p.id); }
export async function purge(now = Date.now()) { for (const n of trashed()) if (now - n.deletedAt > 30 * DAY) await destroy(n.id); for (const n of all()) for (const p of [...(n.bin || [])]) if (now - p.t > 30 * DAY) { n.bin = n.bin.filter(x => x !== p); await pages.remove(p.id); } }
export function saveFolder({ id = uid('o'), name, color = 'gris' }) { S().folders[id] = { id, name, color, createdAt: S().folders[id]?.createdAt || Date.now(), updatedAt: Date.now() }; store.changed(); return S().folders[id]; }
export function removeFolder(id) { store.forget(id); delete S().folders[id]; for (const n of all()) if (n.folderId === id) n.folderId = null; store.changed(); }
export const folders = () => Object.values(S().folders).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
export const pageNumber = (nb, id) => nb.pages.findIndex(p => p.id === id) + 1;
export const chapters = nb => nb.pages.map((p, i) => p.chapter ? { title: p.chapter, id: p.id, n: i + 1 } : null).filter(Boolean);
export const bookOf = pageId => visible().find(n => n.pages.some(p => p.id === pageId));

export async function search(q, limit = 20) {
  const idx = await pages.texts(), items = [];
  for (const nb of visible()) nb.pages.forEach((p, i) => { const t = idx[p.id] || ''; const text = [nb.title, p.chapter, p.title, t].filter(Boolean).join('\n'); if (text.trim()) items.push({ text, body: t, nb, page: p, n: i + 1 }); });
  return new Search(items).find(q, limit);
}
// Un cahier devient un cours : cartes, examens et révisions viennent des notes de l'élève.
export async function toCourse(id) {
  await pages.flushAll(); const nb = S().notebooks[id], idx = await pages.texts(), docId = 'nb' + nb.id, blocks = [];
  nb.pages.forEach((p, i) => { if (p.chapter) blocks.push({ id: uid('b'), type: 'h', level: 1, text: p.chapter, page: i + 1 }); if (idx[p.id]) blocks.push(...toBlocks(idx[p.id], i + 1)); });
  if (blocks.reduce((a, b) => a + (b.text?.length || 0), 0) < 40) return null;
  const doc = { id: docId, name: nb.title, kind: 'cahier', notebookId: nb.id, addedAt: Date.now(), blocks, pages: nb.pages.length }, c = nb.courseId && S().courses[nb.courseId];
  if (c) { const i = c.docs.findIndex(d => d.id === docId); if (i >= 0) c.docs[i] = doc; else c.docs.push(doc); c.updatedAt = Date.now(); store.rebuild(c); store.changed(); return c; }
  const made = store.addCourse({ title: nb.title, subject: nb.subject || '', docs: [doc] }); nb.courseId = made.id; changed(nb); return made;
}
