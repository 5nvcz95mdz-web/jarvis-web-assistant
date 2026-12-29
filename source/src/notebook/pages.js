// Pages de cahier : une entrée de base de données par page, enregistrée peu après chaque trait ou chaque frappe.
import * as db from '../core/db.js'; import * as store from '../core/store.js'; import { filesOf as binned } from '../core/bin.js'; import { uid } from '../core/util.js'; import { docText, docImages } from './doc-text.js';
export const PAPERS = { seyes: 'Grands carreaux', ligne: 'Lignée', petits: 'Petits carreaux', points: 'À points', blanc: 'Blanche', maths: 'Mathématiques', cornell: 'Prise de notes' };
export const A4 = { w: 1000, h: 1414 };
export const blankPage = (kind = 'ink', o = {}) => ({ id: uid('p'), kind, w: A4.w, h: A4.h, paper: 'seyes', ...(kind === 'text' ? { doc: null } : { strokes: [], items: [] }), v: {}, createdAt: Date.now(), updatedAt: Date.now(), ...o });

const cache = new Map(), base = new Map(), dirty = new Map(), subs = new Set(); let index = null;
export const onSaved = f => { subs.add(f); return () => subs.delete(f); }; // reçoit 'attente', 'ok' ou 'erreur'
const tell = s => subs.forEach(f => f(s));
export async function load(id) {
  if (cache.has(id)) { const p = cache.get(id); cache.delete(id); cache.set(id, p); return p; }
  const p = await db.get(id, 'pages'); if (!p) return null; cache.set(id, p); base.set(id, p.updatedAt);
  for (const k of cache.keys()) { if (cache.size <= 24) break; if (!dirty.has(k) && k !== id) { cache.delete(k); base.delete(k); } }
  return p;
}
const stamp = p => { const d = store.state.device; p.v = { ...p.v, [d]: (p.v?.[d] || 0) + 1 }; p.updatedAt = Math.max(Date.now(), (p.updatedAt || 0) + 1); };
// Écrire sans pause ne repousse pas l'enregistrement plus d'une seconde.
const since = new Map(); export function touch(page, wait = 250) { const now = Date.now(); if (!dirty.has(page.id)) since.set(page.id, now); cache.set(page.id, page); clearTimeout(dirty.get(page.id)); dirty.set(page.id, setTimeout(() => save(page), Math.min(wait, Math.max(0, since.get(page.id) + 1000 - now)))); tell('attente'); }
const writes = new Map();
export function save(page) { // les écritures d'une même page se suivent, jamais en parallèle
  clearTimeout(dirty.get(page.id)); dirty.delete(page.id);
  const run = (writes.get(page.id) || Promise.resolve()).then(async () => {
    stamp(page); const stampAt = page.updatedAt, r = await db.putPage(page, noteText(page), base.get(page.id)); if (!r.failed) base.set(page.id, stampAt); 
    if (r.other) await keepCopy(r.other); tell(r.failed ? 'erreur' : dirty.size ? 'attente' : 'ok'); return !r.failed;
  });
  writes.set(page.id, run); run.finally(() => writes.get(page.id) === run && writes.delete(page.id)); return run;
}
// Pages en attente ou en cours d'écriture. Celles qui ont changé depuis reçoivent un nouveau numéro de version.
export const unsaved = () => [...new Set([...dirty.keys(), ...writes.keys()])].filter(id => cache.has(id)).map(id => { const page = cache.get(id); if (dirty.has(id)) stamp(page); return ['page:' + id, { page, base: base.get(id) }]; });
export async function recover() {
  for (const [id, u] of Object.entries(await db.deposits('page:'))) {
    const mine = await db.get(id, 'pages'), done = !u?.page || store.state.gone[id] || (mine && dominates(mine.v, u.page.v)); if (done) { await db.settled('page:' + id); continue; }
    cache.set(id, u.page); base.set(id, mine && dominates(u.page.v, mine.v) ? mine.updatedAt : u.base); await save(u.page); await db.settled('page:' + id);
  }
}
export async function flushAll() { await Promise.all([...dirty.keys()].map(id => cache.has(id) && save(cache.get(id)))); await Promise.all([...writes.values()]); }
export async function add(page) { cache.set(page.id, page); await db.putPage(page, noteText(page)); base.set(page.id, page.updatedAt); return page; }
export async function remove(id) { clearTimeout(dirty.get(id)); dirty.delete(id); await writes.get(id); cache.delete(id); base.delete(id); store.forget(id); if (index) delete index[id]; await db.dropPage(id); }
export const drop = id => { if (!dirty.has(id)) { cache.delete(id); base.delete(id); } };

// Deux versions divergentes : les deux sont gardées, la seconde devient une page « copie » juste après l'originale.
// L'identifiant de la copie vient de son contenu : ouvrir deux fois la même sauvegarde ne crée pas deux copies.
const copyId = p => { let a = 5381, b = 52711; for (const c of p.id + JSON.stringify(Object.entries(p.v || {}).sort()) + p.updatedAt) { a = (a * 33 ^ c.charCodeAt(0)) >>> 0; b = (b * 31 + c.charCodeAt(0)) >>> 0; } return 'p' + a.toString(36) + b.toString(36); };
async function keepCopy(other) {
  const nb = Object.values(store.state.notebooks).find(n => n.pages.some(p => p.id === other.id)), copy = { ...structuredClone(other), id: copyId(other) }; if (store.state.gone[copy.id] || await db.get(copy.id, 'pages')) return false;
  await db.putPage(copy, noteText(copy)); if (nb) { const i = nb.pages.findIndex(p => p.id === other.id); nb.pages.splice(i + 1, 0, { ...nb.pages[i], id: copy.id, title: (nb.pages[i].title || 'Page') + ' (autre version)', chapter: null }); nb.updatedAt = Date.now(); store.changed(); } return true;
}
const dominates = (a = {}, b = {}) => Object.keys(b).every(k => (a[k] || 0) >= b[k]);
export async function receive(p) { // page venue d'une sauvegarde
  const mine = cache.get(p.id) || await db.get(p.id, 'pages');
  if (!mine || (dominates(p.v, mine.v) && p.updatedAt !== mine.updatedAt)) { drop(p.id); await db.putPage(p, noteText(p)); await db.del('thumb:' + p.id, 'blobs'); return 'mise à jour'; }
  if (dominates(mine.v, p.v)) return null;
  return await keepCopy(p) ? 'copie' : null;
}

export const filesOf = p => [...new Set([p.pdf?.file, ...(p.items || []).map(i => i.file), ...docImages(p.doc)].filter(Boolean))];
const recent = id => Date.now() - parseInt(id.slice(1, 9), 36) < 36e5; // ajouté il y a moins d'une heure : la page qui le cite n'est peut-être pas encore enregistrée
export const addFile = async blob => { const id = uid('f'); await db.set(id, { blob }, 'blobs'); return id; };
const fileCache = new Map();
export async function file(id) { if (!fileCache.has(id)) { const b = (await db.get(id, 'blobs').catch(() => null))?.blob || null; if (!b) return null; if (fileCache.size > 30) fileCache.delete(fileCache.keys().next().value); fileCache.set(id, b); } return fileCache.get(id); }
// Fichiers qu'aucune page ne cite plus : retirés pour ne pas remplir l'appareil.
export async function sweep() {
  const used = new Set(), known = new Set(); for (const nb of Object.values(store.state.notebooks)) { const ids = [...nb.pages, ...(nb.bin || [])].map(p => p.id); for (const r of nb.recs || []) { if (r.file) used.add(r.file); if (r.live) known.add('rec:' + r.id); } ids.forEach(i => known.add(i)); for (const p of await db.getMany(ids)) if (p) filesOf(p).forEach(f => used.add(f)); }
  for (const b of Object.values(store.state.bin)) for (const f of binned(b)) used.add(f);
  for (const c of Object.values(store.state.cards)) if (c.image) used.add(c.image); for (const p of Object.values(store.state.plates)) used.add(p.image); for (const e of Object.values(store.state.episodes)) if (e.audio) used.add(e.audio);
  let n = 0; for (const k of await db.keys('blobs')) if (/^f/.test(k) && !used.has(k) && !fileCache.has(k) && !recent(k)) { await db.del(k, 'blobs'); n++; } else if ((/^thumb:/.test(k) && !known.has(k.slice(6))) || (/^rec:/.test(k) && !known.has(k.split(':').slice(0, 2).join(':')))) await db.del(k, 'blobs'); return n;
}

// Texte de chaque page, pour la recherche et pour créer un cours. Gardé à part : pas besoin de relire les tracés.
export const pageText = p => [p.kind === 'text' ? docText(p.doc) : '', (p.items || []).filter(i => i.type === 'text').map(i => i.text).join('\n\n'), p.pdfText || '', p.note || '', p.ocr?.text || ''].filter(t => t.trim()).join('\n\n');
export async function texts() { return index ??= await db.prefix('text:'); }
const noteText = p => { const t = pageText(p); if (index) { if (t) index[p.id] = t; else delete index[p.id]; } return t; };
store.onReload(() => { index = null; }); // un autre onglet a écrit : on relira
export const forgetAll = () => { for (const t of dirty.values()) clearTimeout(t); cache.clear(); base.clear(); dirty.clear(); fileCache.clear(); index = null; };
// Une autre fenêtre a-t-elle enregistré cette page depuis qu'on l'a ouverte ici ? Si oui, et sans travail en cours, on prend sa version.
export async function fresher(id) { if (dirty.has(id) || writes.has(id)) return null; const p = await db.get(id, 'pages'); if (!p || p.updatedAt === base.get(id) || dirty.has(id)) return null; cache.delete(id); base.delete(id); return load(id); }
