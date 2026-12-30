// Banc d'essai du moteur 3D hors navigateur : fait tourner le vrai jeu avec le noyau WebAssembly.
//   import { Banc } from './banc.mjs'; const b = await Banc.ouvrir('jeu.gba'); b.nouvelle(); b.aller('75,1', 32, 8); fs.writeFileSync('x.etat', b.j.etat())
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
import fabrique from '../noyau/noyau.js'; import { Jeu, TOUCHES } from '../src/jeu.js';
const ICI = path.dirname(fileURLToPath(import.meta.url)); export { TOUCHES };
const ORDRES = { aller: 1, drapeau: 2, variable: 3, pokemon: 4, sauvage: 5, heure: 6, objet: 7, script: 8, vider: 9, soigner: 10, attaque: 11, equipe: 12 };
export function symboles(elf) { const c = elf + '.syms.json'; if (fs.existsSync(c) && fs.statSync(c).mtimeMs > fs.statSync(elf).mtimeMs) return JSON.parse(fs.readFileSync(c)); const S = {}; for (const l of execFileSync('arm-none-eabi-nm', [elf], { maxBuffer: 1 << 28 }).toString().split('\n')) { const q = l.split(' '); if (q.length === 3) S[q[2]] ??= parseInt(q[0], 16); } fs.writeFileSync(c, JSON.stringify(S)); return S; }
export class Banc {
  static async ouvrir(rom, sauvegarde) { const b = new Banc(); b.S = symboles(rom.replace(/\.gba$/, '.elf')); b.j = await Jeu.creer(fabrique, fs.readFileSync(path.join(ICI, '../noyau/noyau.wasm'))); b.j.charger(new Uint8Array(fs.readFileSync(rom)), sauvegarde); b.mode = 1; return b; }
  tourner(n = 1, t = 0) { for (let i = 0; i < n; i++) this.j.image(t, this.mode); }
  taper(t, tenir = 4, attendre = 12) { this.tourner(tenir, t); this.tourner(attendre); }
  get ecran() { const a = this.j.u32(this.S.gMain + 4) & ~1; if (!this.inv) { this.inv = new Map(); for (const k in this.S) if (this.S[k] >>> 27 === 1 && !this.inv.has(this.S[k] & ~1)) this.inv.set(this.S[k] & ~1, k); } return this.inv.get(a) ?? a.toString(16); }
  get est_libre() { const j = this.j; return this.ecran === 'CB2_Overworld' && !j.u8(this.S.sLockFieldControls) && j.u8(this.S.sGlobalScriptContextStatus) === 2; }
  scene(maxi = 500, t = TOUCHES.A) { let n = 0; for (let i = 0; i < maxi; i++) { n = this.est_libre ? n + 1 : 0; if (n >= 5) return i; if (this.est_libre) this.tourner(12); else this.taper(t, 4, 10); } return -1; }
  libre(maxi = 90) { let n = 0; for (let i = 0; i < maxi; i++) { n = this.est_libre ? n + 1 : 0; if (n >= 3) return true; this.tourner(10); } return false; }
  nouvelle() { this.tourner(420); for (let i = 0; i < 12; i++) { this.taper(TOUCHES.SELECT, 4, 30); if (['CB2_NewGame', 'CB2_Overworld', 'CB2_LoadMap'].includes(this.ecran)) break; } this.tourner(60); return this.scene(); }
  ordre(nom, ...a) { const p = this.S.gBancCommande; a.forEach((v, i) => this.j.ecrire32(p + 4 + 4 * i, v)); this.j.ecrire32(p, ORDRES[nom]); for (let i = 0; i < 300; i++) { this.tourner(4); if (this.j.u32(p) === 0) return this.j.u32(this.S.gBancResultat); } throw new Error('ordre ' + nom + ' non exécuté'); }
  // fait taire les scènes du récit : Carnet reçu, arrivée et nappe vues, cerf-volant rendu
  calme() { for (const [v, n] of [[0x40E5, 2], [0x40F8, 1], [0x40F9, 0], [0x40FA, 0], [0x40FB, 1], [0x40FC, 1], [0x40FD, 8]]) this.ordre('variable', v, n); for (const d of [0x27, 0x264, 0x265, 0x269, 0x280]) this.ordre('drapeau', d, 1); }
  aller(carte, x, y) { const [g, n] = carte.split(',').map(Number); this.ordre('aller', g, n, x, y); this.tourner(50); return this.libre(); }
  get lieu() { const s = this.j.u32(this.S.gSaveBlock1Ptr); return [this.j.u8(s + 4) + ',' + this.j.u8(s + 5), this.j.s16(s), this.j.s16(s + 2)]; }
}
