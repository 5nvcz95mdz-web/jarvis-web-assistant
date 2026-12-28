// Installer un gros fichier facultatif (une voix, une oreille) une seule fois, depuis l'adresse de l'application ou depuis un fichier.
// Les morceaux sont vérifiés, restent dans la base de l'appareil et hors des sauvegardes. Interrompu, le téléchargement reprend.
import * as db from '../core/db.js'; import { hasAsset } from '../core/assets.js';
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), sound = async (blob, p) => blob.size === p.size && (!globalThis.crypto?.subtle || hex(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())) === p.sha);
export const abort = s => { if (s?.aborted) throw new DOMException('Annulé', 'AbortError'); };
// M : sommaire des morceaux ; kind : début des clés ; flag : où l'on note que tout est là ; what : { la, ce, nom } pour les phrases.
export function depot(M, { kind, flag, name, file }) {
  const status = { state: 'absente', done: 0, error: '', rtf: 0, threads: 0 }, subs = new Set(), key = i => `${kind}:${M.id}:${i}`; // absente, telechargement, installee, demarrage, prete
  const set = o => { Object.assign(status, o); subs.forEach(f => f(status)); }, here = () => ['installee', 'demarrage', 'prete'].includes(status.state);
  const room = async () => { const e = await navigator.storage?.estimate?.().catch(() => null); if (e?.quota && e.quota - e.usage < M.size * 1.1) throw new Error(`Il manque de la place : il faut environ ${Math.ceil(M.size / 1e6) + 2} Mo libres sur cet appareil.`); };
  async function part(p, before, signal) {
    for (let k = 0; ; k++) try {
      const r = await fetch('./voix/' + p.name, { signal, cache: 'no-store' }); if (!r.ok) throw new Error(r.status === 404 ? `${name} n’est pas disponible à cette adresse.` : 'Le téléchargement a échoué.');
      const parts = [], rd = r.body.getReader(); let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; set({ done: (before + n) / M.size }); }
      const b = new Blob(parts, { type: 'application/octet-stream' }); if (await sound(b, p)) return b; throw new Error('Un morceau est arrivé abîmé.');
    } catch (e) { abort(signal); if (k >= 2 || /adresse/.test(e.message)) throw /fetch|network|load/i.test(e.message) ? new Error('Le téléchargement s’est interrompu. Vérifie le wifi : il reprendra où il en était.') : e; await new Promise(r => setTimeout(r, 1500 * (k + 1))); }
  }
  return {
    status, set, here, size: M.size, can: () => hasAsset('hand') && typeof WebAssembly === 'object', onChange: f => { subs.add(f); return () => subs.delete(f); },
    async init() { if (status.state === 'absente' && await db.get(flag).catch(() => null) === M.id) set({ state: 'installee' }); return here(); },
    async install(signal, source = null) {
      if (here() || status.state === 'telechargement') return; if (source && source.size !== M.size) throw new Error(`Ce fichier n’est pas « ${file} », ou il est incomplet.`); set({ state: 'telechargement', done: 0, error: '' });
      try {
        const have = new Set((await db.keys('blobs')).map(String)); if (![...have].some(k => k.startsWith(kind + ':'))) await room(); await navigator.storage?.persist?.().catch(() => {}); let at = 0;
        for (const [i, p] of M.parts.entries()) { abort(signal); if (!have.has(key(i))) { const b = source ? source.slice(at, at + p.size) : await part(p, at, signal); if (source && !await sound(b, p)) throw new Error('Ce fichier est abîmé : retélécharge-le.'); await db.set(key(i), { blob: b }, 'blobs'); } at += p.size; set({ done: at / M.size }); }
        for (const k of have) if (k.startsWith(kind + ':') && !k.startsWith(`${kind}:${M.id}:`)) await db.del(k, 'blobs'); await db.set(flag, M.id); set({ state: 'installee' });
      } catch (e) { set({ state: 'absente', error: e.name === 'AbortError' ? '' : e.message }); throw e; }
    },
    // Relit chaque morceau : renvoie le nombre de morceaux manquants ou abîmés.
    async check() { let bad = 0; for (const [i, p] of M.parts.entries()) { const b = (await db.get(key(i), 'blobs').catch(() => null))?.blob; if (!b || !await sound(b, p)) bad++; } return bad; },
    async remove() { for (const k of await db.keys('blobs')) if (String(k).startsWith(kind + ':')) await db.del(k, 'blobs'); await db.del(flag); set({ state: 'absente', done: 0, error: '' }); },
    async raw(f) { const out = new Uint8Array(M.files[f]); let o = 0; for (const [i, p] of M.parts.entries()) if (p.f === f) { const b = (await db.get(key(i), 'blobs'))?.blob; if (!b) throw new Error(`${name} : installation incomplète, recommence-la.`); const rd = b.stream().pipeThrough(new DecompressionStream('gzip')).getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; out.set(value, o); o += value.length; } } return out; },
  };
}
// Un moteur dans son propre fil : questions numérotées, arrêt net, redémarrage à un seul fil si l'appareil ne suit pas.
export function motor(D, { url, load, name }) {
  let w = null, booting = null, seq = 0; const wait = new Map(), ask = (m, tr = [], id = ++seq) => new Promise((ok, no) => { if (!w) return no(new DOMException('Arrêté', 'AbortError')); wait.set(id, { ok, no }); w.postMessage({ id, ...m }, tr); });
  const cores = () => { const forced = +localStorage.getItem('los-voix-fils'); return forced || (globalThis.crossOriginIsolated ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)) : 1); };
  const fail = e => { for (const p of wait.values()) p.no(e); wait.clear(); };
  const sleep = () => { w?.terminate(); w = null; booting = null; fail(new DOMException('Arrêté', 'AbortError')); if (D.here()) D.set({ state: 'installee' }); };
  async function start(threads) { w = new Worker(await url()); const mine = w; w.onmessage = e => { const p = wait.get(e.data.id); wait.delete(e.data.id); if (e.data.error) p?.no(new Error(e.data.error)); else p?.ok(e.data); }; w.onerror = e => { e.preventDefault?.(); if (w === mine) fail(new Error(e.message || `${name} s’est arrêtée.`)); }; await load(ask, threads); D.set({ state: 'prete', threads }); }
  const ready = () => booting ??= (async () => {
    D.set({ state: 'demarrage', error: '' }); const n = cores();
    try { await (n > 1 ? Promise.race([start(n), new Promise((_, no) => setTimeout(() => no(new Error('démarrage trop long')), 40000))]) : start(1)); }
    catch (e) { w?.terminate(); w = null; wait.clear(); if (n > 1 && !/incomplète/.test(e.message)) { try { localStorage.setItem('los-voix-fils', '1'); } catch {} try { return await start(1); } catch (x) { e = x; } } w?.terminate(); w = null; booting = null; D.set({ state: 'installee', error: e.message }); throw e; }
  })();
  return { ask, ready, sleep, next: () => ++seq, post: m => w?.postMessage(m), on: () => !!w };
}
