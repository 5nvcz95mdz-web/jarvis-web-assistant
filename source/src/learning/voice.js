// Voix. Écoute : voix installées sur l'appareil uniquement (les voix en ligne du navigateur sont exclues). Fichiers audio et vidéos : voix intégrée eSpeak.
import { assetUrl } from '../core/assets.js';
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
export async function renderAudio(lines, onProgress = () => {}, signal) {
  const chunks = [], marks = []; let rate = 22050, t = 0;
  for (let i = 0; i < lines.length; i++) { if (signal?.aborted) throw new DOMException('Annulé', 'AbortError'); const w = decodeWav(await synth(lines[i].text, { who: lines[i].who })); rate = w.rate; marks.push({ start: t / rate, end: (t + w.data.length) / rate }); chunks.push(w.data, new Float32Array(Math.round(lines[i].pause * rate))); t += w.data.length + chunks.at(-1).length; onProgress((i + 1) / lines.length); }
  return { chunks, rate, marks, duration: t / rate };
}
export class Player {
  constructor(lines, { onLine, onEnd, voice, rate = 1 }) { Object.assign(this, { lines, onLine, onEnd, voice, rate, i: 0, playing: false, run: 0 }); }
  async play() { this.playing = true; const run = ++this.run; const vs = voices(); this.mode = vs.length ? 'systeme' : 'integree';
    while (this.playing && run === this.run && this.i < this.lines.length) { const l = this.lines[this.i]; this.onLine(this.i); await this.say(l, vs, run); if (!this.playing || run !== this.run) return; await this.sleep(l.pause * 1000); if (!this.playing || run !== this.run) return; this.i++; }
    if (run === this.run && this.playing) { this.playing = false; this.i = 0; this.onEnd(); } }
  sleep(ms) { return new Promise(r => { this.wake = r; this.t = setTimeout(r, ms); }); }
  async say(l, vs, run) {
    if (vs.length) return new Promise(r => { const u = new SpeechSynthesisUtterance(l.text), a = vs.find(v => v.voiceURI === this.voice) || vs[0]; u.voice = l.who && vs.length > 1 ? vs.find(v => v !== a) : a; u.lang = u.voice.lang; u.rate = this.rate; u.pitch = l.who && vs.length < 2 ? 1.35 : 1; u.onend = u.onerror = r; this.u = u; speechSynthesis.speak(u); });
    const b = new Blob([await synth(l.text, { who: l.who, speed: 150 * this.rate })], { type: 'audio/wav' }); if (!this.playing || run !== this.run) return; const a = this.audio = new Audio(URL.createObjectURL(b)); return new Promise(r => { a.onended = a.onerror = a.onpause = r; a.play().catch(r); });
  }
  pause() { this.playing = false; this.run++; clearTimeout(this.t); this.wake?.(); globalThis.speechSynthesis?.cancel(); this.audio?.pause(); }
  go(i) { const p = this.playing; this.pause(); this.i = Math.max(0, Math.min(this.lines.length - 1, i)); this.onLine(this.i); if (p) this.play(); }
}
// Dictée vocale : uniquement si le navigateur sait la faire sur l'appareil. Sinon, le bouton n'apparaît pas.
export async function localDictation() { const R = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition; try { if (!R?.available) return null; const s = await R.available({ langs: ['fr-FR'], processLocally: true }); return s === 'available' ? R : null; } catch { return null; } }
