// Écoute sans internet : modèle Kroko ASR français (Banafo, CC-BY-SA) dans ONNX Runtime, hors du fil de l'écran. Aucun appel réseau.
// Le son est coupé en tranches de 1,28 s ; le texte arrive au fur et à mesure.
let ort, S, W, J = null, busy = Promise.resolve();
const RATE = 16000, WIN = 400, HOP = 160, FFT = 512, BINS = 80, T = 141, STEP = 128, DIM = 512;
async function boot({ engine, wasm, threads }) { ort = await import(engine); Object.assign(ort.env.wasm, { numThreads: threads, wasmBinary: wasm }); ort.env.logLevel = 'error'; S = {}; }
const net = async (k, data) => { S[k] = await ort.InferenceSession.create(data, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }); };

// Empreinte du son attendue par le modèle : 80 bandes de Mel, fenêtre de 25 ms tous les 10 ms (réglages Kaldi).
const povey = Float32Array.from({ length: WIN }, (_, i) => (.5 - .5 * Math.cos(2 * Math.PI * i / (WIN - 1))) ** .85), mel = f => 1127 * Math.log(1 + f / 700);
const bank = (() => { const lo = mel(20), hi = mel(RATE / 2 - 400), d = (hi - lo) / (BINS + 1); return Array.from({ length: BINS }, (_, b) => { const l = lo + b * d, c = l + d, r = c + d, out = []; for (let i = 0; i < FFT / 2; i++) { const m = mel(i * RATE / FFT); if (m > l && m < r) out.push([i, m <= c ? (m - l) / (c - l) : (r - m) / (r - c)]); } return out; }); })();
const COS = Float64Array.from({ length: FFT / 2 }, (_, i) => Math.cos(2 * Math.PI * i / FFT)), SIN = Float64Array.from({ length: FFT / 2 }, (_, i) => -Math.sin(2 * Math.PI * i / FFT)), REV = Uint16Array.from({ length: FFT }, (_, i) => { let r = 0; for (let b = 0; b < 9; b++) r |= (i >> b & 1) << 8 - b; return r; });
const re = new Float64Array(FFT), im = new Float64Array(FFT), fr = new Float64Array(WIN);
function frame(x, len, i, out, o) {
  const a = HOP * i + HOP / 2 - WIN / 2; let m = 0; for (let k = 0; k < WIN; k++) { let p = a + k; if (p < 0) p = -p - 1; if (p >= len) p = 2 * len - 1 - p; m += fr[k] = x[p] || 0; } m /= WIN; for (let k = 0; k < WIN; k++) fr[k] -= m;
  for (let k = WIN - 1; k > 0; k--) fr[k] -= .97 * fr[k - 1]; fr[0] -= .97 * fr[0]; re.fill(0); im.fill(0); for (let k = 0; k < WIN; k++) re[REV[k]] = fr[k] * povey[k];
  for (let n = 2; n <= FFT; n *= 2) { const h = n / 2, s = FFT / n; for (let g = 0; g < FFT; g += n) for (let k = 0; k < h; k++) { const c = COS[k * s], q = SIN[k * s], u = g + k, v = u + h, r = re[v] * c - im[v] * q, z = re[v] * q + im[v] * c; re[v] = re[u] - r; im[v] = im[u] - z; re[u] += r; im[u] += z; } }
  for (let b = 0; b < BINS; b++) { let e = 0; for (const [k, w] of bank[b]) e += w * (re[k] * re[k] + im[k] * im[k]); out[o + b] = Math.log(Math.max(e, 1.1920929e-7)); }
}
// Le micro travaille souvent à 48 kHz : on ramène à 16 kHz avec un filtre, au fil de l'eau.
function resampler(from) {
  if (from === RATE) return x => x; const r = from / RATE, H = 12, cut = Math.min(1, 1 / r) * .92; let buf = new Float32Array(0), at = 0;
  return (x, last) => { const b = new Float32Array(buf.length + x.length + (last ? Math.ceil(H * r) : 0)); b.set(buf); b.set(x, buf.length); const out = []; for (; at + H * r < b.length; at += r) { const c = Math.floor(at); let s = 0, n = 0; for (let k = Math.max(0, Math.ceil(at - H * r)); k <= c + H * r; k++) { const d = k - at, y = Math.PI * d * cut, w = (y ? Math.sin(y) / y : 1) * (.5 + .5 * Math.cos(Math.PI * d / (H * r + 1))); s += w * b[k]; n += w; } out.push(s / n); } const keep = Math.max(0, Math.floor(at - H * r) - 1); buf = b.slice(keep); at -= keep; return Float32Array.from(out); };
}
const zeros = () => { const f = { }; for (const m of S.encoder.inputMetadata) if (m.name !== 'x') { const d = m.shape.map(v => typeof v === 'number' ? v : 1), n = d.reduce((a, b) => a * b, 1); f[m.name] = m.type === 'int64' ? new ort.Tensor('int64', new BigInt64Array(n), d) : new ort.Tensor('float32', new Float32Array(n), d); } return f; };
const predict = async y => (await S.decoder.run({ y: new ort.Tensor('int64', BigInt64Array.from(y.slice(-2), BigInt), [1, 2]) })).decoder_out;
async function begin(rate) { J = { x: new Float32Array(RATE * 20), len: 0, base: 0, seen: 0, f: 0, st: zeros(), y: [0, 0], q: null, take: resampler(rate), quiet: 0, words: '', sure: [] }; J.q = await predict(J.y); }
function push(x) { if (J.len + x.length > J.x.length) { const n = new Float32Array((J.len + x.length) * 1.5 | 0); n.set(J.x.subarray(0, J.len)); J.x = n; } J.x.set(x, J.len); J.len += x.length; }
async function steps(last) {
  if (last) { const need = Math.ceil(Math.max(0, J.len / HOP + 30 - J.f - T) / STEP) * STEP + J.f + T; push(new Float32Array(Math.max(0, Math.ceil(need * HOP) + WIN - J.len))); }
  while (J.f * HOP + T * HOP + WIN / 2 <= J.len) {
    const x = new Float32Array(T * BINS); for (let i = 0; i < T; i++) frame(J.x, J.len, J.f + i, x, i * BINS);
    const o = await S.encoder.run({ x: new ort.Tensor('float32', x, [1, T, BINS]), ...J.st }), e = o.encoder_out, n = e.dims[1]; for (const k in J.st) J.st[k] = o['new_' + k]; J.f += STEP;
    for (let t = 0; t < n; t++) { const { data } = Object.values(await S.joiner.run({ encoder_out: new ort.Tensor('float32', e.data.slice(t * DIM, (t + 1) * DIM), [1, DIM]), decoder_out: J.q }))[0]; let b = 0; for (let i = 1; i < data.length; i++) if (data[i] > data[b]) b = i; if (b && W[b] !== '<unk>') { J.y.push(b); J.words += W[b]; let z = 0; for (const v of data) z += Math.exp(v - data[b]); J.sure.push([W[b], 1 / z]); J.quiet = 0; J.q = await predict(J.y); } else J.quiet++; }
    // Le début déjà entendu ne sert plus : une heure de cours ne doit pas rester en mémoire.
    if (J.f > 4000) { const cut = (J.f - 10) * HOP; J.x.copyWithin(0, cut, J.len); J.len -= cut; J.f = 10; }
  }
  return J.words.replace(/▁/g, ' ').trim();
}
// Les mots dont le modèle lui-même n'est pas sûr : son moins bon morceau passe sous la moitié.
function doubts() { const l = []; for (const [t, p] of J.sure) if (t.startsWith('▁') || !l.length) l.push([t.replace('▁', ''), p]); else { const w = l.at(-1); w[0] += t; if (/[\p{L}\d]/u.test(t)) w[1] = Math.min(w[1], p); } return l.map(([w, p]) => [w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ''), +p.toFixed(2)]).filter(([w, p]) => w.length > 3 && p < .6); }
onmessage = ({ data: m }) => {
  busy = busy.then(async () => {
    try {
      if (m.boot) await boot(m.boot); else if (m.net) await net(m.net, m.data); else if (m.words) W = m.words; else if (m.begin) await begin(m.begin); else if (m.drop) J = null;
      else if (m.pcm) { if (!J) return postMessage({ id: m.id, text: '', quiet: 0 }); push(J.take(m.pcm, m.last)); const text = await steps(m.last), quiet = J.quiet * STEP / 100 / 32, doubt = m.last ? doubts() : null; if (m.last) J = null; return postMessage({ id: m.id, text, quiet, doubt }); }
      postMessage({ id: m.id, ready: true });
    } catch (e) { postMessage({ id: m.id, error: String(e?.message || e) }); }
  });
};
