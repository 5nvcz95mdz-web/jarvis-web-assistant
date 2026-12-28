// Stockage local (IndexedDB). Si le navigateur le refuse, on garde tout en mémoire et on le dit.
// Magasins : kv (état général), blobs (PDF, images, modèle d'IA, miniatures), pages (une entrée par page de cahier).
const NAME = 'learning-os', VERSION = 2, STORES = ['kv', 'blobs', 'pages', 'depot'];
const memory = { kv: new Map(), blobs: new Map(), pages: new Map(), depot: new Map() };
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
// localStorage d'abord : c'est le seul envoi qui aboutit toujours quand la page meurt (une transaction IndexedDB en cours est annulée avec elle).
// S'il est plein ou refusé, on passe par IndexedDB : magasin à part, pour ne pas attendre une écriture en cours, et petits morceaux,
// car au-delà de 64 Ko Chromium lit la valeur plus tard, dans une page qui n'existe déjà plus.
const PART = 30000, LS = 'los-depot:', parts = k => IDBKeyRange.bound(`${k}|`, `${k}|\uffff`), left = new Map(); let serial = 0;
const lsKeys = () => { try { return Object.keys(localStorage).filter(k => k.startsWith(LS)); } catch { return []; } };
export function urgent(entries) {
  const big = []; for (const [k, v] of entries) { const j = JSON.stringify({ t: Date.now(), v }); left.set(k, ++serial); try { localStorage.setItem(LS + k, j); } catch { big.push([k, j]); } }
  if (!handle || !big.length) return;
  try { const t = handle.transaction(['depot'], 'readwrite'), s = t.objectStore('depot'); for (const [k, j] of big) { const n = Math.ceil(j.length / PART); s.delete(parts(k)); for (let i = 0; i < n; i++) s.put({ n, j: j.slice(i * PART, (i + 1) * PART) }, `${k}|${String(i).padStart(5, '0')}`); } t.commit?.(); } catch {}
}
export async function deposits(start) {
  const by = {}, out = {}, keep = (k, j) => { try { const d = JSON.parse(j); if (!out[k] || d.t > out[k].t) out[k] = d; } catch {} }; try { await transact(['depot'], 'readonly', (t, done) => { const s = t.objectStore('depot'), r = IDBKeyRange.bound(start, start + '\uffff'), k = s.getAllKeys(r), v = s.getAll(r); v.onsuccess = () => { k.result.forEach((x, i) => (by[x.slice(start.length).split('|')[0]] ||= []).push(v.result[i])); done(); }; }); } catch {}
  for (const [k, l] of Object.entries(by)) if (l.length === l[0].n) keep(k, l.map(x => x.j).join('')); for (const k of lsKeys()) if (k.startsWith(LS + start)) keep(k.slice((LS + start).length), localStorage.getItem(k));
  return Object.fromEntries(Object.entries(out).map(([k, d]) => [k, d.v]));
}
export const settled = async k => { left.delete(k); try { localStorage.removeItem(LS + k); } catch {} try { await transact(['depot'], 'readwrite', t => t.objectStore('depot').delete(parts(k))); } catch {} };
// Après une écriture réussie, le dépôt fait avant elle ne sert plus. Un dépôt fait pendant qu'elle avait lieu est plus récent : on le garde.
const settle = async (k, before) => { if (left.has(k) && left.get(k) === before) await settled(k); };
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
    const before = left.get(key), r = await transact(['kv'], 'readwrite', (t, done) => {
      const s = t.objectStore('kv'), q = s.get(key + '-rev');
      q.onsuccess = () => {
        const rev = q.result || 0, write = v => { s.put(v, key); s.put(rev + 1, key + '-rev'); done({ rev: rev + 1, merged: v !== value }); };
        if (rev === baseRev) return write(value);
        const other = s.get(key); other.onsuccess = () => write(other.result ? mergeWith(other.result) : value);
      };
    }); settle(key, before); return r;
  } catch (e) { memory.kv.set(key, value); persistent = false; report(e); return null; }
}
// Même principe pour une page : si elle a changé ailleurs, l'autre version est rendue pour être gardée en copie.
// Le texte cherchable part dans la même transaction : la recherche ne peut pas oublier une page.
export async function putPage(page, text, base) {
  try {
    const mark = 'page:' + page.id, before = left.get(mark), r = await transact(['pages', 'kv'], 'readwrite', (t, done) => {
      const s = t.objectStore('pages'), kv = t.objectStore('kv'), q = s.get(page.id);
      q.onsuccess = () => { const other = q.result && base !== undefined && q.result.updatedAt !== base ? q.result : null; s.put(page, page.id); if (text) kv.put(text, 'text:' + page.id); else kv.delete('text:' + page.id); done({ other }); };
    }); settle(mark, before); return r;
  } catch (e) { memory.pages.set(page.id, page); memory.kv.set('text:' + page.id, text); report(e); return { failed: true }; }
}
export async function dropPage(id) { settled('page:' + id); memory.pages.delete(id); memory.kv.delete('text:' + id); try { await transact(['pages', 'kv', 'blobs'], 'readwrite', t => { t.objectStore('pages').delete(id); t.objectStore('kv').delete('text:' + id);  t.objectStore('blobs').delete('thumb:' + id); }); } catch (e) { report(e); } }
// Toutes les entrées dont la clé commence par un préfixe, rangées par ce qui suit ce préfixe.
export async function prefix(p) {
  const out = {}; try { await transact(['kv'], 'readonly', (t, done) => { const s = t.objectStore('kv'), r = IDBKeyRange.bound(p, p + '\uffff'), k = s.getAllKeys(r), v = s.getAll(r); v.onsuccess = () => { k.result.forEach((x, i) => { out[x.slice(p.length)] = v.result[i]; }); done(); }; }); } catch {}
  for (const [k, v] of memory.kv) if (k.startsWith(p) && v) out[k.slice(p.length)] = v; return out;
}
export async function wipe() {
  for (const k of lsKeys()) localStorage.removeItem(k); left.clear();
  for (const m of Object.values(memory)) m.clear();
  try { (await open()).close(); } catch {} opening = null;
  await new Promise(r => { const q = indexedDB.deleteDatabase(NAME); q.onsuccess = q.onerror = q.onblocked = r; });
}
export const usage = async () => { try { return (await navigator.storage.estimate()).usage; } catch { return null; } };
export const quota = async () => { try { const e = await navigator.storage.estimate(); return { used: e.usage, total: e.quota, kept: await navigator.storage.persisted?.() }; } catch { return null; } };
