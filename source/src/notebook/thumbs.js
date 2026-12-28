// Miniatures des pages, recalculées quand on quitte une page modifiée.
import * as db from '../core/db.js'; import * as pages from './pages.js'; import { toCanvas, toBlob, TEXT_FONT } from './render.js'; import { drawPaper } from './papers.js';
const urls = new Map(), W = 260;
function textPreview(p) {
  const c = document.createElement('canvas'), k = W / 1000; c.width = W; c.height = Math.round(1414 * k); const x = c.getContext('2d'); x.scale(k, k); drawPaper(x, 'blanc', 1000, 1414); x.fillStyle = '#2b1a57'; let y = 100;
  const lines = pages.pageText(p).split('\n').filter(l => l.trim()); for (let l of lines) { const h = l.match(/^(#+) /), s = h ? [64, 52, 44][h[1].length - 1] : 34; l = l.replace(/^#+ /, '').replace(/^- /, '•  '); x.font = `${h ? 750 : 400} ${s}px ${TEXT_FONT}`; let row = ''; for (const w of l.split(' ')) { if (row && x.measureText(row + ' ' + w).width > 840) { x.fillText(row, 80, y); y += s * 1.35; row = w; } else row = row ? row + ' ' + w : w; if (y > 1380) break; } x.fillText(row, 80, y); y += s * 1.35 + (h ? 14 : 12); if (y > 1380) break; } return c;
}
export async function make(p) { const c = p.kind === 'text' ? textPreview(p) : await toCanvas(p, W), b = await toBlob(c, 'image/jpeg', .8); await db.set('thumb:' + p.id, { blob: b, at: p.updatedAt }, 'blobs'); stale(p.id, false); return b; }
const dirty = new Set();
export function stale(id, on = true) { const u = urls.get(id); if (u) { URL.revokeObjectURL(u); urls.delete(id); } if (on) { if (!dirty.has(id)) { dirty.add(id); db.del('thumb:' + id, 'blobs').catch(() => {}); } } else dirty.delete(id); }
export async function url(id) { // miniature prête, ou calculée sur le moment
  if (urls.has(id) && !dirty.has(id)) return urls.get(id); let b = dirty.has(id) ? null : (await db.get('thumb:' + id, 'blobs').catch(() => null))?.blob; if (!b) { const p = await pages.load(id); if (!p) return null; b = await make(p); } const u = URL.createObjectURL(b); urls.set(id, u); if (urls.size > 300) { const [k, v] = urls.entries().next().value; URL.revokeObjectURL(v); urls.delete(k); } return u;
}
// Remplit les emplacements visibles seulement : un cahier de 300 pages reste léger.
let seen = null;
export function fill(root) { seen?.disconnect(); let chain = Promise.resolve(); seen = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { seen.unobserve(e.target); chain = chain.then(async () => { if (!e.target.isConnected) return; const u = await url(e.target.dataset.thumb).catch(() => null); if (u) { e.target.src = u; e.target.classList.add('ok'); } }); } }, { rootMargin: '200px' }); root.querySelectorAll('img[data-thumb]').forEach(i => seen.observe(i)); }
