// Heure du jour, soleil, lune, brume, météo ; dôme céleste.
import * as T from 'three';
import { U, materiau } from './rendu.js';
// couleurs telles qu'on les voit : facteur au soleil, facteur à l'ombre, horizon, haut du ciel, nuit, saturation
const NUIT_ = [[.46, .56, .88], [.32, .40, .68], [.16, .22, .44], [.07, .10, .26], 1, .92];
const CLES = [[0, ...NUIT_], [4.6, ...NUIT_], [5.6, [.92, .74, .74], [.50, .50, .74], [.88, .66, .68], [.36, .42, .66], .5, 1], [6.8, [1.04, .90, .78], [.58, .62, .80], [.99, .84, .72], [.46, .64, .86], .05, 1],
  [8.5, [1, .985, .94], [.60, .68, .80], [.74, .88, .96], [.38, .64, .92], 0, 1], [12, [1, 1, 1], [.60, .70, .80], [.72, .89, .99], [.32, .60, .94], 0, 1], [15.5, [1, .98, .93], [.60, .68, .80], [.78, .88, .95], [.38, .62, .92], 0, 1],
  [17.4, [1.05, .92, .76], [.66, .60, .72], [1, .80, .56], [.54, .58, .82], .08, 1.03], [18.6, [.98, .76, .66], [.58, .52, .72], [.92, .56, .50], [.36, .32, .60], .5, 1], [19.5, [.60, .60, .84], [.42, .44, .70], [.34, .30, .54], [.13, .13, .36], .95, .95], [21, ...NUIT_], [24, ...NUIT_]];
export const ETAL = { sat: 1 };
export const METEO = { pluie: 0, neige: 0, brume: 0, cendre: 0, sable: 0, couvert: 0 };
export function heure(h) {
  h = ((h % 24) + 24) % 24; let i = 0; while (i + 2 < CLES.length && CLES[i + 1][0] <= h) i++; const a = CLES[i], b = CLES[i + 1]; let t = (h - a[0]) / (b[0] - a[0]); t = t * t * (3 - 2 * t); const m = k => a[k].map((v, q) => v + (b[k][q] - v) * t), n = k => a[k] + (b[k] - a[k]) * t;
  const jour = h > 5 && h < 19.3, u = (h - 5) / 14.3, s = U.uSoleil.value; if (jour) s.set(Math.cos(u * Math.PI) * 1.05 + .10, .10 + 1.0 * Math.sin(u * Math.PI) ** .9, .30 + .34 * Math.sin(u * Math.PI)); else s.set(-.42, .86, .38); s.normalize();
  if (s.y < .46) { const k = Math.sqrt((1 - .46 * .46) / (s.x * s.x + s.z * s.z)); s.x *= k; s.z *= k; s.y = .46; } // le soleil ne descend pas au ras du sol : le pays reste lisible
  const lin = v => Math.max(0, v) ** 2.2, gris = METEO.couvert, moy = c => { const y = c[0] * .3 + c[1] * .5 + c[2] * .2; return c.map(v => v + (y - v) * gris * .6); }, O = m(2), S = m(1).map((v, i) => v + (O[i] * 1.12 - v) * gris * .75), bas = jour ? Math.min(1, Math.max(0, (h - 5) / .5), (19.3 - h) / .5) : Math.min(1, h > 12 ? (h - 19.3) / .6 : (5 - h) / .4); // l'astre change : sa lumière s'éteint un instant
  const Ol = O.map(lin), d = Math.round(s.y * 6) / 6; U.uLum.value.set(...S.map((v, i) => Math.max(0, lin(v) - Ol[i]) / d * Math.max(0, bas))); U.uAmbH.value.set(...Ol); U.uAmbB.value.set(...Ol.map(v => v * .62)); U.uBrume.value.set(...moy(m(3)).map(v => lin(v * (1 - .15 * gris)))); U.uZenith.value.set(...moy(m(4)).map(v => lin(v * (1 - .1 * gris)))); U.uNuit.value = Math.max(n(5), gris * .22); U.uNuages.value = .34 * (1 - gris) * (1 - n(5) * .6);
  U.uHumide.value = METEO.pluie; U.uNeige.value = METEO.neige; ETAL.sat = n(6) * (1 - .22 * gris);
}
// lumière d'une pièce : les images gardent leurs couleurs le jour, une lampe les réchauffe le soir
export function dedans(h) { heure(h); const n = U.uNuit.value, lin = v => v ** 2.2, m = (a, b) => a.map((v, i) => lin(v + (b[i] - v) * n)), S = m([1, 1, 1], [.98, .88, .74]), O = m([.74, .76, .84], [.60, .52, .58]), s = U.uSoleil.value.set(-.40, .84, .52).normalize(), d = Math.round(s.y * 6) / 6; U.uLum.value.set(...S.map((v, i) => (v - O[i]) / d)); U.uAmbH.value.set(...O); U.uAmbB.value.set(...O.map(v => v * .8)); U.uNuages.value = U.uHumide.value = U.uNeige.value = U.uNL.value = U.uBrumeP.value.y = U.uBrumeP.value.z = 0; ETAL.sat = 1; }
export function dome() { // ciel en aplats : dégradé en bandes tramées, nuages découpés, étoiles d'un pixel
  const m = new T.Mesh(new T.SphereGeometry(400, 32, 20), materiau({ side: T.BackSide, depthWrite: false, sommet: 'out vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*viewMatrix*vec4(position+cameraPosition, 1.); gl_Position = p.xyww; }', pixel: /* glsl */`in vec3 vD;
void main(){ vec3 d = normalize(vD); ivec2 q = ivec2(gl_FragCoord.xy); float tr = float(((q.x^q.y)&1)*2+(q.y&1))/4.-.375, y = max(0., d.y); vec3 c = mix(uBrume, uZenith, paliers(clamp(y*1.5+tr*.10, 0., 1.), 7.)); float s = dot(d, uSoleil); c = mix(c, vec3(1., .97, .86), step(mix(.9988, .9994, uNuit), s)); c = mix(c, vec3(1., .94, .80), .30*step(.9962, s)*(1.-uNuit));
  if(y > .015){ vec2 e = floor(d.xz/(d.y+.4)*190.); float et = step(.9972, alea(e))*step(.55, uNuit)*step(.05, y)*step(.25, fract(uTemps*.4+alea(e+3.))); c = mix(c, vec3(.85, .92, 1.), et); vec2 g = d.xz/(y+.16); g = floor(g*46.)/46.; float n = texture(uBruitT, g*.045+floor(uTemps*4.)*.0003).r*.62+texture(uBruitT, g*.13-floor(uTemps*4.)*.00045).g*.38; vec3 cl = mix(vec3(.96, .98, 1.), uBrume*1.6, uNuit*.85); c = mix(c, mix(uBrume, cl, .55), step(.585, n)*step(.03, y)); c = mix(c, cl, step(.635, n)*step(.03, y)); }
  sortie = vec4(c, 0.); }` })); m.frustumCulled = false; m.renderOrder = 1; return m;
}
