// Végétation : images en pixels dressées face à la caméra, une par plante, balancées point par point.
import * as T from 'three';
import { materiau } from './rendu.js';
import { alea } from './champ.js';
import { D } from './dessins.js';
export const ESP = { chene: 0, sapin: 1, cerisier: 2, herbe: 3, haute: 4, erable: 5, buisson: 6, seche: 7, givre: 8, cendre: 9, palmier: 10 };
const NOMS = Object.keys(ESP), FLEURS_ = ['blanc', 'jaune', 'rose', 'bleu', 'mauve', 'rouge', 'orange', 'azur'], LIGNES = [...NOMS, ...FLEURS_.map(f => 'f_' + f)], NP = LIGNES.length, [PL, PH] = D.planche;
export const UP = { uPlantes: { value: null }, uPalettes: { value: null } };
export function palettes() { const d = new Uint8Array(16 * NP * 4); LIGNES.forEach((n, j) => D.palettes[n].split(' ').forEach((h, i) => { for (let k = 0; k < 3; k++) d[(j * 16 + i) * 4 + k] = parseInt(h.slice(k * 2, k * 2 + 2), 16); d[(j * 16 + i) * 4 + 3] = 255; })); const t = new T.DataTexture(d, 16, NP, T.RGBAFormat); t.needsUpdate = true; return t; }
// aP : pied, souplesse ; aR : place dans la planche (points) ; aD : palette, phase, genre (0 fixe, 1 souple, 2 s'ouvre au passage), hauteur du pied dans l'image
const ATT = /* glsl */`in vec4 aP, aR, aD; out vec2 vU; flat out vec4 vB; flat out float vE;`;
const LIRE = /* glsl */`uniform sampler2D uPlantes; in vec2 vU; flat in vec4 vB; flat in float vE; int point(){ ivec2 q = ivec2(floor(vU)); if(q.x < 0 || q.y < 0 || q.x >= int(vB.z) || q.y >= int(vB.w)) return 0; return int(texelFetch(uPlantes, ivec2(vB.xy)+q, 0).r*15.94+.5); }`;
export const matPlante = () => materiau({ uniformes: UP, side: T.DoubleSide, sommet: /* glsl */`${ATT} out vec3 vP; flat out vec3 vQ; flat out vec4 vV;
void main(){ vec2 c = position.xy+vec2(.5, 0.); vec3 d = droite(); vec2 o = vec2((c.x-.5)*aR.z, c.y*aR.w-aD.w); vec3 s = souffle(aP.xyz, 1., aD.y); float v = dot(s, d)*aP.w*16.; if(aD.z > 1.5) v += dot(ecarter(aP.xyz, 1.), d)*7.; // le haut de la plante glisse d'un point ou deux
  vU = vec2(c.x*aR.z, (1.-c.y)*aR.w); vB = aR; vE = aD.x; vQ = aP.xyz; vV = vec4(clamp(v, -3., 3.), aR.w, 0., 0.); vP = aP.xyz+d*o.x/16.+vec3(0., max(0., o.y)/16., 0.); gl_Position = dresser(aP.xyz, o, 0.); }`, pixel: /* glsl */`uniform sampler2D uPalettes; in vec3 vP; flat in vec3 vQ; flat in vec4 vV; ${LIRE.replace('floor(vU)', 'floor(vU-vec2(floor(vV.x*clamp(1.-vU.y/vV.y, 0., 1.)+.5), 0.))')}
void main(){ trouer(vP); int i = point(); if(i == 0) discard; vec3 c = lin(texelFetch(uPalettes, ivec2(i, int(vE)), 0).rgb); if(uNeige > .1 && i > 4 && i < 8) c = mix(c, vec3(.84, .91, .98), step(alea(floor(vU)+vQ.xz), uNeige*1.3)); if(uHumide > 0.) c *= 1.-.18*uHumide;
  vec3 l = uLum*paliers(uSoleil.y, 6.)*nuages(vQ)+uAmbH; float y = dot(c, vec3(.2126, .7152, .0722)); l = mix(c, vec3(y)*vec3(.92, 1., 1.10), .25*uNuit)*l+c*lampes(grain(vP, vec3(0.)), vec3(0., 1., 0.), .9)*.8; sortie = vec4(brumer(l, vQ), 0.); }` });
export const matPlanteOmbre = () => materiau({ uniformes: UP, side: T.DoubleSide, colorWrite: false, sommet: /* glsl */`${ATT}
void main(){ vec2 c = position.xy+vec2(.5, 0.); vec3 d = normalize(vec3(uSoleil.z, 0., -uSoleil.x)); vec2 o = vec2((c.x-.5)*aR.z, c.y*aR.w-aD.w); vU = vec2(c.x*aR.z, (1.-c.y)*aR.w); vB = aR; vE = aD.x; gl_Position = projectionMatrix*viewMatrix*vec4(aP.xyz+d*o.x/16.+vec3(0., o.y/16., 0.), 1.); }`, pixel: `${LIRE} void main(){ if(point() == 0) discard; sortie = vec4(1.); }` });
const CARRE = new Float32Array([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0]);
// anciennes cases des décors → images : herbes courtes 12–15 et 26–27, hautes 16–19, roseaux 28–29, feuilles 0–11 et 24–25 ; fleurs 0–13
const FLEUR = [['fleur', 0, 'blanc'], ['fleur', 0, 'jaune'], ['fleur', 0, 'rose'], ['fleur', 0, 'bleu'], ['fleur', 0, 'mauve'], ['fleur', 1, 'rouge'], ['fleur', 1, 'rose'], ['fleur', 2, 'bleu'], ['fleur', 2, 'mauve'], ['ombelle', 0, 'blanc'], ['champignon', 0, 'rouge'], ['roseau', 0, null], ['ombelle', 0, 'orange'], ['fleur', 1, 'orange']];
export class Semis {
  constructor() { this.p = []; this.r = []; this.d = []; }
  image(x, y, z, nom, i, pal, genre = 0, souple = .05, phase = 0, pied = 1) { const L = D.images[nom], r = L[(Math.floor(i) % L.length + L.length) % L.length]; this.p.push(x, y, z, souple); this.r.push(...r); this.d.push(typeof pal === 'string' ? LIGNES.indexOf(pal) : pal, phase, genre, pied); }
  carte(x, y, z, taille, cell, esp, genre, { phase = 0, souple = .05 } = {}) {
    if (genre === 3) { const [n, i, c] = FLEUR[cell] ?? FLEUR[0]; return this.image(x, y, z, n, i, c ? 'f_' + c : ESP.haute, 1, souple, phase); }
    if (genre === 0) return this.image(x, y - .38, z, 'touffe', Math.round(Math.abs(x * 7 + z * 11 + y * 5)), esp, 0, .01, phase, 0); const g = Math.round(Math.abs(x * 13 + z * 7));
    this.image(x, y, z, cell > 27 ? 'roseau' : cell > 15 && cell < 24 ? 'haute' : 'brins', cell > 15 && cell < 24 ? cell : taille < .5 ? 2 + g % 2 : g % 2, esp, genre, souple, phase);
  }
  geometrie() { const k = this.p.length / 4; if (!k) return null; const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(CARRE, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const [a, b] of [['aP', this.p], ['aR', this.r], ['aD', this.d]]) g.setAttribute(a, new T.InstancedBufferAttribute(new Float32Array(b), 4)); g.instanceCount = k;
    const b = new T.Box3(), v = new T.Vector3(); for (let i = 0; i < k; i++) { const x = this.p[i * 4], y = this.p[i * 4 + 1], z = this.p[i * 4 + 2], l = this.r[i * 4 + 2] / 32, h = this.r[i * 4 + 3] / 16; b.expandByPoint(v.set(x - l, y - .2, z - l)); b.expandByPoint(v.set(x + l, y + h, z + l)); } g.boundingSphere = b.getBoundingSphere(new T.Sphere()); g.boundingBox = b; return g; }
}
export function arbre(sem, esp, x, y, z, g, ec = 1) { // ec : échelle demandée par la carte
  const r = k => alea(Math.round(x * 8), Math.round(z * 8), g * 31 + k), t = ec < .72 ? '_p' : ec > 1.2 && esp !== 'palmier' ? '_g' : '', f = esp === 'sapin' || esp === 'palmier' ? esp : 'feuillu'; sem.image(x, y, z, f + t, Math.floor(r(1) * 8), ESP[esp] ?? 0, 1, .035, r(2));
}
export function buisson(sem, x, y, z, taille, esp, g) { sem.image(x, y, z + .2, taille > 1 ? 'buisson' : 'buisson_p', g, esp, 0, 0, 0); }
