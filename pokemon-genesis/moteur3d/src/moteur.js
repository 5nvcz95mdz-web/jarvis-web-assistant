// Assemblage du rendu : une image du monde vue par la caméra.
import * as T from 'three';
import { U, Ombres, pixels, pile, atlas, bruit256 } from './rendu.js';
import { UP, palettes } from './plantes.js'; import { D } from './dessins.js';
import { Monde } from './zone.js';
import { heure, dedans, dome, METEO } from './ciel.js';
import { Camera } from './camera.js';
import { Post, QUALITES } from './post.js';
import { NIV } from './champ.js';
// taille d'un pixel de l'image, en pixels réels : environ 200 lignes à l'écran, et jamais moins de 240 colonnes (les textes du jeu)
export const facteur = (L, H) => Math.max(1, Math.min(Math.round(H / 200), Math.floor(L / 240)));
export class Moteur {
  static async creer(toile, res, qualite = 'moyenne') { const m = new Moteur(); await m.init(toile, res, qualite); return m; }
  async init(toile, res, qualite) {
    this.r = new T.WebGLRenderer({ canvas: toile, antialias: false, powerPreference: 'high-performance', alpha: false }); this.r.outputColorSpace = T.LinearSRGBColorSpace; this.r.shadowMap.enabled = false; this.r.info.autoReset = false; const [sols, plantes] = await Promise.all([res.sols, res.plantes].map(pixels)); U.uSols.value = pile(sols, D.sols.length); UP.uPlantes.value = atlas(plantes); UP.uPalettes.value = palettes(); U.uBruitT.value = bruit256();
    this.q = { ...QUALITES[qualite] }; this.ombres = new Ombres(this.q.ombres); this.monde = new Monde(this.ombres); this.monde.rayon = this.q.rayon; this.cam = new Camera(); this.plancher = (x, z) => this.monde.champ.niveau(x, z) * NIV + .1; this.post = new Post(this.r); this.monde.scene.add(this.dome = dome()); this.h = 10; this.taille(toile.clientWidth || 1280, toile.clientHeight || 720);
  }
  regler(nom) { this.q = { ...QUALITES[nom] }; this.nOmbre = -1; this.ombres.regler(this.q.ombres); this.monde.rayon = this.q.rayon; } // change de qualité en cours de partie
  eclaire() { // au moins un point de l'image qui vient d'être dessinée n'est pas noir (à appeler juste après le dessin)
    const g = this.r.getContext(), c = this.r.domElement, o = new Uint8Array(4); g.bindFramebuffer(g.FRAMEBUFFER, null); let n = 0; for (let y = 1; y < 6; y++) for (let x = 1; x < 6; x++) { g.readPixels(c.width * x / 6 | 0, c.height * y / 6 | 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, o); if (o[0] + o[1] + o[2] > 18) n++; } this.r.resetState(); return n > 1; }
  // l'image a peu de pixels, tous carrés et de même taille : le navigateur l'agrandit d'un facteur entier
  taille(w, h) {
    this.lw = w = Math.max(1, w); this.lh = h = Math.max(1, h); const e = globalThis.devicePixelRatio || 1, L = w * e, H = h * e, base = facteur(L, H), c = this.cam, k = this.k = Math.max(1, Math.round(base / c.zoom * (c.vue === 'large' ? .6 : 1))), pair = v => Math.ceil(v / k / 2) * 2, W = pair(L), Z = pair(H), t = this.r.domElement; this.base = base; if (W === this.W && Z === this.Z && k === this.K && e === this.E) return; Object.assign(this, { W, Z, K: k, E: e });
    this.r.setPixelRatio(1); this.r.setSize(W, Z, false); t.style.width = W * k / e + 'px'; t.style.height = Z * k / e + 'px'; t.style.left = Math.round((L - W * k) / 2) / e + 'px'; t.style.top = Math.round((H - Z * k) / 2) / e + 'px'; c.c.aspect = W / Z; c.h = Z; this.post.taille(W, Z);
  }
  dessiner(dt, but, opt = {}) {
    U.uTemps.value += dt; const int = !!opt.dedans, cam = this.cam, c = cam.c, M = this.monde; if (this.int !== int) { this.int = int; M.montrer(!int); this.dome.visible = !int; } this.taille(this.lw, this.lh); heure(this.h); const reste = int ? 0 : M.suivre(but, opt.tout); cam.plancher = int ? null : this.plancher; cam.suivre(opt.regard ?? but, dt, opt.sec); if (!int) M.animer(dt, cam.cible); U.uOeil.value.copy(c.position); U.uGrille.value.set(this.W, this.Z, cam.grille, 0); this.r.info.reset();
    const bas = cam.vue === 'epaule', ray = bas ? 26 : Math.max(this.W, this.Z) / 32 + 6, f = new T.Vector3(); c.getWorldDirection(f); f.y = 0; f.normalize(); if (int) dedans(this.h); if (!this.q.pas || int || !((this.nOmbre = (this.nOmbre ?? -1) + 1) % this.q.pas)) { this.ombres.cadrer(cam.cible.clone().addScaledVector(f, bas ? 12 : 1), ray); this.ombres.dessiner(this.r); }
    { const d = bas ? 20 : cam.dist + this.Z / 32 * .6, b = U.uBrumeP.value; b.set(d * (1 - METEO.brume * .45), bas ? .012 : .02, .10, .5); b.y *= 1 + METEO.brume * 5; } U.uTrou.value.w = 0; if (int) dedans(this.h);
    { const P = new T.Vector3(but.x, but.y + .85, but.z), d = P.distanceTo(c.position), q = P.project(c); U.uTrou.value.set(Math.round((q.x * .5 + .5) * this.W), Math.round((q.y * .5 + .5) * this.Z), d - .9, cam.grille ? 26 : this.Z * 1.55 / (2 * d * Math.tan(c.fov * Math.PI / 360))); U.uTrouY.value = but.y; }
    this.r.setClearColor(int ? 0x07080D : 0, 1); this.r.setRenderTarget(this.post.scene); this.r.clear(); this.r.render(M.scene, c); this.post.finir(c, opt); return reste;
  }
}
