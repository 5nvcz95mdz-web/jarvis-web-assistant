// Conversion d'une carte d'origine en scène 3D, au moment de l'affichage : rien n'est copié dans le projet, seuls des numéros de tuiles y sont reconnus.
import { HERBE, CHEMIN, SABLE, DALLES, MER, LAC, HAUTES, ROCHER, CENDRE, GRES, NEIGE, PLANCHER, borne, alea } from './champ.js';
import { Tuiles, cases } from './tuiles.js';
import { relief } from './relief.js';
import { TRONCS, MOTIFS } from './hoenn_tuiles.js';
import { BATIMENTS } from './hoenn_batiments.js';
import { PORTES } from './batir.js';
const EAUX = new Map([[0x10, LAC], [0x11, MER], [0x12, MER], [0x13, LAC], [0x14, LAC], [0x15, MER], [0x18, LAC], [0x19, MER], [0x1A, LAC], [0x22, MER], [0x2A, MER], [0x2C, LAC], [0x2D, MER], [0x50, MER], [0x51, MER], [0x52, MER], [0x53, MER]]);
const PONTS = new Set([0x2B, 0x70, 0x71, 0x72, 0x73, 0x74, 0x75, 0x76, 0x77, 0x78, 0x7A, 0x7B, 0x7C, 0x7D, 0x7F]);
const GENRE = { h: HERBE, H: HAUTES, s: SABLE, t: CHEMIN, p: CHEMIN, r: ROCHER }, BASE = { [HERBE]: [92, 181, 104], [CHEMIN]: [194, 149, 99], [SABLE]: [227, 205, 159], [DALLES]: [171, 162, 146], [ROCHER]: [148, 131, 112], [CENDRE]: [166, 162, 166], [GRES]: [183, 121, 81], [NEIGE]: [238, 244, 252], [PLANCHER]: [156, 115, 81] }, ROCHE = [118, 109, 104];
const FORT = { F: 1, G: 1, D: 1, B: 1, e: 1 };
// couleur moyenne d'une tuile 8×8
function couleur(T, v) { const m = T.coul ??= new Map(), k = v & 0xF3FF; if (m.has(k)) return m.get(k); const D = T.tmp8 ??= new Uint32Array(64); D.fill(0); T.tuile(v, D, 8, 0, 0); let r = 0, g = 0, b = 0, n = 0; for (const c of D) if (c >>> 24) { r += c & 255; g += c >> 8 & 255; b += c >> 16 & 255; n++; } const o = [r / (n || 1), g / (n || 1), b / (n || 1), n / 64]; m.set(k, o); return o; }
// sol inconnu : genre d'après la couleur
function devine([r, g, b], ville) { const M = Math.max(r, g, b), m = Math.min(r, g, b), s = M ? (M - m) / M : 0, d = M - m || 1; let t = M === r ? (g - b) / d : M === g ? 2 + (b - r) / d : 4 + (r - g) / d; t = (t * 60 + 360) % 360; if (s < .13) return ville ? DALLES : ROCHER; if (t >= 75 && t < 175) return HERBE; if (t >= 175 && t < 290) return DALLES; if (t >= 28 && t < 75) return M > 205 && s < .5 ? ville ? DALLES : SABLE : CHEMIN; return ville ? DALLES : ROCHER; }
const lin = v => (v / 255) ** 2.2, teinte = (c, ref, f = .7) => c.map((v, k) => Math.round(borne(128 * (lin(v) / lin(ref[k])) ** f, 40, 255)));
export function convertir(j, e) {
  const T = new Tuiles(j, e.primaire, e.secondaire), c = cases(j, e), R = relief(j, e, T, c), L = e.l, H = e.h, n = L * H, l = L * 2, h = H * 2, ville = e.type === 1 || e.type === 2;
  const sol = new Uint8Array(n).fill(255), niv = new Uint8Array(n), mur = new Uint8Array(n), tn = new Uint8Array(n * 4).fill(128), tr = new Uint8Array(n * 4).fill(128), saut = new Uint8Array(n), gue = new Uint8Array(n), arbres = [], objets = [], pont = new Uint8Array(n);
  const { nat, reg, haut, t } = R, H_ = r => Math.max(0, Math.round(haut[r]));
  // hauteurs : région du bas de la case si on y marche, sinon la plus proche au-dessus ou au-dessous de la falaise
  const nv = new Int16Array(n).fill(-1), quart = (x, y) => x < 0 || y < 0 || x >= l || y >= h ? -1 : reg[y * l + x];
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    const i = y * L + x, q = [quart(x * 2, y * 2), quart(x * 2 + 1, y * 2), quart(x * 2, y * 2 + 1), quart(x * 2 + 1, y * 2 + 1)], V = new Map(); q.forEach((r, k) => { if (r >= 0) V.set(r, (V.get(r) ?? 0) + (k > 1 ? 1.4 : 1)); }); mur[i] = c.mur(i) ? 1 : 0;
    if (V.size) { let m = 0, b = 0; for (const [r, k] of V) if (k > m) { m = k; b = r; } if (m > 1.5 || !mur[i]) { nv[i] = H_(b); continue; } }
    // paroi : partage à mi-hauteur de la série verticale
    let mieux = null; for (const X of [x * 2, x * 2 + 1]) { let a = y * 2, b = y * 2 + 1; while (a >= 0 && quart(X, a) < 0) a--; while (b < h && quart(X, b) < 0) b++; const ra = quart(X, a), rb = quart(X, b), v = nat[(y * 2 + 1) * l + X], u = nat[y * 2 * l + X]; if (!(v === 'F' || u === 'F' || v === 'B' || u === 'B' || v === 'e')) continue; const da = y * 2 + .5 - a, db = b - y * 2 - .5; const r = ra < 0 ? rb : rb < 0 ? ra : u === 'B' && v !== 'F' ? rb : da <= db ? ra : rb; if (r >= 0 && (!mieux || Math.min(da, db) < mieux[1])) mieux = [r, Math.min(da, db)]; }
    if (!mieux) for (const Y of [y * 2 + 1, y * 2]) { let a = x * 2, b = x * 2 + 1; while (a >= 0 && quart(a, Y) < 0) a--; while (b < l && quart(b, Y) < 0) b++; const ra = quart(a, Y), rb = quart(b, Y); if (ra < 0 && rb < 0) continue; const da = x * 2 + .5 - a, db = b - x * 2 - .5, r = ra < 0 ? rb : rb < 0 ? ra : da === db ? H_(ra) < H_(rb) ? ra : rb : da < db ? ra : rb; mieux = [r]; break; }
    if (mieux) nv[i] = H_(mieux[0]);
  }
  const file = []; for (let i = 0; i < n; i++) if (nv[i] >= 0) file.push(i); for (let q = 0; q < file.length; q++) { const i = file[q], x = i % L; for (const k of [x > 0 ? i - 1 : -1, x < L - 1 ? i + 1 : -1, i - L, i + L]) if (k >= 0 && k < n && nv[k] < 0) { nv[k] = nv[i]; file.push(k); } } for (let i = 0; i < n; i++) niv[i] = Math.max(0, nv[i]);
  // bâtiments : emprise, portes, couleurs dominantes du toit et des murs
  const bati = new Uint8Array(n), B_ = batiments(e, T, c, t, L, H); for (const b of B_) { const k = borne(b.x + (b.P[0] ?? b.l >> 1), 0, L - 1), q = niv[Math.min(H - 1, b.y) * L + k]; for (let y = Math.max(0, b.y - b.H); y < b.y; y++) for (let x = Math.max(0, b.x); x < Math.min(L, b.x + b.l); x++) { bati[y * L + x] = 1; niv[y * L + x] = q; } const { x, y, ...o } = b; objets.push(['batiment', x, y, { ...o, loc: [x, y - b.H], lieu: e.g + ',' + e.n }]); }
  // sols, teintes, arbres et objets reconnus
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    const i = y * L + x, m = T.meta(c.id(i)), mb = m.mb, V = new Map(), som = [0, 0, 0, 0], roc = [0, 0, 0, 0]; let boisee = 0; if (bati[i]) { mur[i] ||= y > 0 && !bati[i - L] ? 0 : 1; continue; }
    for (let q = 0; q < 4; q++) { let pris = false; for (let z = m.e.length - 4 + q; z >= 0; z -= 4) { const u = m.e[z], k = t[u & 1023]; if (!(u & 1023)) continue; if (FORT[k]) { const w = couleur(T, u); for (let a = 0; a < 3; a++) roc[a] += w[a] * w[3]; roc[3] += w[3]; continue; } if (k === 'a') { boisee++; continue; } if (pris) continue; if (z >= 4 && !GENRE[k] && !(k === 'w')) continue; const w = couleur(T, u); if (w[3] < .4) continue; const g = k === 'w' ? LAC : GENRE[k] ?? devine(w, ville); V.set(g, (V.get(g) ?? 0) + 1); som[0] += w[0]; som[1] += w[1]; som[2] += w[2]; som[3]++; pris = true; } }
    let s = 255; if (EAUX.has(mb)) s = EAUX.get(mb); else if (mb === 2 || mb === 3 || mb === 9) s = HAUTES; else if (mb === 0x24) s = CENDRE; else if (mb === 0x21 || mb === 6 || mb === 0x25 || mb === 0x17) s = SABLE; else if (V.size) { let k = 0; for (const [g, q] of V) if (q > k) { k = q; s = g; } if (mur[i] && !boisee && som[3] && s !== LAC && m.e.slice(0, 4).every(u => !t[u & 1023])) s = 255; }
    if (PONTS.has(mb)) pont[i] = 1; if (mb === 0x17) gue[i] = 1; if (mb >= 0x38 && mb <= 0x3F) saut[i] = mb - 0x37; if (boisee && s === 255) s = HERBE; sol[i] = s;
    if (som[3] && BASE[s] && s !== HAUTES) { const q = teinte([som[0] / som[3], som[1] / som[3], som[2] / som[3]], s === HERBE ? [115, 205, 164] : BASE[s], s === HERBE ? .8 : .6); tn.set(q, i * 4); } if (roc[3]) tr.set(teinte([roc[0] / roc[3], roc[1] / roc[3], roc[2] / roc[3]], [150, 112, 104], .85), i * 4);
    for (let q = 0; q < 4; q++) for (let z = m.e.length - 4 + q; z >= 0; z -= 4) { const u = m.e[z] & 1023, r = m.e[z] & 1024; if (!u) continue; const X = x + (q & 1) / 2, Y = y + (q >> 1) / 2; if (TRONCS[u] !== undefined && !r) arbres.push([TRONCS[u] ? 'grand' : 'petit', X + .5, y + (q >> 1 ? 1 : .5)]); else if (MOTIFS[u] && !r) objets.push([MOTIFS[u], X + .5, Y + 1, 16, 16]); }
  }
  // cases cachées (bâtiments, objets) : le sol voisin se prolonge
  const F2 = []; for (let i = 0; i < n; i++) if (sol[i] !== 255 && sol[i] !== HAUTES && sol[i] !== MER && sol[i] !== LAC) F2.push(i); for (let q = 0; q < F2.length; q++) { const i = F2[q], x = i % L; for (const k of [i + L, x > 0 ? i - 1 : -1, x < L - 1 ? i + 1 : -1, i - L]) if (k >= 0 && k < n && sol[k] === 255) { sol[k] = sol[i]; tn.copyWithin(k * 4, i * 4, i * 4 + 4); F2.push(k); } } for (let i = 0; i < n; i++) if (sol[i] === 255) sol[i] = HERBE;
  // escaliers de pierre : rectangles de tuiles « e »
  const esc = new Uint8Array(n); for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { let k = 0; for (let q = 0; q < 4; q++) if (nat[(y * 2 + (q >> 1)) * l + x * 2 + (q & 1)] === 'e') k++; if (k >= 2) esc[y * L + x] = 1; }
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { if (!esc[y * L + x]) continue; let p = 1; while (y + p < H && esc[(y + p) * L + x]) p++; let w = 1; for (; x + w < L; w++) { let ok = !(y > 0 && esc[(y - 1) * L + x + w]); for (let b = 0; b < p; b++) if (!esc[(y + b) * L + x + w]) ok = false; if (y + p < H && esc[(y + p) * L + x + w]) ok = false; if (!ok) break; } for (let b = 0; b < p; b++) for (let a = 0; a < w; a++) esc[(y + b) * L + x + a] = 0; const hi = y > 0 ? niv[(y - 1) * L + x] : 0, bi = y + p < H ? niv[(y + p) * L + x] : 0; if (hi === bi) continue; for (let b = 0; b < p; b++) for (let a = 0; a < w; a++) { const i = (y + b) * L + x + a; niv[i] = Math.min(hi, bi); sol[i] = CHEMIN; } objets.push(['escalier', x, y, w, p]); }
  // cascades : rectangles de comportement 0x13
  const cas = new Uint8Array(n); for (let i = 0; i < n; i++) if (T.meta(c.id(i)).mb === 0x13) cas[i] = 1; for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { if (!cas[y * L + x]) continue; let p = 1, w = 1; while (y + p < H && cas[(y + p) * L + x]) p++; while (x + w < L && cas[y * L + x + w]) w++; for (let b = 0; b < p; b++) for (let a = 0; a < w; a++) cas[(y + b) * L + x + a] = 0; objets.push(['cascade', x, y, w, p]); }
  const S = ESSENCES[R.nom] ?? ESSENCES.defaut; for (const a of arbres) { const p = a[0] === 'petit', L_ = S[p ? 1 : 0]; a[3] = p ? .52 : .86; a[0] = L_[Math.floor(alea(a[1] * 2, a[2] * 2, 5) * L_.length)]; }
  return elargir(j, e, T, { cle: e.cle, x0: 0, y0: 0, L, H, sol, niv, mur, tn, tr, saut, gue, pont, arbres, objets, auto: true, R }, S);
}
// bâtiments reconnus de la carte : { type, x, y rangée sous la façade, l, H, P colonnes des portes, dp rangées entre la porte et la façade, q couleurs }
function batiments(e, T, c, t, L, H) {
  return (BATIMENTS[e.g + ',' + e.n] ?? '').split(', ').filter(Boolean).map(s => { const [type, ...v] = s.split(' '), [x, y, l, h] = v.map(Number), P = [], R = []; for (let a = 0; a < l; a++) for (let b = Math.min(H - 1, y); b >= Math.max(0, y - h); b--) if (x + a < L && PORTES.has(T.meta(c.id(b * L + x + a)).mb)) { P.push(a); R.push(b); break; }
    const moy = (y0, y1, x0, x1) => { const o = [0, 0, 0, 0]; for (let Y = Math.max(0, y0); Y < y1; Y++) for (let X = Math.max(0, x0); X < Math.min(L, x1); X++) { const m = T.meta(c.id(Y * L + X)); if (PORTES.has(m.mb)) continue; for (let k = 0; k < 4; k++) for (let z = m.e.length - 4 + k; z >= 0; z -= 4) { const u = m.e[z]; if (!(u & 1023) || t[u & 1023]) continue; const w = couleur(T, u); if (w[3] < .3) continue; for (let a = 0; a < 3; a++) o[a] += w[a] * w[3]; o[3] += w[3]; break; } } return o[3] ? o.slice(0, 3).map(v => v / o[3] / 255) : [.7, .7, .7]; };
    return { type, x, y, l, H: h, P, dp: R.length ? Math.max(0, y - 1 - R[0]) : 0, q: { toit: moy(y - h, y - 2, x + 1, x + l - 1), mur: moy(y - 2, y, x, x + l) } }; });
}
// essences par région : [grands arbres, petits arbres]
const C = 'chene', P = 'sapin', E = 'erable', K = 'cerisier', ESSENCES = { defaut: [[C, C, C, P], [C, C, P]], Lavaridge: [[P, P, E, C], [P, E]], Fallarbor: [[E, C, P], [E, P]], Mauville: [[C, C, C, K], [C, C, E]], Fortree: [[C, C, P], [C]], Lilycove: [[C, C, K, C], [C, P]] };
// marge autour de la carte : le motif de bordure d'origine, prolongé, cède la place aux cartes voisines
const M_ = 20;
function elargir(j, e, T, s, S) {
  const { L, H } = s, l = L + 2 * M_, h = H + 2 * M_, n = l * h, o = { ...s, x0: -M_, y0: -M_, L: l, H: h, zone: new Uint8Array(n).fill(2), sol: new Uint8Array(n), niv: new Uint8Array(n), mur: new Uint8Array(n).fill(1), tn: new Uint8Array(n * 4).fill(128), tr: new Uint8Array(n * 4).fill(128), saut: new Uint8Array(n), gue: new Uint8Array(n) };
  const B = Array.from(j.mots(e.bord, 4)).map(v => T.meta(v & 1023)), t = s.R.t, G = B.map(m => { if (EAUX.has(m.mb)) return { s: EAUX.get(m.mb) }; let a = 0, f = 0, w = 0; const troncs = []; for (let k = 0; k < m.e.length; k++) { const u = m.e[k] & 1023, q = k & 3; if (!u) continue; if (t[u] === 'a') a++; if (FORT[t[u]]) f++; if (t[u] === 'w') w++; if (TRONCS[u] !== undefined && !(m.e[k] & 1024)) troncs.push([TRONCS[u] ? 'grand' : 'petit', (q & 1) / 2 + .5, q >> 1 ? 1 : .5]); } return { s: w > 2 ? LAC : f > 2 && !a ? ROCHER : HERBE, a, troncs }; });
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) { const X = x - M_, Y = y - M_, i = y * l + x, cx = borne(X, 0, L - 1), cy = borne(Y, 0, H - 1), k = cy * L + cx; if (X === cx && Y === cy) { o.zone[i] = 1; o.sol[i] = s.sol[k]; o.niv[i] = s.niv[k]; o.mur[i] = s.mur[k]; o.saut[i] = s.saut[k]; o.gue[i] = s.gue[k]; for (let q = 0; q < 4; q++) { o.tn[i * 4 + q] = s.tn[k * 4 + q]; o.tr[i * 4 + q] = s.tr[k * 4 + q]; } continue; }
    const g = G[(X & 1) + (Y & 1) * 2]; o.sol[i] = g.s; o.niv[i] = g.s === MER ? 0 : s.niv[k]; for (const [p, a, b] of g.troncs ?? []) { const A = S[p === 'petit' ? 1 : 0]; s.arbres.push([A[Math.floor(alea((X + a) * 2, (Y + b) * 2, 5) * A.length)], X + a, Y + b, p === 'petit' ? .52 : .86]); } }
  o.arbres = s.arbres.map(([a, x, y, k]) => [a, x + M_, y + M_, k]); o.objets = s.objets.map(([a, x, y, ...q]) => [a, x + M_, y + M_, ...q]); return o;
}
