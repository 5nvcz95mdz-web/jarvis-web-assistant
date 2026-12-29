// Petits décors d'une carte d'origine : barrières, murets, haies, forêts serrées et mobilier deviennent des objets 3D.
import { tablesDecors } from './hoenn_decors.js';
import { DENSES, plages } from './hoenn_tuiles.js';
import { alea } from './champ.js';
const denses = new Map(), dense = nom => denses.get(nom) ?? denses.set(nom, new Set([...plages(DENSES.COMMUN), ...plages(DENSES[nom] ?? '')])).get(nom);
// rectangles d'un masque au quart de case
function rectangles(m, l, h) { const o = [], v = new Uint8Array(m); for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) { if (!v[y * l + x]) continue; let w = 1, p = 1; while (x + w < l && w < 16 && v[y * l + x + w]) w++; if (w === 1) { while (y + p < h && p < 16 && v[(y + p) * l + x] && !(x + 1 < l && v[(y + p) * l + x + 1])) p++; } else for (; y + p < h && p < 16; p++) { let ok = true; for (let a = 0; a < w; a++) if (!v[(y + p) * l + x + a]) { ok = false; break; } if (!ok) break; } for (let b = 0; b < p; b++) for (let a = 0; a < w; a++) v[(y + b) * l + x + a] = 0; o.push([x / 2, y / 2, w / 2, p / 2]); } return o; }
// pièces horizontales et verticales d'une barrière, raccordées aux angles
function segments(H_, V_, l, h) {
  const A = [], B = []; for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) { if (!H_[y * l + x] || x && H_[y * l + x - 1]) continue; let w = 1; while (x + w < l && H_[y * l + x + w]) w++; A.push([x / 2, (x + w) / 2, (y + 1.5) / 2]); }
  for (let x = 0; x < l; x++) for (let y = 0; y < h; y++) { if (!V_[y * l + x] || y && V_[(y - 1) * l + x]) continue; let p = 1; while (y + p < h && V_[(y + p) * l + x]) p++; B.push([(x + .5) / 2, (y + 1) / 2, (y + p + 1) / 2]); }
  for (const b of B) for (const k of [1, 2]) { let m = null; for (const a of A) { if (b[0] < a[0] - .6 || b[0] > a[1] + .6) continue; const d = Math.abs(a[2] - b[k]); if (d < 1.05 && (!m || d < m[0])) m = [d, a]; } if (m) { const a = m[1]; b[k] = a[2]; if (b[0] < a[0] + .3) a[0] = b[0]; else if (b[0] > a[1] - .3) a[1] = b[0]; } }
  const o = []; for (const [x0, x1, z] of A) for (let x = x0; x < x1 - .05; ) { const n = Math.min(x1, x + 8); o.push([x, z, n - x, 0]); x = n; } for (const [x, z0, z1] of B) for (let z = z0; z < z1 - .05; ) { const n = Math.min(z1, z + 8); o.push([x, z, 0, n - z]); z = n; } return o;
}
export function decorer(e, T, c, nom, L, H, bati, couleur) {
  const { lignes, poses, lieux } = tablesDecors(nom, e.g + ',' + e.n), l = L * 2, h = H * 2, objets = [], arbres = [], G = new Map(), M = (g, r) => { const k = g + '|' + r; return G.get(k) ?? G.set(k, new Uint8Array(l * h)).get(k); }, D = dense(nom), serre = new Uint8Array(L * H), cendre = new Uint8Array(L * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const i = y * L + x, m = T.meta(c.id(i)), n = m.e.length; if (bati[i]) continue; let k = 0, col = null;
    for (let q = 0; q < 4; q++) { let haut = true; for (let z = n - 4 + q; z >= 0; z -= 4) { const u = m.e[z] & 1023; if (!u) continue; const a = lignes.get(u); if (a && a[1] !== 'x') { const Y = y * 2 + (q >> 1) + (a[1] === 'd' ? 1 : 0); if (Y < h) M(a[0], a[1])[Y * l + x * 2 + (q & 1)] = 1; } if (haut && D.has(u)) { k++; col ??= couleur(T, m.e[z]); } haut = false; } }
    if (k > 2) { serre[i] = 1; if (col[0] > col[1]) cendre[i] = 1; }
    for (const [t, v, dx, dz] of poses.get(c.id(i)) ?? []) objets.push(['deco', x + dx, y + dz, t, v]); }
  for (const g of new Set([...G.keys()].map(k => k.split('|')[0]))) { const v = r => G.get(g + '|' + r); if (v('h') || v('v')) for (const [x, z, dx, dz] of segments(v('h') ?? new Uint8Array(l * h), v('v') ?? new Uint8Array(l * h), l, h)) objets.push(['lisse', x, z, g, dx, dz]); for (const r of ['q', 'd']) if (v(r)) for (const [x, z, a, b] of rectangles(v(r), l, h)) objets.push(['bloc', x, z, g, a, b]); }
  // forêts serrées : un arbre sur deux, en quinconce, buissons en lisière
  const s = (x, y) => x >= 0 && y >= 0 && x < L && y < H && serre[y * L + x], palme = nom === 'Dewford', V = ['chene', 'buisson', 'haute', 'chene', 'buisson'];
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { if (!s(x, y)) continue; const bord = !s(x - 1, y) || !s(x + 1, y) || !s(x, y - 1) || !s(x, y + 1), r = alea(x, y, 11), seul = !s(x - 1, y) && !s(x + 1, y), pose = seul ? !s(x, y + 1) || (y & 1) === 0 : ((x + y) & 1) === 0;
    if (pose) arbres.push([cendre[y * L + x] ? 'cendre' : palme ? 'palmier' : V[Math.floor(alea(x >> 1, y >> 1, 12) * V.length)], x + .5, y + .95, (palme ? .62 : bord ? .50 : .60) + r * .12]); else if (bord) objets.push(['deco', x + .5, y + 1, 'taillis', cendre[y * L + x] ? 'cendre' : '']); }
  for (const [t, v, x, z, ...q] of lieux) objets.push(['deco', x, z, t, v, ...q]);
  return { objets, arbres, lignes, poses, serre };
}
