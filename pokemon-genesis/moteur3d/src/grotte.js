// Souterrains (D47) : même relief que les extérieurs, mais la roche pleine devient une masse sombre, haute derrière les personnages et à ras devant eux, pour ne jamais les cacher.
import { MER, LAC, alea, borne } from './champ.js';
export const PAROI = 3, MARGE = 6;                      // hauteur des parois du fond ; roche ajoutée autour de la carte
const FORT = { F: 1, G: 1, D: 1, B: 1, e: 1 }, PAS = { F: [0, -1], B: [0, 1], G: [1, 0], D: [-1, 0] };
// roche : 0 sol ou eau, 1 roche pleine. objet : cases où un objet connu est posé
export function roche({ L, H, R, sol, mur, objet }) {
  const n = L * H, l = L * 2, h = H * 2, { nat, reg, tailles } = R, eau = i => sol[i] === MER || sol[i] === LAC, vif = new Float64Array(tailles.length), o = new Uint8Array(n), quarts = i => { const x = i % L * 2, y = (i / L | 0) * 2; return [y * l + x, y * l + x + 1, (y + 1) * l + x, (y + 1) * l + x + 1]; };
  for (let i = 0; i < n; i++) if (!mur[i] || eau(i)) for (const q of quarts(i)) if (reg[q] >= 0) vif[reg[q]]++;
  const vive = r => vif[r] >= Math.max(4, tailles[r] * .12), falaise = new Uint8Array(n), doute = new Uint8Array(n);
  for (let i = 0; i < n; i++) { if (!mur[i] || eau(i)) continue; const Q = quarts(i), f = Q.filter(q => FORT[nat[q]]).length; if (f > 1) { falaise[i] = 1; continue; } let v = 0, p = 0; for (const q of Q) if (reg[q] >= 0) vive(reg[q]) ? v++ : p++; if (p > v) o[i] = 1; else if (!objet[i]) doute[i] = 1; }
  // fuite du dessin : un amas de cases infranchissables sans objet connu est de la roche
  const vu = new Uint8Array(n); for (let i0 = 0; i0 < n; i0++) { if (!doute[i0] || vu[i0]) continue; const K = [i0]; vu[i0] = 1; let bord = false; for (let k = 0; k < K.length; k++) { const i = K[k], x = i % L, y = i / L | 0; if (!x || !y || x === L - 1 || y === H - 1) bord = true; for (const j of [x ? i - 1 : -1, x < L - 1 ? i + 1 : -1, i - L, i + L]) if (j >= 0 && j < n && !vu[j] && (doute[j] || o[j])) { if (o[j]) { bord = true; continue; } vu[j] = 1; K.push(j); } } if (K.length > 3 || bord) for (const i of K) o[i] = 1; }
  // parois : roche si le côté haut du dessin est de la roche (ou le dehors de la carte)
  const p1 = []; for (let i = 0; i < n; i++) { if (!falaise[i]) continue; let oui = 0, non = 0; for (const q of quarts(i)) { const d = PAS[nat[q]]; if (!d) continue; let x = q % l, y = q / l | 0, k = 0; while (x >= 0 && y >= 0 && x < l && y < h && FORT[nat[y * l + x]] && k++ < 14) { x += d[0]; y += d[1]; } if (x < 0 || y < 0 || x >= l || y >= h) { oui++; continue; } const j = (y >> 1) * L + (x >> 1); if (falaise[j]) continue; o[j] ? oui++ : non++; } if (oui > non || oui && oui === non) p1.push(i); } for (const i of p1) o[i] = 1;
  return o;
}
// hauteurs, lèvre du premier plan, teintes : complète les tableaux de la scène
export function creuser(s, plein, clair) {
  const { L, H, niv, mur, sol, tn, tr } = s, n = L * H, noir = new Uint8Array(n), levre = new Uint8Array(n), libre = (x, y) => x >= 0 && y >= 0 && x < L && y < H && !plein[y * L + x], v = (x, y) => niv[y * L + x], haut = new Int8Array(n);
  // distance au sol le plus proche, de case en case
  const d = new Uint8Array(n).fill(9), F = []; for (let i = 0; i < n; i++) if (!plein[i]) { d[i] = 0; F.push(i); } for (let k = 0; k < F.length; k++) { const i = F[k], x = i % L, y = i / L | 0; if (d[i] > 4) break; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const X = x + a, Y = y + b, j = Y * L + X; if (X >= 0 && Y >= 0 && X < L && Y < H && d[j] > d[i] + 1) { d[j] = d[i] + 1; F.push(j); } } }
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    const i = y * L + x; if (!plein[i]) continue; mur[i] = 1; if (d[i] > 2) { noir[i] = d[i] > 3 ? 2 : 1; haut[i] = -99; continue; }
    let base = -99, but = -99, dn = 9, ln = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (libre(x + a, y + b)) { const q = v(x + a, y + b); if (Math.abs(a) < 2 && Math.abs(b) < 2) base = Math.max(base, q); if (b > 0 || !b || b < 0 && Math.abs(a) > 1 && libre(x + a, y)) but = Math.max(but, q + PAROI); }
    for (let k = 1; k < 5 && dn > 8; k++) if (libre(x, y - k)) { dn = k; ln = v(x, y - k); } const max = dn < 5 ? ln + [0, 0, 1, 2, 3][dn] : 99; if (but < -9) but = dn < 9 ? ln : base; let q = Math.min(but, max); if (base > -9) q = Math.max(q, base); haut[i] = q; if (dn < 3 && q <= ln) levre[i] = 1;
  }
  // loin du sol : la hauteur du voisin le plus proche ; rien n'y est dessiné
  const G = []; for (let i = 0; i < n; i++) if (plein[i] && haut[i] > -99) G.push(i); for (let k = 0; k < G.length; k++) { const i = G[k], x = i % L; for (const j of [x ? i - 1 : -1, x < L - 1 ? i + 1 : -1, i - L, i + L]) if (j >= 0 && j < n && plein[j] && haut[j] === -99) { haut[j] = haut[i]; G.push(j); } } for (let i = 0; i < n; i++) if (plein[i]) niv[i] = haut[i] > -99 ? haut[i] : 0;
  // couleur de roche : celle du dessin le plus proche ; la roche pleine s'éteint en s'éloignant du sol
  const C = []; for (let i = 0; i < n; i++) if (tr[i * 4] !== 128 || tr[i * 4 + 1] !== 128) C.push(i); const vu = new Uint8Array(n); for (const i of C) vu[i] = 1; for (let k = 0; k < C.length; k++) { const i = C[k], x = i % L; for (const j of [i + L, i - L, x ? i - 1 : -1, x < L - 1 ? i + 1 : -1]) if (j >= 0 && j < n && !vu[j]) { vu[j] = 1; tr.copyWithin(j * 4, i * 4, i * 4 + 4); C.push(j); } }
  for (let i = 0; i < n; i++) { if (!plein[i]) continue; let bas = 99; const x = i % L, y = i / L | 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (libre(x + a, y + b)) bas = Math.min(bas, v(x + a, y + b)); const f = d[i] > 1 ? 0 : [.46, .20, .07, .03][borne(niv[i] - bas, 0, 3)], g = d[i] > 2 ? 0 : d[i] > 1 ? .30 : 1; for (let q = 0; q < 3; q++) { tn[i * 4 + q] = Math.round(tr[i * 4 + q] * f); tr[i * 4 + q] = Math.round(tr[i * 4 + q] * g); } }
  return Object.assign(s, { noir, levre, plein });
}
// roche tout autour de la carte
export function border(s) {
  const M = MARGE, { L, H } = s, l = L + 2 * M, h = H + 2 * M, n = l * h, o = { ...s, x0: -M, y0: -M, L: l, H: h, zone: new Uint8Array(n).fill(2) }, vide = { sol: 0, niv: 0, mur: 1, saut: 0, gue: 0, plein: 1 };
  for (const [k, d] of [['sol', 1], ['niv', 1], ['mur', 1], ['saut', 1], ['gue', 1], ['plein', 1], ['tn', 4], ['tr', 4]]) { const a = s[k], b = new a.constructor(n * d); for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) { const X = x - M, Y = y - M, dans = X >= 0 && Y >= 0 && X < L && Y < H, i = y * l + x, c = borne(Y, 0, H - 1) * L + borne(X, 0, L - 1); if (k === 'sol' && dans) o.zone[i] = 1; for (let q = 0; q < d; q++) b[i * d + q] = dans || k === 'niv' || k === 'sol' ? a[c * d + q] : d === 4 ? 128 : vide[k]; } o[k] = b; }
  for (let i = 0; i < n; i++) if (o.zone[i] === 2 && (o.sol[i] === MER || o.sol[i] === LAC)) o.sol[i] = s.fond; o.arbres = []; o.objets = s.objets.map(([a, x, y, ...q]) => [a, x + M, y + M, ...q]);
  if (s.tb) { const a = new Float32Array(n).fill(NaN), d = new Uint8Array(n); for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const i = (y + M) * l + x + M; a[i] = s.tb.tab[y * L + x]; d[i] = s.tb.dessous[y * L + x]; } o.tb = { tab: a, dessous: d, ponts: s.tb.ponts.map(p => ({ ...p, x: p.x + M, z: p.z + M })) }; } return o;
}
