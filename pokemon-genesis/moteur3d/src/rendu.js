// Rendu commun, tout en pixels (D52) : une seule grille, matières de 16 points par case lues au plus proche, ombres franches, lumière par paliers.
import * as T from 'three'; import { png } from './degonfler.js';
export const NL = 12;                                   // lampes prises en compte à la fois
const vide = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); vide.needsUpdate = true;
export const U = {
  uTemps: { value: 0 }, uSoleil: { value: new T.Vector3(.4, .8, .5) }, uLum: { value: new T.Vector3(3, 2.8, 2.4) }, uAmbH: { value: new T.Vector3(.5, .6, .8) }, uAmbB: { value: new T.Vector3(.3, .3, .25) },
  uOmbre: { value: null }, uOmbreMat: { value: new T.Matrix4() }, uOmbreP: { value: new T.Vector4(1 / 2048, 1, .0012, 1) }, uBruitT: { value: vide }, uSols: { value: null }, uGrille: { value: new T.Vector4(320, 180, 1, 0) }, // largeur et hauteur de l'image en pixels, part du calage « un point d'image = un pixel »
  uBrume: { value: new T.Vector3(.6, .75, .9) }, uZenith: { value: new T.Vector3(.3, .6, .9) }, uBrumeP: { value: new T.Vector4(26, .012, .12, .5) }, uLampe: { value: Array.from({ length: NL }, () => new T.Vector4()) }, uLampeC: { value: Array.from({ length: NL }, () => new T.Vector3()) }, uNL: { value: 0 },
  uNuit: { value: 0 }, uHumide: { value: 0 }, uNuages: { value: .5 }, uVent: { value: new T.Vector3(.8, .3, 1) }, uPassant: { value: Array.from({ length: 8 }, () => new T.Vector4(0, -99, 0, 0)) }, uOeil: { value: new T.Vector3() }, uNeige: { value: 0 }, uTrou: { value: new T.Vector4(0, 0, 0, 0) }, uTrouY: { value: 0 },
};
const COMMUN = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DArray; precision highp sampler2DShadow;
#define NL ${NL}
uniform float uTemps, uNuit, uHumide, uNuages, uNeige; uniform vec3 uSoleil, uLum, uAmbH, uAmbB, uBrume, uZenith, uVent, uOeil; uniform vec4 uBrumeP, uOmbreP, uGrille; uniform mat4 uOmbreMat; uniform sampler2D uBruitT;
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
// image dressée : posée au pied, ses points tombent exactement sur les pixels de l'écran ; o : décalage en points depuis le pied
vec4 dresser(vec3 pied, vec2 o, float recul){
  vec4 a = projectionMatrix*viewMatrix*vec4(pied, 1.), h = projectionMatrix*viewMatrix*vec4(pied+vec3(0., o.y/16., 0.), 1.); float e = mix(projectionMatrix[0][0]*uGrille.x/(32.*a.w), 1., uGrille.z);
  vec2 s = (a.xy/a.w*.5+.5)*uGrille.xy; s = mix(s, floor(s+.5), uGrille.z)+o*e; float w = max(.02, h.w); return vec4((s/uGrille.xy*2.-1.)*a.w, (h.z/w+projectionMatrix[3][2]*(1./max(.02, w-recul)-1./w))*a.w, a.w);
}
vec3 droite(){ return normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0])); }
`;
const PIXEL = COMMUN + /* glsl */`
uniform sampler2DShadow uOmbre; uniform sampler2DArray uSols; uniform vec4 uLampe[NL]; uniform vec3 uLampeC[NL]; uniform int uNL;
uniform vec4 uTrou; uniform float uTrouY; layout(location = 0) out vec4 sortie;
void trouer(vec3 p){ // tamis autour du joueur dans ce qui le cache
  if(uTrou.w <= 0. || p.y < uTrouY+.95) return; float d = uTrou.z-length(p-uOeil); if(d < 0.) return; float k = (1.-smoothstep(.55, 1., length((gl_FragCoord.xy-uTrou.xy)/uTrou.w)))*smoothstep(0., .8, d)*.94; ivec2 q = ivec2(gl_FragCoord.xy) & 3; int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); if(k > (float(m[q.y*4+q.x])+.5)/16.) discard; }
vec3 lin(vec3 c){ return c*(c*(c*.305306+.682171)+.012523); }
vec2 net(vec2 uv, vec2 t){ return (floor(uv*t)+.5)/t; } // point d'image le plus proche
vec3 couche(vec2 uv, float c){ return lin(textureGrad(uSols, vec3(uv, c), dFdx(uv), dFdy(uv)).rgb); }
vec3 grain(vec3 p, vec3 n){ return (floor((p+n*.02)*16.)+.5)/16.; } // la lumière et les ombres suivent les pixels des matières
float ombre(vec3 p, vec3 n){ // bord franc, en marches de pixels
  float nl = clamp(dot(n, uSoleil), 0., 1.); vec3 c = (uOmbreMat*vec4(grain(p, n)+n*(.05+.05*(1.-nl)), 1.)).xyz*.5+.5; vec2 b = abs(c.xy-.5)*2.; if(max(b.x, b.y) > .98 || c.z > 1.) return 1.;
  c.z -= uOmbreP.z*(1.+1.5*(1.-nl)); return mix(1., step(.5, texture(uOmbre, c)), uOmbreP.y);
}
float nuages(vec3 p){ vec2 q = (floor(p.xz*16.)+.5)/16.-uSoleil.xz/max(.25, uSoleil.y)*p.y; float n = texture(uBruitT, q*.0085+uTemps*vec2(.0021, .0009)).r*.65+texture(uBruitT, q*.021-uTemps*vec2(.0012, -.0018)).g*.35; return 1.-uNuages*step(.56, n); }
float trame(ivec2 q){ return (float(((q.x^q.y)&1)*2+(q.y&1))+.5)/4.; } // trame 2 × 2
vec3 nuancer(vec3 t, ivec2 q){ return floor(t*9.+trame(q))/9.; } // teinte d'un sol : des paliers tramés, jamais de fondu
float paliers(float v, float n){ return floor(v*n+.5)/n; }
vec3 lampes(vec3 p, vec3 n, float enveloppe){ vec3 s = vec3(0.); for(int i = 0; i < NL; i++){ if(i >= uNL) break; vec3 v = uLampe[i].xyz-p; float d2 = dot(v, v), r = uLampe[i].w, a = paliers(max(0., 1.-d2/(r*r)), 5.); s += uLampeC[i]*a*a*max(0., (dot(n, v)/sqrt(d2+.01)+enveloppe)/(1.+enveloppe))/(1.+d2*.35); } return s; }
// enveloppe : part de lumière qui contourne la forme (feuillages, personnages)
// la lumière d'une surface au soleil vaut « 1 » en plein midi : les couleurs dessinées sont celles que l'on voit
vec3 recevoir(vec3 a, vec3 q, vec3 n, vec3 p, float ao, float enveloppe, float traverse){
  float d = dot(n, uSoleil), o = ombre(p, n)*nuages(p); vec3 l = uLum*paliers(max(0., (d+enveloppe)/(1.+enveloppe)), 6.)*o; l += uLum*traverse*max(0., -d)*.6*o;
  float k = paliers(ao, 4.); l += mix(uAmbB, uAmbH, paliers(n.y*.5+.5, 4.))*k; return q*l+a*lampes(grain(p, n), n, enveloppe)*mix(1., k, .5);
}
vec3 eclairer(vec3 a, vec3 n, vec3 p, float ao, float enveloppe, float traverse){ float y = dot(a, vec3(.2126, .7152, .0722)); return recevoir(a, mix(a, vec3(y)*vec3(.92, 1., 1.10), .25*uNuit), n, p, ao, enveloppe, traverse); }
vec3 eclairerVif(vec3 a, vec3 n, vec3 p, float ao, float enveloppe, float traverse){ return recevoir(a, a*(1.+.35*uNuit), n, p, ao, enveloppe, traverse); } // personnages : toujours lisibles, même la nuit
vec3 brumer(vec3 c, vec3 p){ vec3 v = p-uOeil; float d = length(v); v /= d; float f = 1.-exp(-max(0., d-uBrumeP.x)*uBrumeP.y); f = max(f, (1.-exp(-max(0., d-uBrumeP.x*.6)*uBrumeP.y*2.))*smoothstep(1.2, -1.2, p.y)*uBrumeP.z); vec3 t = uBrume; return mix(c, t, paliers(clamp(f, 0., 1.), 8.)); }
`;
export function materiau({ sommet, pixel, uniformes = {}, ...o }) {
  return new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: SOMMET + sommet, fragmentShader: PIXEL + pixel, uniforms: { ...U, ...uniformes }, ...o });
}
// ---- textures ----
export const pixels = png; // octets du PNG → { width, height, data } : décodé ici, sans passer par le navigateur (images interdites, pixels brouillés par l'anti-pistage)
export function pile(im, n) { // image en colonne -> tableau de textures raccordables
  const h = im.height / n, t = new T.DataArrayTexture(new Uint8Array(im.data.buffer), im.width, h, n); t.format = T.RGBAFormat; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.NearestMipmapNearestFilter; t.magFilter = T.NearestFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
export function atlas(im) { const t = new T.DataTexture(new Uint8Array(im.data.buffer), im.width, im.height, T.RGBAFormat); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; }
// bruit raccordable 256², quatre canaux
export function bruit256() {
  let s = 12345; const al = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, N = 256, d = new Uint8Array(N * N * 4), L = x => x * x * (3 - 2 * x);
  for (let c = 0; c < 4; c++) { const o = new Float32Array(N * N); let k = 0; for (const [p, w] of [[64, 1], [32, .5], [16, .25], [8, .125]]) { const n = N / p, g = Float32Array.from({ length: n * n }, al); k += w; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y / p | 0, j = x / p | 0, fy = L(y / p - i), fx = L(x / p - j), a = (u, v) => g[(u % n) * n + v % n]; o[y * N + x] += w * ((a(i, j) * (1 - fx) + a(i, j + 1) * fx) * (1 - fy) + (a(i + 1, j) * (1 - fx) + a(i + 1, j + 1) * fx) * fy); } } for (let i = 0; i < N * N; i++) d[i * 4 + c] = Math.max(0, Math.min(255, ((o[i] / k - .5) * 1.7 + .5) * 255)); }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
// ---- carte d'ombres : seconde scène où chaque objet a son double ----
export class Ombres {
  constructor(taille = 2048) { this.scene = new T.Scene(); this.cam = new T.OrthographicCamera(-20, 20, 20, -20, 1, 120); this.regler(taille); }
  regler(taille) { this.taille = taille; this.rt?.dispose(); const p = new T.DepthTexture(taille, taille, T.UnsignedIntType); p.compareFunction = T.LessEqualCompare; p.minFilter = p.magFilter = T.NearestFilter; this.rt = new T.WebGLRenderTarget(taille, taille, { depthTexture: p, depthBuffer: true }); U.uOmbre.value = p; }
  cadrer(centre, rayon) { // accrochage aux texels : pas de scintillement quand la caméra avance
    const c = this.cam, s = U.uSoleil.value; c.left = c.bottom = -rayon; c.right = c.top = rayon; c.near = 1; c.far = 110; c.position.copy(centre).addScaledVector(s, 55); c.up.set(0, 1, 0); c.lookAt(centre); c.updateMatrixWorld();
    const p = centre.clone().applyMatrix4(c.matrixWorldInverse), t = 2 * rayon / this.taille, m = new T.Vector3((Math.round(p.x / t) * t - p.x), (Math.round(p.y / t) * t - p.y), 0);
    const o = new T.Vector3(0, 0, 0).applyMatrix4(c.matrixWorldInverse), dx = o.x - Math.round(o.x / t) * t, dy = o.y - Math.round(o.y / t) * t; m.set(dx, dy, 0).applyQuaternion(c.quaternion); c.position.add(m); c.updateMatrixWorld(); c.updateProjectionMatrix();
    U.uOmbreMat.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); U.uOmbreP.value.x = 1 / this.taille; U.uOmbreP.value.z = .09 / 109;
  }
  dessiner(r) { r.setRenderTarget(this.rt); r.clear(true, true, false); r.render(this.scene, this.cam); r.setRenderTarget(null); }
}
