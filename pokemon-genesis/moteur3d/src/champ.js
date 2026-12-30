// Le monde en cases : sols, niveaux, obstacles. Toutes les formes 3D (relief, falaises, rives, chemins) en sont déduites.
export const HERBE = 0, CHEMIN = 1, SABLE = 2, DALLES = 3, MER = 4, LAC = 5, HAUTES = 6, ROCHER = 7, CENDRE = 8, GRES = 9, NEIGE = 10, PLANCHER = 11, PAVES = 12, LISSE = 13, BRIQUES = 14;
export const NIV = 1, EAU = -.26;                        // hauteur d'un niveau, surface de l'eau sous le sol
const L = x => x * x * (3 - 2 * x), borne = (x, a, b) => x < a ? a : x > b ? b : x, pas = (a, b, x) => L(borne((x - a) / (b - a), 0, 1));
export { borne, pas };
export function alea(x, y, k = 0) { let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export function bruit(x, y, k = 0) { const i = Math.floor(x), j = Math.floor(y), u = L(x - i), v = L(y - j); return (alea(i, j, k) * (1 - u) + alea(i + 1, j, k) * u) * (1 - v) + (alea(i, j + 1, k) * (1 - u) + alea(i + 1, j + 1, k) * u) * v; }
export class Champ {
  constructor(ox, oz, l, h, vide = MER) {
    Object.assign(this, { ox, oz, l, h }); const n = l * h; this.sol = new Uint8Array(n).fill(vide); this.niv = new Int8Array(n); this.mur = new Uint8Array(n); this.zone = new Uint8Array(n); this.tn = new Uint8Array(n * 4).fill(128); this.tr = new Uint8Array(n * 4).fill(128); this.gue = new Uint8Array(n); this.saut = new Uint8Array(n); this.src = new Uint16Array(n); this.teint = this.sauts = false; this.feuillee = new Float32Array(n); this.sd = new Float32Array(n).fill(6); this.rampes = []; this.ponts = []; this.pentes = []; this.fond = vide; this.tab = new Float32Array(n).fill(NaN); this.dessous = new Uint8Array(n);
  }
  i(x, z) { x -= this.ox; z -= this.oz; return x < 0 || z < 0 || x >= this.l || z >= this.h ? -1 : z * this.l + x; }
  // B-spline quadratique : 0,5 exactement à la limite de deux cases, coins arrondis
  lisse(f, x, z) {
    const u = x - this.ox, v = z - this.oz, i = Math.floor(u), j = Math.floor(v), a = u - i - .5, b = v - j - .5, X = [.5 * (.5 - a) ** 2, .75 - a * a, .5 * (.5 + a) ** 2], Z = [.5 * (.5 - b) ** 2, .75 - b * b, .5 * (.5 + b) ** 2]; let s = 0;
    for (let q = 0; q < 3; q++) { const zz = borne(j + q - 1, 0, this.h - 1) * this.l; for (let p = 0; p < 3; p++) s += X[p] * Z[q] * f(zz + borne(i + p - 1, 0, this.l - 1)); } return s;
  }
  part(type, x, z) { const s = this.sol; return this.lisse(i => s[i] === type ? 1 : 0, x, z); }
  auNiveau(k, x, z) { const n = this.niv; return this.lisse(i => n[i] >= k ? 1 : 0, x, z); }
  niveau(x, z) { const i = this.i(Math.floor(x), Math.floor(z)); return i < 0 ? 0 : this.niv[i]; }
  rive(x, z) { const d = this.sd; return this.lisse(i => d[i], x, z); }
  // mélange des sols autour d'un point : parts de chaque genre (hors eau), teintes de l'herbe, des autres sols et de la roche
  melange(x, z, spec) {
    const u = x - this.ox, v = z - this.oz, i = Math.floor(u), j = Math.floor(v), a = u - i - .5, b = v - j - .5, X = [.5 * (.5 - a) ** 2, .75 - a * a, .5 * (.5 + a) ** 2], Z = [.5 * (.5 - b) ** 2, .75 - b * b, .5 * (.5 + b) ** 2], m = [0, 0, 0, 0], sp = [0, 0, 0, 0], h = [0, 0, 0], t = [0, 0, 0], r = [0, 0, 0]; let T = 0, H = 0, R = 0;
    for (let q = 0; q < 3; q++) { const zz = borne(j + q - 1, 0, this.h - 1) * this.l; for (let p = 0; p < 3; p++) { const k = zz + borne(i + p - 1, 0, this.l - 1), w = X[p] * Z[q], g = this.sol[k], n = k * 4; m[3] += w * this.feuillee[k]; if (this.teint && (this.tr[n] !== 128 || this.tr[n + 1] !== 128)) { R += w; for (let c = 0; c < 3; c++) r[c] += w * this.tr[n + c]; } if (g === MER || g === LAC) continue; T += w; if (g === HERBE || g === HAUTES) { H += w; for (let c = 0; c < 3; c++) h[c] += w * this.tn[n + c]; } else { for (let c = 0; c < 3; c++) t[c] += w * this.tn[n + c]; if (g === CHEMIN) m[0] += w; else if (g === SABLE) m[1] += w; else if (g === DALLES) m[2] += w; else { const e = spec.indexOf(g); if (e >= 0) sp[e] += w; } } } }
    if (T > .004) { for (let c = 0; c < 3; c++) m[c] /= T; for (let c = 0; c < 4; c++) sp[c] /= T; } const f = (s, p) => p > .002 ? s.map(q => q / p / 128) : [1, 1, 1]; return { m, sp, h: f(h, H), t: f(t, T - H), r: f(r, R) };
  }
  // corniches à sauter : montée douce, chute franche du côté du saut
  talus(x, z) {
    const u = x - this.ox, v = z - this.oz, i = Math.floor(u), j = Math.floor(v), S = this.saut, l = this.l, P = t => pas(-1.25, .30, t) * (1 - pas(.42, .74, t)); if (i < 2 || j < 2 || i > l - 3 || j > this.h - 3) return 0; let m = 0;
    const poids = a => [.5 * (.5 - a) ** 2, .75 - a * a, .5 * (.5 + a) ** 2], X = poids(u - i - .5), Z = poids(v - j - .5), sud = k => k === 4 || k > 6, est = k => k === 1 || k === 5 || k === 7, ouest = k => k === 2 || k === 6 || k === 8;
    for (let r = j; r < j + 2; r++) { let w = 0; for (let q = 0; q < 3; q++) if (sud(S[r * l + i + q - 1])) w += X[q]; if (w) m = Math.max(m, pas(.25, .75, w) * P(v - r)); } for (let c = i - 1; c < i + 2; c++) { let e = 0, o = 0; for (let q = 0; q < 3; q++) { const k = S[(j + q - 1) * l + c]; if (est(k)) e += Z[q]; if (ouest(k)) o += Z[q]; } if (e) m = Math.max(m, pas(.25, .75, e) * P(u - c)); if (o) m = Math.max(m, pas(.25, .75, o) * P(c + 1 - u)); }
    return m * .52;
  }
  distances(x0, z0, l, h) { // distance signée à la rive, en cases (positive dans l'eau)
    const R = 7, e = i => this.sol[i] === MER || this.sol[i] === LAC;
    for (let z = Math.max(0, z0 - this.oz - R); z < Math.min(this.h, z0 - this.oz + h + R); z++) for (let x = Math.max(0, x0 - this.ox - R); x < Math.min(this.l, x0 - this.ox + l + R); x++) {
      const i = z * this.l + x, a = e(i); let m = R * R; for (let r = 1; r <= R && r * r <= m; r++) for (let k = -r; k <= r; k++) for (const [p, q] of [[k, -r], [k, r], [-r, k], [r, k]]) { const X = x + p, Z = z + q; if (X < 0 || Z < 0 || X >= this.l || Z >= this.h) continue; if (e(Z * this.l + X) !== a) { const d = (Math.max(0, Math.abs(p) - .5)) ** 2 + (Math.max(0, Math.abs(q) - .5)) ** 2; if (d < m) m = d; } }
      this.sd[i] = (a ? 1 : -1) * Math.max(.5, Math.sqrt(m));
    }
  }
  relief(x, z) { // creux de l'eau, plages, légères ondulations ; relatif au niveau de la case
    const d = this.rive(x, z), o = .10 * (bruit(x * .42, z * .42, 7) - .5) + .05 * (bruit(x * 1.3, z * 1.3, 8) - .5) + (this.sauts ? this.talus(x, z) : 0); if (d < -3) return o; const s = d > -3 ? pas(.12, .5, this.part(SABLE, x, z) + this.part(SABLE, x, z - 1.2) + (d > 0 ? this.part(SABLE, x - .8 * d, z) + this.part(SABLE, x + .8 * d, z) + this.part(SABLE, x, z - d) + this.part(SABLE, x, z + d) : 0)) : 0;
    const hf = this.sauts && d > .2 ? this.lisse(i => this.gue[i] ? 1 : 0, x, z) : 0, h = d < -.12 ? 0 : d < .34 ? -.52 * pas(-.12, .34, d) : -.52 - .30 * (d - .34) * (1 - hf), g = d < -2.4 ? 0 : d < .2 ? -.36 * ((d + 2.4) / 2.6) ** 1.6 : -.36 - .20 * (d - .2) * (1 - hf); return Math.max(-1.9, (d < 0 ? o * (1 - pas(-1, 0, d)) : 0) + h * (1 - s) + g * s);
  }
  hauteur(x, z) { // sol sous les pieds
    for (const r of this.rampes) if (x >= r.x && x < r.x + r.l && z >= r.z && z < r.z + r.p) return r.sens === 's' ? r.haut - (z - r.z) / r.p * (r.haut - r.bas) : r.sens === 'n' ? r.bas + (z - r.z) / r.p * (r.haut - r.bas) : r.sens === 'e' ? r.haut - (x - r.x) / r.l * (r.haut - r.bas) : r.bas + (x - r.x) / r.l * (r.haut - r.bas);
    const k = this.niveau(x, z); return k * NIV + this.relief(x, z) + (this.pentes.length ? this.pente(x, z, k) : 0);
  }
  // pente douce entre deux cartes voisines de hauteurs différentes : le terrain du bas (niveau k) monte jusqu'au bord de celui du haut
  pente(x, z, k) { let m = 0; for (const r of this.pentes) { if (r.bas !== k) continue; const t = r.sens === 'e' || r.sens === 'o', u = r.sens === 'e' ? x - r.x : r.sens === 'o' ? r.x - x : r.sens === 's' ? z - r.z : r.z - z, v = t ? z - r.z : x - r.x; if (u >= r.p || u < -1.5) continue; const w = v < 0 ? -v : v > r.l ? v - r.l : 0; if (w < 3.5) m = Math.max(m, r.dh * NIV * (1 - pas(0, r.p, Math.max(0, u))) * (1 - pas(0, 3.5, w))); } return m; }
  // hauteur d'un tablier, ou null s'il n'y en a pas ou si l'on passe dessous ; alt : altitude du personnage dans le jeu (1 nage, 3 sol, 4 en hauteur)
  pont(x, z, alt = 0) {
    const i = this.i(Math.floor(x), Math.floor(z)), bas = alt && alt < 4; if (i >= 0 && this.dessous[i] && bas) return null;
    for (const p of this.ponts) { if (p.acces !== undefined) { if (x < p.x || x >= p.x + 1 || z < p.z || z >= p.z + 1) continue; const d = p.acces === 0 ? p.z + 1 - z : p.acces === 2 ? z - p.z : p.acces === 1 ? x - p.x : p.x + 1 - x; if (d < .52) return p.y + (this.hauteur(x, z) - p.y) * d / .52; continue; } if (p.alt === 1 && alt === 1) continue; if (x >= p.x - .01 && x <= p.x + p.l + .01 && z >= p.z - (p.exact ? 0 : .2) && z < p.z + p.p + (p.exact ? 0 : .2)) return p.y(x, z); }
    const h = i < 0 ? NaN : this.tab[i]; return h === h ? h : null;
  }
}
