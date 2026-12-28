// Vidéo composée sur l'appareil : scènes dessinées dans un canvas, narration eSpeak, encodage par le navigateur (WebCodecs).
import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import { renderAudio } from './voice.js';
import { withArticle } from '../document/analyze.js';
import { cap, cut } from '../core/text.js';
export const W = 1280, H = 720, FPS = 24, INK = '#171a45', SKY = '#9fd2ff', YEL = '#ffd60a', PAPER = '#ffffff';
export function scenes(course, chapterId = null, max = 6) {
  const a = course.analysis, pool = a.notions.filter(n => n.def && (!chapterId || n.chapterId === chapterId)), ns = [...pool.filter(n => n.main), ...pool.filter(n => !n.main)].slice(0, max), S = [], stop = s => s.replace(/\s*[.;:,]?\s*$/, '.'), chap = a.chapters.find(c => c.id === chapterId);
  ns.sort((x, y) => a.notions.indexOf(x) - a.notions.indexOf(y));
  S.push({ kind: 'titre', title: chap?.title || course.title, sub: `${ns.length} notions à retenir`, say: `${chap?.title || course.title}. ${ns.length} notions à retenir.`, pause: .7 });
  ns.forEach((n, i) => {
    S.push({ kind: 'def', title: n.title, text: n.def.text, i, n: ns.length, say: `${cap(withArticle(n))}. ${stop(n.def.text)}`, pause: .8 });
    const r = a.relations.find(r => r.a === n.id && r.verb !== 'lié à' && !S.some(s => s.rel === r)); if (r) S.push({ kind: 'lien', rel: r, a: n.title, b: a.notions.find(x => x.id === r.b).title, verb: r.verb, say: stop(r.text), pause: .8 });
    else if (n.examples[0]) S.push({ kind: 'def', title: 'Exemple', text: n.examples[0].text, i, n: ns.length, say: stop(n.examples[0].text), pause: .6 });
    if (i % 3 === 2 || i === ns.length - 1) { const q = ns[Math.max(0, i - 1)]; S.push({ kind: 'question', title: `De mémoire : ${withArticle(q)} ?`, say: `À toi. De mémoire, explique ${withArticle(q)}.`, pause: 5 }, { kind: 'def', title: q.title, text: q.def.text, i, n: ns.length, say: `Réponse. ${stop(q.def.text)}`, pause: .8 }); }
  });
  S.push({ kind: 'fin', title: 'À redire sans regarder', items: ns.map(n => n.title), say: 'Voilà les notions à redire sans regarder. Reteste-toi demain.', pause: 1.2 }); return ns.length ? S : [];
}
const F = (w, s) => `${w} ${s}px "Atkinson Hyperlegible Next", system-ui, sans-serif`;
function lines(x, text, w) { const o = []; let l = ''; for (const q of text.split(/\s+/)) { if (l && x.measureText(l + ' ' + q).width > w) { o.push(l); l = q; } else l = l ? l + ' ' + q : q; } if (l) o.push(l); return o; }
const ease = t => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
function fit(x, text, w, h, size, weight) { let s = size, l; do { x.font = F(weight, s); l = lines(x, text, w); s -= 3; } while (l.length * (s + 3) * 1.25 > h && s > 24); return { l, s: s + 3 }; }
export function draw(x, s, t, dur, voiceDur = dur) {
  const dark = s.kind === 'titre' || s.kind === 'question'; x.fillStyle = s.kind === 'question' ? YEL : dark ? INK : PAPER; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic'; x.textAlign = 'left'; const e = ease(t / .5);
  if (s.kind === 'titre') { x.fillStyle = SKY; x.fillRect(0, H - 190 * e, W, 190); x.fillStyle = '#fff'; const f = fit(x, s.title, 1040, 330, 92, 750); f.l.forEach((l, i) => x.fillText(l, 100, 200 + i * f.s * 1.12)); x.fillStyle = INK; x.font = F(500, 38); x.fillText(s.sub, 100, H - 80); }
  if (s.kind === 'def') { x.fillStyle = SKY; x.fillRect(0, 0, W * e, 190); x.fillStyle = INK; const h = fit(x, s.title, 1060, 130, 68, 750); h.l.forEach((l, i) => x.fillText(l, 100, 120 + i * h.s * 1.05 - (h.l.length - 1) * h.s * .5)); const f = fit(x, s.text, 1060, 390, 50, 450), total = s.text.split(/\s+/).length, shown = Math.ceil(total * Math.min(1, t / (voiceDur * .85))); let k = 0; f.l.forEach((l, i) => { let px = 100; for (const w of l.split(' ')) { x.fillStyle = k++ < shown ? INK : '#c6c9dd'; x.fillText(w, px, 285 + i * f.s * 1.28); px += x.measureText(w + ' ').width; } }); x.fillStyle = '#e3e5f1'; x.fillRect(100, 670, 1080, 8); x.fillStyle = INK; x.fillRect(100, 670, 1080 * (s.i + 1) / s.n, 8); }
  if (s.kind === 'lien') { const box = (px, label, k) => { x.globalAlpha = k; x.fillStyle = px < 600 ? INK : SKY; x.beginPath(); x.roundRect(px, 260, 400, 190, 22); x.fill(); x.fillStyle = px < 600 ? '#fff' : INK; x.textAlign = 'center'; const f = fit(x, label, 350, 150, 46, 650); f.l.forEach((l, i) => x.fillText(l, px + 200, 370 + (i - (f.l.length - 1) / 2) * f.s * 1.1)); x.globalAlpha = 1; }; box(90, s.a, e); const p = ease((t - .5) / .8); x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.moveTo(505, 355); x.lineTo(505 + 255 * p, 355); x.stroke(); if (p > .98) { x.fillStyle = INK; x.beginPath(); x.moveTo(778, 355); x.lineTo(752, 340); x.lineTo(752, 370); x.fill(); } x.globalAlpha = p; x.fillStyle = INK; x.textAlign = 'center'; x.font = F(600, 34); x.fillText(s.verb, 640, 325); x.globalAlpha = 1; box(790, s.b, ease((t - 1.1) / .5)); }
  if (s.kind === 'question') { x.fillStyle = INK; const f = fit(x, s.title, 1040, 330, 78, 750); f.l.forEach((l, i) => x.fillText(l, 100, 230 + i * f.s * 1.12)); const left = Math.max(0, dur - Math.max(t, voiceDur)), k = left / Math.max(.1, dur - voiceDur); x.fillStyle = INK; x.fillRect(100, 600, 1080 * k, 14); x.font = F(500, 34); x.fillText(t < voiceDur ? 'Réponds à voix haute' : `${Math.ceil(left)} s pour répondre`, 100, 570); }
  if (s.kind === 'fin') { x.fillStyle = INK; x.fillRect(0, 0, 420, H); x.fillStyle = '#fff'; fit(x, s.title, 320, 400, 60, 750).l.forEach((l, i) => x.fillText(l, 60, 180 + i * 66)); s.items.forEach((n, i) => { x.globalAlpha = ease(t * 2 - i * .5); x.fillStyle = INK; x.font = F(550, 42); x.fillText(cut(n, 34), 490, 130 + i * 86); x.globalAlpha = 1; }); }
}
export async function prepare(S, onProgress, signal, profile) { const a = await renderAudio(S.map(s => ({ text: s.say, pause: s.pause })), onProgress, signal, profile); let t = 0; const tl = S.map((s, i) => { const end = i + 1 < S.length ? a.marks[i + 1].start : a.duration, o = { s, t0: t, dur: end - t, voice: a.marks[i].end - a.marks[i].start }; t = end; return o; }); return { ...a, tl }; }
export const frame = (x, p, t) => { const k = p.tl.findLast(k => t >= k.t0) || p.tl[0]; draw(x, k.s, t - k.t0, k.dur, k.voice); };
export const canExport = () => typeof VideoEncoder !== 'undefined' && typeof AudioEncoder !== 'undefined';
export async function exportVideo(p, onProgress = () => {}, signal) {
  if (!canExport()) throw new Error('Ce navigateur ne sait pas fabriquer de fichier vidéo. La vidéo reste lisible ici.');
  let v = null; for (const [codec, c] of [['avc', 'avc1.4d0028'], ['vp9', 'vp09.00.31.08']]) { const cfg = { codec: c, width: W, height: H, bitrate: 1.6e6, framerate: FPS }; if ((await VideoEncoder.isConfigSupported(cfg)).supported) { v = { codec, cfg }; break; } }
  let a = null; for (const [codec, c] of [['aac', 'mp4a.40.2'], ['opus', 'opus']]) { const cfg = { codec: c, sampleRate: 48000, numberOfChannels: 1, bitrate: 64000 }; if ((await AudioEncoder.isConfigSupported(cfg)).supported) { a = { codec, cfg }; break; } }
  if (!v || !a) throw new Error('Aucun format vidéo disponible dans ce navigateur.');
  const m = new Muxer({ target: new ArrayBufferTarget(), video: { codec: v.codec, width: W, height: H, frameRate: FPS }, audio: { codec: a.codec, numberOfChannels: 1, sampleRate: 48000 }, fastStart: 'in-memory' }); let err = null; const bad = e => err = e;
  const ae = new AudioEncoder({ output: (c, i) => m.addAudioChunk(c, i), error: bad }); ae.configure(a.cfg);
  const src = new Float32Array(p.chunks.reduce((s, c) => s + c.length, 0)); let o = 0; for (const c of p.chunks) { src.set(c, o); o += c.length; }
  const n = Math.floor(p.duration * 48000), buf = new Float32Array(n), r = p.rate / 48000; for (let i = 0; i < n; i++) { const q = i * r, j = Math.floor(q); buf[i] = (src[j] || 0) + ((src[j + 1] || 0) - (src[j] || 0)) * (q - j); }
  for (let i = 0; i < n; i += 4800) { const d = buf.slice(i, i + 4800), ad = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: d.length, numberOfChannels: 1, timestamp: Math.round(i / 48000 * 1e6), data: d }); ae.encode(ad); ad.close(); }
  const ve = new VideoEncoder({ output: (c, i) => m.addVideoChunk(c, i), error: bad }); ve.configure(v.cfg); const cv = new OffscreenCanvas(W, H), x = cv.getContext('2d'), total = Math.ceil(p.duration * FPS);
  for (let f = 0; f < total; f++) { if (err) throw err; if (signal?.aborted) { ve.close(); ae.close(); throw new DOMException('Annulé', 'AbortError'); } frame(x, p, f / FPS); const vf = new VideoFrame(cv, { timestamp: Math.round(f / FPS * 1e6), duration: Math.round(1e6 / FPS) }); ve.encode(vf, { keyFrame: f % (FPS * 4) === 0 }); vf.close(); if (ve.encodeQueueSize > 12) await new Promise(r => { const c = () => ve.encodeQueueSize > 6 ? setTimeout(c, 4) : r(); c(); }); if (f % 12 === 0) { onProgress(f / total); await new Promise(r => setTimeout(r)); } }
  await ve.flush(); await ae.flush(); if (err) throw err; m.finalize(); return new Blob([m.target.buffer], { type: 'video/mp4' });
}
