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
  // appelée quand la carte courante change ; p : place du joueur dans la carte ; renvoie le coin de la carte dans le monde
  entrer(g, n, p) {
    const cle = g + ',' + n; if (cle === this.cle) return this.coin; this.cle = cle; this.e = this.j.entete(g, n); if (!this.exterieur(this.e)) return this.coin = { x: 0, z: 0 };
    this.monde ??= this.j.placer(0, 9, 0, 0, 99); const q = this.places.get(cle) ?? this.monde.get(cle) ?? { x: 0, z: 0 }; this.places = this.placer(cle, q.x, q.z, p ?? { x: this.e.l / 2, y: this.e.h / 2 }); return this.coin = { x: q.x, z: q.z };
  }
  // cartes voisines, la plus proche du joueur d'abord : les boucles du monde qui ne se referment pas exactement ne se voient que loin de lui
  placer(cle, x, z, p) {
    const P = new Map(), F = [], N = new Map(), ent = k => { if (!N.has(k)) N.set(k, this.j.entete(...k.split(',').map(Number))); return N.get(k); }, px = x + p.x, pz = z + p.y, d = (e, X, Z) => Math.max(X - px, px - X - e.l, Z - pz, pz - Z - e.h, 0);
    const pousser = (k, X, Z, o) => { const e = ent(k); if (!P.has(k) && this.exterieur(e)) F.push({ k, e, x: X, z: Z, d: d(e, X, Z), o }); };
    pousser(cle, x, z, 0); while (F.length) { let m = 0; for (let i = 1; i < F.length; i++) if (F[i].d < F[m].d || F[i].d === F[m].d && F[i].o < F[m].o) m = i; const [q] = F.splice(m, 1); if (P.has(q.k)) continue; if (q.d > 150) break; const c = COIN[q.k], L = [q]; if (c) for (const [k, v] of Object.entries(COIN)) if (v[0] === c[0] && k !== q.k && !P.has(k)) { const X = q.x - c[1] + v[1], Z = q.z - c[2] + v[2]; L.push({ k, e: ent(k), x: X, z: Z, d: d(ent(k), X, Z), o: q.o + 1 }); }
      for (const w of L) { P.set(w.k, { e: w.e, x: w.x, z: w.z, d: w.o }); for (const r of w.e.raccords) { if (r.sens < 1 || r.sens > 4) continue; const k = r.g + ',' + r.n, f = ent(k); pousser(k, r.sens === 4 ? w.x + w.e.l : r.sens === 3 ? w.x - f.l : w.x + r.decalage, r.sens === 1 ? w.z + w.e.h : r.sens === 2 ? w.z - f.h : w.z + r.decalage, w.o + 1); } } }
    return P;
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
