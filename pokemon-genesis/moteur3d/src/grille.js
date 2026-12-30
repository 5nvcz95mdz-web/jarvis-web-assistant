// Une seule grille de pixels pour tout l'écran (D52) : monde, textes du jeu, menus, images.
export const facteur = (L, H) => Math.max(1, Math.min(Math.floor(H / 190), Math.floor(L / 240))); // côté d'un pixel de l'image, en pixels réels
export const unites = css => css.replace(/(-?\d*\.?\d+)u\b/g, 'calc(var(--p)*$1)');                // « 3u » : trois pixels de l'image
// petite planche à dessin en pixels
const hex = c => typeof c === 'number' ? c : (parseInt(c.slice(4, 6), 16) << 16 | parseInt(c.slice(2, 4), 16) << 8 | parseInt(c.slice(0, 2), 16) | 0xFF000000) >>> 0, memo = new Map();
export const coul = c => { if (typeof c === 'number') return c; let v = memo.get(c); if (v === undefined) memo.set(c, v = hex(c)); return v; };
export const alea = (x, y = 0) => { let h = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export class Planche {
  constructor(l, h, fond) { this.l = l; this.h = h; this.d = new Uint32Array(l * h); if (fond) this.d.fill(coul(fond)); }
  p(x, y, c) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < this.l && y < this.h) this.d[y * this.l + x] = coul(c); }
  lu(x, y) { return x >= 0 && y >= 0 && x < this.l && y < this.h ? this.d[y * this.l + x] : 0; }
  rect(x, y, l, h, c) { for (let b = 0; b < h; b++) for (let a = 0; a < l; a++) this.p(x + a, y + b, c); }
  disque(x, y, a, b, c) { for (let j = Math.floor(y - b); j <= y + b; j++) for (let i = Math.floor(x - a); i <= x + a; i++) if (((i + .5 - x) / a) ** 2 + ((j + .5 - y) / b) ** 2 <= 1) this.p(i, j, typeof c === 'function' ? c((i + .5 - x) / a, (j + .5 - y) / b) : c); }
  ligne(x0, y0, x1, y1, c, e = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); e > 1 ? this.rect(x - (e >> 1), y - (e >> 1), e, e, c) : this.p(x, y, c); } }
  forme(P, c) { let a = 1e9, b = -1e9; for (const [, y] of P) { a = Math.min(a, y); b = Math.max(b, y); } for (let y = Math.floor(a); y <= b; y++) { const X = []; for (let i = 0; i < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length], m = y + .5; if (y0 <= m !== y1 <= m) X.push(x0 + (m - y0) / (y1 - y0) * (x1 - x0)); } X.sort((u, v) => u - v); for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.ceil(X[i] - .5); x + .5 < X[i + 1]; x++) this.p(x, y, typeof c === 'function' ? c(x, y) : c); } } // polygone plein
  motif(t, pal, x, y) { t.split('/').forEach((l, j) => [...l].forEach((q, i) => pal[q] !== undefined && this.p(x + i, y + j, pal[q]))); }
  contour(c) { const s = this.d.slice(), l = this.l; for (let y = 0; y < this.h; y++) for (let x = 0; x < l; x++) { const i = y * l + x; if (s[i]) continue; if (x && s[i - 1] || x < l - 1 && s[i + 1] || y && s[i - l] || y < this.h - 1 && s[i + l]) this.d[i] = coul(c); } return this; } // trait d'un pixel autour de ce qui est dessiné
  coller(q, x, y, f) { for (let j = 0; j < q.h; j++) for (let i = 0; i < q.l; i++) { const c = q.d[j * q.l + i]; if (c) this.p(x + i, y + j, f ? f(c) : c); } }
  toile(c = document.createElement('canvas')) { if (c.width !== this.l || c.height !== this.h) { c.width = this.l; c.height = this.h; } const x = c.getContext('2d'); x.putImageData(new ImageData(new Uint8ClampedArray(this.d.buffer), this.l, this.h), 0, 0); return c; }
}
export const teinter = (c, [r, g, b]) => (Math.min(255, (c >> 16 & 255) * b) << 16 | Math.min(255, (c >> 8 & 255) * g) << 8 | Math.min(255, (c & 255) * r) | 0xFF000000) >>> 0;
