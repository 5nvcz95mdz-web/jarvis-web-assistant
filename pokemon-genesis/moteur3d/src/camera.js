// Caméra : trois quarts façon jeu de console (calée sur les pixels), vue basse derrière le joueur, panorama.
import * as T from 'three';
// pas : inclinaison ; champ : ouverture verticale ; grille : images calées au pixel ; loupe : points d'image par pixel au niveau du joueur
export const VUES = { hd2d: { nom: 'Trois quarts', pas: 45, champ: 20, dy: .5, loupe: 1, grille: 1 }, epaule: { nom: 'Rapprochée', pas: 17, champ: 42, dy: 1.15, loupe: 2, grille: 0 }, large: { nom: 'Panorama', pas: 45, champ: 20, dy: .5, loupe: 1, grille: 1 } };
const Q = 1 / 16;
export class Camera {
  constructor() { this.c = new T.PerspectiveCamera(20, 1, .3, 420); this.vue = 'hd2d'; this.lacet = 0; this.butLacet = 0; this.zoom = 1; this.cible = new T.Vector3(); this.p = { ...VUES.hd2d }; this.plancher = null; this.elan = 1; this.virage = 0; this.plan = null; this.poids = 0; this.cap = 0; this.h = 180; this.etire = Math.SQRT2; this.grille = 1; }
  changer(v) { this.vue = v ?? Object.keys(VUES)[(Object.keys(VUES).indexOf(this.vue) + 1) % 3]; }
  suivre(but, dt, sec = false) {
    const v = VUES[this.vue], p = this.p, l = sec ? 1 : 1 - Math.exp(-dt * 3.2), c = this.c, E = c.position, ct = this.cible, vise = this.vise ??= new T.Vector3(), y = Math.round(but.y * 16) / 16; if (this.cible.distanceTo(but) > 9) ct.copy(but);
    ct.x = but.x; ct.z = but.z; ct.y += (y - ct.y) * (sec ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(y - ct.y) < .02) ct.y = y; for (const q of ['pas', 'champ', 'dy', 'loupe']) { p[q] += (v[q] - p[q]) * l; if (Math.abs(v[q] - p[q]) < .01) p[q] = v[q]; } this.lacet += (this.butLacet - this.lacet) * l; if (Math.abs(this.butLacet - this.lacet) < .002) this.lacet = this.butLacet;
    // à cette distance, une case du plan visé fait 16 pixels ; l'image est étirée en hauteur pour que sol et façades gardent leurs points carrés
    const a = p.pas * Math.PI / 180, g = this.lacet + this.virage; c.fov = p.champ; const d = this.h / (32 * p.loupe * Math.tan(c.fov * Math.PI / 360)) * this.elan; let et = 1 + (1 / Math.sin(a) - 1) * T.MathUtils.smoothstep(p.pas, 25, 45);
    E.set(ct.x + Math.sin(g) * Math.cos(a) * d, ct.y + p.dy + Math.sin(a) * d, ct.z + Math.cos(g) * Math.cos(a) * d); if (this.plancher && p.pas < 40) { const y = this.plancher(E.x, E.z) + .7; if (E.y < y) E.y = y; } vise.set(ct.x, ct.y + p.dy, ct.z); this.angle = a; this.cap = g; this.dist = d;
    // plan de cinéma demandé par le récit : { oeil, cible, champ }, rejoint puis quitté en douceur
    this.poids += ((this.plan ? 1 : 0) - this.poids) * (sec && !this.plan ? 1 : 1 - Math.exp(-dt * 1.9)); if (this.plan) this.dernier = this.plan; if (this.poids < .004 && !this.plan) this.poids = 0; if (this.poids && this.dernier) { const w = this.poids * this.poids * (3 - 2 * this.poids), q = this.dernier; E.lerp(q.oeil, w); vise.lerp(q.cible, w); c.fov += (q.champ - c.fov) * w; et += (1 - et) * w; this.dist += (q.net - this.dist) * w; this.angle = Math.asin(Math.max(0, Math.min(1, (E.y - vise.y) / E.distanceTo(vise)))); this.cap = Math.atan2(E.x - vise.x, E.z - vise.z); }
    c.lookAt(vise); c.updateMatrixWorld(); this.grille = v.grille && p.pas === v.pas && p.loupe === v.loupe && this.elan === 1 ? 1 - Math.min(1, this.poids * 4) : 0;
    if (this.grille === 1) { const m = c.matrixWorld.elements, cale = (i, n) => { const s = E.x * m[i] + E.y * m[i + 1] + E.z * m[i + 2], k = Math.round(s / n) * n - s; return [m[i] * k, m[i + 1] * k, m[i + 2] * k]; }, r = cale(0, Q), u = cale(4, Q / et); E.x += r[0] + u[0]; E.y += r[1] + u[1]; E.z += r[2] + u[2]; c.updateMatrixWorld(); } // la caméra avance de pixel en pixel : rien ne scintille
    c.updateProjectionMatrix(); c.projectionMatrix.elements[5] *= et; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); this.etire = et;
  }
}
