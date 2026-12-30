// Rendu commun : uniformes partagés, lumière, ombres, brume, fabrique de matériaux.
import * as T from 'three'; import { png } from './degonfler.js';
export const NL = 12;                                   // lampes prises en compte à la fois
const vide = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); vide.needsUpdate = true;
export const U = {
  uTemps: { value: 0 }, uSoleil: { value: new T.Vector3(.4, .8, .5) }, uLum: { value: new T.Vector3(3, 2.8, 2.4) }, uAmbH: { value: new T.Vector3(.5, .6, .8) }, uAmbB: { value: new T.Vector3(.3, .3, .25) },
  uOmbre: { value: null }, uOmbreMat: { value: new T.Matrix4() }, uOmbreP: { value: new T.Vector4(1 / 2048, 1, .0012, 1) }, uBruitT: { value: vide }, uSols: { value: null }, uReliefs: { value: null },
  uBrume: { value: new T.Vector3(.6, .75, .9) }, uBrumeP: { value: new T.Vector4(26, .012, .12, .5) }, uLampe: { value: Array.from({ length: NL }, () => new T.Vector4()) }, uLampeC: { value: Array.from({ length: NL }, () => new T.Vector3()) }, uNL: { value: 0 },
  uNuit: { value: 0 }, uHumide: { value: 0 }, uNuages: { value: .5 }, uVent: { value: new T.Vector3(.8, .3, 1) }, uPassant: { value: Array.from({ length: 8 }, () => new T.Vector4(0, -99, 0, 0)) }, uOeil: { value: new T.Vector3() }, uHaut: { value: 1.3 }, uNeige: { value: 0 }, uTrou: { value: new T.Vector4(0, 0, 0, 0) }, uTrouY: { value: 0 }, uLeger: { value: 0 }, // 1 : appareil sans accélération, le strict nécessaire par pixel
};
const COMMUN = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DArray; precision highp sampler2DShadow;
#define NL ${NL}
uniform float uTemps, uNuit, uHumide, uNuages, uHaut, uNeige, uLeger; uniform vec3 uSoleil, uLum, uAmbH, uAmbB, uBrume, uVent, uOeil; uniform vec4 uBrumeP, uOmbreP; uniform mat4 uOmbreMat; uniform sampler2D uBruitT;
float alea(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)))*43758.5453); }
float alea3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7)))*43758.5453); }
`;
const SOMMET = COMMUN + /* glsl */`
uniform vec4 uPassant[8];
vec3 souffle(vec3 p, float h, float ph){ // balancement du vent, croissant avec la hauteur
  float t = uTemps*1.5+p.x*.35+p.z*.27+ph*6.28; float r = texture(uBruitT, p.xz*.012-uVent.xy*uTemps*.022).r;
  return vec3(uVent.x, 0., uVent.y)*(sin(t)*.35+sin(t*2.3+1.7)*.15+r*1.5-.35)*h*uVent.z;
}
vec3 ecarter(vec3 p, float h){ // l'herbe s'ouvre au passage des personnages
  vec3 d = vec3(0.); for(int i = 0; i < 8; i++){ vec3 v = p-uPassant[i].xyz; float k = max(0., 1.-length(v.xz)/max(.01, uPassant[i].w))*step(abs(v.y), 1.6); d += vec3(normalize(v.xz+.001)*k, -k*.55).xzy; } return d*h;
}
`;
const PIXEL = COMMUN + /* glsl */`
uniform sampler2DShadow uOmbre; uniform sampler2DArray uSols, uReliefs; uniform vec4 uLampe[NL]; uniform vec3 uLampeC[NL]; uniform int uNL;
uniform vec4 uTrou; uniform float uTrouY; layout(location = 0) out vec4 sortie;
void trouer(vec3 p){ // tamis autour du joueur dans ce qui le cache
  if(uTrou.w <= 0. || p.y < uTrouY+.95) return; float d = uTrou.z-length(p-uOeil); if(d < 0.) return; float k = (1.-smoothstep(.55, 1., length((gl_FragCoord.xy-uTrou.xy)/uTrou.w)))*smoothstep(0., .8, d)*.94; ivec2 q = ivec2(gl_FragCoord.xy) & 3; int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); if(k > (float(m[q.y*4+q.x])+.5)/16.) discard; }
vec3 lin(vec3 c){ return c*(c*(c*.305306+.682171)+.012523); }
// texels nets mais sans crénelage : l'interpolation n'a lieu que sur leur frontière
vec2 net(vec2 uv, vec2 t){ vec2 p = uv*t, f = max(fwidth(p), vec2(1e-5)), i = floor(p+.5); return (i+clamp((p-i)/f, -.5, .5))/t; }
vec4 lireNet(sampler2D s, vec2 uv, vec2 t){ return textureGrad(s, net(uv, t), dFdx(uv), dFdy(uv)); }
vec3 couche(vec2 uv, float c){ return lin(textureGrad(uSols, vec3(net(uv, vec2(128.)), c), dFdx(uv), dFdy(uv)).rgb); }
vec3 bosse(vec2 uv, float c){ if(uLeger > .5) return vec3(0., 0., .8); vec3 r = textureGrad(uReliefs, vec3(net(uv, vec2(128.)), c), dFdx(uv), dFdy(uv)).rgb; return vec3((r.xy-.502)*2., r.z); }
float ombre(vec3 p, vec3 n){
  float nl = clamp(dot(n, uSoleil), 0., 1.); vec3 c = (uOmbreMat*vec4(p+n*(.03+.05*(1.-nl)), 1.)).xyz*.5+.5; vec2 b = abs(c.xy-.5)*2.; float bord = smoothstep(1., .86, max(b.x, b.y)); if(bord <= 0. || c.z > 1.) return 1.;
  c.z -= uOmbreP.z*(1.+1.5*(1.-nl)); if(uLeger > .5) return mix(1., mix(1., texture(uOmbre, c), uOmbreP.y), bord); float a = alea(gl_FragCoord.xy)*6.283, s = 0.; vec2 e = vec2(cos(a), sin(a))*uOmbreP.x*uOmbreP.w; vec2 f = vec2(-e.y, e.x);
  s += texture(uOmbre, c)*2.; s += texture(uOmbre, vec3(c.xy+e, c.z)); s += texture(uOmbre, vec3(c.xy-e, c.z)); s += texture(uOmbre, vec3(c.xy+f, c.z)); s += texture(uOmbre, vec3(c.xy-f, c.z));
  s += texture(uOmbre, vec3(c.xy+(e+f)*1.6, c.z)); s += texture(uOmbre, vec3(c.xy-(e+f)*1.6, c.z)); s += texture(uOmbre, vec3(c.xy+(e-f)*1.6, c.z)); s += texture(uOmbre, vec3(c.xy-(e-f)*1.6, c.z));
  return mix(1., mix(1., s*.1, uOmbreP.y), bord);
}
float nuages(vec3 p){ vec2 q = p.xz-uSoleil.xz/max(.25, uSoleil.y)*p.y; float n = texture(uBruitT, q*.0085+uTemps*vec2(.0021, .0009)).r*.65+texture(uBruitT, q*.021-uTemps*vec2(.0012, -.0018)).g*.35; return 1.-uNuages*smoothstep(.46, .66, n); }
vec3 lampes(vec3 p, vec3 n, float enveloppe){ vec3 s = vec3(0.); for(int i = 0; i < NL; i++){ if(i >= uNL) break; vec3 v = uLampe[i].xyz-p; float d2 = dot(v, v), r = uLampe[i].w, a = max(0., 1.-d2/(r*r)); s += uLampeC[i]*a*a*max(0., (dot(n, v)/sqrt(d2+.01)+enveloppe)/(1.+enveloppe))/(1.+d2*.35); } return s; }
// enveloppe : part de lumière qui contourne la forme (feuillages, personnages)
// charte (D46) : aucune matière n'est plus claire qu'un crépi au soleil ; la nuit éteint les couleurs loin des lampes
vec3 recevoir(vec3 a, vec3 q, vec3 n, vec3 p, float ao, float enveloppe, float traverse){
  float d = dot(n, uSoleil), o = ombre(p, n)*nuages(p); vec3 l = uLum*max(0., (d+enveloppe)/(1.+enveloppe))*o; l += uLum*traverse*max(0., -d)*.6*o;
  l += mix(uAmbB, uAmbH, n.y*.5+.5)*ao; return q*l+a*lampes(p, n, enveloppe)*mix(1., ao, .5);
}
vec3 eclairer(vec3 a, vec3 n, vec3 p, float ao, float enveloppe, float traverse){ float y = dot(a, vec3(.2126, .7152, .0722)), k = 1.+max(0., y-.42)*.7; a /= k; return recevoir(a, mix(a, vec3(y/k)*vec3(.92, 1., 1.10), .5*uNuit), n, p, ao, enveloppe, traverse); }
vec3 eclairerVif(vec3 a, vec3 n, vec3 p, float ao, float enveloppe, float traverse){ return recevoir(a, a*(1.+.45*uNuit), n, p, ao, enveloppe, traverse); } // personnages : toujours lisibles, même la nuit
vec3 brumer(vec3 c, vec3 p){ vec3 v = p-uOeil; float d = length(v); v /= d; float f = 1.-exp(-max(0., d-uBrumeP.x)*uBrumeP.y); f = max(f, (1.-exp(-max(0., d-uBrumeP.x*.6)*uBrumeP.y*2.))*smoothstep(1.2, -1.2, p.y)*uBrumeP.z); vec3 t = uBrume+uLum*pow(max(0., dot(v, uSoleil)), 6.)*uBrumeP.w*.16; return mix(c, t, clamp(f, 0., 1.)); }
`;
export function materiau({ sommet, pixel, uniformes = {}, ...o }) {
  return new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: SOMMET + sommet, fragmentShader: PIXEL + pixel, uniforms: { ...U, ...uniformes }, ...o });
}
// ---- textures ----
export const pixels = png; // octets du PNG → { width, height, data } : décodé ici, sans passer par le navigateur (images interdites, pixels brouillés par l'anti-pistage)
export function pile(im, n) { // image en colonne -> tableau de textures raccordables
  const h = im.height / n, t = new T.DataArrayTexture(new Uint8Array(im.data.buffer), im.width, h, n); t.format = T.RGBAFormat; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
export function atlas(im) { const t = new T.DataTexture(new Uint8Array(im.data.buffer), im.width, im.height, T.RGBAFormat); t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }
// bruit raccordable 256², quatre canaux
export function bruit256() {
  let s = 12345; const al = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, N = 256, d = new Uint8Array(N * N * 4), L = x => x * x * (3 - 2 * x);
  for (let c = 0; c < 4; c++) { const o = new Float32Array(N * N); let k = 0; for (const [p, w] of [[64, 1], [32, .5], [16, .25], [8, .125]]) { const n = N / p, g = Float32Array.from({ length: n * n }, al); k += w; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y / p | 0, j = x / p | 0, fy = L(y / p - i), fx = L(x / p - j), a = (u, v) => g[(u % n) * n + v % n]; o[y * N + x] += w * ((a(i, j) * (1 - fx) + a(i, j + 1) * fx) * (1 - fy) + (a(i + 1, j) * (1 - fx) + a(i + 1, j + 1) * fx) * fy); } } for (let i = 0; i < N * N; i++) d[i * 4 + c] = Math.max(0, Math.min(255, ((o[i] / k - .5) * 1.7 + .5) * 255)); }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
// ---- carte d'ombres : seconde scène où chaque objet a son double ----
export class Ombres {
  constructor(taille = 2048) { this.scene = new T.Scene(); this.cam = new T.OrthographicCamera(-20, 20, 20, -20, 1, 120); this.regler(taille); }
  regler(taille) { this.taille = taille; this.rt?.dispose(); const p = new T.DepthTexture(taille, taille, T.UnsignedIntType); p.compareFunction = T.LessEqualCompare; p.minFilter = p.magFilter = T.LinearFilter; this.rt = new T.WebGLRenderTarget(taille, taille, { depthTexture: p, depthBuffer: true }); U.uOmbre.value = p; }
  cadrer(centre, rayon) { // accrochage aux texels : pas de scintillement quand la caméra avance
    const c = this.cam, s = U.uSoleil.value; c.left = c.bottom = -rayon; c.right = c.top = rayon; c.near = 1; c.far = 110; c.position.copy(centre).addScaledVector(s, 55); c.up.set(0, 1, 0); c.lookAt(centre); c.updateMatrixWorld();
    const p = centre.clone().applyMatrix4(c.matrixWorldInverse), t = 2 * rayon / this.taille, m = new T.Vector3((Math.round(p.x / t) * t - p.x), (Math.round(p.y / t) * t - p.y), 0);
    const o = new T.Vector3(0, 0, 0).applyMatrix4(c.matrixWorldInverse), dx = o.x - Math.round(o.x / t) * t, dy = o.y - Math.round(o.y / t) * t; m.set(dx, dy, 0).applyQuaternion(c.quaternion); c.position.add(m); c.updateMatrixWorld(); c.updateProjectionMatrix();
    U.uOmbreMat.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); U.uOmbreP.value.x = 1 / this.taille; U.uOmbreP.value.z = .09 / 109; U.uOmbreP.value.w = Math.max(1, this.taille / rayon * .022);
  }
  dessiner(r) { r.setRenderTarget(this.rt); r.clear(true, true, false); r.render(this.scene, this.cam); r.setRenderTarget(null); }
}
