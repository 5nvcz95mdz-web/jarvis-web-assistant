// Programme principal : fait tourner le jeu, lit chaque image, l'affiche en 3D.
import * as T from 'three';
import fabrique from '../noyau/noyau.js';
import wasm from '../noyau/noyau.wasm';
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
import { NIV, EAU, MER, LAC } from './champ.js';
import { convertir } from './convertir.js';
import { Tuiles } from './tuiles.js';
import * as Sauve from './sauvegarde.js';
import sols from '../ressources/sols.png'; import reliefs from '../ressources/reliefs.png'; import feuilles from '../ressources/feuilles.png'; import fleurs from '../ressources/fleurs.png'; import scenes from '../ressources/vallee.json';
const CIEL = { 1: { couvert: .12 }, 3: { pluie: .55, couvert: .75 }, 4: { neige: .8, couvert: .55 }, 5: { pluie: .85, couvert: 1, orage: 1 }, 6: { brume: .8, couvert: .5 }, 7: { cendre: .8, couvert: .45, brume: .25 }, 8: { sable: .9, couvert: .25, brume: .55 }, 9: { brume: 1, couvert: .5 }, 11: { couvert: .8 }, 13: { pluie: 1, couvert: 1 }, 15: { pluie: .5, couvert: .6 } };
const ESSAI = new URLSearchParams(location.search).has('essai');
export class Genesis {
  constructor(racine) {
    document.head.append(Object.assign(document.createElement('style'), { textContent: STYLE })); this.ui = new Interface(racine); this.R = { qualite: 'auto', vue: 'hd2d', volume: .8, flou: 1, lisse: '0' }; try { Object.assign(this.R, JSON.parse(localStorage.getItem('genesis-reglages') ?? '{}')); } catch { }
    this.acc = 0; this.serie = -1; this.mode = 'accueil'; this.flou = 1; this.lent = 0; this.vus = 0;
  }
  async preparer() {
    this.jeu = await Jeu.creer(fabrique, wasm); const q = new URLSearchParams(location.search).get('q') ?? (this.R.qualite === 'auto' ? matchMedia('(pointer: coarse)').matches ? 'basse' : 'moyenne' : this.R.qualite); this.qualite = q; this.moteur = await Moteur.creer(this.ui.toile, { sols, reliefs, feuilles, fleurs }, q); this.moteur.cam.changer(this.R.vue); this.entrees = new Entrees(this.ui.toile); this.ui.entrees = this.entrees; this.son = new Son(this.jeu); this.son.regler(this.R.volume);
    const M = this.moteur.monde; this.perso = new Personnages(M); this.part = new Particules(M); this.int = new Interieur(M); this.geo = new Geographie(this.jeu, M, scenes, convertir); this.ui.surTaille = (w, h) => this.moteur.taille(w, h); this.ui.ajuster(); this.ui.bVue.onclick = () => this.changerVue(); this.ui.bOpt.onclick = () => this.reglages();
  }
  async accueillir() {
    const inclus = document.getElementById('jeu-inclus'); let rom = null; if (inclus) rom = await degonfler(inclus.textContent); else { const r = await Sauve.lire('rom'); if (r) rom = new Uint8Array(r); } const cle = rom && Sauve.empreinte(rom), etat = cle && await Sauve.lire('etat-' + cle);
    this.ui.montrerAccueil({ inclus: !!rom, reprise: !!etat, surFichier: async f => { this.ui.etat('Lecture du fichier…'); const o = new Uint8Array(await f.arrayBuffer()); try { await this.demarrer(o, false); Sauve.ecrire('rom', o); } catch (e) { this.ui.etat(e.message); } }, surDepart: async reprise => { this.ui.etat('Hoenn se réveille…'); await new Promise(r => setTimeout(r, 30)); try { await this.demarrer(rom, reprise && etat); } catch (e) { console.error(e); this.ui.etat(e.message); } } });
  }
  async demarrer(rom, etat) {
    this.cle = Sauve.empreinte(rom); this.jeu.charger(rom, await Sauve.lire('pile-' + this.cle)); if (!this.jeu.genesis) { this.ui.dire('Ce fichier n’est pas la version Genesis : affichage 2D seulement.', 5000); } if (etat && !this.jeu.reprendre(etat)) this.ui.dire('Reprise impossible : la partie repart de l’écran-titre.'); this.pile = new Sauve.Pile(this.jeu, this.cle); this.geo.entetes = null; this.ui.jouer(); this.mode = 'jeu'; this.son.ouvrir(); addEventListener('pointerdown', () => this.son.ouvrir(), { passive: true }); addEventListener('keydown', () => this.son.ouvrir()); addEventListener('visibilitychange', () => document.hidden && this.garder()); addEventListener('pagehide', () => this.garder()); if (!ESSAI) { this.t0 = performance.now(); requestAnimationFrame(this.boucle); }
  }
  garder() { if (this.mode !== 'jeu') return; Sauve.ecrire('etat-' + this.cle, this.jeu.etat()); }
  // ---- une image ----
  boucle = t => { requestAnimationFrame(this.boucle); const dt = Math.min(.1, Math.max(0, (t - this.t0) / 1000)); this.t0 = t; if (document.hidden) return; const k = this.entrees.lire(dt), v = this.entrees.turbo ? 4 : 1; this.acc += dt * HZ * v; const n = Math.min(Math.floor(this.acc + .05), v > 1 ? 9 : 4); this.acc = Math.min(1, Math.max(0, this.acc - n)); for (let i = 0; i < n; i++) { this.jeu.image(k, this.en3D ? 3 : 1); this.son.envoyer(v > 1 && i % v); } this.ordres(); this.afficher(dt); if (this.pile.veiller(n)) this.ui.dire('Partie enregistrée'); this.adapter(dt); };
  ordres() { const e = this.entrees, c = this.moteur.cam; for (const a of e.actions.splice(0)) { if (a === 'vue') this.changerVue(); if (a === 'loin') e.dZoom *= 1.12; if (a === 'pres') e.dZoom /= 1.12; if (a === 'options') this.reglages(); if (a === 'plein') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); } const m = c.vue === 'epaule' ? .9 : .62; c.butLacet = Math.max(-m, Math.min(m, c.butLacet + e.dLacet)); c.zoom = Math.max(.55, Math.min(1.7, c.zoom * e.dZoom)); e.dLacet = 0; e.dZoom = 1; }
  sol = (x, z, s) => { if (this.dedans) return this.int.sol(x, z); const c = this.moteur.monde.champ, i = c.i(Math.floor(x), Math.floor(z)), eau = i >= 0 && (c.sol[i] === MER || c.sol[i] === LAC); const p = c.pont(x, z, s?.altitude || (this.nage ? 1 : this.altJ)); if (p !== null) return p; return eau ? c.niv[i] * NIV + EAU + .04 : c.hauteur(x, z); };
  afficher(dt) {
    const j = this.jeu, m = this.moteur, v = j.cliche(), ui = this.ui; if (!v || !v.image) { this.ecranEntier(dt, null); return; }
    const e = j.entete(v.groupe, v.numero); this.dedans = !this.geo.peut(v.groupe, v.numero) && this.geo.interieur(e); this.en3D = this.dedans || this.geo.peut(v.groupe, v.numero); const f = v.fondu / 16, couleur = [(v.couleurFondu & 31) / 31, (v.couleurFondu >> 5 & 31) / 31, (v.couleurFondu >> 10 & 31) / 31];
    if (v.terrain) this.coin = this.geo.entrer(v.groupe, v.numero, j.place()); if (v.transition && !v.terrain && this.pos && this.en3D) { this.assaut(dt); return; } if (this.assautT) { this.assautT = 0; m.cam.elan = 1; m.cam.virage = 0; } if (!v.terrain || !this.en3D) { this.ecranEntier(dt, v, f, couleur); return; }
    this.int.g.visible = this.int.go.visible = this.dedans; if (this.dedans) { this.piece(dt, j, v, e, f, couleur); return; }
    this.nage = !!(v.avatar & 8); this.altJ = v.sprites.find(o => o.drapeaux & JOUEUR)?.altitude ?? 3; this.perso.poser(j, v, this.coin, m.cam.lacet, this.sol, this.flou < .5 ? dt : 0); const p = this.perso.joueur, neuf = this.dernier !== this.geo.cle && (!this.pos || p.distanceTo(this.pos) > 6 || this.flou > .5); this.dernier = this.geo.cle; (this.pos ??= new T.Vector3()).copy(p); this.geo.autour(p, m.cam.vue === 'large' ? 70 : 52, neuf);
    for (const q of v.portes) { const o = this.portesVues ??= {}; if (!q.serie || o[q.serie] === v.serie) continue; const d = m.monde.portes.get((this.coin.x + q.x - 7) + ',' + (this.coin.z + q.y - 7)); if (d) d.but = q.etat === 1 || q.etat === 2 ? 1 : 0; }
    const h = v.heure + v.minute / 60; let ec = h - m.h; if (ec > 12) ec -= 24; if (ec < -12) ec += 24; m.h = Math.abs(ec) > .6 || neuf ? h : (m.h + ec * Math.min(1, dt * .8) + 24) % 24; const C = CIEL[v.meteo] ?? {}; for (const k in METEO) METEO[k] += ((C[k] ?? 0) - METEO[k]) * (neuf ? 1 : Math.min(1, dt * .7));
    this.part.effets(this.perso.effets, this.sol); this.part.animer(dt, m.cam.cible, this.petales(p)); this.flou += (0 - this.flou) * Math.min(1, dt * 7); if (this.flou < .02 || neuf) this.flou = 0; m.dessiner(dt, p, { tout: neuf, sec: neuf, fondu: f, couleur, flou: this.flou, champ: +this.R.flou }); this.surimpression(j); if (v.annonce !== this.annonce) { if (this.annonce !== undefined && this.en3D) ui.annoncer(j.nomLieu(this.geo.e)); this.annonce = v.annonce; } ui.cadre.className = 'cadre'; this.etat = 'monde';
  }
  // pièce : maquette, caméra cadrée sur elle
  piece(dt, j, v, e, f, couleur) {
    const m = this.moteur, neuf = this.int.montrer(j, e) || this.dernier !== this.geo.cle; this.dernier = this.geo.cle; this.nage = false; this.perso.poser(j, v, this.coin, m.cam.lacet, this.sol); const p = this.perso.joueur, L = this.int.l, H = this.int.h; (this.pos ??= new T.Vector3()).copy(p); m.h = v.heure + v.minute / 60;
    const serre = (q, n, d, k) => n <= 2 * d ? n / 2 + (q - n / 2) * k : Math.max(d, Math.min(n - d, q)), r = this.regard ??= new T.Vector3(); r.set(serre(p.x, L, 6.5, .45), 0, serre(p.z, H, 4.6, .55)); this.part.effets(this.perso.effets, this.sol); this.part.animer(dt, m.cam.cible, 0, true); if (neuf) this.flou = 0; this.flou += (0 - this.flou) * Math.min(1, dt * 7); if (this.flou < .02) this.flou = 0;
    m.dessiner(dt, p, { regard: r, dedans: true, sec: neuf, fondu: f, couleur, flou: this.flou, champ: +this.R.flou * .8 }); this.surimpression(j); this.annonce = v.annonce; this.ui.cadre.className = 'cadre'; this.etat = 'piece';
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
  reglages() { const j = this.jeu; this.ui.montrerOptions(this.R, (k, v) => { if (k === 'volume') this.son.regler(+v); if (k === 'vue') this.moteur.cam.changer(v); if (k === 'qualite' && v !== 'auto') this.moteur.regler(this.qualite = v); this.noter(); }, [['Exporter la sauvegarde (.sav)', () => Sauve.telecharger('Pokemon-Genesis.sav', j.sauvegarde())], ['Importer une sauvegarde (.sav)', () => { const f = Object.assign(document.createElement('input'), { type: 'file', accept: '.sav' }); f.onchange = async () => { const o = new Uint8Array(await f.files[0].arrayBuffer()); await Sauve.ecrire('pile-' + this.cle, o); await Sauve.effacer('etat-' + this.cle); this.mode = 'relance'; location.reload(); }; f.click(); }], ['Revenir à l’écran-titre', async () => { await Sauve.effacer('etat-' + this.cle); this.mode = 'relance'; location.reload(); }]]); }
  // qualité automatique : suit la fluidité réelle
  adapter(dt) { if (this.R.qualite !== 'auto' || this.etat !== 'monde') return; this.lent += (dt - this.lent) * .03; if (++this.vus < 150) return; const N = ['basse', 'moyenne', 'haute'], i = N.indexOf(this.qualite); if (this.lent > .026 && i > 0) { this.moteur.regler(this.qualite = N[i - 1]); this.plafond = i - 1; this.vus = 0; } else if (this.lent < .0175 && this.vus > 900 && i < Math.min(2, this.plafond ?? 2)) { this.moteur.regler(this.qualite = N[i + 1]); this.vus = 0; } }
}
async function degonfler(b64) { const b = atob(b64.trim()), o = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return new Uint8Array(await new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }
const g = globalThis.GENESIS = new Genesis(document.getElementById('jeu')); g.T = T; g.TOUCHES = TOUCHES; if (ESSAI) g.Tuiles = Tuiles; g.pret = g.preparer().then(() => ESSAI ? null : g.accueillir()).catch(e => { console.error(e); g.erreur = String(e.stack ?? e); g.ui.accueil.innerHTML = '<div class="boite"><h1>Affichage 3D indisponible</h1><p class="sous">Ce navigateur ne propose pas WebGL 2. Essaie avec une version récente de Chrome, Edge, Firefox ou Safari.</p></div>'; });
