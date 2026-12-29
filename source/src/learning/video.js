// Vidéo composée sur l'appareil : scènes dessinées dans un canvas, narration eSpeak, encodage par le navigateur (WebCodecs).
import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import { renderAudio } from './voice.js';
import { withArticle } from '../document/analyze.js';
import { cap, cut } from '../core/text.js';
export const W = 1280, H = 720, FPS = 24, INK = '#1c1b29', DEEP = '#3a2fa0', MARK = '#5b50d6';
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
const F = (w, s) => `${w} ${s}px "Atkinson Hyperlegible Next", system-ui, sans-serif`, TITLE = (w, s) => `${w} ${s}px "Radio Canada Big", "Atkinson Hyperlegible Next", system-ui, sans-serif`;
function lines(x, text, w) { const o = []; let l = ''; for (const q of text.replace(/ (?=[?!:;»])/g, '\u00a0').replace(/« /g, '«\u00a0').split(/[ \n\t]+/)) { if (l && x.measureText(l + ' ' + q).width > w) { o.push(l); l = q; } else l = l ? l + ' ' + q : q; } if (l) o.push(l); return o; }
const ease = t => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
function fit(x, text, w, h, size, weight, face = F) { let s = size, l; do { x.font = face(weight, s); l = lines(x, text, w); s -= 3; } while (l.length * (s + 3) * 1.25 > h && s > 24); return { l, s: s + 3 }; }
// Le même ciel que l'application : un dégradé calme et deux halos qui dérivent très lentement. Les textes sont toujours sur une surface unie.
const glow = (x, cx, cy, r, c) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, c); g.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); };
function sky(x, deep, t) {
  const g = x.createLinearGradient(0, 0, W, H); for (const [k, c] of deep ? [[0, '#2f2689'], [.55, '#4a3fc0'], [1, '#3d63c9']] : [[0, '#f4f1ff'], [.5, '#e9edff'], [1, '#e2f1fb']]) g.addColorStop(k, c); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const d = Math.sin(t / 5) * 40; glow(x, 1090 + d, 90, 420, deep ? 'rgba(168,150,255,.55)' : 'rgba(178,164,255,.5)'); glow(x, 120 - d, 700, 460, deep ? 'rgba(92,170,255,.42)' : 'rgba(150,205,255,.5)');
  x.strokeStyle = deep ? 'rgba(255,255,255,.14)' : 'rgba(91,80,214,.13)'; x.lineWidth = 2; for (const r of [210, 300]) { x.beginPath(); x.arc(1130 + d / 3, 110, r, 0, 7); x.stroke(); }
}
const slab = (x, px, py, w, h, r, c, lift = true) => { x.save(); if (lift) { x.shadowColor = 'rgba(58,47,160,.16)'; x.shadowBlur = 34; x.shadowOffsetY = 12; } x.fillStyle = c; x.beginPath(); x.roundRect(px, py, w, h, r); x.fill(); x.restore(); };
const pile = (x, f, px, py, k = 1.14) => f.l.forEach((l, i) => x.fillText(l, px, py + i * f.s * k));
export function draw(x, s, t, dur, voiceDur = dur) {
  const deep = s.kind === 'titre' || s.kind === 'question', e = ease(t / .5); sky(x, deep, t); x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  if (s.kind === 'titre') { x.fillStyle = '#fff'; const f = fit(x, s.title, 980, 340, 96, 700, TITLE), top = 330 - (f.l.length - 1) * f.s * .57; x.globalAlpha = e; pile(x, f, 100, top + 24 * (1 - e)); x.globalAlpha = ease((t - .25) / .5); x.font = F(550, 34); const w = x.measureText(s.sub).width; slab(x, 100, 560, w + 60, 70, 35, 'rgba(255,255,255,.18)', false); x.fillStyle = '#fff'; x.fillText(s.sub, 130, 606); x.globalAlpha = 1; }
  if (s.kind === 'def') {
    x.globalAlpha = e; x.fillStyle = DEEP; const h = fit(x, s.title, 1060, 120, 68, 700, TITLE); pile(x, h, 90, 136 - (h.l.length - 1) * h.s * .52, 1.05); x.globalAlpha = 1; slab(x, 70, 200 + 26 * (1 - e), 1140, 420, 34, '#fff');
    const f = fit(x, s.text, 1040, 350, 50, 450), total = f.l.join(' ').split(' ').length, shown = Math.ceil(total * Math.min(1, t / (voiceDur * .85))), top = 410 - (f.l.length - 1) * f.s * .64 + f.s * .34; let k = 0;
    f.l.forEach((l, i) => { let px = 120; for (const w of l.split(' ')) { x.fillStyle = k++ < shown ? INK : '#c9c7dc'; x.fillText(w, px, top + i * f.s * 1.28); px += x.measureText(w + ' ').width; } }); slab(x, 70, 664, 1140, 10, 5, 'rgba(91,80,214,.16)', false); slab(x, 70, 664, 1140 * (s.i + 1) / s.n, 10, 5, MARK, false);
  }
  if (s.kind === 'lien') {
    const box = (px, label, k) => { x.globalAlpha = k; const d = px < 600; slab(x, px, 250 + 20 * (1 - k), 400, 210, 34, d ? MARK : '#fff'); x.fillStyle = d ? '#fff' : DEEP; x.textAlign = 'center'; const f = fit(x, label, 340, 160, 48, 700, TITLE); f.l.forEach((l, i) => x.fillText(l, px + 200, 372 + (i - (f.l.length - 1) / 2) * f.s * 1.1)); x.globalAlpha = 1; };
    box(80, s.a, e); const p = ease((t - .5) / .8); x.strokeStyle = MARK; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(500, 355); x.lineTo(500 + 268 * p, 355); x.stroke(); if (p > .98) { x.fillStyle = MARK; x.beginPath(); x.moveTo(788, 355); x.lineTo(760, 339); x.lineTo(760, 371); x.fill(); }
    x.globalAlpha = p; x.fillStyle = INK; x.textAlign = 'center'; x.font = F(650, 34); x.fillText(s.verb, 640, 322); x.globalAlpha = 1; box(800, s.b, ease((t - 1.1) / .5));
  }
  if (s.kind === 'question') {
    x.fillStyle = '#fff'; const f = fit(x, s.title, 1060, 330, 78, 700, TITLE); pile(x, f, 100, 220); const left = Math.max(0, dur - Math.max(t, voiceDur)), k = left / Math.max(.1, dur - voiceDur); x.font = F(550, 34); x.fillText(t < voiceDur ? 'Réponds à voix haute' : 'Réponds sans regarder', 250, 596);
    x.lineWidth = 12; x.lineCap = 'round'; x.strokeStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.arc(160, 584, 54, 0, 7); x.stroke(); x.strokeStyle = '#fff'; x.beginPath(); x.arc(160, 584, 54, -Math.PI / 2, -Math.PI / 2 + 6.283 * Math.max(.0001, k)); x.stroke(); x.textAlign = 'center'; x.font = TITLE(700, 46); x.fillText(Math.ceil(left), 160, 600); x.textAlign = 'left';
  }
  if (s.kind === 'fin') { x.fillStyle = DEEP; pile(x, fit(x, s.title, 330, 400, 62, 700, TITLE), 80, 190, 1.1); s.items.forEach((n, i) => { const k = ease(t * 2 - i * .5); x.globalAlpha = k; const y = 70 + i * 98; slab(x, 480 + 24 * (1 - k), y, 720, 78, 26, '#fff'); x.fillStyle = MARK; x.beginPath(); x.arc(526, y + 39, 9, 0, 7); x.fill(); x.fillStyle = INK; x.font = F(600, 38); x.fillText(cut(n, 34), 560, y + 52); x.globalAlpha = 1; }); }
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
