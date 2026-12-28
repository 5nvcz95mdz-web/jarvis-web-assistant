// Reconnaissance de l'écriture, sur l'appareil. L'écriture cursive reste difficile : le résultat est toujours modifiable et porte une note de confiance.
import { ocr } from '../document/extract.js'; import { toCanvas, shape } from './render.js'; import { union, grow } from './geometry.js'; import { pointsOf } from './geometry.js';
export const native = () => typeof navigator.createHandwritingRecognizer === 'function';
async function byBrowser(strokes) { // moteur intégré à certains Chrome (ChromeOS surtout), hors ligne
  const r = await navigator.createHandwritingRecognizer({ languages: ['fr'] }), d = r.startDrawing({ recognitionType: 'text', alternatives: 1 }); for (const s of strokes) { const h = new HandwritingStroke(); for (const [x, y] of pointsOf(s)) h.addPoint({ x, y }); d.addStroke(h); }
  const [p] = await d.getPrediction(); r.finish?.(); return p?.text ? { text: p.text, conf: null, by: 'navigateur' } : null;
}
export async function read(page, strokes, say = () => {}) {
  const ink = (strokes || page.strokes).filter(s => s.tool !== 'surligneur'); if (!ink.length) return { text: '', conf: 0, by: 'vide' };
  if (native()) try { const r = await byBrowser(ink); if (r) return r; } catch {}
  const box = grow(union(ink.map(s => shape(s).box)), 30), c = await toCanvas({ ...page, items: [], strokes: ink.map(s => ({ ...s, c: '#000' })) }, Math.min(2600, page.w * 2.2), { background: false, crop: { x: Math.max(0, box.x), y: Math.max(0, box.y), w: Math.min(page.w, box.w), h: Math.min(page.h, box.h) } });
  const r = await ocr(c, q => say(q)); c.width = 0; return { text: r.text.trim(), conf: Math.round(r.confidence), by: 'tesseract' };
}
