// Relief : surfaces par niveau, falaises sculptées, franges d'herbe.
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
void main(){
  vec4 vL = mod(floor(vLL/vec4(1., 32., 1024., 32768.)), 32.); vec3 n = normalize(vec3(vPN.w, sqrt(max(0., 1.-vPN.w*vPN.w-vHN.w*vHN.w)), vHN.w)); vec2 p = vP.xz, px = dFdx(p), py = dFdy(p), q = (floor(p*32.)+.5)/32., d = q-p; float det = px.x*py.y-px.y*py.x; det = abs(det) < 1e-9 ? 1e-9 : det;
  float a = clamp((d.x*py.y-d.y*py.x)/det, -5., 5.), b = clamp((d.y*px.x-d.x*px.y)/det, -5., 5.); vec4 m = vM+a*dFdx(vM)+b*dFdy(vM); vec4 e = vA+a*dFdx(vA)+b*dFdy(vA); vec4 s = vS+a*dFdx(vS)+b*dFdy(vS);
  vec4 br = texture(uBruitT, q*.125); float g = (br.r-.5)*.34+(alea(floor(p*32.))-.5)*.05; vec3 ton = vec3(1.); float c, cote = 0.;
  float fb = m.w+g*1.3; float macro = texture(uBruitT, p*.017+.3).g, fin = texture(uBruitT, p*.06).b;
  float bon = 1.-m.x-m.y-m.z-dot(s, vec4(1.))-g*.8, sec = -1.; c = -1.;
#define ESSAI(w, k) { float w_ = w; if(w_ > bon){ sec = bon; bon = w_; c = k; } else sec = max(sec, w_); }
  ESSAI(m.x+g*.8, 2.) ESSAI(m.y+g*.6, 3.) ESSAI(m.z-g*.3, 4.) ESSAI(s.x, vL.x) ESSAI(s.y, vL.y) ESSAI(s.z, vL.z) ESSAI(s.w, vL.w)
  if(c < 0.){ c = fb > .5 ? 1. : 0.; cote = 1.; }
  float bordure = (bon-sec)*.5;
  if(cote > .5){ ton = mix(vec3(.80, .97, .90), vec3(1.17, 1.05, .74), smoothstep(.28, .72, macro)); ton *= .93+.16*fin; ton *= 1.+.16*step(bordure, .045); if(neige()) c = 16.; }
  else { ton *= mix(1., c > 3.5 ? .84 : .70, step(bordure, c > 3.5 ? .035 : .055)); if(c == 2.) ton *= mix(.95, 1.06, macro); }
  ton *= cote > .5 ? vH : vT; if(c == 3.) ton *= .74; else if(c == 4. || (c > 20.5 && c < 23.5)) ton *= .68; float rive = e.y; if(c == 3.) ton *= mix(1., .70, smoothstep(-.95, -.25, rive));
  float pente = smoothstep(.93, .80, n.y); vec2 uv = p*.25; bool abrupt = pente > .4+g*.6 && rive < .05;
  if(abrupt){ c = 20.; ton = vR; uv = (abs(n.x) > abs(n.z) ? vec2(p.y, -vP.y*1.35) : vec2(p.x, -vP.y*1.35))*.25; } else if(cote > .5 && rive > .05){ c = rive > .9 ? 3. : 7.; ton = mix(vec3(1.), vec3(.62, .60, .62), smoothstep(-.10, -.26, vP.y-e.w-.34)); } else if(c == 3. && rive > .9) ton *= .96;
  vec3 r = bosse(uv, c), col = couche(uv, c)*ton; n = normalize(n+vec3(r.x, 0., r.y)*(cote > .5 ? .55 : .95)); float ao = e.x*mix(.80, 1., r.z);
  float prof = e.w-vP.y; if(prof > 0.){ // fond de l'eau : lumière qui danse
    vec2 k = q*.30; float o1 = texture(uBruitT, k+uTemps*vec2(.018, .011)).r, o2 = texture(uBruitT, k*1.31-uTemps*vec2(.013, -.017)).g; float ca = pow(1.-abs(o1+o2-1.), 14.); col *= exp(-prof*vec3(1.05, .40, .30)); col += col*ca*1.6*exp(-prof*1.1); }
  else if(uHumide > 0.) col *= mix(1., .72, uHumide);
  vec3 l = eclairer(col, n, vP, ao, .12, 0.); if(uHumide > 0. && prof <= 0.){ vec3 v = normalize(uOeil-vP), h = normalize(v+uSoleil); float fl = smoothstep(.55, .75, br.g+uHumide*.25)*uHumide; l += (uAmbH*.5+uLum*pow(max(0., dot(n, h)), 60.)*.6)*fl*.35; }
  sortie = vec4(brumer(l, vP), 1.); }`.replace('neige()', 'uNeige > .5+g'),
});
export const matRoche = () => materiau({
  sommet: /* glsl */`in vec4 aA; in vec2 aN; in vec3 aT; out vec3 vP, vN, vT; out vec4 vA; out vec2 vB; void main(){ vP = position; vN = normal; vA = aA; vB = aN; vT = aT; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }`,
  pixel: /* glsl */`
in vec3 vP, vN, vT; in vec4 vA; in vec2 vB;
void main(){ vec3 n = normalize(vN); bool z = abs(vB.y) > abs(vB.x)*1.02; vec2 uv = (z ? vec2(vP.x, -vP.y) : vec2(vP.z, -vP.y))*.25; float c = vA.y; vec3 r = bosse(uv, c), col = couche(uv, c)*vT; float t = vA.z, br = texture(uBruitT, vP.xz*.05+vP.y*.03).r;
  n = normalize(n+(z ? vec3(r.x, 0., 0.) : vec3(0., 0., r.x))*1.1+vec3(0., -r.y, 0.)*1.1); col *= mix(vec3(1.10, 1.06, .98), vec3(.80, .80, .90), smoothstep(.0, 1., t))*(.90+.24*br);
  float mousse = smoothstep(.62, .80, br+n.y*.32-t*.18); col = mix(col, col*vec3(.55, .98, .52)+vec3(.008, .03, .008), mousse*step(c, 5.5)*.8*vA.w);
  sortie = vec4(brumer(eclairer(col, n, vP, vA.x*mix(.55, 1., r.z), .15, 0.), vP), 1.); }`,
});
export const matOmbre = () => materiau({ sommet: 'void main(){ gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }', pixel: 'void main(){ sortie = vec4(1.); }', side: T.DoubleSide, colorWrite: false });

class Tampon { constructor(d) { this.d = d; this.a = {}; for (const k in d) this.a[k] = []; this.i = []; this.n = 0; } pousser(v) { for (const k in this.d) { const s = v[k]; for (let q = 0; q < this.d[k]; q++) this.a[k].push(s[q]); } return this.n++; }
  geometrie() { if (!this.i.length) return null; const g = new T.BufferGeometry(); for (const k in this.d) g.setAttribute(k, new T.BufferAttribute(new Float32Array(this.a[k]), this.d[k])); g.setIndex(this.n > 65535 ? new T.BufferAttribute(new Uint32Array(this.i), 1) : new T.BufferAttribute(new Uint16Array(this.i), 1)); g.computeBoundingSphere(); return g; } }
export { Tampon };
const croiser = (a, b, c) => { const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2]; return [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2]; };

export function tronconTerrain(ch, tx, tz, hauteurRoche) {
  const n = TR * P, x0 = tx * TR, z0 = tz * TR, W = n + 3, R = new Float32Array(W * W), vus = new Set(), genres = [];
  for (let z = z0 - 2; z < z0 + TR + 2; z++) for (let x = x0 - 2; x < x0 + TR + 2; x++) { const i = ch.i(x, z); vus.add(i < 0 ? 0 : ch.niv[i]); if (i >= 0 && SPECIAL[ch.sol[i]] && !genres.includes(ch.sol[i]) && genres.length < 4) genres.push(ch.sol[i]); } const K = [...vus].sort((a, b) => a - b), mm = K.length - 1; // niveaux présents, du plus bas au plus haut
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) R[j * W + i] = ch.relief(x0 + (i - 1) * S, z0 + (j - 1) * S);
  const F = []; for (let m = 1; m <= mm; m++) { const f = F[m] = new Float32Array((n + 1) * (n + 1)); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = x0 + i * S, z = z0 + j * S; let v = ch.auNiveau(K[m], x, z); if (v > .1 && v < .9) v += (bruit(x * 1.6, z * 1.6, 1) - .5) * .15; f[j * (n + 1) + i] = v; } }
  const sol = new Tampon({ position: 3, normal: 3, aM: 4, aA: 4, aS: 4, aL: 4, aH: 3, aT: 3, aR: 3 }), roche = new Tampon({ position: 3, normal: 3, aA: 4, aN: 2, aT: 3 }), frange = new Tampon({ position: 3, normal: 3, uv: 2 });
  const mur = ch.mur;
  const L4 = [0, 1, 2, 3].map(i => SPECIAL[genres[i]] ?? 0);
  const point = (m, x, z) => { const k = K[m]; // un sommet du sol au niveau k
    const u = (x - x0) / S + 1, v = (z - z0) / S + 1, i = Math.min(W - 2, Math.floor(u)), j = Math.min(W - 2, Math.floor(v)), a = u - i, b = v - j, r = (p, q) => R[borne(q, 0, W - 1) * W + borne(p, 0, W - 1)], y = (r(i, j) * (1 - a) + r(i + 1, j) * a) * (1 - b) + (r(i, j + 1) * (1 - a) + r(i + 1, j + 1) * a) * b;
    const iu = Math.round(u), iv = Math.round(v), dx = (r(iu + 1, iv) - r(iu - 1, iv)) / (2 * S), dz = (r(iu, iv + 1) - r(iu, iv - 1)) / (2 * S), l = Math.hypot(dx, 1, dz); const f = F[m + 1], up = f ? f[borne(iv - 1, 0, n) * (n + 1) + borne(iu - 1, 0, n)] : 0;
    const ao = (1 - .62 * pas(.03, .5, up)) * (1 - .5 * pas(.08, .8, ch.lisse(q => mur[q] ? 1 : 0, x, z))), d = ch.rive(x, z); const q = ch.melange(x, z, genres);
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
    if (segs.length) falaises(ch, k, K[m - 1], segs, roche, frange, hauteurRoche);
  }
  return { sol: sol.geometrie(), roche: roche.geometrie(), frange: frange.geometrie() };
}
function falaises(ch, k, dessous, segs, roche, frange, hr) {
  const suite = new Map(), avant = new Set(); for (const [a, b] of segs) { suite.set(a.c, [a, b]); avant.add(b.c); } const lignes = [];
  const suivre = c0 => { const l = []; let c = c0; while (suite.has(c)) { const [a, b] = suite.get(c); suite.delete(c); if (!l.length) l.push(a); l.push(b); c = b.c; } if (l.length > 1) lignes.push(l); };
  for (const [a] of segs) if (!avant.has(a.c)) suivre(a.c); for (const [a] of segs) suivre(a.c);
  const E = .08, nor = (x, z) => { let a = ch.auNiveau(k, x - E, z) - ch.auNiveau(k, x + E, z), b = ch.auNiveau(k, x, z - E) - ch.auNiveau(k, x, z + E); const l = Math.hypot(a, b) || 1; return [a / l, b / l]; };
  for (const l of lignes) {
    const pts = []; let long = 0; for (let i = 0; i < l.length; i++) { const a = l[i]; if (i) { const b = l[i - 1], d = Math.hypot(a.x - b.x, a.z - b.z); if (d > .3) pts.push([(a.x + b.x) / 2, (a.z + b.z) / 2, long + d / 2]); long += d; } pts.push([a.x, a.z, long]); }
    const col = pts.map(([x, z, u]) => { const [nx, nz] = nor(x, z); let bas = dessous; for (const d of [.4, .8]) bas = Math.min(bas, ch.niveau(x + nx * d, z + nz * d)); const i = ch.i(Math.floor(x + nx * .5), Math.floor(z + nz * .5)), large = i >= 0 && (ch.mur[i] || ch.sol[i] === MER || ch.sol[i] === LAC); let tr = null; for (const d of [.5, -.5, 1.3, -1.3]) { const q = ch.i(Math.floor(x + nx * d), Math.floor(z + nz * d)); if (q >= 0 && (ch.tr[q * 4] !== 128 || ch.tr[q * 4 + 1] !== 128)) { tr = [ch.tr[q * 4] / 128, ch.tr[q * 4 + 1] / 128, ch.tr[q * 4 + 2] / 128]; break; } } const h = ch.i(Math.floor(x - nx * .5), Math.floor(z - nz * .5)), vert = h < 0 || ch.sol[h] === 0 || ch.sol[h] === 6; return { x, z, u, nx, nz, bas, large: large ? 1 : 0, tr: tr ?? [1, 1, 1], connu: !!tr, vert }; });
    for (let i = 1; i < col.length; i++) if (!col[i].connu && col[i - 1].connu) { col[i].tr = col[i - 1].tr; col[i].connu = true; } for (let i = col.length - 2; i >= 0; i--) if (!col[i].connu && col[i + 1].connu) { col[i].tr = col[i + 1].tr; col[i].connu = true; } for (let t = 0; t < 2; t++) { const o = col.map(c => c.tr); for (let i = 1; i + 1 < col.length; i++) col[i].tr = [0, 1, 2].map(q => (o[i - 1][q] + 2 * o[i][q] + o[i + 1][q]) / 4); }
    for (let t = 0; t < 2; t++) for (let i = 1; i + 1 < col.length; i++) col[i].large = (col[i - 1].large + col[i].large * 2 + col[i + 1].large) / 4;
    // rangs serrés près du bord, là où le regard s'arrête, plus larges au-dessous : une grande paroi pèse trois fois moins
    const H_ = Math.max(.5, k - Math.min(...col.map(c => c.bas))), R_ = [0]; while (R_[R_.length - 1] < H_ - .01) { const y = R_[R_.length - 1]; R_.push(Math.min(H_, y + (y < 1.9 ? .28 : .62))); } if (H_ - R_[R_.length - 2] < .15 && R_.length > 3) R_.splice(R_.length - 2, 1);
    const N_ = R_.length - 1, G = col.map(c => { const h = k * NIV + ch.relief(c.x, c.z), b_ = c.bas * NIV + ch.relief(c.x + c.nx * .5, c.z + c.nz * .5) - .25 + (ch.pentes.length ? ch.pente(c.x + c.nx * .5, c.z + c.nz * .5, c.bas) : 0), b = Math.min(b_, h - .05); c.nul = h - b_ < .55; return Array.from({ length: N_ + 1 }, (_, r) => { const t = R_[r] / H_, y = h + (b - h) * t, H = h - y, e = hr(Math.abs(c.nz) > Math.abs(c.nx) * 1.02 ? c.x : c.z, -y), o = -.03 + (c.large ? .34 * c.large : 0) * Math.min(2.2, H / 2) ** 1.15 + .07 * Math.min(1, H / 2) + (e - .42) * (.10 + .24 * c.large) * pas(0, .35, H) + .06 * c.large * Math.sin(H * 3.3 + bruit(c.x * .8, c.z * .8, 3) * 6); return [c.x + c.nx * o, y, c.z + c.nz * o, t, H]; }); });
    const I = G.map((g, i) => g.map((p, r) => { const c = col[i], a = G[Math.max(0, i - 1)][r], b = G[Math.min(G.length - 1, i + 1)][r], u = g[Math.max(0, r - 1)], d = g[Math.min(N_, r + 1)]; const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - u[0], d[1] - u[1], d[2] - u[2]]; let nn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const s = Math.sign(nn[0] * c.nx + nn[2] * c.nz) || 1, L = Math.hypot(...nn) * s || 1; nn = nn.map(v => v / L);
      const m = [nn[0] * .8 + c.nx * .2, nn[1] * .8 + .04, nn[2] * .8 + c.nz * .2], q = Math.hypot(...m); return roche.pousser({ position: p, normal: m.map(v => v / q), aA: [(1 - .45 * pas(.55, 1, p[3])) * (.72 + .28 * pas(0, .5, p[4])), 5, p[3], c.vert ? 1 : .15], aN: [c.nx, c.nz], aT: c.tr }); }));
    for (let i = 0; i + 1 < I.length; i++) for (let r = 0; r < N_; r++) roche.i.push(I[i][r], I[i][r + 1], I[i + 1][r], I[i + 1][r], I[i][r + 1], I[i + 1][r + 1]);
    const FR = col.map(c => { if (!c.vert || c.nul || ch.rampes.some(r => c.x > r.x - .05 && c.x < r.x + r.l + .05 && Math.abs(c.z - (r.sens === 's' ? r.z : r.z + r.p)) < .4)) return null; const y = k * NIV + ch.relief(c.x, c.z), v = (o, dy, t) => frange.pousser({ position: [c.x + c.nx * o, y + dy, c.z + c.nz * o], normal: [c.nx * .5, .8, c.nz * .5], uv: [c.u * .5, t] }); return [v(-.16, .025, 0), v(.07, .035, .16), v(.19 + .06 * c.large, -.52, .78)]; });
    for (let i = 0; i + 1 < FR.length; i++) if (FR[i] && FR[i + 1]) for (let r = 0; r < 2; r++) frange.i.push(FR[i][r], FR[i + 1][r], FR[i][r + 1], FR[i + 1][r], FR[i + 1][r + 1], FR[i][r + 1]);
  }
}
