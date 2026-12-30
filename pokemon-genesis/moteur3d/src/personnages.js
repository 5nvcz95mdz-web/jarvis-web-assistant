// Personnages : les images du jeu, dressées en panneaux face à la caméra, éclairées et portant ombre.
import * as T from 'three';
import { materiau, U } from './rendu.js';
import { ATTACHE, JOUEUR, FIGE } from './jeu.js';
const A = 512, C = 64, N = 64;                            // image commune, côté d'une vignette, nombre
const IGNORES = new Set([0, 1, 2, 3, 4, 10, 15, 16, 21, 30, 6]), A_PLAT = new Set([5, 8, 11, 23, 27, 37, 38, 39, 31, 17, 18, 19]);
const SOMMET = /* glsl */`in vec4 aP, aR, aE; in vec2 aU; uniform float uLacet; out vec2 vU; out vec3 vP; out vec4 vE; flat out vec4 vB;
void main(){ vec2 c = position.xy; vec3 d = vec3(cos(uLacet), 0., -sin(uLacet)), a = vec3(-sin(uLacet), 0., -cos(uLacet)); vec2 o = (aR.xy+c*aR.zw)/16.; vec3 p = aP.xyz+d*o.x+(aE.x > .5 ? a*o.y+vec3(0., .035, 0.) : vec3(0., o.y*uHaut, 0.)); vU = (aU+vec2(c.x, 1.-c.y)*aR.zw)/${A}.; vB = vec4(aU+.5, aU+aR.zw-.5)/${A}.; vP = p; vE = aE; vec4 q = projectionMatrix*viewMatrix*vec4(p, 1.); q.z -= aE.z*.00045*q.w; gl_Position = q; }`;
export class Personnages {
  constructor(monde) {
    this.u = { uImages: { value: null }, uLacet: { value: 0 } }; const g = this.g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.t = {}; for (const [k, n] of [['aP', 4], ['aR', 4], ['aE', 4], ['aU', 2]]) { const b = new T.InstancedBufferAttribute(new Float32Array(N * n), n); b.setUsage(T.DynamicDrawUsage); g.setAttribute(k, b); this.t[k] = b.array; } g.instanceCount = 0; g.boundingSphere = new T.Sphere(new T.Vector3(), 1e6);
    this.mat = materiau({ uniformes: this.u, side: T.DoubleSide, sommet: SOMMET, alphaToCoverage: true, pixel: /* glsl */`uniform sampler2D uImages; uniform float uLacet; in vec2 vU; in vec3 vP; in vec4 vE; flat in vec4 vB;
void main(){ vec2 u = clamp(net(vU, vec2(${A}.)), vB.xy, vB.zw); vec4 t = texture(uImages, u); float al = clamp((t.a-.5)/max(fwidth(t.a), .02)+.5, 0., 1.)*vE.w; if(al < .06) discard; vec3 c = lin(t.rgb/max(t.a, .01)); vec3 n = vE.x > .5 ? vec3(0., 1., 0.) : normalize(vec3(sin(uLacet)*.75, .62, cos(uLacet)*.75)); float d = 1./${A}.; float g = texture(uImages, clamp(u-vec2(d, 0.)*sign(uSoleil.x*cos(uLacet)-uSoleil.z*sin(uLacet))*-1., vB.xy, vB.zw)).a, h = texture(uImages, clamp(u-vec2(0., d), vB.xy, vB.zw)).a; vec3 l = eclairerVif(c, n, vP, 1., .55, 0.); if(vE.x < .5) l += c*uLum*(1.-min(g, 1.))*ombre(vP, n)*.30*max(0., 1.-uNuit*.6)+c*uAmbH*(1.-min(h, 1.))*.25; l = mix(l, c*1.6, vE.y); sortie = vec4(brumer(l, vP), al); }` });
    this.matO = materiau({ uniformes: this.u, side: T.DoubleSide, colorWrite: false, sommet: /* glsl */`in vec4 aP, aR, aE; in vec2 aU; out vec2 vU; void main(){ vec2 c = position.xy; vec3 d = normalize(vec3(uSoleil.z, 0., -uSoleil.x)); vec2 o = (aR.xy+c*aR.zw)/16.; vec3 p = aP.xyz+d*o.x+vec3(0., o.y*1.12, 0.); vU = (aU+vec2(c.x, 1.-c.y)*aR.zw)/${A}.; gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.); if(aE.x > .5 || aE.w < .5) gl_Position = vec4(2., 2., 2., 1.); }`, pixel: `uniform sampler2D uImages; in vec2 vU; void main(){ if(texture(uImages, vU).a < .5) discard; sortie = vec4(1.); }` });
    this.m = new T.Mesh(g, this.mat); this.m.renderOrder = 3; this.m.frustumCulled = false; monde.scene.add(this.m); this.o = new T.Mesh(g, this.matO); this.o.frustumCulled = false; monde.ombres.scene.add(this.o); this.monde = monde; this.joueur = new T.Vector3(); this.interface = []; this.but = new Float32Array(256).fill(NaN); this.reste = new Float32Array(256);
  }
  // une marche franche est montée en douceur : l'écart est retenu puis fond en un dixième de seconde
  adoucir(k, y, dt) { const b = this.but[k], d = b - y; if (b === b && Math.abs(d) > .16 && Math.abs(d) < 3.2) this.reste[k] += d; else if (!(Math.abs(d) <= .16)) this.reste[k] = 0; this.but[k] = y; const r = this.reste[k] *= Math.exp(-dt * 13); return Math.abs(r) < .004 ? (this.reste[k] = 0, y) : y + r; }
  images(j) { // vignettes décodées dans la mémoire du noyau, envoyées telles quelles
    this.ptr ??= j.N._malloc(A * A * 4); const b = j.N.HEAPU8.buffer; if (!this.tex || this.tampon !== b) { this.tampon = b; const d = new Uint8Array(b, this.ptr, A * A * 4); if (!this.tex) { this.tex = new T.DataTexture(d, A, A, T.RGBAFormat); this.tex.minFilter = this.tex.magFilter = T.LinearFilter; this.tex.premultiplyAlpha = false; this.u.uImages.value = this.tex; } else this.tex.image.data = d; }
  }
  // place les sprites de l'image courante ; origine : coin de la carte dans le monde
  poser(j, v, origine, lacet, sol, dt = 0) {
    this.images(j); this.u.uLacet.value = lacet; const pal = j.p(j.a.palNue) + 512, { aP, aR, aE, aU } = this.t; let n = 0, q = 0; this.interface.length = 0; const passants = []; this.effets = [];
    for (const s of v.sprites) {
      if (s.meteo) continue; if (!(s.drapeaux & ATTACHE)) { for (let i = 0; i < s.nombre; i++) this.interface.push(s.premier + i); continue; } if (IGNORES.has(s.effet)) { this.effets.push([s.effet, origine.x + s.x / 16 - 7, origine.z + s.y / 16 - 7]); continue; }
      const plat = A_PLAT.has(s.effet); let bas = s.y - s.coinY, sx = s.x, haut = 0;
      if (s.effet === 7) { const o = v.sprites.find(o => o.drapeaux & JOUEUR); if (o) { haut = o.y - o.coinY - bas; bas += haut; sx = o.x; } } // monture de Surf : sous le joueur
      else if (!s.objet && !plat) { // bulle d'émotion, étincelle… : portée par le personnage au-dessus duquel elle flotte
        let m = 1e9, p = null; for (const o of v.sprites) if (o.objet && Math.abs(o.x - s.x) <= 6) { const d = o.y - o.coinY - bas; if (d >= 6 && d < 56 && d < m) { m = d; p = o; } } if (p) { haut = m; bas += m; sx = p.x; } }
      const px = origine.x + sx / 16 - 7, pz = origine.z + (bas - 8) / 16 - 7, moi = s.drapeaux & JOUEUR; let y0 = sol(px, pz, s); if (dt && s.objet) y0 = this.adoucir(s.objet, y0, dt); else if (s.objet) this.but[s.objet] = NaN; if (moi) { this.joueur.set(px, y0, pz); this.saut = Math.max(0, -s.y2 / 16); } if (s.objet && !(s.drapeaux & FIGE) || moi) passants.push([px, y0, pz]);
      const ecX = s.x - v.cameraX + s.x2, ecY = s.y - v.cameraY + s.y2; // centre du sprite à l'écran
      for (let i = 0; i < s.nombre && n < N && q < N; i++) { const o = j.oam(s.premier + i); if (o.cache) continue; const U0 = (q % (A / C)) * C, V0 = Math.floor(q / (A / C)) * C; const r = j.N._n_sprite(s.premier + i, this.ptr + (V0 * A + U0) * 4, A, pal); if (!r) continue; const l = r & 255, h = r >> 8 || 64; q++; let X = o.x - ecX, Y = ((o.y + 40 - ecY + 128) & 255) - 128; if (X > 256) X -= 512; if (X < -256) X += 512;
        // bas de l'image par rapport aux pieds, en pixels ; le saut (y2) devient une hauteur
        const dessous = -(Y + h) - s.coinY - (plat ? 0 : s.y2) + haut; aP.set([px, y0, pz, 0], n * 4); aR.set([X + s.x2 + s.x - sx, plat ? dessous - 8 : dessous, l, h], n * 4); aE.set([plat ? 1 : 0, 0, s.effet === 7 ? -3 : s.objet ? 0 : 3, 1], n * 4); aU.set([U0, V0], n * 2); n++; } }
    this.g.instanceCount = n; for (const k of ['aP', 'aR', 'aE', 'aU']) this.g.attributes[k].needsUpdate = true; this.tex.needsUpdate = true; for (let i = 0; i < 8; i++) { const p = passants[i]; U.uPassant.value[i].set(p ? p[0] : 0, p ? p[1] : -99, p ? p[2] : 0, .75); } this.n = n; return n;
  }
}
