// Mers, lacs, rivières, cascades.
import * as T from 'three';
import { materiau } from './rendu.js';
import { MER, LAC, NIV, EAU, bruit, borne } from './champ.js';
import { TR, Tampon } from './terrain.js';
const RECALER = /* glsl */`vec2 q = (floor(p*16.)+.5)/16., px = dFdx(p), py = dFdy(p), d = q-p; float det = px.x*py.y-px.y*py.x; det = abs(det) < 1e-9 ? 1e-9 : det; float a = clamp((d.x*py.y-d.y*py.x)/det, -3., 3.), b = clamp((d.y*px.x-d.x*px.y)/det, -3., 3.);`;
export const matEau = () => materiau({
  sommet: /* glsl */`in vec4 aE; in vec2 aF; out vec3 vP; out vec4 vE; out vec2 vF; void main(){ vP = position; vE = aE; vF = aF; gl_Position = projectionMatrix*viewMatrix*vec4(vP, 1.); }`,
  pixel: /* glsl */`in vec3 vP; in vec4 vE; in vec2 vF; const vec3 FONCE = vec3(.265, .365, .775), EAU = vec3(.322, .416, .835), RIDE = vec3(.416, .514, .835), PALE = vec3(.549, .784, .941), BLANC = vec3(.965, .98, .99);
void main(){ // aplat bleu, vaguelettes en rangs qui avancent par saccades, écume sur les bords
  vec2 p = vP.xz; ${RECALER} vec4 e = vE+a*dFdx(vE)+b*dFdy(vE); vec2 f = vF+a*dFdx(vF)+b*dFdy(vF); if(e.x < -.44) discard; ivec2 g = ivec2(floor(p*16.)); float T_ = floor(uTemps*3.); int t = int(T_), tr = ((g.x^g.y)&1); vec3 c = EAU; float cours = length(f);
  if(e.x+float(tr)*.5 > 3.6 && e.z < .5) c = FONCE;
  if(e.y < .34 && e.x > .35) c = tr == 0 ? mix(EAU, PALE, .55) : mix(EAU, PALE, .42);                                    // haut-fond
  if(cours > .25){ bool v = abs(f.y) >= abs(f.x); int s = (v ? f.y : f.x) > 0. ? 1 : -1, u = v ? g.x : g.y, w = (v ? g.y : g.x)-s*t*2; float r = alea(vec2(float(u), floor(float(w+int(alea(vec2(float(u), 3.))*24.))/10.))); if(r > .975) c = BLANC; else if(r > .93) c = PALE; else if(r > .78) c = RIDE; }
  else { int y = g.y&15, k = (g.y>>4)&1; vec2 cel = floor(vec2(float(g.x+k*8-(t>>1)), float(g.y))/16.); int x = (g.x+k*8-(t>>1))&15; float r = alea(cel); int ph = (t+int(r*16.))&15; if(r > .30 && ph < 11){ if(y == 6 && x > 4 && x < 9 || y == 7 && (x > 2 && x < 5 || x > 8 && x < 12)) c = RIDE; if(ph > 3 && ph < 8 && y == 5 && x > 5 && x < 8) c = PALE; } if(((g.x+g.y*2)&31) < 3 && (g.y&3) == 0 && r < .55) c = mix(c, RIDE, .7); }
  float br = float((t>>1)&3), bat = br < 2. ? br : br == 2. ? 1. : 0., dent = (texture(uBruitT, q*.21).r-.5)*.16; // l'écume va et vient d'un pixel
  if(e.x < -.14+bat*.0625+dent*.6) c = BLANC; else if(e.x < .02+bat*.0625+dent) c = PALE; else if(e.x < .10+bat*.0625+dent) c = RIDE;
  if(e.w > .02 && alea(vec2(g)+T_) < e.w*1.1) c = e.w > .4 ? BLANC : PALE;
  float et = step(.9985, alea(vec2(g)+floor(uTemps*1.5)))*(1.-uNuit); c = lin(c); c = mix(c, vec3(dot(c, vec3(.2126, .7152, .0722)))*vec3(.8, 1., 1.2), .55*uNuit); vec3 l = c*(uLum*paliers(uSoleil.y, 6.)*ombre(vP, vec3(0., 1., 0.))*nuages(vP)+uAmbH)+c*lampes(grain(vP, vec3(0.)), vec3(0., 1., 0.), .5)*.8; l = mix(l, vec3(1.)*(uLum*.7+uAmbH), et);
  if(uHumide > .1){ vec2 h = floor(p*2.); vec2 o = (fract(p*2.)-.5)*8.; float z = fract(uTemps*1.3+alea(h)*7.); if(alea(h+floor(uTemps*1.3+alea(h)*7.)) < uHumide*.45 && abs(floor(length(o)+.5)-floor(1.+z*3.)) < .5) l = mix(l, PALE*(uLum*.7+uAmbH), .7); }
  sortie = vec4(brumer(l, vP), 0.); }` });
export const matCascade = () => materiau({ side: T.DoubleSide,
  sommet: /* glsl */`in vec2 aC; out vec3 vP, vN; out vec2 vC, vU; void main(){ vP = position; vN = normal; vC = aC; vU = uv; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }`,
  pixel: /* glsl */`in vec3 vP, vN; in vec2 vC, vU; void main(){ ivec2 g = ivec2(floor(vU*16.)); float t = floor(uTemps*9.), u = float(g.x), r = alea(vec2(u, 7.)), s = alea(vec2(u, floor((float(g.y)-t*(2.+floor(r*2.))+r*40.)/(9.+floor(r*7.))))); vec3 c = s > .62 ? vec3(.965, .98, .99) : s > .30 ? vec3(.549, .784, .941) : vec3(.416, .624, .90); if(vC.y > .84+.10*alea(vec2(u, floor(t*.5)))) c = vec3(.965, .98, .99); if(vC.x < .012 || vC.x > .988) c = vec3(.965, .98, .99);
  sortie = vec4(brumer(eclairer(lin(c), normalize(vec3(vN.x, abs(vN.y)+.4, vN.z)), vP, 1., .6, .3), vP), 0.); }` });
// flux : direction du courant par case, calculée une fois pour toutes
export function courant(ch, x0, z0, l, h, sources) {
  const d = ch.distSource ||= new Float32Array(ch.l * ch.h).fill(-1), f = []; for (const [x, z] of sources) { const i = ch.i(x, z); if (i >= 0) { d[i] = 0; f.push(i); } }
  for (let a = 0; a < f.length; a++) { const i = f[a]; for (const q of [1, -1, ch.l, -ch.l]) { const j = i + q; if (ch.sol[j] === LAC && d[j] < 0) { d[j] = d[i] + 1; f.push(j); } } }
}
function flux(ch, x, z) { const d = ch.distSource; if (!d) return [0, 0]; const i = ch.i(Math.floor(x), Math.floor(z)); if (i < 0 || d[i] < 0) return [0, 0]; const v = j => d[j] < 0 ? d[i] : d[j]; let a = (v(i + 1) - v(i - 1)) / 2, b = (v(i + ch.l) - v(i - ch.l)) / 2; const n = Math.hypot(a, b) || 1, r = ch.sd[i], m = Math.max(ch.sd[i - 1], ch.sd[i + 1], ch.sd[i - ch.l], ch.sd[i + ch.l], r), k = borne((3.4 - m) / 1.6, 0, 1); return [a / n * k, b / n * k]; }
export function tronconEau(ch, tx, tz, chutes = []) {
  const x0 = tx * TR, z0 = tz * TR, t = new Tampon({ position: 3, aE: 4, aF: 2 }), niv = new Set(); let calme = true;
  for (let z = z0 - 1; z <= z0 + TR; z++) for (let x = x0 - 1; x <= x0 + TR; x++) { const i = ch.i(x, z); if (i < 0) { niv.add(0); continue; } if (ch.sol[i] === MER || ch.sol[i] === LAC) { niv.add(ch.niv[i]); if (ch.sd[i] < 5) calme = false; } }
  for (const k of niv) {
    const pl = calme && k === 0 ? 1 : 4, s = 1 / pl, n = TR * pl, m = new Map();
    const som = (i, j) => { const c = j * (n + 1) + i; let v = m.get(c); if (v !== undefined) return v; const x = x0 + i * s, z = z0 + j * s, d = calme && k === 0 ? 6 : ch.rive(x, z), y = k * NIV + EAU, doux = ch.part(LAC, x, z), fx = flux(ch, x, z); let e = 0; for (const c of chutes) if (c.niv === k) { const dx = Math.max(c.x - x, 0, x - c.x - c.l), dz = z - c.z; if (dz > -.6 && dz < 1.9) e = Math.max(e, 1 - Math.hypot(dx * 1.2, Math.max(0, dz)) / 1.7); } v = t.pousser({ position: [x, y, z], aE: [d, Math.max(0, y - k * NIV - ch.relief(x, z)), doux > .3 ? 1 : 0, Math.max(0, e)], aF: fx }); m.set(c, v); return v; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * s, z = z0 + (j + .5) * s; if (!(calme && k === 0)) { if (ch.rive(x, z) < -.75) continue; let ok = false; for (let a = -1; a < 2 && !ok; a++) for (let b = -1; b < 2; b++) { const q = ch.i(Math.floor(x) + a, Math.floor(z) + b); if (q >= 0 && (ch.sol[q] === MER || ch.sol[q] === LAC) && ch.niv[q] === k) { ok = true; break; } } if (!ok) continue; if (k && ch.auNiveau(k, x, z) < .47) continue; if (ch.auNiveau(k + 1, x, z) > .75) continue; } const a = som(i, j), b = som(i, j + 1), c = som(i + 1, j + 1), d = som(i + 1, j); t.i.push(a, b, c, a, c, d); }
  }
  return t.geometrie();
}
export function cascade(x, z, l, haut, bas) { // nappe qui bascule par-dessus le bord
  const g = new Tampon({ position: 3, normal: 3, uv: 2, aC: 2 }), H = haut - bas, C = [[-.55, .0], [-.2, .0], [.10, -.05], [.32, -.22], [.46, -.55], [.55, -1.1], [.62, -1.6], [.70, -H - .06]]; const n = l * 4; let s = 0;
  C.forEach(([dz, dy], j) => { if (j) s += Math.hypot(dz - C[j - 1][0], dy - C[j - 1][1]); const a = C[Math.max(0, j - 1)], b = C[Math.min(C.length - 1, j + 1)], ty = b[1] - a[1], tz = b[0] - a[0], q = Math.hypot(ty, tz); for (let i = 0; i <= n; i++) { const u = i / n, o = .10 * Math.sin(u * 9 + 1) * Math.min(1, j / 4); g.pousser({ position: [x + u * l, haut + dy + .03, z + dz + o], normal: [0, tz / q, -ty / q], uv: [u * l, s], aC: [u, j / (C.length - 1)] }); } });
  for (let j = 0; j + 1 < C.length; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; g.i.push(a, b, b + 1, a, b + 1, a + 1); } return g.geometrie();
}
