// Voix. Trois moteurs, tous sur l'appareil : naturelle (à installer une fois), voix du système (les voix en ligne du navigateur sont exclues), eSpeak intégré en dernier recours.
import { assetUrl } from '../core/assets.js'; import * as natural from '../voice/natural.js'; import { packer } from '../voice/pack.js';
export const voices = (lang = 'fr') => (globalThis.speechSynthesis?.getVoices() || []).filter(v => v.localService && v.lang.toLowerCase().startsWith(lang));
export const voicesReady = () => new Promise(r => { if (!globalThis.speechSynthesis || speechSynthesis.getVoices().length) return r(); speechSynthesis.addEventListener('voiceschanged', () => r(), { once: true }); setTimeout(r, 1200); });
let worker, seq = 0; const wait = new Map();
export async function synth(text, { who = 0, speed = 150 } = {}) {
  worker ??= (async () => { const w = new Worker(await assetUrl('voice')); w.onmessage = e => { const p = wait.get(e.data.id); wait.delete(e.data.id); e.data.error ? p.no(new Error(e.data.error)) : p.ok(new Uint8Array(e.data.wav)); }; w.onerror = e => { for (const p of wait.values()) p.no(new Error(e.message || 'voix indisponible')); wait.clear(); }; return w; })();
  const w = await worker, id = ++seq; return new Promise((ok, no) => { wait.set(id, { ok, no }); w.postMessage({ id, text, who, speed }); });
}
// WAV 16 bits mono -> échantillons
export function decodeWav(u) { const v = new DataView(u.buffer, u.byteOffset, u.byteLength), rate = v.getUint32(24, true); let p = 12; while (p + 8 < u.length && v.getUint32(p, false) !== 0x64617461) p += 8 + v.getUint32(p + 4, true); const n = Math.floor((u.length - p - 8) / 2), out = new Float32Array(n); for (let i = 0; i < n; i++) out[i] = v.getInt16(p + 8 + i * 2, true) / 32768; return { rate, data: out }; }
export function encodeWav(chunks, rate) { const n = chunks.reduce((a, c) => a + c.length, 0), b = new ArrayBuffer(44 + n * 2), v = new DataView(b), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * 2, true); let o = 44; for (const c of chunks) for (let i = 0; i < c.length; i++, o += 2) v.setInt16(o, Math.max(-1, Math.min(1, c[i])) * 32767, true); return new Blob([b], { type: 'audio/wav' }); }
// Quelle voix parle ? Dans l'ordre : la voix naturelle si elle est installée, une voix de l'appareil, puis la voix robotique intégrée. L'élève peut forcer un choix.
export function engine(profile = {}) {
  const v = String(profile.voice || ''), vs = voices(), own = vs.find(x => x.voiceURI === v);
  if (v !== 'robot' && natural.here() && !own) { const a = v.startsWith('nat:') ? +v.slice(4) : 5, b = String(profile.voice2 || '').startsWith('nat:') && +profile.voice2.slice(4) !== a ? +profile.voice2.slice(4) : natural.VOICES[a].hz < 160 ? 0 : 5; return { kind: 'naturelle', who: [a, b], label: `Voix naturelle, ${natural.VOICES[a].n}` }; }
  if (v !== 'robot' && vs.length) { const a = own || vs[0]; return { kind: 'appareil', who: [a, vs.find(x => x !== a) || null], label: 'Voix de ton appareil' }; }
  return { kind: 'robot', who: [0, 1], label: 'Voix intégrée, robotique' };
}
// Une réplique en échantillons. Les voix de l'appareil ne savent pas le faire : le navigateur ne donne pas leur son.
const speak = async (l, E, signal, fine) => E.kind === 'naturelle' ? natural.say(l.text, { voice: E.who[l.who || 0], signal, fine }) : decodeWav(await synth(l.text, { who: l.who }));
export const fileEngine = p => { const E = engine(p); return E.kind === 'appareil' ? natural.here() ? engine({ ...p, voice: '' }) : engine({ ...p, voice: 'robot' }) : E; };
const stopIf = s => { if (s?.aborted) throw new DOMException('Annulé', 'AbortError'); };
export async function renderAudio(lines, onProgress = () => {}, signal, profile) {
  const chunks = [], marks = [], E = fileEngine(profile); let rate = 22050, t = 0;
  for (let i = 0; i < lines.length; i++) { stopIf(signal); const w = await speak(lines[i], E, signal, false); rate = w.rate; marks.push({ start: t / rate, end: (t + w.data.length) / rate }); chunks.push(w.data, new Float32Array(Math.round(lines[i].pause * rate))); t += w.data.length + chunks.at(-1).length; onProgress((i + 1) / lines.length); }
  return { chunks, rate, marks, duration: t / rate };
}
// Un épisode entier dans un seul fichier, encodé réplique par réplique.
export async function renderFile(lines, { onProgress = () => {}, onLine, signal, profile, share = false } = {}) {
  const P = await packer({ share }), E = fileEngine(profile), marks = []; let t = 0;
  try { for (let i = 0; i < lines.length; i++) { stopIf(signal); const w = await speak(lines[i], E, signal, false); onLine?.(i, encodeWav([w.data], w.rate)); P.add(w.data, w.rate); P.add(new Float32Array(Math.round((lines[i].pause || .25) * w.rate)), w.rate); const d = w.data.length / w.rate; marks.push({ start: t, end: t + d }); t += d + (lines[i].pause || .25); onProgress((i + 1) / lines.length); } return { blob: await P.finish(), ext: P.ext, marks, duration: t, engine: E.kind }; }
  catch (e) { P.drop(); throw e; }
}
// Un seul lecteur audio pour toute l'application : débloqué par le premier toucher, il peut ensuite enchaîner les répliques sur iPhone et iPad.
let shared; const mute = () => MUTE ??= encodeWav([new Float32Array(220)], 22050); let MUTE; export const element = () => { if (!shared) { shared = new Audio(URL.createObjectURL(mute())); shared.play().catch(() => {}); } return shared; };
export class Player {
  constructor(lines, { onLine = () => {}, onEnd = () => {}, onWait = () => {}, profile = {}, rate = 1, source = null } = {}) { Object.assign(this, { lines, onLine, onEnd, onWait, profile, rate, source, i: 0, playing: false, run: 0, pre: new Map() }); }
  async play() { this.playing = true; const run = ++this.run, E = this.E = this.source ? { kind: 'fichier' } : engine(this.profile); this.mode = E.kind; if (E.kind !== 'appareil') element();
    while (this.playing && run === this.run && this.i < this.lines.length) { const l = this.lines[this.i]; this.onLine(this.i); await this.say(l, E, run); if (!this.playing || run !== this.run) return; await this.sleep(l.pause * 1000); if (!this.playing || run !== this.run) return; this.i++; }
    if (run === this.run && this.playing) { this.playing = false; this.i = 0; this.onEnd(); } }
  sleep(ms) { return new Promise(r => { this.wake = r; this.t = setTimeout(r, ms); }); }
  // Prépare la réplique et les deux suivantes ; abandonne celles qui ne serviront plus.
  want(i) { for (const [k, c] of this.pre) if (k < i || k > i + 2) { c.abort(); this.pre.delete(k); } let first; for (let k = i; k < Math.min(this.lines.length, i + 3); k++) { let c = this.pre.get(k); if (!c) this.pre.set(k, c = new AbortController()); const p = speak(this.lines[k], this.E, c.signal, false); if (k === i) first = p; else p.catch(() => {}); } return first; }
  async say(l, E, run) {
    if (E.kind === 'appareil') return new Promise(r => { const u = new SpeechSynthesisUtterance(l.text); u.voice = l.who && E.who[1] || E.who[0]; u.lang = u.voice.lang; u.rate = this.rate; u.pitch = l.who && !E.who[1] ? 1.35 : 1; u.onend = u.onerror = r; this.u = u; speechSynthesis.speak(u); });
    const late = setTimeout(() => run === this.run && this.onWait(true), 350); let w; try { w = this.source ? await this.source(this.i) : await this.want(this.i); } catch (e) { if (run !== this.run) return; throw e; } finally { clearTimeout(late); if (run === this.run) this.onWait(false); } if (!this.playing || run !== this.run) return;
    const a = this.audio = element(), url = URL.createObjectURL(w instanceof Blob ? w : encodeWav([w.data], w.rate)); await new Promise((r, no) => { a.onended = a.onerror = r; this.cut = r; a.src = url; a.playbackRate = this.rate; a.play().catch(e => e.name === 'AbortError' ? r() : no(e)); }); a.onended = a.onerror = null; URL.revokeObjectURL(url);
  }
  pause() { this.playing = false; this.run++; clearTimeout(this.t); this.wake?.(); this.onWait(false); if (this.mode === 'appareil') globalThis.speechSynthesis?.cancel(); this.audio?.pause(); this.cut?.(); }
  stop() { this.pause(); for (const c of this.pre.values()) c.abort(); this.pre.clear(); }
  go(i) { const p = this.playing; this.pause(); this.i = Math.max(0, Math.min(this.lines.length - 1, i)); this.onLine(this.i); if (p) this.play(); }
}
// Dictée vocale : uniquement si le navigateur sait la faire sur l'appareil. Sinon, le bouton n'apparaît pas.
export async function localDictation() { const R = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition; try { if (!R?.available) return null; const s = await R.available({ langs: ['fr-FR'], processLocally: true }); return s === 'available' ? R : null; } catch { return null; } }
