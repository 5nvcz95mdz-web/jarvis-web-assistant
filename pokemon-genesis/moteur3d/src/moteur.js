// Assemblage du rendu : une image du monde vue par la caméra.
import * as T from 'three';
import { U, Ombres, pixels, pile, atlas, bruit256 } from './rendu.js';
import { Monde } from './zone.js';
import { UP, rampes } from './plantes.js';
import { UE } from './eau.js';
import { heure, dedans, dome, METEO } from './ciel.js';
import { Camera } from './camera.js';
import { Post, QUALITES } from './post.js';
import { NIV } from './champ.js';
export class Moteur {
  static async creer(toile, res, qualite = 'haute') { const m = new Moteur(); await m.init(toile, res, qualite); return m; }
  async init(toile, res, qualite) {
    this.r = new T.WebGLRenderer({ canvas: toile, antialias: false, powerPreference: 'high-performance', alpha: false }); this.r.outputColorSpace = T.LinearSRGBColorSpace; this.r.shadowMap.enabled = false; this.r.info.autoReset = false; const [sols, reliefs, feuilles, fleurs] = await Promise.all([res.sols, res.reliefs, res.feuilles, res.fleurs].map(pixels)); const n = sols.height / 128; U.uSols.value = pile(sols, n); U.uReliefs.value = pile(reliefs, n); UP.uFeuilles.value = atlas(feuilles); UP.uFleurs.value = atlas(fleurs); UP.uRampes.value = rampes(); U.uBruitT.value = bruit256();
    this.q = { ...QUALITES[qualite] }; this.ombres = new Ombres(this.q.ombres); this.monde = new Monde(this.ombres, { reliefs }); this.monde.rayon = this.q.rayon; this.cam = new Camera(); this.plancher = (x, z) => this.monde.champ.niveau(x, z) * NIV + .1; this.post = new Post(this.r, this.q); this.monde.scene.add(this.dome = dome()); this.h = 10; this.miroir = new T.PerspectiveCamera(); this.rtM = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }); UE.uReflet.value = this.rtM.texture; this.taille(toile.clientWidth || 1280, toile.clientHeight || 720);
  }
  regler(nom) { // change de qualité en cours de partie
    this.q = { ...QUALITES[nom] }; this.ombres.regler(this.q.ombres); this.monde.rayon = this.q.rayon; this.post.q = this.q; this.taille(this.lw, this.lh); }
  eclaire() { // au moins un point de l'image qui vient d'être dessinée n'est pas noir (à appeler juste après le dessin)
    const g = this.r.getContext(), c = this.r.domElement, o = new Uint8Array(4); g.bindFramebuffer(g.FRAMEBUFFER, null); let n = 0; for (let y = 1; y < 6; y++) for (let x = 1; x < 6; x++) { g.readPixels(c.width * x / 6 | 0, c.height * y / 6 | 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, o); if (o[0] + o[1] + o[2] > 18) n++; } this.r.resetState(); return n > 1; }
  taille(w, h) { this.lw = w; this.lh = h; const e = Math.min(this.q.echelle * Math.min(1.5, globalThis.devicePixelRatio || 1) ** .5, this.r.capabilities.maxTextureSize / Math.max(w, h, 1)); this.r.setPixelRatio(1); this.r.setSize(Math.round(w * e), Math.round(h * e), false); w = Math.max(1, w); h = Math.max(1, h); this.cam.c.aspect = w / h; this.post.taille(Math.round(w * e), Math.round(h * e)); this.rtM.setSize(Math.max(2, w * e / 2 | 0), Math.max(2, h * e / 2 | 0)); UE.uEcran.value.set(Math.round(w * e), Math.round(h * e)); }
  reflet(c, y) { // la scène vue de sous l'eau
    const m = this.miroir; m.fov = c.fov; m.aspect = c.aspect; m.near = c.near; m.far = c.far; m.updateProjectionMatrix(); const p = c.position, f = new T.Vector3(); c.getWorldDirection(f); m.position.set(p.x, 2 * y - p.y, p.z); m.up.set(0, 1, 0); m.lookAt(p.x + f.x, 2 * y - p.y - f.y, p.z + f.z); m.updateMatrixWorld(); m.projectionMatrix.elements[5] *= 1;
    // plan de coupe oblique au ras de l'eau
    const pl = new T.Plane(new T.Vector3(0, 1, 0), -(y - .06)).applyMatrix4(m.matrixWorldInverse), v = new T.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), P = m.projectionMatrix, q = new T.Vector4((Math.sign(v.x) + P.elements[8]) / P.elements[0], (Math.sign(v.y) + P.elements[9]) / P.elements[5], -1, (1 + P.elements[10]) / P.elements[14]); v.multiplyScalar(2 / v.dot(q)); P.elements[2] = v.x; P.elements[6] = v.y; P.elements[10] = v.z + 1; P.elements[14] = v.w; m.projectionMatrixInverse.copy(P).invert();
    const M = this.monde.m, o = U.uOeil.value.clone(); U.uOeil.value.copy(m.position); const cachees = []; for (const t of this.monde.tr.values()) for (const x of t.m) if (x.visible && (x.material === M.eau || x.material === M.sol || x.material === M.faisceau)) { x.visible = false; cachees.push(x); } this.dome.visible = false; this.r.setRenderTarget(this.rtM); this.r.setClearColor(0, 0); this.r.clear(); this.r.render(this.monde.scene, m); cachees.forEach(x => x.visible = true); this.dome.visible = true; U.uOeil.value.copy(o);
  }
  dessiner(dt, but, opt = {}) {
    U.uTemps.value += dt; const int = !!opt.dedans; if (this.int !== int) { this.int = int; this.monde.montrer(!int); this.dome.visible = !int; } heure(this.h); const reste = int ? 0 : this.monde.suivre(but, opt.tout); this.cam.plancher = int ? null : this.plancher; this.cam.suivre(opt.regard ?? but, dt, opt.sec); if (!int) this.monde.animer(dt, this.cam.cible); const c = this.cam.c; U.uOeil.value.copy(c.position); U.uHaut.value = 1 / Math.max(.55, Math.cos(this.cam.angle)); this.r.info.reset(); const v = this.cam.vue, ray = v === 'large' ? 34 : v === 'epaule' ? 26 : 21; const f = new T.Vector3(); c.getWorldDirection(f); f.y = 0; f.normalize(); if (int) dedans(this.h); this.ombres.cadrer(this.cam.cible.clone().addScaledVector(f, v === 'epaule' ? 12 : 4), ray); this.ombres.dessiner(this.r);
    U.uBrumeP.value.set(v === 'epaule' ? 22 : v === 'large' ? 46 : 24, v === 'epaule' ? .011 : .013, .10, .5); U.uBrumeP.value.y *= 1 + METEO.brume * 5; U.uBrumeP.value.x *= 1 - METEO.brume * .55; U.uTrou.value.w = 0; if (int) dedans(this.h); let y = null; if (this.q.reflets && !int) { y = this.monde.eauProche(this.cam.cible); if (y !== null) { UE.uRefletY.value = y; UE.uRefletF.value = .85; this.reflet(c, y); } else UE.uRefletF.value = 0; } { const P = new T.Vector3(but.x, but.y + .85, but.z), d = P.distanceTo(c.position), q = P.project(c); U.uTrou.value.set((q.x * .5 + .5) * this.post.w, (q.y * .5 + .5) * this.post.h, d - .9, this.post.h * 1.55 / (2 * d * Math.tan(c.fov * Math.PI / 360))); U.uTrouY.value = but.y; } this.r.setClearColor(int ? 0x07080D : 0, 1); this.r.setRenderTarget(this.post.scene); this.r.clear(); this.r.render(this.monde.scene, c); this.post.finir(c, { distance: this.cam.dist, ...opt, champ: (v === 'hd2d' ? 1 : v === 'epaule' ? .55 : .35) * (opt.champ ?? 1) }); return reste;
  }
}
