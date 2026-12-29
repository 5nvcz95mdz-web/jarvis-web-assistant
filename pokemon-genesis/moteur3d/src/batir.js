// Bâtiments et petits décors des cartes d'origine : morceaux reliés de tuiles qui ne sont ni sol, ni relief, ni arbres.
export const PORTES = new Set([0x60, 0x69, 0x8B, 0x8C, 0x8D, 0xEA]);
// cases étrangères au paysage, reliées en morceaux : {k : cases, x0, y0, x1, y1, portes}
export function morceaux(T, c, L, H, t, sauf) {
  const n = L * H, cand = new Uint8Array(n), por = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const m = T.meta(c.id(i)), mb = m.mb; let k = 0, h = 0; for (let q = 0; q < 4; q++) { for (let z = m.e.length - 4 + q; z >= 0; z -= 4) { const u = m.e[z] & 1023; if (!u) continue; if (t[u] === undefined) { k++; if (z >= 4 && m.couche !== 1) h++; } break; } }
    if (sauf?.[i]) continue; if (PORTES.has(mb)) { cand[i] = por[i] = 1; continue; } if (c.mur(i) ? k >= 2 : h >= 3) cand[i] = 1;
  }
  const vu = new Uint8Array(n), R = []; for (let i0 = 0; i0 < n; i0++) { if (!cand[i0] || vu[i0]) continue; const K = [i0]; vu[i0] = 1; const o = { k: K, x0: 1e9, y0: 1e9, x1: 0, y1: 0, portes: [] }; for (let q = 0; q < K.length; q++) { const i = K[q], x = i % L, y = i / L | 0; o.x0 = Math.min(o.x0, x); o.x1 = Math.max(o.x1, x); o.y0 = Math.min(o.y0, y); o.y1 = Math.max(o.y1, y); if (por[i]) o.portes.push([x, y]); for (const d of [x > 0 ? i - 1 : -1, x < L - 1 ? i + 1 : -1, i - L, i + L]) if (d >= 0 && d < n && cand[d] && !vu[d]) { vu[d] = 1; K.push(d); } } R.push(o); } return R;
}
