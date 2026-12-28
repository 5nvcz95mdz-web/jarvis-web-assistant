// Voix naturelle : modèle Supertonic 3 (Supertone, OpenRAIL-M) dans ONNX Runtime, hors du fil de l'écran. Aucun appel réseau.
// Quatre réseaux à la suite : durée, texte, bruit changé en son par petites étapes, puis onde sonore à 44,1 kHz.
let ort, S, T, busy = Promise.resolve(); const stopped = new Set();
const RATE = 44100, CHUNK = 512 * 6, DIM = 144;
async function boot({ engine, wasm, threads }) { ort = await import(engine); Object.assign(ort.env.wasm, { numThreads: threads, wasmBinary: wasm }); ort.env.logLevel = 'error'; S = {}; }
// Les réseaux arrivent un par un : jamais deux copies d'un gros fichier en mémoire en même temps.
const net = async (k, data) => { S[k] = await ort.InferenceSession.create(data, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }); };
function tables({ voice: v, unicode_indexer }) {
  const h = new BigInt64Array(v.slice(0, 48).buffer), n = Number(h[0]), f = new Float32Array(v.slice(48).buffer), a = Number(h[1] * h[2]), b = Number(h[4] * h[5]);
  T = { chars: new Int32Array(unicode_indexer.slice().buffer), voices: Array.from({ length: n }, (_, i) => ({ ttl: new ort.Tensor('float32', f.slice(i * a, (i + 1) * a), [1, Number(h[1]), Number(h[2])]), dp: new ort.Tensor('float32', f.slice(n * a + i * b, n * a + (i + 1) * b), [1, Number(h[4]), Number(h[5])]) })) };
}
const gauss = n => { const o = new Float32Array(n); for (let i = 0; i < n; i += 2) { const r = Math.sqrt(-2 * Math.log(Math.max(1e-4, Math.random()))), t = 2 * Math.PI * Math.random(); o[i] = r * Math.cos(t); if (i + 1 < n) o[i + 1] = r * Math.sin(t); } return o; };
const ones = n => new ort.Tensor('float32', new Float32Array(n).fill(1), [1, 1, n]), one = v => new ort.Tensor('float32', Float32Array.of(v), [1]);
async function speak({ id, text, lang, voice, steps, speed }) {
  const ids = [...`<${lang}>${text.normalize('NFKD')}</${lang}>`].map(c => BigInt(T.chars[c.codePointAt(0)] ?? -1)).filter(x => x >= 0n), n = ids.length, text_ids = new ort.Tensor('int64', BigInt64Array.from(ids), [1, n]), text_mask = ones(n), st = T.voices[voice] || T.voices[0];
  const dur = (await S.duration_predictor.run({ text_ids, text_mask, style_dp: st.dp })).duration.data[0] / speed, { text_emb } = await S.text_encoder.run({ text_ids, text_mask, style_ttl: st.ttl });
  const size = Math.max(1, Math.ceil(Math.floor(dur * RATE) / CHUNK)), latent_mask = ones(size); let x = new ort.Tensor('float32', gauss(DIM * size), [1, DIM, size]);
  for (let i = 0; i < steps; i++) { if (stopped.has(id)) return null; x = (await S.vector_estimator.run({ noisy_latent: x, text_emb, style_ttl: st.ttl, latent_mask, text_mask, current_step: one(i), total_step: one(steps) })).denoised_latent; }
  const w = (await S.vocoder.run({ latent: x })).wav_tts.data; return w.slice(0, Math.min(w.length, Math.floor(dur * RATE)));
}
onmessage = ({ data: m }) => {
  if (m.stop) return void m.stop.forEach(i => stopped.add(i));
  busy = busy.then(async () => {
    try {
      if (m.boot) await boot(m.boot); else if (m.net) await net(m.net, m.data); else if (m.tables) tables(m.tables);
      else { const w = stopped.has(m.id) ? null : await speak(m); stopped.delete(m.id); return postMessage({ id: m.id, rate: RATE, data: w }, w ? [w.buffer] : []); }
      postMessage({ id: m.id, ready: true });
    } catch (e) { postMessage({ id: m.id, error: String(e?.message || e) }); }
  });
};
