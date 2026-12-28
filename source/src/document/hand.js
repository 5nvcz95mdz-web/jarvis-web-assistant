// Lecture de l'écriture, attachée ou non : un petit réseau (PP-OCRv5, alphabet latin) lit chaque ligne d'un seul coup. Rien ne quitte l'appareil.
import { assetUrl, assetBytes, hasAsset } from '../core/assets.js'; import LETTERS from '../../vendor/ecriture/latin.json';
const H = 48, WIDEST = 1600, REST = 90000; let engine = null, sleep = 0, turn = Promise.resolve();
export const available = () => hasAsset('hand') && hasAsset('handmodel');
async function boot() {
  const [ort, wasm, model] = await Promise.all([assetUrl('hand').then(u => import(u)), assetBytes('handwasm'), assetBytes('handmodel')]);
  Object.assign(ort.env.wasm, { numThreads: 1, wasmBinary: wasm }); ort.env.logLevel = 'error'; return { ort, session: await ort.InferenceSession.create(model, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }) };
}
// Le lecteur prend de la mémoire : il est rendu après une minute et demie sans lecture.
function free() { clearTimeout(sleep); const e = engine; engine = null; return e?.then(x => x.session.release()).catch(() => {}); }
function rest() { clearTimeout(sleep); sleep = setTimeout(free, REST); }
export const stop = () => turn = turn.then(free);
export function decode(p, steps, size) { // la lettre la plus probable à chaque pas ; les répétitions et les vides disparaissent
  let text = '', last = 0, sum = 0, n = 0; for (let t = 0; t < steps; t++) { let k = 0, v = -1; for (let i = 0; i < size; i++) { const x = p[t * size + i]; if (x > v) { v = x; k = i; } } if (k && k !== last) { text += LETTERS[k - 1] ?? ' '; sum += v; n++; } last = k; }
  return { text: text.replace(/[’`´]/g, '’').replace(/ {2,}/g, ' ').trim(), conf: n ? sum / n : 0, n };
}
async function one(c) {
  const w = Math.max(16, Math.min(WIDEST, Math.round(c.width * H / c.height))), s = document.createElement('canvas'); s.width = w; s.height = H; const x = s.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, w, H); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, H);
  const d = x.getImageData(0, 0, w, H).data, n = w * H, a = new Float32Array(3 * n); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) a[k * n + i] = d[i * 4 + 2 - k] / 127.5 - 1; s.width = 0;
  const { ort, session } = await (engine ??= boot().catch(e => { engine = null; throw e; })), r = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', a, [1, 3, H, w]) }), o = r[session.outputNames[0]]; return decode(o.data, o.dims[1], o.dims[2]);
}
// Des images de lignes, dans l'ordre. Une seule lecture à la fois ; l'écran respire entre deux lignes.
export function readLines(list, say = () => {}) {
  const job = turn.then(async () => { clearTimeout(sleep); const out = []; for (let i = 0; i < list.length; i++) { say(i / list.length); const c = await list[i](); out.push(await one(c)); c.width = 0; await new Promise(r => setTimeout(r)); } say(1); rest(); return out; }); turn = job.catch(() => {}); return job;
}
export const together = l => { const n = l.reduce((a, x) => a + x.n, 0); return n ? Math.round(100 * l.reduce((a, x) => a + x.conf * x.n, 0) / n) : 0; };
// Range des morceaux d'écriture (traits, mots) en lignes, même si la main monte ou descend : une lettre s'aligne sur les précédentes par le haut, le milieu ou le bas. Un dessin, bien plus haut que l'écriture, est laissé de côté.
export function rows(boxes) {
  const b = boxes.map((o, i) => ({ i, x: o.x, y: o.y, w: o.w, h: o.h, cy: o.y + o.h / 2 })), tall = b.map(o => o.h).sort((a, c) => a - c); if (!b.length) return { lines: [], left: [] };
  const top = tall[Math.floor(tall.length * .8)], body = tall.filter(h => h > top * .25), size = body[Math.floor(body.length / 2)] || top, big = b.filter(o => o.h > size * 4), text = b.filter(o => o.h <= size * 4 && o.h >= size * .4).sort((a, c) => a.x - c.x), small = b.filter(o => o.h < size * .4), L = [];
  for (const o of text) { let best = null, d = size * .85; for (const l of L) { const near = l.items.slice(-5), m = f => near.reduce((a, x) => a + f(x), 0) / near.length, gap = Math.min(Math.abs(m(x => x.cy) - o.cy), Math.abs(m(x => x.y) - o.y), Math.abs(m(x => x.y + x.h) - o.y - o.h)); if (gap < d) { d = gap; best = l; } } if (best) best.items.push(o); else L.push({ items: [o] }); }
  // Deux lignes mêlées à la même hauteur n'en font qu'une : l'écart se mesure entre voisins, la pente ne compte donc pas.
  const off = (o, x) => Math.min(Math.abs(o.cy - x.cy), Math.abs(o.y - x.y), Math.abs(o.y + o.h - x.y - x.h)), beside = (l, m) => { const d = l.items.map(o => { const n = m.items.reduce((a, x) => { const g = Math.max(0, x.x - o.x - o.w, o.x - x.x - x.w); return g < a.g ? { g, x } : a; }, { g: size * 6, x: null }).x; return n ? off(o, n) : Infinity; }).sort((a, c) => a - c); return d[d.length >> 1]; };
  for (const l of [...L].sort((a, c) => a.items.length - c.items.length)) { const m = L.filter(x => x !== l && x.items.length >= l.items.length).map(x => ({ x, d: beside(l, x) })).sort((a, c) => a.d - c.d)[0]; if (m && m.d < size * .75) { m.x.items.push(...l.items); L.splice(L.indexOf(l), 1); } }
  // Une ligne coupée en deux par une pente se recolle : la suite commence où le début s'arrête.
  const mid = l => l.reduce((a, x) => a + x.cy, 0) / l.length, ends = l => { const s = l.items.sort((a, c) => a.x - c.x); return { a: s[0].x, b: Math.max(...s.map(o => o.x + o.w)), first: mid(s.slice(0, 5)), last: mid(s.slice(-5)) }; };
  for (let again = true; again;) { again = false; for (const l of L) { const e = ends(l), next = L.filter(x => x !== l).map(x => ({ x, e: ends(x) })).filter(o => o.e.a > e.b - size * .5 && o.e.a < e.b + size * 4 && Math.abs(o.e.first - e.last) < size * 1.3).sort((a, c) => Math.abs(a.e.first - e.last) - Math.abs(c.e.first - e.last))[0]; if (next) { l.items.push(...next.x.items); L.splice(L.indexOf(next.x), 1); again = true; break; } } }
  // Distance d'un morceau à une ligne : au voisin le plus proche en largeur, l'écart en hauteur compte double.
  const away = (o, l) => { let g = Infinity, v = Infinity; for (const x of l.items) { const dx = Math.max(0, x.x - o.x - o.w, o.x - x.x - x.w), dy = Math.max(0, x.y - o.y - o.h, o.y - x.y - x.h); if (dx + 2 * dy < g) { g = dx + 2 * dy; v = dy; } } return { g: g / 2, v }; };
  const nearest = (o, list) => list.reduce((a, l) => { const d = away(o, l); return d.g < a.g ? { ...d, l } : a; }, { g: Infinity, v: Infinity, l: null }), span = l => l.items.reduce((a, o) => a + o.w, 0);
  // Une « ligne » faite seulement d'accents ou de barres posés contre une vraie ligne lui revient.
  for (const l of [...L].sort((a, c) => span(a) - span(c))) { const rest = L.filter(x => x !== l && span(x) > span(l) * 2); if (!rest.length) continue; const to = l.items.map(o => nearest(o, rest)); if (to.every(t => t.v < size * .45 && t.g < size * .7)) { l.items.forEach((o, i) => to[i].l.items.push(o)); L.splice(L.indexOf(l), 1); } }
  for (const o of small) { const t = nearest(o, L); if (t.g < size * 2.2) t.l.items.push(o); else big.push(o); }
  for (const l of L) l.y = l.items.reduce((a, o) => a + o.cy, 0) / l.items.length;
  return { lines: L.sort((a, c) => a.y - c.y).map(l => l.items.map(o => o.i)), left: big.map(o => o.i), size };
}
// Pente d'une ligne d'après ses points [x, y] : on découpe la ligne en colonnes et on garde la médiane des pentes entre elles, que ni une majuscule ni une jambe de « g » ne fausse.
export function tilt(points, size) {
  const step = size * 1.5, bin = new Map(); for (const [x, y] of points) { const k = Math.floor(x / step), b = bin.get(k) || bin.set(k, [0, 0]).get(k); b[0] += y; b[1]++; }
  const s = [...bin].map(([k, [y, n]]) => [k * step, y / n]).sort((a, c) => a[0] - c[0]), wide = s.at(-1)[0] - s[0][0], t = []; if (wide < size * 6) return 0;
  for (const a of s) for (const b of s) if (b[0] - a[0] > wide / 3) t.push((b[1] - a[1]) / (b[0] - a[0])); t.sort((a, c) => a - c); const v = t[t.length >> 1]; return Math.abs(v) > .4 ? 0 : v;
}
