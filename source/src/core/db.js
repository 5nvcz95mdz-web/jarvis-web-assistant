// Stockage local (IndexedDB). Si le navigateur le refuse, on garde tout en mémoire et on le dit.
// Magasins : kv (état général), blobs (PDF, images, modèle d'IA, miniatures), pages (une entrée par page de cahier).
const NAME = 'learning-os', VERSION = 2, STORES = ['kv', 'blobs', 'pages'];
const memory = { kv: new Map(), blobs: new Map(), pages: new Map() };
let opening = null, handle = null;
export let persistent = true;
export const problems = []; // erreurs d'écriture, montrées à l'élève au lieu d'être tues
const listeners = new Set();
export const onProblem = f => listeners.add(f);
function report(error) {
  const name = error?.name || 'Erreur', full = /quota/i.test(name + error?.message), text = full ? 'Il n’y a plus de place sur cet appareil : ce qui suit n’est pas enregistré. Libère de l’espace ou enregistre une sauvegarde.' : 'Ce navigateur refuse d’enregistrer. Enregistre une sauvegarde avant de fermer.', last = problems.at(-1);
  problems.push({ t: Date.now(), name, message: error?.message || String(error), text }); if (!last || last.text !== text || Date.now() - last.t > 15000) listeners.forEach(f => f(text));
}

const open = () => opening ??= new Promise((ok, no) => {
  const r = indexedDB.open(NAME, VERSION);
  r.onupgradeneeded = () => { for (const s of STORES) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s); };
  r.onsuccess = () => { const db = handle = r.result; db.onversionchange = () => { db.close(); opening = handle = null; }; db.onclose = () => { opening = handle = null; }; ok(db); };
  r.onerror = () => { opening = null; no(r.error); };
});

// Une transaction, avec un second essai si la connexion a été fermée (fréquent sur iOS après une mise en veille).
async function transact(stores, mode, work, retry = true) {
  try {
    const db = await open();
    return await new Promise((ok, no) => {
      const t = db.transaction(stores, mode, { durability: mode === 'readwrite' ? 'strict' : 'default' }); let out;
      t.oncomplete = () => ok(out); t.onabort = t.onerror = () => no(t.error || new Error('écriture refusée'));
      work(t, v => { out = v; });
    });
  } catch (e) {
    if (retry && /InvalidState|closing|UnknownError|connection/i.test(e.name + e.message)) { opening = null; return transact(stores, mode, work, false); }
    throw e;
  }
}
// La page va disparaître : on dépose d'un seul coup ce qui n'est pas encore enregistré, sans rien attendre.
// Au prochain démarrage, ces dépôts repassent par le chemin normal, avec détection des conflits.
export function urgent(entries) { if (!handle || !entries.length) return; try { const t = handle.transaction(['kv'], 'readwrite'), s = t.objectStore('kv'); for (const [k, v] of entries) s.put(v, 'urgent:' + k); t.commit?.(); } catch {} }
const available = () => typeof indexedDB !== 'undefined';
export async function get(key, store = 'kv') {
  if (!available()) { persistent = false; return memory[store].get(key); }
  try { const v = await transact([store], 'readonly', (t, done) => { const q = t.objectStore(store).get(key); q.onsuccess = () => done(q.result); }); return v === undefined ? memory[store].get(key) : v; }
  catch (e) { persistent = false; if (store === 'blobs') throw e; return memory[store].get(key); }
}
export async function getMany(keys, store = 'pages') {
  if (!available()) return keys.map(k => memory[store].get(k));
  return transact([store], 'readonly', (t, done) => { const out = []; done(out); keys.forEach((k, i) => { const q = t.objectStore(store).get(k); q.onsuccess = () => { out[i] = q.result ?? memory[store].get(k); }; }); });
}
export async function set(key, value, store = 'kv') {
  try { await transact([store], 'readwrite', t => t.objectStore(store).put(value, key)); memory[store].delete(key); }
  catch (e) { memory[store].set(key, value); report(e); if (store === 'blobs') throw e; persistent = false; }
}
export async function del(key, store = 'kv') { memory[store].delete(key); try { await transact([store], 'readwrite', t => t.objectStore(store).delete(key)); } catch (e) { report(e); } }
export async function keys(store) { try { return await transact([store], 'readonly', (t, done) => { const q = t.objectStore(store).getAllKeys(); q.onsuccess = () => done(q.result); }); } catch { return [...memory[store].keys()]; } }

// Écrit l'état seulement s'il part de la dernière version enregistrée. Sinon (autre onglet), l'autre version est fusionnée avant d'écrire.
export async function commit(key, value, baseRev, mergeWith) {
  try {
    return await transact(['kv'], 'readwrite', (t, done) => {
      const s = t.objectStore('kv'), q = s.get(key + '-rev');
      q.onsuccess = () => {
        const rev = q.result || 0, write = v => { s.put(v, key); s.put(rev + 1, key + '-rev'); s.delete('urgent:' + key); done({ rev: rev + 1, merged: v !== value }); };
        if (rev === baseRev) return write(value);
        const other = s.get(key); other.onsuccess = () => write(other.result ? mergeWith(other.result) : value);
      };
    });
  } catch (e) { memory.kv.set(key, value); persistent = false; report(e); return null; }
}
// Même principe pour une page : si elle a changé ailleurs, l'autre version est rendue pour être gardée en copie.
// Le texte cherchable part dans la même transaction : la recherche ne peut pas oublier une page.
export async function putPage(page, text, base) {
  try {
    return await transact(['pages', 'kv'], 'readwrite', (t, done) => {
      const s = t.objectStore('pages'), kv = t.objectStore('kv'), q = s.get(page.id);
      q.onsuccess = () => { const other = q.result && base !== undefined && q.result.updatedAt !== base ? q.result : null; s.put(page, page.id); kv.delete('urgent:page:' + page.id); if (text) kv.put(text, 'text:' + page.id); else kv.delete('text:' + page.id); done({ other }); };
    });
  } catch (e) { memory.pages.set(page.id, page); memory.kv.set('text:' + page.id, text); report(e); return { failed: true }; }
}
export async function dropPage(id) { memory.pages.delete(id); memory.kv.delete('text:' + id); try { await transact(['pages', 'kv', 'blobs'], 'readwrite', t => { t.objectStore('pages').delete(id); t.objectStore('kv').delete('text:' + id); t.objectStore('kv').delete('urgent:page:' + id); t.objectStore('blobs').delete('thumb:' + id); }); } catch (e) { report(e); } }
// Toutes les entrées dont la clé commence par un préfixe, rangées par ce qui suit ce préfixe.
export async function prefix(p) {
  const out = {}; try { await transact(['kv'], 'readonly', (t, done) => { const s = t.objectStore('kv'), r = IDBKeyRange.bound(p, p + '\uffff'), k = s.getAllKeys(r), v = s.getAll(r); v.onsuccess = () => { k.result.forEach((x, i) => { out[x.slice(p.length)] = v.result[i]; }); done(); }; }); } catch {}
  for (const [k, v] of memory.kv) if (k.startsWith(p) && v) out[k.slice(p.length)] = v; return out;
}
export async function wipe() {
  for (const m of Object.values(memory)) m.clear();
  try { (await open()).close(); } catch {} opening = null;
  await new Promise(r => { const q = indexedDB.deleteDatabase(NAME); q.onsuccess = q.onerror = q.onblocked = r; });
}
export const usage = async () => { try { return (await navigator.storage.estimate()).usage; } catch { return null; } };
export const quota = async () => { try { const e = await navigator.storage.estimate(); return { used: e.usage, total: e.quota, kept: await navigator.storage.persisted?.() }; } catch { return null; } };
