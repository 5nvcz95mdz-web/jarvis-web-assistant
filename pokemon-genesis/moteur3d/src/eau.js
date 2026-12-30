// Mers, lacs, rivières, cascades.
import * as T from 'three';
import { materiau } from './rendu.js';
import { MER, LAC, NIV, EAU, bruit, borne } from './champ.js';
import { TR, Tampon } from './terrain.js';
export const UE = { uReflet: { value: null }, uRefletF: { value: 0 }, uEcran: { value: new T.Vector2(1, 1) }, uRefletY: { value: -.34 } };
export const matEau = () => materiau({ uniformes: UE, transparent: true, depthWrite: false,
  sommet: /* glsl */`in vec4 aE; in vec2 aF; out vec3 vP; out vec4 vE; out vec2 vF; void main(){ vP = position; vP.y += sin(uTemps*.9+position.x*.35+position.z*.21)*.022*smoothstep(.2, 2.5, aE.x)*(1.-aE.z); vE = aE; vF = aF; gl_Position = projectionMatrix*viewMatrix*vec4(vP, 1.); }`,
  pixel: /* glsl */`
uniform sampler2D uReflet; uniform float uRefletF, uRefletY; uniform vec2 uEcran; in vec3 vP; in vec4 vE; in vec2 vF;
float onde(vec2 p, vec2 f){ float t = uTemps; float a = texture(uBruitT, (p-f*t*.9)*.11+vec2(.011, .006)*t*.8).r, b = texture(uBruitT, (p-f*t*1.2)*.19-vec2(.009, -.012)*t*.8).g; return a+b; }
void main(){ vec2 p = vP.xz, q = (floor(p*24.)+.5)/24.; float cours = length(vF); vec2 fl = vF; float h = onde(p, fl), hx = onde(p+vec2(.12, 0.), fl), hz = onde(p+vec2(0., .12), fl); vec3 n = normalize(vec3((h-hx)*1.5, 1., (h-hz)*1.5));
  vec3 v = normalize(uOeil-vP); float prof = max(0., vE.y), rive = vE.x, f = .07+.75*pow(1.-max(0., dot(n, v)), 2.6);
  vec3 peu = lin(vec3(.30, .74, .72)), loin = lin(vec3(.07, .34, .60)), doux = lin(vec3(.08, .41, .54)); float k = 1.-exp(-prof*1.25); vec3 c = mix(peu, mix(loin, doux, vE.z), k); float al = max(mix(.24, .94, 1.-exp(-prof*1.7)), smoothstep(.9, 1.35, prof));
  // rides en pixels
  float hq = onde(q, fl)*.5, tr = texture(uBruitT, vec2(q.x*.055, q.y*.20)+(cours > .05 ? -normalize(vF+1e-4).yx*0. : vec2(0.))-vF*uTemps*vec2(.05, .20)+vec2(uTemps*.006, 0.)).b; float ligne = smoothstep(.028, .0, abs(hq-.5-.05*sin(uTemps*.35)))*smoothstep(.50, .60, tr); c = mix(c, peu*1.35+.05, ligne*.50*mix(1., .8, k)); 
  if(cours > .05){ vec2 d = normalize(vF); vec2 w = vec2(dot(q, vec2(-d.y, d.x)), dot(q, d)); float s = texture(uBruitT, vec2(w.x*.42, w.y*.06-uTemps*cours*.10)).a; float ec = smoothstep(.66, .74, s); c = mix(c, vec3(.75, .93, .95), ec*.55*min(1., cours)); al = max(al, ec*.5); }
  float o = ombre(vP, vec3(0., 1., 0.))*nuages(vP); vec3 l = c*(uLum*max(0., uSoleil.y*.85+.15)*mix(.45, 1., o)+uAmbH+lampes(vP, n, .5)*.6);
  vec3 r = reflect(-v, n); vec3 ciel = mix(uBrume, uAmbH*1.9, smoothstep(0., .7, r.y)); vec2 e = gl_FragCoord.xy/uEcran; if(uRefletF > 0. && abs(vP.y-uRefletY) < .25){ vec4 im = texture(uReflet, vec2(e.x+n.x*.045, e.y+n.z*.06)); ciel = mix(ciel, im.rgb, im.a*uRefletF); f = mix(f, min(1., f+.16), im.a*uRefletF); }
  l = mix(l, ciel, f); vec3 hv = normalize(v+uSoleil); float sp = pow(max(0., dot(normalize(vec3((h-hx)*3.4, 1., (h-hz)*3.4)), hv)), 220.); l += uLum*sp*1.6*o; float et = step(.985, alea(floor(p*12.)+floor(uTemps*2.+alea(floor(p*12.))*9.))); l += uLum*et*.55*o*smoothstep(.4, .9, dot(hv, vec3(0., 1., 0.)))*ligne;
  // écume
  float br = texture(uBruitT, q*.21+uTemps*.012).r, va = rive*1.55-uTemps*.34+br*1.3; float bande = smoothstep(.80, .90, fract(va))*smoothstep(1.7, .15, rive)*step(.36, br); float lis = smoothstep(.24, .10, rive-(br-.5)*.30-.05*sin(uTemps*1.1+p.x*.7)); float ecu = max(bande*mix(.85, .35, vE.z)*step(cours, .3), lis); ecu = max(ecu, step(.55, vE.w+br*.5-.2)*step(.01, vE.w));
  vec3 blanc = vec3(.93, .98, 1.)*(uLum*.36*mix(.5, 1., o)+uAmbH*.95); l = mix(l, blanc, ecu*.85); al = max(al, ecu*.9); al *= smoothstep(-.42, -.18, rive+.18);
  sortie = vec4(brumer(l, vP), clamp(al+f*.4, 0., 1.)); }` });
export const matCascade = () => materiau({ uniformes: UE, transparent: true, depthWrite: false, side: T.DoubleSide,
  sommet: /* glsl */`in vec2 aC; out vec3 vP, vN; out vec2 vC, vU; void main(){ vP = position; vN = normal; vC = aC; vU = uv; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }`,
  pixel: /* glsl */`in vec3 vP, vN; in vec2 vC, vU; void main(){ vec2 q = (floor(vU*vec2(24.))+.5)/24.; float a = texture(uBruitT, vec2(q.x*.33, q.y*.055-uTemps*.21)).r, b = texture(uBruitT, vec2(q.x*.71+.3, q.y*.10-uTemps*.33)).g; float s = a*.6+b*.4; vec3 c = mix(lin(vec3(.24, .62, .74)), lin(vec3(.62, .90, .94)), smoothstep(.36, .56, s)); c = mix(c, vec3(.95, .99, 1.), smoothstep(.60, .67, s)*.85); float bas = smoothstep(.70, 1., vC.y+(b-.5)*.25); c = mix(c, vec3(1.), bas*.8);
  float bord = smoothstep(0., .06, vC.x+(a-.5)*.05)*smoothstep(1., .94, vC.x-(b-.5)*.05); sortie = vec4(brumer(eclairer(c, normalize(vN), vP, 1., .6, .3), vP), bord*mix(.86, .97, smoothstep(.5, .6, s))); }` });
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
