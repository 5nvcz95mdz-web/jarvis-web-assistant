// Pages d'un PDF importé, dessinées à la bonne définition et gardées un moment en mémoire.
import { loadPdf } from '../document/extract.js'; import { file } from './pages.js';
const docs = new Map(), shots = new Map();
export async function pdfDoc(id) {
  if (!docs.has(id)) { for (const [k, d] of docs) { if (docs.size < 3) break; docs.delete(k); d.then(x => x.destroy()).catch(() => {}); }
    docs.set(id, (async () => { const lib = await loadPdf(), b = await file(id); if (!b) throw new Error('PDF absent'); return lib.getDocument({ data: new Uint8Array(await b.arrayBuffer()), isEvalSupported: false, useWorkerFetch: false }).promise; })()); docs.get(id).catch(() => docs.delete(id)); }
  return docs.get(id);
}
let queue = Promise.resolve();
export async function pdfPage(id, n, k) { // k : pixels par unité de page (1000 unités de large)
  const step = [.25, .5, 1, 1.5, 2, 3].find(s => s >= k * .98) || 3, key = `${id}|${n}|${step}`; if (shots.has(key)) { const s = shots.get(key); shots.delete(key); shots.set(key, s); return s; }
  const job = queue.then(async () => { const doc = await pdfDoc(id), page = await doc.getPage(n), v0 = page.getViewport({ scale: 1 }), v = page.getViewport({ scale: step * 1000 / v0.width }), c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height); await page.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; page.cleanup(); return c; });
  queue = job.catch(() => {}); shots.set(key, job); job.catch(() => shots.delete(key)); while (shots.size > 6) shots.delete(shots.keys().next().value); return job;
}
