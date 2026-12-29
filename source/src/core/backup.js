// Sauvegarde complète : cours, cahiers, PDF et images dans une archive .zip, chiffrée si un mot de passe est donné.
// Le même fichier sert à passer d'un appareil à l'autre : l'import fusionne et ne remplace jamais.
import { zipSync, unzipSync, strToU8, strFromU8 } from 'fflate';
import * as db from './db.js'; import * as store from './store.js'; import { filesOf } from './bin.js'; import * as notes from '../notebook/pages.js';
const MAGIC = strToU8('LOSENC2\n'), BAD = 'Ce fichier n’est pas une sauvegarde Learning OS.';
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const derive = async (pw, salt) => crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' }, await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
const join = (...parts) => { const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; };

export async function exportAll(password, only = null, { sound = true } = {}) {
  await store.flush(); await notes.flushAll();
  const state = structuredClone(store.state); state.ai = null; state.timer = null; // jamais de clé d'accès dans une sauvegarde
  // Un cahier envoyé à quelqu'un n'emporte que lui-même : ni réglages, ni niveau, ni emploi du temps, ni notions marquées, ni identifiant de l'appareil.
  if (only) { const nb = state.notebooks[only]; for (const k of Object.keys(state)) delete state[k]; Object.assign(state, store.blank(), { notebooks: { [only]: { ...nb, courseId: null, folderId: null, ...(sound ? {} : { recs: [] }) } } }); }
  const files = { 'manifest.json': strToU8(JSON.stringify({ app: 'learning-os', v: store.VERSION, t: Date.now(), device: state.device })), 'state.json': strToU8(JSON.stringify(state)) }, wanted = new Set();
  for (const nb of Object.values(state.notebooks)) for (const p of await db.getMany([...nb.pages, ...(nb.bin || [])].map(p => p.id))) if (p) { files[`pages/${p.id}.json`] = strToU8(JSON.stringify(p)); for (const f of notes.filesOf(p)) wanted.add(f); }
  for (const b of Object.values(state.bin || {})) for (const f of filesOf(b)) wanted.add(f); for (const c of Object.values(state.cards)) if (c.image) wanted.add(c.image); for (const p of Object.values(state.plates)) wanted.add(p.image); for (const e of Object.values(state.episodes)) if (e.audio) { if (sound) wanted.add(e.audio); else Object.assign(e, { audio: null, marks: null }); } for (const nb of Object.values(state.notebooks)) if (nb.recs) { nb.recs = nb.recs.filter(r => r.file); if (sound) nb.recs.forEach(r => wanted.add(r.file)); }
  for (const id of wanted) { const b = await db.get(id, 'blobs'); if (b?.blob) files[`files/${id}`] = [new Uint8Array(await b.blob.arrayBuffer()), { level: 0, comment: b.blob.type }]; }
  const zip = zipSync(files, { level: 6 }); if (!only) { store.state.lastBackup = Date.now(); store.changed(); }
  if (!password) return new Blob([zip], { type: 'application/zip' });
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  return new Blob([join(MAGIC, salt, iv, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await derive(password, salt), zip)))], { type: 'application/octet-stream' });
}
async function decrypt(data, iv, salt, password) {
  if (!password) throw new Error('Cette sauvegarde est protégée : entre son mot de passe.');
  try { return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await derive(password, salt), data)); } catch { throw new Error('Mot de passe incorrect ou fichier abîmé.'); }
}
const typeOf = u => u[0] === 0x1a ? 'audio/webm' : u[0] === 0x4f ? 'audio/ogg' : u[4] === 0x66 && u[5] === 0x74 ? 'audio/mp4' : u[0] === 0x25 ? 'application/pdf' : u[0] === 0x89 ? 'image/png' : u[0] === 0xff ? 'image/jpeg' : u[0] === 0x52 ? 'image/webp' : 'application/octet-stream';
export async function readBackup(file, password) {
  let u = new Uint8Array(await file.arrayBuffer());
  if (MAGIC.every((b, i) => u[i] === b)) u = await decrypt(u.subarray(36), u.subarray(24, 36), u.subarray(8, 24), password);
  if (u[0] === 0x7b) { // ancien format de la version 1
    let j; try { j = JSON.parse(strFromU8(u)); } catch { throw new Error(BAD); } if (j.app !== 'learning-os') throw new Error(BAD);
    return { state: store.migrate(j.enc ? JSON.parse(strFromU8(await decrypt(unb64(j.data), unb64(j.iv), unb64(j.salt), password))) : j.data), pages: [], files: {} };
  }
  if (u[0] !== 0x50 || u[1] !== 0x4b) throw new Error(BAD);
  let z; try { z = unzipSync(u); } catch { throw new Error('Cette sauvegarde est abîmée ou incomplète.'); } if (!z['state.json'] || !z['manifest.json'] || JSON.parse(strFromU8(z['manifest.json'])).app !== 'learning-os') throw new Error(BAD);
  const pages = [], files = {}; for (const [k, v] of Object.entries(z)) if (k.startsWith('pages/')) pages.push(JSON.parse(strFromU8(v))); else if (k.startsWith('files/')) files[k.slice(6)] = new Blob([v], { type: typeOf(v) });
  return { state: store.migrate(JSON.parse(strFromU8(z['state.json']))), pages, files };
}
// Renvoie ce qui a été ajouté, mis à jour ou gardé en double, pour que l'élève sache exactement ce qui s'est passé.
export async function restoreInto(b) {
  const before = { cours: Object.keys(store.state.courses).length, cahiers: Object.keys(store.state.notebooks).length }, out = { pages: 0, copies: 0 };
  for (const [id, blob] of Object.entries(b.files)) if (!await db.get(id, 'blobs')) await db.set(id, { blob }, 'blobs');
  store.mergeState(b.state); for (const p of b.pages) if (!store.state.gone[p.id]) { const r = await notes.receive(p); if (r === 'copie') out.copies++; if (r) out.pages++; }
  store.changed(); await store.flush();
  return { ...out, cours: Object.keys(store.state.courses).length - before.cours, cahiers: Object.keys(store.state.notebooks).length - before.cahiers };
}
