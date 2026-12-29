// Caméra : vue HD-2D (trois quarts), vue basse derrière le joueur, vue panoramique.
import * as T from 'three';
export const VUES = { hd2d: { nom: 'HD-2D', pas: 41, d: 15.5, champ: 30, dy: .75 }, epaule: { nom: 'Rapprochée', pas: 17, d: 8.2, champ: 42, dy: 1.15 }, large: { nom: 'Panorama', pas: 47, d: 30, champ: 30, dy: .5 } };
export class Camera {
  constructor() { this.c = new T.PerspectiveCamera(30, 1, .3, 420); this.vue = 'hd2d'; this.lacet = 0; this.butLacet = 0; this.zoom = 1; this.cible = new T.Vector3(); this.p = { ...VUES.hd2d }; this.plancher = null; this.elan = 1; this.virage = 0; }
  changer(v) { this.vue = v ?? Object.keys(VUES)[(Object.keys(VUES).indexOf(this.vue) + 1) % 3]; }
  suivre(but, dt, sec = false) {
    const v = VUES[this.vue], k = sec ? 1 : 1 - Math.exp(-dt * 7.5), l = sec ? 1 : 1 - Math.exp(-dt * 3.2); if (this.cible.distanceTo(but) > 9) this.cible.copy(but); this.cible.x += (but.x - this.cible.x) * k; this.cible.z += (but.z - this.cible.z) * k; this.cible.y += (but.y - this.cible.y) * (sec ? 1 : 1 - Math.exp(-dt * 4)); for (const q of ['pas', 'd', 'champ', 'dy']) this.p[q] += (v[q] - this.p[q]) * l; this.lacet += (this.butLacet - this.lacet) * l;
    const a = this.p.pas * Math.PI / 180, d = this.p.d * this.zoom * this.elan * Math.max(1, 1.25 / Math.max(.6, this.c.aspect)) ** .8, c = this.c, ct = this.cible, g = this.lacet + this.virage; c.position.set(ct.x + Math.sin(g) * Math.cos(a) * d, ct.y + this.p.dy + Math.sin(a) * d, ct.z + Math.cos(g) * Math.cos(a) * d); if (this.plancher) { const y = this.plancher(c.position.x, c.position.z) + .7; if (c.position.y < y) c.position.y = y; } c.fov = this.p.champ; c.lookAt(ct.x, ct.y + this.p.dy, ct.z); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.dist = d; this.angle = a;
  }
}
