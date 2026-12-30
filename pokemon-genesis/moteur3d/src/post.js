// Passe finale : contours, mosaïque, vague d'oubli, fondu, couleurs ramenées à 32 nuances par canal comme sur la console.
import * as T from 'three';
import { U } from './rendu.js';
import { ETAL } from './ciel.js';
export class Post {
  constructor(r) {
    this.r = r; this.tri = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))); this.tri.frustumCulled = false; this.sc = new T.Scene(); this.sc.add(this.tri); this.cam = new T.Camera(); const v = x => ({ value: x });
    this.u = { a: v(null), uProf: v(null), uCam: v(new T.Vector2(.3, 420)), uTaille: v(new T.Vector2(1, 1)), uTrait: v(1), uMosaique: v(1), uSat: v(1), uFondu: v(0), uFonduC: v(new T.Vector3()), uVoile: v(0), uTemps: U.uTemps, uVague: v(new T.Vector4()) };
    this.tri.material = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: this.u, depthTest: false, depthWrite: false, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: /* glsl */`precision highp float; precision highp sampler2D; layout(location = 0) out vec4 s;
uniform sampler2D a, uProf; uniform vec2 uCam, uTaille; uniform float uTrait, uMosaique, uSat, uFondu, uVoile, uTemps; uniform vec3 uFonduC; uniform vec4 uVague;
float prof(ivec2 p){ float z = texelFetch(uProf, clamp(p, ivec2(0), ivec2(uTaille)-1), 0).r*2.-1.; return 2.*uCam.x*uCam.y/(uCam.y+uCam.x-z*(uCam.y-uCam.x)); }
float paire(ivec2 q, ivec2 d, float z){ float m = prof(q+d)-z, n = prof(q-d)-z; return max(m, n)+min(0., min(m, n)); } // rupture de profondeur : nulle sur un plan incliné
void main(){ vec2 g = floor(gl_FragCoord.xy); g = min((floor(g/uMosaique)+.5)*uMosaique, uTaille-1.); ivec2 q = ivec2(g); vec4 t = texelFetch(a, q, 0); vec3 c = t.rgb;
  if(uTrait > 0. && t.a > .5){ float z = prof(q), e = max(paire(q, ivec2(1, 0), z), paire(q, ivec2(0, 1), z)); if(e > .42 && z < 150.) c *= vec3(.20, .17, .26); }
  float y = dot(c, vec3(.2126, .7152, .0722)); c = max(vec3(0.), mix(vec3(y), c, uSat))*(1.-uVoile); c = pow(min(c, vec3(1.)), vec3(1./2.2)); y = dot(c, vec3(.299, .587, .114));
  if(uVague.z+uVague.w > 0.){ // la vague d'oubli : une ligne traverse l'image et emporte les couleurs, une autre les rend
    float x = g.x+floor(sin(g.y*.045+uTemps*1.7)*5.+sin(g.y*.13-uTemps*3.1)*2.+.5), T0 = float((int(g.x)&1)*2+((int(g.x)^int(g.y))&1))*2.; float u = x+T0, k = step(uVague.x*uTaille.x, u)*(1.-step(uVague.y*uTaille.x, u));
    c = mix(c, floor(vec3(y)*6.+.5)/6.*vec3(1.05, .94, .76)+vec3(.02, .01, 0.), max(k*uVague.z, uVague.w)); vec2 d = abs(vec2(x)-uVague.xy*uTaille.x); vec3 or = vec3(1., .91, .66); float f = min(d.x, d.y); c = mix(c, or, uVague.z*(f < 1.5 ? 1. : f < 4.5 ? .55 : f < 9.5 ? .22 : 0.)); }
  c = mix(c, uFonduC, uFondu); s = vec4(floor(c*31.+.5)/31., 1.); }` });
    this.taille(320, 180);
  }
  taille(w, h) { this.w = w; this.h = h; this.scene?.dispose(); this.scene = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: true, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType), minFilter: T.NearestFilter, magFilter: T.NearestFilter }); this.u.a.value = this.scene.texture; this.u.uProf.value = this.scene.depthTexture; this.u.uTaille.value.set(w, h); }
  finir(cam, { flou = 0, fondu = 0, couleur, cible = null, vague, trait = 1 }) {
    const u = this.u; u.uCam.value.set(cam.near, cam.far); u.uTrait.value = trait; u.uMosaique.value = 1 + Math.round(Math.min(1, flou) * 7); u.uVoile.value = Math.min(1, flou) * .35; u.uSat.value = ETAL.sat; if (vague) u.uVague.value.set(...vague); else u.uVague.value.set(0, 0, 0, 0); if (couleur) u.uFonduC.value.set(...couleur); u.uFondu.value = fondu; this.r.setRenderTarget(cible); this.r.render(this.sc, this.cam);
  }
}
// l'image a peu de pixels : seules changent la finesse des ombres et l'étendue construite autour du joueur
export const QUALITES = { legere: { ombres: 1024, rayon: 1, pas: 3 }, basse: { ombres: 1024, rayon: 2, pas: 2 }, moyenne: { ombres: 2048, rayon: 2 }, haute: { ombres: 2048, rayon: 3 }, ultra: { ombres: 4096, rayon: 3 } };
