// Photo ou scan d'une page écrite à la main : on sépare l'encre du papier, on range les lettres en lignes, puis chaque ligne est lue.
import * as hand from './hand.js';
const LONG = 2000, CELL = 24;
// L'encre par rapport au papier autour d'elle : une ombre ou une lampe ne compte pas. 0 = papier, 1 = noir.
function depth(d, w, h) {
  const n = w * h, g = new Uint8Array(n); for (let i = 0; i < n; i++) g[i] = (d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29) >> 8;
  const gw = Math.ceil(w / CELL), gh = Math.ceil(h / CELL), b = new Float32Array(gw * gh);
  for (let cy = 0; cy < gh; cy++) for (let cx = 0; cx < gw; cx++) { const t = new Uint16Array(256); let m = 0; for (let y = cy * CELL, ye = Math.min(h, y + CELL); y < ye; y += 2) for (let x = cx * CELL, xe = Math.min(w, x + CELL); x < xe; x += 2) { t[g[y * w + x]]++; m++; } let k = 255, s = 0; while (k > 0 && (s += t[k]) < m * .25) k--; b[cy * gw + cx] = Math.max(1, k); }
  const soft = new Float32Array(gw * gh); for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const v = []; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const p = b[Math.min(gh - 1, Math.max(0, y + j)) * gw + Math.min(gw - 1, Math.max(0, x + i))]; v.push(p); } v.sort((a, c) => a - c); soft[y * gw + x] = v[17]; }
  const o = new Uint8Array(n); for (let y = 0; y < h; y++) { const fy = Math.min(gh - 1, Math.max(0, y / CELL - .5)), y0 = fy | 0, y1 = Math.min(gh - 1, y0 + 1), ty = fy - y0; for (let x = 0; x < w; x++) { const fx = Math.min(gw - 1, Math.max(0, x / CELL - .5)), x0 = fx | 0, x1 = Math.min(gw - 1, x0 + 1), tx = fx - x0, p = (soft[y0 * gw + x0] * (1 - tx) + soft[y0 * gw + x1] * tx) * (1 - ty) + (soft[y1 * gw + x0] * (1 - tx) + soft[y1 * gw + x1] * tx) * ty; o[y * w + x] = Math.max(0, Math.min(255, 255 * (1 - g[y * w + x] / p))); } }
  return o;
}
// Seuil entre les réglures, claires, et l'encre, foncée : la coupure qui sépare le mieux les deux groupes (méthode d'Otsu).
export function cut(o) {
  const t = new Float64Array(256); for (let i = 0; i < o.length; i++) t[o[i]]++; const from = 26; let n = 0, s = 0; for (let k = from; k < 256; k++) { n += t[k]; s += k * t[k]; } if (n < 40) return 0;
  let a = 0, sa = 0, best = 0, at = 0; for (let k = from; k < 255; k++) { a += t[k]; sa += k * t[k]; const b = n - a; if (!a || !b) continue; const v = a * b * (sa / a - (s - sa) / b) ** 2; if (v > best) { best = v; at = k + 1; } } return Math.max(38, Math.min(150, at));
}
// Morceaux d'encre d'un seul tenant, avec leur cadre.
export function pieces(o, w, h, min) {
  const lab = new Int32Array(w * h), up = [0], root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (o[i] < min) continue; let l = 0; const near = j => { const k = lab[j]; if (!k) return; const r = root(k); if (!l) l = r; else if (r !== l) { if (r < l) { up[l] = r; l = r; } else up[r] = l; } }; if (x) near(i - 1); if (y) { near(i - w); if (x) near(i - w - 1); if (x < w - 1) near(i - w + 1); } if (!l) { l = up.length; up.push(l); } lab[i] = l; }
  const id = new Int32Array(up.length), list = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!lab[i]) continue; const r = root(lab[i]); let k = id[r]; if (!k) { k = id[r] = list.push({ x, y, r: x, b: y, n: 0 }); } const p = list[k - 1]; lab[i] = k; p.n++; if (x < p.x) p.x = x; if (x > p.r) p.r = x; if (y > p.b) p.b = y; }
  for (const p of list) { p.w = p.r - p.x + 1; p.h = p.b - p.y + 1; } return { lab, list };
}
export async function readHand(source, say = () => {}) {
  const k = Math.min(1, LONG / Math.max(source.width, source.height)), w = Math.round(source.width * k), h = Math.round(source.height * k), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(source, 0, 0, w, h); const o = depth(x.getImageData(0, 0, w, h).data, w, h); c.width = 0;
  // Un peu sous la coupure, et le bord des traits compte : un crayon léger garde ses boucles. Un morceau trop grand est de l'écriture collée aux carreaux : pour lui, seuls les traits foncés restent.
  const high = cut(o), min = Math.round(high * .65); if (!min) return { text: '', confidence: 0, lines: [] }; let { lab, list } = pieces(o, w, h, min);
  const tall = list.filter(p => p.n > 20).map(p => p.h).sort((a, b) => a - b), usual = tall[tall.length >> 1] || 0, stuck = list.map(p => p.h > usual * 5 || p.w > Math.max(usual * 25, w * .5)); if (stuck.includes(true)) { for (let i = 0; i < o.length; i++) if (lab[i] && stuck[lab[i] - 1] && o[i] < high) o[i] = 0; ({ lab, list } = pieces(o, w, h, min)); }
  const keep = list.map((p, i) => ({ ...p, id: i + 1 })).filter(p => p.n > 6 && !(Math.min(p.w, p.h) < 4 && Math.max(p.w, p.h) > Math.min(p.w, p.h) * 6) && !(p.w > w * .5 && p.h > h * .5) && !(p.w > p.h * 25 && p.w > w * .15) && !(p.h > p.w * 25 && p.h > h * .1));
  const { lines, size } = hand.rows(keep), jobs = lines.filter(l => l.reduce((a, i) => a + keep[i].w, 0) > size * 1.2).map(ids => () => {
    const own = ids.map(i => keep[i]), mine = new Set(own.map(p => p.id)), x0 = Math.min(...own.map(p => p.x)), x1 = Math.max(...own.map(p => p.r)), y0 = Math.min(...own.map(p => p.y)), y1 = Math.max(...own.map(p => p.b)), pts = []; for (let y = y0; y <= y1; y += 2) for (let x = x0; x <= x1; x += 2) if (mine.has(lab[y * w + x])) pts.push([x, y]);
    const t = hand.tilt(pts, size), shift = x => Math.round(t * (x - x0)); let top = Infinity, low = -Infinity; for (const [x, y] of pts) { const v = y - shift(x); if (v < top) top = v; if (v > low) low = v; } top -= 2; low += 2;
    const m = Math.round(size * .3), cw = x1 - x0 + 1 + 2 * m, ch = low - top + 1 + 2 * m, img = new ImageData(cw, ch); img.data.fill(255); const dark = Math.max(min + 30, 200); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; if (!mine.has(lab[i]) && !(!lab[i] && (mine.has(lab[i - 1]) || mine.has(lab[i + 1]) || mine.has(lab[i - w]) || mine.has(lab[i + w])))) continue; const v = 255 - Math.min(255, o[i] * 255 / dark), yy = y - shift(x) - top + m; if (yy < 0 || yy >= ch) continue; const j = (yy * cw + x - x0 + m) * 4; img.data[j] = img.data[j + 1] = img.data[j + 2] = v; }
    const q = document.createElement('canvas'); q.width = cw; q.height = ch; q.getContext('2d').putImageData(img, 0, 0); return q;
  });
  const l = (await hand.readLines(jobs, say)).filter(r => /[\p{L}\p{N}]/u.test(r.text) && r.n > 1 && r.conf > .4); return { text: l.map(r => r.text).join('\n'), confidence: hand.together(l), lines: l, hand: true };
}
