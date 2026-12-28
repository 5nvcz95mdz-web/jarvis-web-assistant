// Stockage local (IndexedDB). Si le navigateur le refuse, on garde tout en mémoire et on le dit.
const NAME = 'learning-os'; let dbp = null; export let persistent = true; const mem = new Map();
const open = () => dbp ??= new Promise((ok, no) => { const r = indexedDB.open(NAME, 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('blobs'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('bloqué')); });
async function tx(store, mode, f) {
  try { const db = await open(); return await new Promise((ok, no) => { const t = db.transaction(store, mode), q = f(t.objectStore(store)); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error || new Error('écriture refusée')); }); }
  catch (e) { if (store === 'blobs') throw e; persistent = false; return undefined; }
}
export const get = async (k, s = 'kv') => { const v = await tx(s, 'readonly', o => o.get(k)); return v === undefined ? mem.get(k) : v; };
export const set = async (k, v, s = 'kv') => { if (s === 'kv') mem.set(k, v); await tx(s, 'readwrite', o => o.put(v, k)); };
export const del = async (k, s = 'kv') => { mem.delete(k); await tx(s, 'readwrite', o => o.delete(k)); };
export async function wipe() { mem.clear(); try { (await open()).close(); } catch {} dbp = null; await new Promise(r => { const q = indexedDB.deleteDatabase(NAME); q.onsuccess = q.onerror = q.onblocked = r; }); }
export const usage = async () => { try { const e = await navigator.storage.estimate(); return e.usage; } catch { return null; } };
