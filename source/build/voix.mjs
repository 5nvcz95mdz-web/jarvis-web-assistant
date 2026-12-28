// Prépare les gros modèles à héberger à côté de l'application : morceaux compressés et vérifiables, plus un seul fichier pour la version sans installation.
// Usage : node build/voix.mjs <voix|oreille> <dossier du modèle sherpa-onnx> <dossier de sortie> [fichier unique]
// voix : sherpa-onnx-supertonic-3-tts-int8 ; oreille : sherpa-onnx-streaming-zipformer-fr-kroko.
import { readFile, writeFile, mkdir } from 'node:fs/promises'; import { gzipSync } from 'node:zlib'; import { createHash } from 'node:crypto'; import path from 'node:path';
const SETS = {
  voix: { id: 'supertonic-3-int8', files: { duration_predictor: 'duration_predictor.int8.onnx', text_encoder: 'text_encoder.int8.onnx', vector_estimator: 'vector_estimator.int8.onnx', vocoder: 'vocoder.int8.onnx', voice: 'voice.bin', unicode_indexer: 'unicode_indexer.bin' } },
  oreille: { id: 'kroko-fr-2025-08-06', files: { encoder: 'encoder.onnx', decoder: 'decoder.onnx', joiner: 'joiner.onnx', tokens: 'tokens.txt' } },
};
const [kind, src, out, single] = process.argv.slice(2), R = path.resolve(import.meta.dirname, '..'), RAW = 16 * 1024 * 1024, set = SETS[kind]; if (!set || !src || !out) throw Error('Attendu : voix ou oreille, dossier du modèle, dossier de sortie');
await mkdir(out, { recursive: true }); const parts = [], files = {}, bodies = [];
for (const [k, f] of Object.entries(set.files)) { const b = await readFile(path.join(src, f)); files[k] = b.length; for (let o = 0; o < b.length; o += RAW) { const z = gzipSync(b.subarray(o, o + RAW), { level: 9 }), name = `${kind}-${String(parts.length + 1).padStart(2, '0')}.bin`; parts.push({ f: k, name, size: z.length, sha: createHash('sha256').update(z).digest('hex') }); bodies.push(z); await writeFile(path.join(out, name), z); } }
const M = { id: set.id, size: bodies.reduce((a, b) => a + b.length, 0), files, parts }; await writeFile(`${R}/src/voice/${kind}.json`, JSON.stringify(M, null, 1) + '\n');
for (const f of ['LICENCE-MODELE.txt', 'LICENCE-OREILLE.txt', 'LISEZMOI.md']) await writeFile(path.join(out, f), await readFile(`${R}/vendor/voix/${f}`));
if (single) await writeFile(single, Buffer.concat(bodies)); // les morceaux bout à bout, dans l'ordre du sommaire
console.log(kind, parts.length, 'morceaux', (M.size / 1e6).toFixed(1), 'Mo');
