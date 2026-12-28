// Enregistrement du cours, lié à ce qu'on écrit. Le son est rangé par morceaux de quelques secondes au fur et à mesure : une fermeture brutale ne perd que le dernier.
import * as store from '../core/store.js'; import * as db from '../core/db.js'; import { uid } from '../core/util.js'; import { addFile } from './pages.js';
const PIECE = 4000, TYPES = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm']; let R = null; const subs = new Set(), tell = e => subs.forEach(f => f(e));
export const onRecord = f => { subs.add(f); return () => subs.delete(f); };
export const possible = () => !!(globalThis.MediaRecorder && navigator.mediaDevices?.getUserMedia);
export const current = () => R && { id: R.rec.id, nbId: R.nbId, paused: !R.on, sec: seconds() };
const seconds = () => R ? (R.acc + (R.on ? performance.now() - R.on : 0)) / 1000 : 0, round = s => Math.round(s * 10) / 10;
const book = id => store.state.notebooks[id], key = (id, n) => `rec:${id}:${String(n).padStart(6, '0')}`;
export const list = nb => (nb.recs || []).filter(r => r.file).sort((a, b) => b.t0 - a.t0);
// À quel moment du son ce trait est-il écrit ? Rien si aucun enregistrement n'est en cours pour ce cahier.
export const stampOf = nbId => R?.on && R.nbId === nbId ? { r: R.rec.id, a: round(seconds()) } : null;

export async function start(nb, pageId) {
  if (R) throw new Error('Un enregistrement est déjà en cours.'); if (!possible()) throw new Error('Ce navigateur ne sait pas enregistrer le son.');
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); } catch (e) { throw new Error(e.name === 'NotFoundError' ? 'Aucun micro n’a été trouvé sur cet appareil.' : 'Le micro est refusé. Autorise-le pour ce site dans les réglages du navigateur.'); }
  if (R) { stream.getTracks().forEach(t => t.stop()); return; }
  const type = TYPES.find(t => MediaRecorder.isTypeSupported(t)) || '', mr = new MediaRecorder(stream, { ...(type && { mimeType: type }), audioBitsPerSecond: 40000 }), id = uid('e'), rec = { id, t0: Date.now(), dur: 0, type: (mr.mimeType || type).split(';')[0], live: true, marks: [{ a: 0, page: pageId }] };
  let free; navigator.locks?.request('rec-' + id, () => new Promise(ok => free = ok)).catch(() => {}); // dit aux autres fenêtres que cet enregistrement est vivant
  const me = R = { nbId: nb.id, rec, mr, stream, n: 0, acc: 0, on: performance.now(), chain: Promise.resolve(), free: () => free?.() }; (book(nb.id).recs ||= []).push(rec); store.changed();
  mr.ondataavailable = e => { if (!e.data.size) return; const k = key(id, me.n++); me.chain = me.chain.then(() => db.set(k, { blob: e.data }, 'blobs')).catch(() => {}); if (R === me) { const r = mine(me); if (r) r.dur = round(seconds()); store.changed(); } };
  mr.onerror = () => R === me && stop('L’enregistrement s’est arrêté. Ce qui précède est gardé.'); const t = stream.getAudioTracks()[0]; t.onended = () => R === me && stop('Le micro a été coupé. Ce qui précède est gardé.');
  // iPhone et iPad coupent le micro quand l'app passe derrière une autre : on met en pause, pour que le son et l'écriture restent d'accord.
  t.onmute = () => R === me && me.on && (pause(), me.muted = true, tell('coupe')); t.onunmute = () => R === me && me.muted && resume();
  mr.start(PIECE); keepAwake(); tell('debut'); return id;
}
const mine = me => book(me.nbId)?.recs?.find(r => r.id === me.rec.id); // l'objet peut avoir été remplacé par une fusion
export function pause() { if (!R?.on) return; R.acc += performance.now() - R.on; R.on = 0; if (R.mr.state === 'recording') R.mr.pause(); tell('pause'); }
export function resume() { if (!R || R.on) return; R.muted = false; if (R.mr.state === 'paused') R.mr.resume(); R.on = performance.now(); keepAwake(); tell('reprise'); }
export function mark(page, label) { if (!R) return; const r = mine(R), a = round(seconds()); if (!r) return; if (!label && r.marks.at(-1)?.page === page && !r.marks.at(-1).label) return; r.marks.push({ a, page, ...(label && { label }) }); store.changed(); return a; }
export async function stop(note) {
  const me = R; if (!me) return null; const sec = seconds(); if (me.mr.state !== 'inactive') await new Promise(ok => { me.mr.onstop = ok; try { me.mr.stop(); } catch { ok(); } setTimeout(ok, 3000); });
  me.stream.getTracks().forEach(t => { t.onended = t.onmute = null; t.stop(); }); await me.chain; if (R === me) R = null; const r = mine(me); if (r) { r.dur = round(sec); await seal(r, book(me.nbId)); } me.free(); keepAwake(); tell('fin'); if (note) tell({ note }); return r?.file ? r : null;
}
// Réunit les morceaux en un seul fichier, puis les enlève.
async function seal(r, nb) {
  const ks = (await db.keys('blobs')).filter(k => String(k).startsWith(`rec:${r.id}:`)).sort(), parts = []; for (const k of ks) { const b = (await db.get(k, 'blobs'))?.blob; if (b) parts.push(b); }
  if (parts.length) { r.file = await addFile(new Blob(parts, { type: r.type })); r.size = parts.reduce((a, b) => a + b.size, 0); delete r.live; } else nb.recs = nb.recs.filter(x => x !== r); store.changed(); await store.flush(); if (!parts.length || r.file) for (const k of ks) await db.del(k, 'blobs');
}
// Au démarrage : un enregistrement interrompu par une fermeture est récupéré, sauf s'il tourne dans une autre fenêtre.
export async function recover() {
  let n = 0; const has = new Set((await db.keys('blobs')).map(k => String(k).split(':')).filter(k => k[0] === 'rec').map(k => k[1]));
  for (const nb of Object.values(store.state.notebooks)) for (const r of [...(nb.recs || [])]) if (r.live && r.id !== R?.rec.id && has.has(r.id)) { const go = async l => { if (l === null) return; await seal(r, nb); if (r.file) n++; }; if (navigator.locks) await navigator.locks.request('rec-' + r.id, { ifAvailable: true }, go); else await go(); }
  return n;
}
export function remove(nb, id) { store.forget(id); nb.recs = (nb.recs || []).filter(r => r.id !== id); nb.updatedAt = Date.now(); store.changed(); }
let wake = null; async function keepAwake() { try { if (R?.on) wake ||= await navigator.wakeLock?.request('screen').then(w => (w.addEventListener('release', () => { wake = null; }), w)); else { await wake?.release(); wake = null; } } catch { wake = null; } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') keepAwake(); });
