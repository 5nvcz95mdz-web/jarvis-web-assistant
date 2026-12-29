// Géographie : quelles portions de monde afficher autour du joueur, et où les poser.
// Les cartes nouvelles viennent de scènes dessinées pour la 3D ; les autres sont déduites du fichier de jeu (convertir.js).
const COIN = { // carte → scène, position de la carte dans le repère de la scène
  '75,0': ['vallee', 20, -40], '75,1': ['vallee', 20, 2], '75,2': ['vallee', 20, 38], '75,3': ['vallee', 88, -6], '0,9': ['bourg', 0, 0], '0,16': ['bourg', 0, -20], '0,10': ['bourg', 0, -40],
};
export class Geographie {
  constructor(jeu, monde, scenes, convertir) { this.j = jeu; this.m = monde; this.fixes = new Map(scenes.map(s => [s.cle, s])); this.convertir = convertir; this.auto = new Map(); this.la = new Map(); this.places = new Map(); this.cle = null; }
  // morceau de monde qui contient une carte : {cle, s, ox, oz} ou null
  morceau(e) { const c = COIN[e.cle]; if (c) return { cle: c[0], s: this.fixes.get(c[0]), ox: c[1], oz: c[2] }; if (!this.convertir) return null; if (!this.auto.has(e.cle)) this.auto.set(e.cle, this.convertir(this.j, e)); const s = this.auto.get(e.cle); return s ? { cle: e.cle, s, ox: 0, oz: 0 } : null; }
  exterieur(e) { return e.type >= 1 && e.type <= 3 || e.type === 6; }
  // appelée quand la carte courante change ; renvoie son coin dans le monde
  entrer(g, n) {
    const cle = g + ',' + n; if (cle === this.cle) return this.coin; this.cle = cle; this.e = this.j.entete(g, n); if (!this.exterieur(this.e)) return this.coin = { x: 0, z: 0 };
    this.monde ??= this.j.placer(0, 9, 0, 0, 99); const p = this.places.get(cle) ?? this.monde.get(cle) ?? { x: 0, z: 0 }; this.places = this.j.placer(g, n, p.x, p.z, 7); return this.coin = { x: p.x, z: p.z };
  }
  // charge ce qui approche, retire ce qui s'éloigne ; une carte à la fois hors chargement complet
  autour(p, rayon = 58, tout = false) {
    const V = new Map(); for (const [k, q] of this.places) { const d = Math.max(q.x - p.x, p.x - q.x - q.e.l, q.z - p.z, p.z - q.z - q.e.h, 0); if (d > rayon * 1.5) continue; const c = COIN[k], cle = c ? c[0] : k, o = V.get(cle); if (!o || d < o.d) V.set(cle, { d, q, k, ordre: q.d }); }
    for (const [cle, l] of [...this.la]) { const v = V.get(cle), c = v && COIN[v.k]; if (!v || v.q.x - (c ? c[1] : 0) !== l.dx || v.q.z - (c ? c[2] : 0) !== l.dz) { this.m.retirerScene(cle); this.la.delete(cle); } }
    for (const [cle, v] of [...V].sort((a, b) => a[1].ordre - b[1].ordre || a[1].d - b[1].d)) { if (this.la.has(cle) || v.d > rayon) continue; const m = this.morceau(v.q.e); if (!m) continue; const dx = v.q.x - m.ox, dz = v.q.z - m.oz; this.m.ajouterScene(m.s, dx, dz); this.la.set(cle, { dx, dz }); if (!tout) return true; } return false;
  }
  interieur(e) { return e.type === 8 || e.type === 9; }
  peut(g, n) { const e = this.j.entete(g, n); return this.exterieur(e) && !!this.morceau(e); }
}
