// Heure du jour, soleil, lune, brume, météo ; dôme céleste.
import * as T from 'three';
import { U, materiau } from './rendu.js';
const CLES = [ // heure, lumière, ambiance haute, ambiance basse, brume, nuit, exposition, saturation, teinte des ombres, teinte des lumières
  [0, [.17, .27, .60], [.075, .12, .29], [.035, .05, .11], [.035, .07, .19], 1, 1.25, .92, [.86, .95, 1.22], [.96, 1, 1.06]], [4.6, [.17, .26, .56], [.08, .125, .30], [.035, .05, .11], [.05, .08, .21], 1, 1.25, .92, [.86, .95, 1.22], [.96, 1, 1.06]],
  [5.6, [1.25, .62, .42], [.27, .29, .50], [.17, .14, .16], [.55, .42, .50], .55, 1.1, 1.0, [.92, .94, 1.14], [1.06, 1, .96]], [6.6, [2.7, 1.56, .86], [.33, .37, .60], [.19, .16, .16], [.86, .68, .58], .08, 1.0, 1.05, [.95, .96, 1.10], [1.06, 1, .94]],
  [8.5, [3.05, 2.48, 1.72], [.34, .45, .68], [.17, .19, .16], [.60, .74, .88], 0, .86, 1.04, [.97, .99, 1.06], [1.03, 1.01, .97]], [12, [3.20, 2.90, 2.36], [.37, .50, .73], [.19, .22, .18], [.54, .75, .96], 0, .82, 1.04, [.97, 1, 1.05], [1.02, 1.01, .98]],
  [15.5, [3.15, 2.66, 1.90], [.35, .46, .68], [.19, .20, .16], [.60, .75, .90], 0, .86, 1.05, [.97, .99, 1.06], [1.03, 1.01, .96]], [17.4, [3.15, 1.72, .78], [.35, .36, .58], [.20, .16, .16], [.96, .70, .50], .10, 1.0, 1.10, [.94, .94, 1.12], [1.08, 1, .90]],
  [18.6, [1.75, .70, .40], [.31, .28, .50], [.18, .14, .17], [.70, .42, .46], .55, 1.10, 1.06, [.93, .92, 1.17], [1.06, .98, .96]], [19.5, [.30, .24, .42], [.15, .17, .37], [.07, .08, .14], [.17, .16, .34], .95, 1.22, .96, [.88, .94, 1.20], [.98, .99, 1.05]], [21, [.17, .27, .60], [.075, .12, .29], [.035, .05, .11], [.035, .07, .19], 1, 1.25, .92, [.86, .95, 1.22], [.96, 1, 1.06]], [24, [.17, .27, .60], [.075, .12, .29], [.035, .05, .11], [.035, .07, .19], 1, 1.25, .92, [.86, .95, 1.22], [.96, 1, 1.06]]];
export const ETAL = { expo: 1, sat: 1, bas: new T.Vector3(1, 1, 1), haut: new T.Vector3(1, 1, 1), rayons: .4 };
export const METEO = { pluie: 0, neige: 0, brume: 0, cendre: 0, sable: 0, couvert: 0 };
export function heure(h) {
  h = ((h % 24) + 24) % 24; let i = 0; while (i + 2 < CLES.length && CLES[i + 1][0] <= h) i++; const a = CLES[i], b = CLES[i + 1]; let t = (h - a[0]) / (b[0] - a[0]); t = t * t * (3 - 2 * t); const m = k => a[k].map((v, q) => v + (b[k][q] - v) * t), n = k => a[k] + (b[k] - a[k]) * t;
  const jour = h > 5 && h < 19.3, u = (h - 5) / 14.3, s = U.uSoleil.value; if (jour) s.set(Math.cos(u * Math.PI) * 1.05 + .10, .10 + 1.0 * Math.sin(u * Math.PI) ** .9, .30 + .34 * Math.sin(u * Math.PI)); else s.set(-.42, .86, .38); s.normalize();
  // lever et coucher : la lumière s'éteint le temps que l'astre change
  const gris = METEO.couvert, L = m(1), H = m(2), B = m(3), F = m(4), bas = jour ? Math.min(1, Math.max(0, (h - 5) / .5), (19.3 - h) / .5) : Math.min(1, h > 12 ? (h - 19.3) / .6 : (5 - h) / .4); const y = L[0] * .3 + L[1] * .5 + L[2] * .2; U.uLum.value.set(...L.map(v => (v + (y - v) * gris * .7) * (1 - .72 * gris) * Math.max(0, bas)));
  const yh = H[0] * .3 + H[1] * .5 + H[2] * .2; U.uAmbH.value.set(...H.map(v => (v + (yh - v) * gris * .6) * (1 + .12 * gris))); U.uAmbB.value.set(...B); const yf = F[0] * .3 + F[1] * .5 + F[2] * .2; U.uBrume.value.set(...F.map(v => (v + (yf - v) * gris * .75) * (1 - .22 * gris))); U.uNuit.value = Math.max(n(5), gris * .22); U.uNuages.value = .55 * (1 - gris) * (1 - n(5) * .5);
  U.uHumide.value = METEO.pluie; U.uNeige.value = METEO.neige; ETAL.expo = n(6); ETAL.sat = n(7) * (1 - .18 * gris); ETAL.bas.set(...m(8)); ETAL.haut.set(...m(9)); ETAL.rayons = (jour ? .16 + .95 * Math.exp(-(((h - 6.6) / 1.3) ** 2)) + 1.05 * Math.exp(-(((h - 17.6) / 1.2) ** 2)) : .35) * (1 - gris * .8);
}
export function dome() {
  const m = new T.Mesh(new T.SphereGeometry(400, 32, 20), materiau({ side: T.BackSide, depthWrite: false, sommet: 'out vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*viewMatrix*vec4(position+cameraPosition, 1.); gl_Position = p.xyww; }', pixel: /* glsl */`in vec3 vD;
void main(){ vec3 d = normalize(vD); float y = max(0., d.y); vec3 c = mix(uBrume*1.02, uAmbH*1.25+vec3(.01, .02, .05), pow(smoothstep(0., .62, y), .75)); float s = max(0., dot(d, uSoleil)); c += uLum*(pow(s, 6.)*.05+pow(s, 60.)*.14); c += uLum*smoothstep(.9992, .9996, s)*mix(6., 2.2, uNuit);
  if(y > .01){ vec2 q = d.xz/(y+.16); vec2 g = floor(q*90.)/90.; float n = texture(uBruitT, g*.045+uTemps*.0012).r*.62+texture(uBruitT, g*.13-uTemps*.0018).g*.38; float k = smoothstep(.52, .60, n)*smoothstep(.01, .16, y); float cl = smoothstep(.52, .78, n); c = mix(c, uLum*mix(.30, .17, cl)+uAmbH*mix(1.05, .75, cl), k*.88); vec2 e = floor(d.xz/(d.y+.4)*230.); float et = step(.9975, alea(e))*smoothstep(.55, 1., uNuit)*(1.-k)*smoothstep(.05, .3, y); c += vec3(.75, .85, 1.)*et*(.5+.5*sin(uTemps*2.+alea(e+3.)*30.))*1.1; }
  sortie = vec4(c, 1.); }` })); m.frustumCulled = false; m.renderOrder = 1; return m;
}
