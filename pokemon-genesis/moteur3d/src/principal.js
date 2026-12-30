// Programme principal : fait tourner le jeu, lit chaque image, l'affiche en 3D.
import * as T from 'three';
import fabrique from '../noyau/noyau.js';
import wasm from '../noyau/noyau.wasm';
import fabriqueSecours from '../noyau/noyau_secours.js';
import { Moteur } from './moteur.js';
import { Jeu, HZ, TOUCHES, JOUEUR } from './jeu.js';
import { Personnages } from './personnages.js';
import { Geographie } from './cartes.js';
import { Interieur } from './interieur.js';
import { Particules } from './particules.js';
import { Entrees } from './entrees.js';
import { Son } from './son.js';
import { Interface, STYLE } from './interface.js';
import { METEO } from './ciel.js';
import { Recit } from './recit.js'; import { STYLE_RECIT } from './carnet.js';
import { NIV, EAU, MER, LAC } from './champ.js';
import { convertir } from './convertir.js';
import { Tuiles } from './tuiles.js';
import * as Sauve from './sauvegarde.js'; import * as Parties from './parties.js';
import { ETAPES, CAUSES, Blocage, carte3D, verifier3D, rapport } from './demarrage.js';
import { ouvrirJeu, degonfler, base64, png } from './degonfler.js';
import sols from '../ressources/sols.png'; import reliefs from '../ressources/reliefs.png'; import feuilles from '../ressources/feuilles.png'; import fleurs from '../ressources/fleurs.png'; import plantes from '../ressources/plantes.png'; import scenes from '../ressources/vallee.json';
const CIEL = { 1: { couvert: .12 }, 3: { pluie: .55, couvert: .75 }, 4: { neige: .8, couvert: .55 }, 5: { pluie: .85, couvert: 1, orage: 1 }, 6: { brume: .8, couvert: .5 }, 7: { cendre: .8, couvert: .45, brume: .25 }, 8: { sable: .9, couvert: .25, brume: .55 }, 9: { brume: 1, couvert: .5 }, 11: { couvert: .8 }, 13: { pluie: 1, couvert: 1 }, 15: { pluie: .5, couvert: .6 } };
const ESSAI = new URLSearchParams(location.search).has('essai'), VERSION = __VERSION__, LIEN = __LIEN__;
export class Genesis {
  constructor(racine) {
    document.head.append(Object.assign(document.createElement('style'), { textContent: STYLE + STYLE_RECIT })); this.ui = new Interface(racine); this.R = { qualite: 'auto', vue: 'hd2d', volume: .8, flou: 1 }; try { Object.assign(this.R, JSON.parse(localStorage.getItem('genesis-reglages') ?? '{}')); } catch { }
    this.acc = 0; this.serie = -1; this.mode = 'accueil'; this.flou = 1; this.vus = 0; this.version = VERSION;
  }
  // ---- démarrage, étape par étape ----
  passer(e) { this.etape = e; this.ui.attendre(ETAPES[e]); return new Promise(r => setTimeout(r, 12)); }
  async preparer() {
    this.stock = Sauve.stock; Sauve.hoteDePage(); await this.passer('noyau'); try { this.jeu = await Jeu.creer(fabrique, wasm, fabriqueSecours); } catch (e) { throw Object.assign(e, { cause_: 'noyau' }); }
    await this.ui.pret; try { this.ui.decorer(await png(plantes)); } catch (e) { console.warn('Accueil sans paysage :', e); }
    await this.passer('ecran'); this.carte = carte3D(); verifier3D(this.carte); this.qualite = new URLSearchParams(location.search).get('q') ?? (this.R.qualite !== 'auto' ? this.R.qualite : this.carte.logiciel ? 'legere' : matchMedia('(pointer: coarse)').matches ? 'basse' : 'moyenne'); try { this.moteur = await Moteur.creer(this.ui.toile, { sols, reliefs, feuilles, fleurs }, this.qualite); } catch (e) { throw Object.assign(e, { cause_: 'webgl' }); }
    this.fautesGL = []; this.moteur.r.debug.onShaderError = (gl, p, v, f) => { const t = [gl.getProgramInfoLog(p), gl.getShaderInfoLog(v), gl.getShaderInfoLog(f)].filter(Boolean).join(' ').trim().slice(0, 300); console.error('Dessin refusé :', t); if (this.fautesGL.length < 4) this.fautesGL.push(t); }; this.ui.toile.addEventListener('webglcontextlost', e => { e.preventDefault(); this.perdu = true; this.garder(); setTimeout(() => this.perdu && this.panne(new Blocage('perdu')), 1500); }); this.ui.toile.addEventListener('webglcontextrestored', () => { this.perdu = false; if (this.mode === 'jeu') this.ui.fermer(); });
    await this.passer('monde'); this.moteur.cam.changer(this.R.vue); this.entrees = new Entrees(this.ui.toile); this.entrees.actif = () => this.mode === 'jeu' && this.ui.accueil.hidden && !this.ui.options.open && !this.recit?.carnet.ouvert; this.ui.entrees = this.entrees; this.son = new Son(this.jeu); this.son.regler(this.R.volume);
    const M = this.moteur.monde; this.perso = new Personnages(M); this.part = new Particules(M); this.int = new Interieur(M); this.geo = new Geographie(this.jeu, M, scenes, convertir); this.ui.surTaille = (w, h) => this.moteur.taille(w, h); this.ui.ajuster(); this.ui.bVue.onclick = () => this.changerVue(); this.ui.bOpt.onclick = () => this.reglages(); this.recit = new Recit(this);
  }
  async accueillir() {
    await this.passer('partie'); if (document.readyState === 'loading') await new Promise(r => addEventListener('DOMContentLoaded', r, { once: true })); const bloc = document.getElementById('jeu-inclus');
    if (bloc) { this.inclus = true; await this.passer('fichier'); const t = bloc.textContent; bloc.remove(); try { this.rom = await degonfler(await base64(t, p => this.ui.attendre(ETAPES.fichier, p))); } catch (e) { throw Object.assign(e, { cause_: 'fichier' }); } } else { const r = await Sauve.lire('rom'); if (r) this.rom = new Uint8Array(r); } await this.accueil();
  }
  async accueil(message) { // parties du joueur, fichier du jeu, commandes
    let parties = []; const notes = []; if (this.rom) { this.cle = Sauve.empreinte(this.rom); this.jeu.charger(this.rom); parties = await Parties.lister(this.jeu, this.cle); } else await Sauve.cles();
    if (this.carte.logiciel) notes.push('L’accélération graphique est coupée sur ce navigateur : l’image sera moins fine et moins fluide. Tu peux l’activer dans ses réglages.'); if (!Sauve.stock.durable) notes.push('Cette page ne peut rien enregistrer ici. Avant de la fermer, exporte ta sauvegarde depuis les réglages du jeu.');
    this.etape = 'accueil'; this.ui.montrerAccueil({ pret: !!this.rom, inclus: this.inclus, parties, version: 'Version ' + this.version, notes, surFichier: f => this.recevoir(f), surAction: (...a) => this.agir(...a) }); if (message) this.ui.etat(message); return parties;
  }
  async recevoir(f) { // le fichier du jeu, ou une sauvegarde
    try {
      this.ui.etat('Lecture du fichier…'); const b = new Uint8Array(await f.arrayBuffer()); if (b.length < 900000) { let o; try { o = Sauve.lireExport(b); } catch { throw new Error('Ce fichier n’est ni le jeu ni une sauvegarde.'); } if (!this.rom) throw new Error('Choisis d’abord le fichier du jeu, puis la sauvegarde.'); await Parties.importer(this.jeu, this.cle, o); await this.accueil('Sauvegarde ajoutée à « Mes parties ».'); return; }
      const o = await ouvrirJeu(b, p => this.ui.etat('Lecture du fichier… ' + Math.round(p * 100) + ' %')); if (!this.jeu.reconnaitre(o)) throw new Error('Ce fichier est un autre jeu : il faut « Pokemon-Genesis.html ».'); this.rom = o; this.inclus = false; Sauve.ecrire('rom', o); if (!(await this.accueil()).some(p => p.direct || p.sauve)) await this.agir('nouvelle', 1);
    } catch (e) { console.error(e); this.ui.etat(e.message); }
  }
  async agir(quoi, i, n) {
    try { if (quoi === 'effacer') { await Parties.effacer(i); await this.accueil('Partie effacée.'); } else if (quoi === 'exporter') this.exporter(await Parties.pile(i)); else { this.ui.etat('Hoenn se réveille…'); await new Promise(r => setTimeout(r, 30)); await this.demarrer(i, quoi, n); } } catch (e) { this.panne(e); }
  }
  exporter(o) { Sauve.exporter(o).catch(e => { if (e?.code !== 'declined') { const t = 'Cette page ne peut pas enregistrer de fichier ici.'; this.ui.etat(t); this.ui.dire(t, 4000); } }); }
  async demarrer(i, quoi, n) { // quoi : reprendre, sauve, avant (copie n) ou nouvelle
    this.etape = 'depart'; this.place = i; let { pile, etat } = quoi === 'nouvelle' ? {} : await Parties.ouvrir(this.jeu, i, this.cle, quoi === 'reprendre' ? 'direct' : quoi, n); this.jeu.charger(this.rom, pile); if (etat && !this.jeu.reprendre(etat)) this.ui.dire('Reprise impossible : la partie repart de la dernière sauvegarde.', 5000); this.pile = new Parties.Pile(this.jeu, i, this.cle); this.geo.entetes = null; this.pos = null; this.etat = this.annonce = this.dernier = undefined; this.acc = 0; this.recit.raz(); this.ui.calque(null); this.ui.jouer(); this.mode = this.etape = 'jeu'; this.son.ouvrir(); this.tGarde = this.t0 = performance.now(); if (this.lance) return; this.lance = true;
    addEventListener('pointerdown', () => this.son.ouvrir(), { passive: true }); addEventListener('keydown', () => this.son.ouvrir()); addEventListener('visibilitychange', () => document.hidden && this.garder()); addEventListener('pagehide', () => this.garder()); if (!ESSAI) requestAnimationFrame(this.boucle);
  }
  async quitter() { await this.garder(); this.mode = 'accueil'; this.recit.raz(); this.son.taire(); await this.accueil(); } // retour à l'accueil, partie gardée là où elle en est
  // la page dit la vraie cause de l'arrêt et garde la partie
  panne(e, cause) {
    console.error(e); this.erreur ??= String(e?.stack ?? e); const c = cause ?? e?.cause_ ?? 'autre', actes = this.mode === 'jeu' ? [['Recharger et reprendre', () => { this.garder(); setTimeout(() => location.reload(), 400); }], ...(this.perdu ? [] : [['Continuer quand même', () => { this.fautes = 0; this.ui.fermer(); }]])] : [['Réessayer', () => location.reload()]]; this.ui.montrerPanne(CAUSES[c] ?? CAUSES.autre, rapport(this, e), LIEN, actes);
  }
  garder() { if (this.mode !== 'jeu' || !this.pos) return; return Parties.garder(this.place, this.cle, this.jeu); } // jamais depuis l'écran-titre : la reprise en cours serait perdue
  // ---- une image ----
  boucle = t => { requestAnimationFrame(this.boucle); if (this.perdu || this.mode !== 'jeu') return; try { this.tour(t); this.fautes = 0; } catch (e) { this.fautes = (this.fautes ?? 0) + 1; if (this.fautes === 1) console.error(e); if (this.fautes === 4) this.panne(e); } };
  tour(t) { // sur un appareil lent, le jeu garde sa vitesse : ce sont des images qui sautent
    const dt = Math.min(.25, Math.max(0, (t - this.t0) / 1000)), reel = (t - this.t0) / 1000; this.t0 = t; if (document.hidden) return; const k = this.recit.filtrer(this.entrees.lire(dt)), v = this.entrees.turbo ? 4 : 1; this.acc += dt * HZ * v; const n = Math.min(Math.floor(this.acc + .05), v > 1 ? 24 : 15); if (n) this.entrees.frappes = 0; this.acc = Math.min(1, Math.max(0, this.acc - n)); for (let i = 0; i < n; i++) { this.jeu.image(k, this.en3D ? 3 : 1); this.son.envoyer(v > 1 && i % v); }
    this.recit.ecouter(); this.ordres(); this.afficher(dt); if (this.pile.veiller(n)) this.ui.dire(Sauve.stock.durable ? 'Partie enregistrée' : 'Partie gardée jusqu’à la fermeture de la page'); this.adapter(reel); this.controler(); if (t - this.tGarde > 40000) { this.tGarde = t; this.garder(); }
  }
  controler() { // le monde s'affiche-t-il vraiment ? une image toute noire alors qu'aucun fondu n'est en cours est une panne, pas un choix
    if (this.controle || this.etat !== 'monde' || (this.vues = (this.vues ?? 0) + 1) < 90) return; if (this.jeu.cliche().fondu > 2) return; this.controle = true; this.noir = !this.moteur.eclaire(); if (this.noir && this.qualite !== 'legere') { this.moteur.regler(this.qualite = this.R.qualite = this.qualite === 'basse' ? 'legere' : 'basse'); this.vues = 0; this.controle = false; } else if (this.noir) this.panne(new Error('image noire'), 'ecran');
  }
  ordres() { const e = this.entrees, c = this.moteur.cam; for (const a of e.actions.splice(0)) { if (a === 'vue') this.changerVue(); if (a === 'loin') e.dZoom *= 1.12; if (a === 'pres') e.dZoom /= 1.12; if (a === 'options') this.reglages(); if (a === 'carnet') this.recit.carnet.basculer(); if (a === 'plein') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); } const m = c.vue === 'epaule' ? .9 : .62; c.butLacet = Math.max(-m, Math.min(m, c.butLacet + e.dLacet)); c.zoom = Math.max(.55, Math.min(1.7, c.zoom * e.dZoom)); e.dLacet = 0; e.dZoom = 1; }
  sol = (x, z, s) => { if (this.dedans) return this.int.sol(x, z); const c = this.moteur.monde.champ, i = c.i(Math.floor(x), Math.floor(z)), eau = i >= 0 && (c.sol[i] === MER || c.sol[i] === LAC); const p = c.pont(x, z, s?.altitude || (this.nage ? 1 : this.altJ)); if (p !== null) return p; return eau ? c.niv[i] * NIV + EAU + .04 : c.hauteur(x, z); };
  afficher(dt) {
    const j = this.jeu, m = this.moteur, v = j.cliche(), ui = this.ui; if (!v || !v.image) { this.ecranEntier(dt, null); return; }
    const e = j.entete(v.groupe, v.numero); this.dedans = !this.geo.peut(v.groupe, v.numero) && this.geo.interieur(e); this.en3D = this.dedans || this.geo.peut(v.groupe, v.numero); const f = v.fondu / 16, couleur = [(v.couleurFondu & 31) / 31, (v.couleurFondu >> 5 & 31) / 31, (v.couleurFondu >> 10 & 31) / 31];
    if (v.terrain) this.coin = this.geo.entrer(v.groupe, v.numero, j.place()); if (v.transition && !v.terrain && this.pos && this.en3D) { this.assaut(dt); return; } if (this.assautT) { this.assautT = 0; m.cam.elan = 1; m.cam.virage = 0; } if (!v.terrain || !this.en3D) { this.ecranEntier(dt, v, f, couleur); return; }
    this.int.g.visible = this.int.go.visible = this.dedans; if (this.dedans) { this.piece(dt, j, v, e, f, couleur); return; }
    this.nage = !!(v.avatar & 8); this.altJ = v.sprites.find(o => o.drapeaux & JOUEUR)?.altitude ?? 3; this.perso.poser(j, v, this.coin, m.cam.lacet, this.sol, this.flou < .5 ? dt : 0); const p = this.perso.joueur, neuf = this.dernier !== this.geo.cle && (!this.pos || p.distanceTo(this.pos) > 6 || this.flou > .5); this.dernier = this.geo.cle; (this.pos ??= new T.Vector3()).copy(p); this.geo.autour(p, m.cam.vue === 'large' ? 70 : 52, neuf);
    for (const q of v.portes) { const o = this.portesVues ??= {}; if (!q.serie || o[q.serie] === v.serie) continue; const d = m.monde.portes.get((this.coin.x + q.x - 7) + ',' + (this.coin.z + q.y - 7)); if (d) d.but = q.etat === 1 || q.etat === 2 ? 1 : 0; }
    const h = v.heure + v.minute / 60; let ec = h - m.h; if (ec > 12) ec -= 24; if (ec < -12) ec += 24; m.h = Math.abs(ec) > .6 || neuf ? h : (m.h + ec * Math.min(1, dt * .8) + 24) % 24; const C = CIEL[v.meteo] ?? {}; for (const k in METEO) METEO[k] += ((C[k] ?? 0) - METEO[k]) * (neuf ? 1 : Math.min(1, dt * .7));
    this.part.effets(this.perso.effets, this.sol); this.part.animer(dt, m.cam.cible, this.petales(p)); this.flou += (0 - this.flou) * Math.min(1, dt * 7); if (this.flou < .02 || neuf) this.flou = 0; this.recit.dehors(dt, p); m.dessiner(dt, p, { tout: neuf, sec: neuf, fondu: f, couleur, flou: this.flou, champ: +this.R.flou * (1 - .9 * m.cam.poids), ...this.recit.options(dt) }); this.surimpression(j); if (v.annonce !== this.annonce) { if (this.annonce !== undefined && this.en3D) ui.annoncer(j.nomLieu(this.geo.e)); this.annonce = v.annonce; } ui.cadre.className = 'cadre'; this.etat = 'monde';
  }
  // pièce : maquette, caméra cadrée sur elle
  piece(dt, j, v, e, f, couleur) {
    const m = this.moteur, neuf = this.int.montrer(j, e) || this.dernier !== this.geo.cle; this.dernier = this.geo.cle; this.nage = false; this.perso.poser(j, v, this.coin, m.cam.lacet, this.sol); const p = this.perso.joueur, L = this.int.l, H = this.int.h; (this.pos ??= new T.Vector3()).copy(p); m.h = v.heure + v.minute / 60;
    const serre = (q, n, d, k) => n <= 2 * d ? n / 2 + (q - n / 2) * k : Math.max(d, Math.min(n - d, q)), r = this.regard ??= new T.Vector3(); r.set(serre(p.x, L, 6.5, .45), 0, serre(p.z, H, 4.6, .55)); this.part.effets(this.perso.effets, this.sol); this.part.animer(dt, m.cam.cible, 0, true); if (neuf) this.flou = 0; this.flou += (0 - this.flou) * Math.min(1, dt * 7); if (this.flou < .02) this.flou = 0;
    this.recit.dedansMoulin(this.geo.cle, m.monde.scene, m.monde.m.solide); m.dessiner(dt, p, { regard: r, dedans: true, sec: neuf, fondu: f, couleur, flou: this.flou, champ: +this.R.flou * .8 }); this.surimpression(j); this.annonce = v.annonce; this.ui.cadre.className = 'cadre'; this.etat = 'piece';
  }
  // un combat commence : deux éclats de lumière, la caméra plonge en tournant, puis le noir
  assaut(dt) {
    const t = this.assautT = (this.assautT ?? 0) + dt, c = this.moteur.cam, q = Math.min(1, t / 1.5), e = q * q * (3 - 2 * q), eclat = Math.max(0, 1 - Math.abs(t - .1) / .09, 1 - Math.abs(t - .36) / .09) * .75, noir = Math.min(1, Math.max(0, (t - 1.05) / .4)); c.elan = 1 - .62 * e; c.virage = e * e * .85; const r = this.regard && this.dedans ? this.regard.lerp(this.pos, Math.min(1, dt * 5)) : undefined; this.moteur.dessiner(dt, this.pos, { regard: r, dedans: this.dedans, fondu: Math.max(eclat, noir), couleur: noir > eclat ? [.02, .03, .05] : [1, 1, 1], flou: Math.min(.55, e * .5), champ: 0 }); this.ui.calque(null); this.ui.cadre.className = 'cadre'; this.etat = 'assaut';
  }
  petales(p) { const t = performance.now(); if (t - (this._pt ?? 0) > 900) { this._pt = t; let n = 0; for (const [k, L] of this.moteur.monde.par) { const [a, b] = k.split(',').map(Number); if (Math.abs(a * 16 + 8 - p.x) < 22 && Math.abs(b * 16 + 8 - p.z) < 20) for (const e of L) if (e.t === 'arbre' && e.e === 'cerisier') n++; } this._p = Math.min(1, n / 7); } return this._p; }
  // textes et menus du terrain : calque BG0 et éléments d'interface, par-dessus le monde
  surimpression(j) { const s = j.fond(0), L = this.perso.interface; let d = s; if (L.length) { const t = this.tampon ??= new Uint8ClampedArray(240 * 160 * 4), t32 = this.t32 ??= new Uint32Array(t.buffer); if (s) t.set(s); else t32.fill(0); this.pV ??= j.N._malloc(64 * 64 * 4); for (const n of L.slice().reverse()) { const o = j.oam(n); if (o.cache) continue; const r = j.N._n_sprite(n, this.pV, 64, 0); if (!r) continue; const l = r & 255, h = r >> 8, b = this.pV >> 2, H = j.N.HEAPU32; let Y0 = o.y; if (Y0 + h > 256) Y0 -= 256; for (let y = 0; y < h; y++) { const Y = Y0 + y; if (Y < 0 || Y >= 160) continue; for (let x = 0; x < l; x++) { const X = o.x + x, c = H[b + y * 64 + x]; if (c && X >= 0 && X < 240) t32[Y * 240 + X] = c; } } } d = t; } this.ui.calque(d); }
  // combats, sac, équipe, écran-titre : l'écran du jeu, net, devant le monde flouté
  ecranEntier(dt, v, f = 0, couleur) {
    const src = this.jeu.ecranGBA(), s = new Uint32Array(src.buffer, src.byteOffset, 256 * 160); let uni = true; const c0 = s[0] & 0xFFFFFF; for (let i = 7; i < 256 * 160; i += 53) if ((i & 255) < 240 && (s[i] & 0xFFFFFF) !== c0) { uni = false; break; } this.ui.plein(src); this.ui.cadre.className = 'cadre plein' + (uni && this.pos ? ' noir' : ''); const m = this.moteur; this.flou += (1 - this.flou) * Math.min(1, dt * 7); if (this.pos && this.etat !== undefined) { m.dessiner(dt, this.pos, { fondu: uni ? 1 : Math.max(.12, f), couleur: uni ? [(c0 & 255) / 255, (c0 >> 8 & 255) / 255, (c0 >> 16 & 255) / 255] : couleur, flou: this.flou }); } this.etat = this.pos ? 'ecran' : undefined;
  }
  changerVue(v) { const c = this.moteur.cam; c.changer(v); this.R.vue = c.vue; this.noter(); this.ui.dire({ hd2d: 'Vue trois quarts', epaule: 'Vue rapprochée', large: 'Panorama' }[c.vue]); }
  noter() { try { localStorage.setItem('genesis-reglages', JSON.stringify(this.R)); } catch { } }
  reglages() { const j = this.jeu; this.ui.montrerOptions(this.R, (k, v) => { if (k === 'volume') this.son.regler(+v); if (k === 'vue') this.moteur.cam.changer(v); if (k === 'qualite' && v !== 'auto') this.moteur.regler(this.qualite = v); this.noter(); }, [['Revenir à l’accueil, partie gardée', () => this.quitter()], ['Exporter la sauvegarde', () => this.exporter(j.sauvegarde())], ['Copier le détail technique', () => this.ui.montrerDetail(rapport(this))]]); }
  // qualité automatique : suit la fluidité réelle, vite à la baisse, prudemment à la hausse
  adapter(dt) {
    if (this.etat !== 'monde' || dt > 1) return; this.moyen = this.moyen ? this.moyen + (dt - this.moyen) * .05 : dt; if (this.R.qualite !== 'auto' || ++this.vus < (this.moyen > .1 ? 14 : 45)) return; const N = ['legere', 'basse', 'moyenne', 'haute'], i = N.indexOf(this.qualite), changer = q => { this.moteur.regler(this.qualite = N[q]); this.vus = 0; this.moyen = 0; };
    if (this.moyen > .055 && i > 0) changer(this.plafond = i > 1 ? 1 : 0); else if (this.moyen > (i > 1 ? .026 : .045) && i > 0 && this.vus > 120) changer(this.plafond = i - 1); else if (this.moyen < .0175 && this.vus > 900 && i >= 0 && i < Math.min(3, this.plafond ?? 3) && !this.carte.logiciel) changer(i + 1);
  }
}
document.getElementById('secours')?.remove(); const g = globalThis.GENESIS = new Genesis(document.getElementById('jeu')); g.T = T; g.TOUCHES = TOUCHES; if (ESSAI) g.Tuiles = Tuiles;
g.pret = g.preparer().then(() => ESSAI ? null : g.accueillir()).catch(e => g.panne(e));
