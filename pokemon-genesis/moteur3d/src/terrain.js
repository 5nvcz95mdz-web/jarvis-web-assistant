// Relief : surfaces par niveau et falaises, peintes en pixels alignés sur les cases.
import * as T from 'three';
import { materiau } from './rendu.js';
import { CHEMIN, SABLE, DALLES, ROCHER, CENDRE, GRES, NEIGE, PLANCHER, PAVES, LISSE, BRIQUES, MER, LAC, NIV, EAU, bruit, pas, borne } from './champ.js';
export const TR = 16, P = 4, S = 1 / P;                  // tronçon de 16 cases, 4 points par case
const SPECIAL = { [ROCHER]: 19, [CENDRE]: 17, [GRES]: 18, [NEIGE]: 16, [PLANCHER]: 9, [PAVES]: 21, [LISSE]: 22, [BRIQUES]: 23 };
export const matSol = () => materiau({
  sommet: /* glsl */`in vec4 aM, aA, aS, aL; in vec3 aH, aT, aR; out vec4 vPN, vHN; out vec3 vT, vR; out vec4 vM, vA, vS; flat out float vLL; void main(){ vPN = vec4(position, normal.x); vHN = vec4(aH, normal.z); vM = aM; vA = aA; vS = aS; vLL = dot(aL, vec4(1., 32., 1024., 32768.)); vT = aT; vR = aR; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }`,
  pixel: /* glsl */`
in vec4 vPN, vHN; in vec3 vT, vR; in vec4 vM, vA, vS; flat in float vLL; // sept vecteurs et gl_FragCoord : le minimum que garantissent toutes les cartes
#define vP vPN.xyz
#define vH vHN.xyz
void main(){ // tout est décidé au centre du pixel de matière : lisières et liserés en marches de seizièmes de case
  vec4 vL = mod(floor(vLL/vec4(1., 32., 1024., 32768.)), 32.); vec3 n = normalize(vec3(vPN.w, sqrt(max(0., 1.-vPN.w*vPN.w-vHN.w*vHN.w)), vHN.w)); vec2 p = vP.xz, px = dFdx(p), py = dFdy(p), q = (floor(p*16.)+.5)/16., d = q-p; float det = px.x*py.y-px.y*py.x; det = abs(det) < 1e-9 ? 1e-9 : det;
  float a = clamp((d.x*py.y-d.y*py.x)/det, -3., 3.), b = clamp((d.y*px.x-d.x*px.y)/det, -3., 3.); vec4 m = vM+a*dFdx(vM)+b*dFdy(vM); vec4 e = vA+a*dFdx(vA)+b*dFdy(vA); vec4 s = vS+a*dFdx(vS)+b*dFdy(vS);
  float g = (texture(uBruitT, q*.125).r-.5)*.30, bon = 1.-m.x-m.y-m.z-dot(s, vec4(1.))-g*.6, sec = -1., c = -1., rive = e.y; vec3 ton = vec3(1.);
#define ESSAI(w, k) { float w_ = w; if(w_ > bon){ sec = bon; bon = w_; c = k; } else sec = max(sec, w_); }
  ESSAI(m.x+g*.6, 2.) ESSAI(m.y+g*.5, 3.) ESSAI(m.z, 4.) ESSAI(s.x, vL.x) ESSAI(s.y, vL.y) ESSAI(s.z, vL.z) ESSAI(s.w, vL.w)
  float bord = (bon-sec)*.5; bool herbe = c < 0.; vec2 uv = p*.25; vec3 l;
  if(herbe){ c = m.w+g*1.2 > .62 ? 1. : 0.; ton = vH; if(uNeige > .5+g){ c = 16.; ton = vec3(1.); } }
  else { ton = vT; float k = c == 2. || c == 3. ? 1. : .55; ton *= bord < .058 ? mix(1., .60, k) : bord < .115 ? mix(1., .84, k) : 1.; }
  ton = nuancer(ton, ivec2(floor(p*16.))); if(n.y < .86 && rive < .05){ c = 20.; ton = vR; uv = (abs(n.x) > abs(n.z) ? vec2(p.y, -vP.y*1.35) : vec2(p.x, -vP.y*1.35))*.25; }
  vec3 col = couche(uv, c)*ton; if(rive > -.20 && c != 3.) col = rive > -.02 ? lin(vec3(.34, .25, .26)) : rive > -.08 ? lin(vec3(.72, .62, .56)) : rive > -.14 ? col*.62 : col; else if(c == 3. && rive > -.34) col *= vec3(.74, .72, .76);
  if(uHumide > 0.) col *= mix(1., .74, uHumide);
  l = eclairer(col, n.y > .93 ? vec3(0., 1., 0.) : n, vP, e.x, 0., 0.); if(uHumide > .2 && !herbe){ float f = step(.66, texture(uBruitT, q*.06).b+uHumide*.12); l = mix(l, l*.72+uZenith*.22, f); } // flaques
  sortie = vec4(brumer(l, vP), 1.); }`,
});
export const matRoche = () => materiau({
  sommet: /* glsl */`in vec4 aA; in vec2 aN; in vec3 aT, aH; out vec3 vP, vT, vH; out vec4 vA; flat out vec3 vN; out vec2 vB; void main(){ vP = position; vN = vec3(aN.x, 0., aN.y); vA = aA; vB = aN; vT = aT; vH = aH; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }`,
  pixel: /* glsl */`
in vec3 vP, vT, vH; flat in vec3 vN; in vec4 vA; in vec2 vB; const int LEVRE[16] = int[16](2, 3, 4, 4, 3, 2, 2, 3, 4, 5, 4, 3, 2, 3, 3, 2);
void main(){ // la paroi, une lèvre d'herbe qui retombe en dents, un trait au pied
  vec3 n = normalize(vec3(vB.x, .12, vB.y)); bool z = abs(vB.y) > abs(vB.x)*1.02; float x = z ? vP.x : vP.z; ivec2 tq = ivec2(floor(vec2(x, vA.z)*16.)); vec3 col = couche(vec2(x, vA.z)*.25, 5.)*nuancer(vT, tq), vh = nuancer(vH, tq); int h = int(floor(vA.z*16.)), k = LEVRE[int(floor(x*16.))&15];
  if(vA.w > .5 && h <= k+1) col = h < k-1 ? couche(vP.xz*.25, 0.)*vh : h < k ? couche(vP.xz*.25, 0.)*vh*.58 : h == k ? couche(vP.xz*.25, 0.)*vh*.30 : col*.30; else if(vA.w <= .5 && h < 2) col *= h == 0 ? 1.9 : 1.35; else if(vA.y < .07) col *= .32; else if(vA.y < .20) col *= .72;
  if(uNeige > .5 && vA.w > .5 && h < k) col = vec3(.86, .92, .98); sortie = vec4(brumer(eclairer(col, n, vP, 1., 0., 0.), vP), 1.); }`,
});
export const matOmbre = () => materiau({ sommet: 'void main(){ gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }', pixel: 'void main(){ sortie = vec4(1.); }', side: T.DoubleSide, colorWrite: false });

class Tampon { constructor(d) { this.d = d; this.a = {}; for (const k in d) this.a[k] = []; this.i = []; this.n = 0; } pousser(v) { for (const k in this.d) { const s = v[k]; for (let q = 0; q < this.d[k]; q++) this.a[k].push(s[q]); } return this.n++; }
  geometrie() { if (!this.i.length) return null; const g = new T.BufferGeometry(); for (const k in this.d) g.setAttribute(k, new T.BufferAttribute(new Float32Array(this.a[k]), this.d[k])); g.setIndex(this.n > 65535 ? new T.BufferAttribute(new Uint32Array(this.i), 1) : new T.BufferAttribute(new Uint16Array(this.i), 1)); g.computeBoundingSphere(); return g; } }
export { Tampon };
const croiser = (a, b, c) => { const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2]; return [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2]; };

export function tronconTerrain(ch, tx, tz) {
  const n = TR * P, x0 = tx * TR, z0 = tz * TR, W = n + 3, R = new Float32Array(W * W), vus = new Set(), genres = [];
  for (let z = z0 - 2; z < z0 + TR + 2; z++) for (let x = x0 - 2; x < x0 + TR + 2; x++) { const i = ch.i(x, z); vus.add(i < 0 ? 0 : ch.niv[i]); if (i >= 0 && SPECIAL[ch.sol[i]] && !genres.includes(ch.sol[i]) && genres.length < 4) genres.push(ch.sol[i]); } const K = [...vus].sort((a, b) => a - b), mm = K.length - 1; // niveaux présents, du plus bas au plus haut
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) R[j * W + i] = ch.relief(x0 + (i - 1) * S, z0 + (j - 1) * S);
  const F = []; for (let m = 1; m <= mm; m++) { const f = F[m] = new Float32Array((n + 1) * (n + 1)); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = x0 + i * S, z = z0 + j * S; let v = ch.auNiveau(K[m], x, z); if (v > .1 && v < .9) v += (bruit(x * 1.6, z * 1.6, 1) - .5) * .12; f[j * (n + 1) + i] = v; } }
  const sol = new Tampon({ position: 3, normal: 3, aM: 4, aA: 4, aS: 4, aL: 4, aH: 3, aT: 3, aR: 3 }), roche = new Tampon({ position: 3, aA: 4, aN: 2, aT: 3, aH: 3 }); 
  const L4 = [0, 1, 2, 3].map(i => SPECIAL[genres[i]] ?? 0);
  const point = (m, x, z) => { const k = K[m]; // un sommet du sol au niveau k
    const u = (x - x0) / S + 1, v = (z - z0) / S + 1, i = Math.min(W - 2, Math.floor(u)), j = Math.min(W - 2, Math.floor(v)), a = u - i, b = v - j, r = (p, q) => R[borne(q, 0, W - 1) * W + borne(p, 0, W - 1)], y = (r(i, j) * (1 - a) + r(i + 1, j) * a) * (1 - b) + (r(i, j + 1) * (1 - a) + r(i + 1, j + 1) * a) * b;
    const iu = Math.round(u), iv = Math.round(v), dx = (r(iu + 1, iv) - r(iu - 1, iv)) / (2 * S), dz = (r(iu, iv + 1) - r(iu, iv - 1)) / (2 * S), l = Math.hypot(dx, 1, dz); const f = F[m + 1], up = f ? f[borne(iv - 1, 0, n) * (n + 1) + borne(iu - 1, 0, n)] : 0;
    const ao = up > .12 ? .74 : 1, d = ch.rive(x, z); const q = ch.melange(x, z, genres);
    return { position: [x, k * NIV + y + (ch.pentes.length ? ch.pente(x, z, k) : 0), z], normal: [-dx / l, 1 / l, -dz / l], aM: q.m, aA: [ao, d, 0, d > -1.5 ? k * NIV + EAU : -99], aS: q.sp, aL: L4, aH: q.h, aT: q.t, aR: q.r };
  };
  for (let m = 0; m <= mm; m++) {
    const k = K[m], f = F[m], g = F[m + 1] ?? null, memo = new Map(), segs = [];
    const som = (i, j) => { const c = j * (n + 1) + i; let v = memo.get(c); if (v === undefined) memo.set(c, v = sol.pousser(point(m, x0 + i * S, z0 + j * S))); return v; };
    const coupe = (i1, j1, i2, j2) => { const a = f[j1 * (n + 1) + i1], b = f[j2 * (n + 1) + i2], t = borne((.5 - a) / (b - a), .02, .98), c = 'c' + Math.min(j1 * 9999 + i1, j2 * 9999 + i2) + (i1 === i2 ? 'v' : 'h'); let v = memo.get(c); if (!v) { const x = x0 + (i1 + (i2 - i1) * t) * S, z = z0 + (j1 + (j2 - j1) * t) * S; memo.set(c, v = { s: sol.pousser(point(m, x, z)), x, z, c }); } return v; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const q = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]], w = q.map(([a, b]) => b * (n + 1) + a), double = g && (g[w[0]] + g[w[1]] + g[w[2]] + g[w[3]]) / 4 > .44; if (g && w.every(c => g[c] > .60)) continue; // double : paroi confondue avec celle du niveau suivant
      const d = m === 0 ? [1, 1, 1, 1] : w.map(c => f[c] >= .5 ? 1 : 0), somme = d[0] + d[1] + d[2] + d[3]; if (!somme) continue;
      if (somme === 4) { const [a, b, c, e] = q.map(v => som(...v)); (i + j) & 1 ? sol.i.push(a, b, c, a, c, e) : sol.i.push(a, b, e, b, c, e); continue; }
      const poly = [], cr = []; for (let s = 0; s < 4; s++) { const s2 = (s + 1) % 4; if (d[s]) poly.push(som(...q[s])); if (d[s] !== d[s2]) { const c = coupe(...q[s], ...q[s2]); poly.push(c.s); cr.push([c, d[s]]); } }
      for (let s = 1; s + 1 < poly.length; s++) sol.i.push(poly[0], poly[s], poly[s + 1]);
      if (double) continue; if (cr.length === 2) segs.push(cr[0][1] ? [cr[0][0], cr[1][0]] : [cr[1][0], cr[0][0]]); else for (let s = 0; s < 4; s += 2) segs.push(cr[s][1] ? [cr[s][0], cr[s + 1][0]] : [cr[(s + 3) % 4][0], cr[s][0]]);
    }
    if (segs.length) falaises(ch, k, K[m - 1], segs, roche);
  }
  return { sol: sol.geometrie(), roche: roche.geometrie() };
}
function falaises(ch, k, dessous, segs, roche) {
  const suite = new Map(), avant = new Set(); for (const [a, b] of segs) { suite.set(a.c, [a, b]); avant.add(b.c); } const lignes = [];
  const suivre = c0 => { const l = []; let c = c0; while (suite.has(c)) { const [a, b] = suite.get(c); suite.delete(c); if (!l.length) l.push(a); l.push(b); c = b.c; } if (l.length > 1) lignes.push(l); };
  for (const [a] of segs) if (!avant.has(a.c)) suivre(a.c); for (const [a] of segs) suivre(a.c);
  const E = .08, nor = (x, z) => { let a = ch.auNiveau(k, x - E, z) - ch.auNiveau(k, x + E, z), b = ch.auNiveau(k, x, z - E) - ch.auNiveau(k, x, z + E); const l = Math.hypot(a, b) || 1; return [a / l, b / l]; };
  for (const l of lignes) {
    const pts = []; let long = 0; for (let i = 0; i < l.length; i++) { const a = l[i]; if (i) { const b = l[i - 1], d = Math.hypot(a.x - b.x, a.z - b.z); if (d > .3) pts.push([(a.x + b.x) / 2, (a.z + b.z) / 2, long + d / 2]); long += d; } pts.push([a.x, a.z, long]); }
    const col = pts.map(([x, z, u]) => { const [nx, nz] = nor(x, z); let bas = dessous; for (const d of [.4, .8]) bas = Math.min(bas, ch.niveau(x + nx * d, z + nz * d)); const i = ch.i(Math.floor(x + nx * .5), Math.floor(z + nz * .5)), large = i >= 0 && (ch.mur[i] || ch.sol[i] === MER || ch.sol[i] === LAC); let tr = null; for (const d of [.5, -.5, 1.3, -1.3]) { const q = ch.i(Math.floor(x + nx * d), Math.floor(z + nz * d)); if (q >= 0 && (ch.tr[q * 4] !== 128 || ch.tr[q * 4 + 1] !== 128)) { tr = [ch.tr[q * 4] / 128, ch.tr[q * 4 + 1] / 128, ch.tr[q * 4 + 2] / 128]; break; } } const h = ch.i(Math.floor(x - nx * .5), Math.floor(z - nz * .5)), vert = h < 0 || ch.sol[h] === 0 || ch.sol[h] === 6; return { x, z, u, nx, nz, bas, large: large ? 1 : 0, tr: tr ?? [1, 1, 1], connu: !!tr, vert, h: ch.melange(x - nx * .3, z - nz * .3, []).h }; });
    for (let i = 1; i < col.length; i++) if (!col[i].connu && col[i - 1].connu) { col[i].tr = col[i - 1].tr; col[i].connu = true; } for (let i = col.length - 2; i >= 0; i--) if (!col[i].connu && col[i + 1].connu) { col[i].tr = col[i + 1].tr; col[i].connu = true; } for (let t = 0; t < 2; t++) { const o = col.map(c => c.tr); for (let i = 1; i + 1 < col.length; i++) col[i].tr = [0, 1, 2].map(q => (o[i - 1][q] + 2 * o[i][q] + o[i + 1][q]) / 4); }
    for (let t = 0; t < 2; t++) for (let i = 1; i + 1 < col.length; i++) col[i].large = (col[i - 1].large + col[i].large * 2 + col[i + 1].large) / 4;
    // rangs serrés près du bord, là où le regard s'arrête, plus larges au-dessous : une grande paroi pèse trois fois moins
    const H_ = Math.max(.5, k - Math.min(...col.map(c => c.bas))), R_ = [0]; while (R_[R_.length - 1] < H_ - .01) { const y = R_[R_.length - 1]; R_.push(Math.min(H_, y + (y < 1.9 ? .28 : .62))); } if (H_ - R_[R_.length - 2] < .15 && R_.length > 3) R_.splice(R_.length - 2, 1);
    const N_ = R_.length - 1, G = col.map(c => { const h = k * NIV + ch.relief(c.x, c.z), b_ = c.bas * NIV + ch.relief(c.x + c.nx * .5, c.z + c.nz * .5) - .25 + (ch.pentes.length ? ch.pente(c.x + c.nx * .5, c.z + c.nz * .5, c.bas) : 0), b = Math.min(b_, h - .05); c.nul = h - b_ < .55; return Array.from({ length: N_ + 1 }, (_, r) => { const t = R_[r] / H_, y = h + (b - h) * t, H = h - y, o = -.03 + .10 * c.large * Math.min(1, H / 2); return [c.x + c.nx * o, y, c.z + c.nz * o, t, H]; }); });
    const I = G.map((g, i) => g.map(p => roche.pousser({ position: p, aA: [1, g[N_][4] - p[4], p[4], col[i].vert ? 1 : 0], aN: [col[i].nx, col[i].nz], aT: col[i].tr, aH: col[i].h })));
    for (let i = 0; i + 1 < I.length; i++) for (let r = 0; r < N_; r++) roche.i.push(I[i][r], I[i][r + 1], I[i + 1][r], I[i + 1][r], I[i][r + 1], I[i + 1][r + 1]);
  }
}
