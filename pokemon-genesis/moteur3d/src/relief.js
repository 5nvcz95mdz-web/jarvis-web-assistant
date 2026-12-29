// Hauteurs des cartes d'origine, retrouvées d'après le dessin des falaises : n rangées de face avant = n unités de dénivelé.
import { COMMUN, SECONDS, REPERES, plages } from './hoenn_tuiles.js';
let tables; const jeux = new Map();
function table(j, sec) { // nature de chaque tuile 8×8 pour un jeu secondaire donné
  if (!tables) { tables = new Map(); for (const [n, [g, k]] of Object.entries(REPERES)) tables.set(j.entete(g, k).secondaire, n); }
  if (jeux.has(sec)) return jeux.get(sec); const t = new Array(1024), poser = o => { for (const k in o) if (k.length === 1) for (const i of plages(o[k])) t[i] = k; }; poser(COMMUN); const nom = tables.get(sec); if (nom && SECONDS?.[nom]) poser(SECONDS[nom]); const r = { nom, t }; jeux.set(sec, r); return r;
}
const FALAISE = { F: 1, G: 1, D: 1, B: 1, e: 1 };
export function relief(j, e, T, c) {
  const L = e.l, H = e.h, l = L * 2, h = H * 2, n = l * h, { t, nom } = table(j, e.secondaire), nat = new Array(n).fill(''), num = new Uint16Array(n), pitons = [];
  for (let i = 0; i < L * H; i++) { const m = T.meta(c.id(i)), x = i % L * 2, y = (i / L | 0) * 2, saut = m.mb >= 0x38 && m.mb <= 0x3F; for (let q = 0; q < 4; q++) { let v = '', f = ''; for (let z = m.e.length - 4 + q; z >= 0; z -= 4) { const u = m.e[z] & 1023; if (!u) continue; const w = t[u]; if (!v) v = w ?? '?'; if (w && FALAISE[w] && !f) { f = w; num[(y + (q >> 1)) * l + x + (q & 1)] = u; } } nat[(y + (q >> 1)) * l + x + (q & 1)] = saut ? 'c' : f || v; } }
  // pitons isolés : une pente gauche touche une pente droite ; ils ne comptent pas comme falaises
  for (let y = 1; y < h - 2; y++) for (let x = 1; x < l - 2; x += 2) { const i = y * l + x; if (num[i] !== 0x51 || num[i + 1] !== 0x54 || num[i + l] !== 0x81) continue; for (let b = -1; b < 3; b++) for (let a = -1; a < 3; a++) nat[i + b * l + a] = ''; pitons.push([(x + 1) / 2, (y + 3) / 2]); }
  // régions planes reliées
  const reg = new Int32Array(n).fill(-1); let nr = 0; const tailles = [], pile = []; for (let i0 = 0; i0 < n; i0++) { if (reg[i0] >= 0 || FALAISE[nat[i0]]) continue; pile.push(i0); reg[i0] = nr; let k = 0; while (pile.length) { const i = pile.pop(), x = i % l; k++; for (const d of [x > 0 ? i - 1 : -1, x < l - 1 ? i + 1 : -1, i - l, i + l]) if (d >= 0 && d < n && reg[d] < 0 && !FALAISE[nat[d]]) { reg[d] = nr; pile.push(d); } } tailles.push(k); nr++; }
  // contraintes : fortes (faces, escaliers), faibles (pentes et bords : au moins une marche par case)
  const V = new Map(), W = new Map(), noter = (M, a, b, k) => { if (a === b) return; const [p, q, s] = a < b ? [a, b, k] : [b, a, -k], c = p * 65536 + q; let o = M.get(c); if (!o) M.set(c, o = new Map()); o.set(s, (o.get(s) ?? 0) + 1); }, internes = [];
  for (let x = 0; x < l; x++) for (let y = 1; y < h; ) { let i = y * l + x; const v = nat[i]; if (v !== 'F' && v !== 'e') { if (v === 'B') { let y1 = y; while (y1 < h && nat[y1 * l + x] === 'B') y1++; const a = reg[i - l], b = y1 < h ? reg[y1 * l + x] : -1; if (a >= 0 && b >= 0) noter(W, a, b, -Math.max(1, Math.round((y1 - y) / 2))); y = y1; continue; } y++; continue; } let y1 = y; while (y1 < h && (nat[y1 * l + x] === 'F' || nat[y1 * l + x] === 'e')) y1++; const a = reg[i - l], b = y1 < h ? reg[y1 * l + x] : -1; if (a >= 0 && b >= 0) { if (a === b) internes.push([x, y, y1 - y]); else noter(V, a, b, y1 - y); } y = y1; }
  for (let y = 0; y < h; y++) for (let x = 1; x < l; ) { const v = nat[y * l + x]; if (v !== 'G' && v !== 'D') { x++; continue; } let x1 = x; while (x1 < l && nat[y * l + x1] === v) x1++; const a = reg[y * l + x - 1], b = x1 < l ? reg[y * l + x1] : -1; if (a >= 0 && b >= 0) noter(W, a, b, (v === 'G' ? -1 : 1) * Math.max(1, Math.round((x1 - x) / 2))); x = x1; }
  const pere = Array.from({ length: nr }, (_, i) => i), dec = new Float64Array(nr), racine = i => { let d = 0, k = i; while (pere[k] !== k) { d += dec[k]; k = pere[k]; } return [k, d]; }, conflits = []; // haut(i) = haut(racine) + d
  const unir = (a, b, k) => { const [ra, da] = racine(a), [rb, db] = racine(b); if (ra === rb) return da - db; pere[ra] = rb; dec[ra] = k + db - da; return null; };
  const F = [...V].map(([c, o]) => { const [k, q] = [...o].sort((a, b) => b[1] - a[1])[0]; let t = 0; for (const z of o.values()) t += z; return { a: c / 65536 | 0, b: c % 65536, k: k / 2, q, t }; }).sort((x, y) => y.q - x.q); for (const c of F) { const r = unir(c.a, c.b, c.k); if (r !== null && Math.abs(r - c.k) > .01) conflits.push(['F', c.a, c.b, c.k, r, c.q]); }
  const P = [...W].map(([c, o]) => { let s = 0, t = 0; for (const [k, q] of o) { s += Math.sign(k) * q; t += q; } const m = [...o].sort((a, b) => b[1] - a[1])[0][0]; return { a: c / 65536 | 0, b: c % 65536, k: Math.sign(s) * Math.max(1, Math.abs(m)), q: Math.abs(s) }; }).filter(c => c.k).sort((x, y) => y.q - x.q); for (const c of P) { const r = unir(c.a, c.b, c.k); if (r !== null && Math.sign(r) !== Math.sign(c.k) && c.q > 1) conflits.push(['P', c.a, c.b, c.k, r, c.q]); }
  // ancrage : la mer à zéro, sinon la plus grande région basse
  const G = new Map(), haut = new Float64Array(nr); for (let i = 0; i < nr; i++) { const [r, d] = racine(i); haut[i] = d; (G.get(r) ?? G.set(r, []).get(r)).push(i); }
  const mer = new Int32Array(nr); for (let i = 0; i < n; i++) if (nat[i] === 'w' && reg[i] >= 0) mer[reg[i]]++; for (const R of G.values()) { let z = 1e9, m = 0; for (const i of R) if (mer[i] > m) { m = mer[i]; z = haut[i]; } if (!m) for (const i of R) z = Math.min(z, haut[i]); for (const i of R) haut[i] -= z; }
  return { nom, t, nat, pitons, reg, n: nr, tailles, haut, conflits, internes, groupes: G.size };
}
