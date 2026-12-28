// Reconnaissance de l'écriture, sur l'appareil. Le résultat est toujours modifiable et porte une note de confiance.
import { ocr } from '../document/extract.js'; import * as hand from '../document/hand.js'; import { toCanvas, shape } from './render.js'; import { union, grow } from './geometry.js'; import { pointsOf } from './geometry.js';
export const native = () => typeof navigator.createHandwritingRecognizer === 'function';
async function byBrowser(strokes) { // moteur intégré à certains Chrome (ChromeOS surtout), hors ligne
  const r = await navigator.createHandwritingRecognizer({ languages: ['fr'] }), d = r.startDrawing({ recognitionType: 'text', alternatives: 1 }); for (const s of strokes) { const h = new HandwritingStroke(); for (const [x, y] of pointsOf(s)) h.addPoint({ x, y }); d.addStroke(h); }
  const [p] = await d.getPrediction(); r.finish?.(); return p?.text ? { text: p.text, conf: null, by: 'navigateur' } : null;
}
// Un long trait droit est un soulignement, un cadre ou une flèche, pas une lettre.
function notRule(all) {
  const m = all.map(s => { const p = pointsOf(s); let len = 0; for (let i = 1; i < p.length; i++) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); const far = p.length ? Math.hypot(p.at(-1)[0] - p[0][0], p.at(-1)[1] - p[0][1]) : 0; return { len, far, h: shape(s).box.h }; }), h = m.map(o => o.h).sort((a, b) => a - b), usual = h[h.length >> 1] || 0; return (s, i) => !(m[i].far > usual * 3 && m[i].len < m[i].far * 1.12);
}
export async function read(page, strokes, say = () => {}) {
  const all = (strokes || page.strokes).filter(s => s.tool !== 'surligneur'), ink = all.filter(notRule(all)); if (!ink.length) return { text: '', conf: 0, by: 'vide' };
  if (native()) try { const r = await byBrowser(ink); if (r) return r; } catch {}
  const shapes = ink.map(s => shape(s).box), draw = (list, box, w) => toCanvas({ ...page, items: [], strokes: list }, w, { background: false, crop: box });
  if (hand.available()) try { // ligne par ligne, seulement les traits de la ligne : celle du dessus ne déborde pas
    const { lines, size } = hand.rows(shapes); if (!lines.length) return { text: '', conf: 0, by: 'dessin' };
    // Chaque ligne est redressée et tracée d'une plume fine, quelle que soit celle de l'élève : un gros feutre bouche les boucles.
    const one = ids => () => { const pts = ids.flatMap(i => pointsOf(ink[i])), t = hand.tilt(pts, size), x0 = pts[0][0], pen = Math.min(...ids.map(i => ink[i].s), size * .12), list = ids.map(i => ({ ...ink[i], id: undefined, tool: 'stylo', line: true, c: '#000', s: pen, p: ink[i].p.map((v, k, p) => k % 3 === 1 ? Math.round(v - t * (p[k - 1] - x0 * 10)) : v) })), box = grow(union(list.map(s => shape(s).box)), size * .25); return draw(list, box, page.w * Math.min(4, 96 / box.h)); };
    const l = (await hand.readLines(lines.map(one), say)).filter(x => /[\p{L}\p{N}]/u.test(x.text) && (x.conf > .4 || x.n > 3)); return { text: l.map(x => x.text).join('\n'), conf: hand.together(l), by: 'ligne' };
  } catch (e) { console.warn(e); }
  const c = await draw(ink.map(s => ({ ...s, c: '#000' })), grow(union(shapes), 30), Math.min(2600, page.w * 2.2)), r = await ocr(c, q => say(q)); c.width = 0; return { text: r.text.trim(), conf: Math.round(r.confidence), by: 'tesseract' };
}
