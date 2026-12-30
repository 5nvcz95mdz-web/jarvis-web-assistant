// Le jeu (noyau GBA) vu par le moteur 3D : mémoire, cliché de l'image affichée, cartes, commandes.
export const TOUCHES = { A: 1, B: 2, SELECT: 4, START: 8, DROITE: 16, GAUCHE: 32, HAUT: 64, BAS: 128, R: 256, L: 512 };
export const HZ = 16777216 / 280896;                     // images par seconde de la console
const ALPHABET = " ÀÁÂÇÈÉÊËÌこÎÏÒÓÔŒÙÚÛÑßàáねçèéêëìまîïòóôœùúûñºªわ&+ぁぃぅぇぉゃ=;がぎ~げござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽっ¿¡ウエオカキクケÍ%()セソタチツテトナニヌâノハヒフヘホíミムメモヤユヨラリルレロワヲンァィゥェォャ<>ガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポッ0123456789!?.-·…“”‘’♂♀¥,×/ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz▶:ÄÖÜäöü········$";
export const ATTACHE = 1, JOUEUR = 2, AFFINE = 4, FIGE = 8;
const AD = ['cliche', 'actif', 'groupes', 'plan', 'sauve1', 'sauve2', 'main', 'objets', 'sprites', 'graphismes', 'effets', 'terrain', 'combat', 'palNue', 'palTeinte', 'carte', 'regions', 'meteo', 'avatar', 'ombre', 'palettesObjets', 'spritesCombat', 'nbCombattants', 'decorCombat', 'jauges', 'places', 'typeCombat', 'texte', 'texteCombat', 'especes', 'enCombat', 'taches', 'scenes'];
const ME = ['tSprite', 'oSprites', 'oPortes', 'tObjet', 'nObjets', 'tModeleObjet', 'oDrapeaux', 'oVariables', 'oPos', 'tSpriteJeu', 'tTuiles', 'tPlan', 'nLieux', 'nEffets', 'oNom', 'oGenre', 'suiveur', 'tEspece', 'tCombattant', 'oEspece', 'oNomEspece', 'oPV', 'oPVMax', 'oNiveau'];
export class Jeu {
  static async creer(fabrique, wasmBinary, secours) { // en WebAssembly ; là où il est interdit (aperçu restreint), la même chose en JavaScript pur
    globalThis.window ??= globalThis; const j = new Jeu(); try { if (typeof WebAssembly !== 'object') throw new Error('WebAssembly absent'); j.N = await fabrique({ wasmBinary }); j.sorte = 'WebAssembly'; } catch (e) { if (!secours) throw e; j.N = await secours({}); j.sorte = 'JavaScript (' + String(e?.message ?? e).slice(0, 90) + ')'; } j.N._n_demarrer(); return j; }
  charger(rom, sauvegarde) { // rom, sauvegarde : Uint8Array
    const N = this.N, T = 33554432; this.pRom ??= N._malloc(T); N.HEAPU8.fill(0xFF, this.pRom, this.pRom + T); N.HEAPU8.set(rom.subarray(0, T), this.pRom); let ps = 0; if (sauvegarde) { ps = N._malloc(sauvegarde.length); N.HEAPU8.set(sauvegarde, ps); }
    const ok = N._n_charger(this.pRom, rom.length, ps, sauvegarde?.length ?? 0); if (ps) N._free(ps); if (!ok) throw new Error('Ce fichier n’est pas un jeu GBA lisible.'); this.rom = rom; this.serieScene = undefined; this.zones = null; this.annuaire(rom); this.pSon ??= N._malloc(16384); this.pSauve ??= N._malloc(131072); this.pFond ??= N._malloc(240 * 160 * 4); this.horloge(); return this;
  }
  reconnaitre(rom) { this.annuaire(rom); return this.genesis; }
  annuaire(rom) { // « GENESIS3D » : table des adresses utiles, écrite par src/genesis_3d.c
    const M = [71, 69, 78, 69, 83, 73, 83, 51, 68, 0, 0, 0], d = new DataView(rom.buffer, rom.byteOffset, rom.byteLength); let p = -1; for (let i = 0; i < rom.length - 200; i += 4) { if (rom[i] !== 71 || rom[i + 1] !== 69) continue; let k = 0; while (k < 12 && rom[i + k] === M[k]) k++; if (k === 12) { p = i; break; } } this.genesis = p >= 0; if (p < 0) return;
    this.a = {}; this.t = {}; const n = d.getUint32(p + 16, true); AD.forEach((k, i) => { this.a[k] = i < n ? d.getUint32(p + 20 + i * 4, true) : 0; }); ME.forEach((k, i) => { this.t[k] = d.getUint16(p + 20 + n * 4 + i * 2, true); }); this.modeles = new Map(); for (let i = 0; i < this.t.nEffets; i++) this.modeles.set(this.u32(this.a.effets + i * 4), i);
  }
  horloge() { const d = new Date(); this.N._n_horloge(Math.floor(d.getTime() / 1000) - d.getTimezoneOffset() * 60); }
  // ---- mémoire de la console ----
  p(a) { const z = this.zones ??= [0, 0, this.N._n_adresse(1), this.N._n_adresse(2), 0, this.N._n_adresse(5), this.N._n_adresse(3), this.N._n_adresse(4), this.pRom, this.pRom], h = a >>> 24; return h === 2 ? z[2] + (a & 0x3FFFF) : h === 3 ? z[3] + (a & 0x7FFF) : h === 8 || h === 9 ? this.pRom + (a & 0x1FFFFFF) : h === 6 ? z[6] + (a & 0x1FFFF) : h === 5 ? z[5] + (a & 0x3FF) : h === 7 ? z[7] + (a & 0x3FF) : 0; }
  valide(a) { const h = a >>> 24; return h === 2 || h === 3 || h === 8 || h === 9; }
  u8(a) { return this.N.HEAPU8[this.p(a)]; } s8(a) { return this.u8(a) << 24 >> 24; } u16(a) { return this.N.HEAPU16[this.p(a) >> 1]; } s16(a) { return this.u16(a) << 16 >> 16; } u32(a) { return this.N.HEAPU32[this.p(a) >> 2]; } s32(a) { return this.u32(a) | 0; }
  octets(a, n) { const p = this.p(a); return this.N.HEAPU8.subarray(p, p + n); }
  mots(a, n) { const p = this.p(a) >> 1; return this.N.HEAPU16.subarray(p, p + n); }
  ecrire8(a, v) { this.N.HEAPU8[this.p(a)] = v; } ecrire32(a, v) { this.N.HEAPU32[this.p(a) >> 2] = v; }
  // ---- marche ----
  image(touches, mode = 1) { if (this.genesis) this.ecrire8(this.a.actif, mode); this.N._n_image(touches); }
  son(maxi = 4096) { const n = this.N._n_son(this.pSon, maxi); return this.N.HEAP16.subarray(this.pSon >> 1, (this.pSon >> 1) + n * 2); }
  sauvegarde() { this.N._n_sauvegarde(this.pSauve); return this.N.HEAPU8.slice(this.pSauve, this.pSauve + 131072); }
  etat() { const n = this.N._n_etat_taille(), p = this.N._malloc(n + 1048576), t = this.N._n_etat_garder(p), r = this.N.HEAPU8.slice(p, p + t); this.N._free(p); return r; }
  reprendre(e) { const p = this.N._malloc(e.length); this.N.HEAPU8.set(e, p); const ok = this.N._n_etat_reprendre(p, e.length); this.serieScene = undefined; this.N._free(p); return !!ok; }
  ecranGBA() { const p = this.N._n_adresse(0); return this.N.HEAPU8.subarray(p, p + 256 * 160 * 4); }
  fond(n) { const k = this.N._n_fond(n, this.pFond, 0); return k ? this.N.HEAPU8.subarray(this.pFond, this.pFond + 240 * 160 * 4) : null; }
  oam(n) { const a = this.N._n_adresse(4) >> 1, H = this.N.HEAPU16, o = H[a + n * 4], b = H[a + n * 4 + 1], c = H[a + n * 4 + 2]; return { y: o & 255, x: (b & 511) << 23 >> 23, affine: o >> 8 & 1, cache: (o >> 8 & 3) === 2, mode: o >> 10 & 3, priorite: c >> 10 & 3 }; }
  // ---- cliché de l'image affichée (accordé à l'OAM affichée) ----
  cliche() {
    if (!this.genesis) return null; const c = this.a.cliche, H = this.N.HEAPU8, b = this.p(c), v = this.vue ??= {}; if (!v.d || v.d.buffer !== H.buffer) { v.d = new DataView(H.buffer); } const d = v.d, t = this.t;
    v.image = d.getUint32(b, true); v.ecran = d.getUint32(b + 4, true) & ~1; v.cameraX = d.getInt16(b + 12, true); v.cameraY = d.getInt16(b + 14, true); v.groupe = H[b + 16]; v.numero = H[b + 17]; v.nombre = H[b + 18]; v.joueur = H[b + 19]; v.avatar = H[b + 20]; v.meteo = H[b + 21]; v.fondu = H[b + 22]; v.obscurite = H[b + 23]; v.couleurFondu = d.getUint16(b + 24, true); v.heure = H[b + 26]; v.minute = H[b + 27]; v.enCombat = H[b + 28]; v.verrou = H[b + 29]; v.serie = H[b + 30]; v.transition = H[b + 31]; v.annonce = H[b + 32]; v.terrain = v.ecran === (this.a.terrain & ~1); v.combat = v.ecran === (this.a.combat & ~1);
    v.portes = []; for (let i = 0; i < 4; i++) { const q = b + t.oPortes + i * 8; v.portes.push({ x: d.getInt16(q, true), y: d.getInt16(q + 2, true), etat: H[q + 4], serie: H[q + 5] }); }
    v.sprites = []; for (let i = 0; i < v.nombre; i++) { const q = b + t.oSprites + i * t.tSprite, s = { modele: d.getUint32(q, true), fonction: d.getUint32(q + 4, true) & ~1, x: d.getInt16(q + 8, true), y: d.getInt16(q + 10, true), x2: d.getInt16(q + 12, true), y2: d.getInt16(q + 14, true), coinX: d.getInt8(q + 16), coinY: d.getInt8(q + 17), premier: H[q + 18], nombre: H[q + 19], objet: H[q + 20], drapeaux: H[q + 21], altitude: H[q + 22], direction: H[q + 23] }; s.effet = this.modeles.get(s.modele) ?? -1; s.meteo = this.valide(s.modele) && (this.u16(s.modele) & 0xFFF8) === 0x1200; v.sprites.push(s); } return v;
  }
  // ---- cartes ----
  entete(g, n) { const cle = g + ',' + n; this.entetes ??= new Map(); if (this.entetes.has(cle)) return this.entetes.get(cle); const a = this.u32(this.u32(this.a.groupes + g * 4) + n * 4), pl = this.u32(a), ev = this.u32(a + 4), co = this.u32(a + 12), e = { g, n, cle, a, plan: pl, l: this.s32(pl), h: this.s32(pl + 4), bord: this.u32(pl + 8), cases: this.u32(pl + 12), primaire: this.u32(pl + 16), secondaire: this.u32(pl + 20), lieu: this.u8(a + 0x14), meteo: this.u8(a + 0x15), type: this.u8(a + 0x16), evenements: ev, raccords: [], grotte: this.u8(a + 0x1A) >> 5 & 1 };
    if (co) { const k = this.s32(co), q = this.u32(co + 4); for (let i = 0; i < k && i < 12; i++) e.raccords.push({ sens: this.u8(q + i * 12), decalage: this.s32(q + i * 12 + 4), g: this.u8(q + i * 12 + 8), n: this.u8(q + i * 12 + 9) }); } this.entetes.set(cle, e); return e; }
  // texte du jeu : lettres seulement, sans les commandes d'affichage
  lireTexte(a, max = 400) { return this.lireLettres(i => this.u8(a + i), max); }
  lireLettres(u, max) { let s = ''; for (let i = 0; i < max; i++) { const c = u(i); if (c === 0xFF) break; if (c === 0xFE || c === 0xFA || c === 0xFB) { s += c === 0xFB ? '\n\n' : '\n'; continue; } if (c === 0xFC) { const k = u(++i); i += k === 4 ? 3 : k === 11 || k === 16 ? 2 : [7, 9, 10, 15, 21, 22, 23, 24].includes(k) ? 0 : 1; continue; } if (c === 0xFD) { i++; continue; } s += ALPHABET[c] === '·' ? '' : ALPHABET[c]; } return s; }
  nomLieu(e) { return this.lireTexte(this.u32(this.a.regions + e.lieu * 8 + 4), 40); }
  drapeau(n) { const s = this.u32(this.a.sauve1); return n ? this.u8(s + this.t.oDrapeaux + (n >> 3)) >> (n & 7) & 1 : 0; }
  variable(n) { return this.u16(this.u32(this.a.sauve1) + this.t.oVariables + (n - 0x4000) * 2); } // variables de l'histoire (0x4000 et suivantes)
  // demandes de mise en scène faites par le jeu depuis la dernière lecture (file de huit) : [[scène, argument], …]
  scenes() { const a = this.a.scenes; if (!a) return []; const s = this.u8(a), n = this.serieScene === undefined ? 0 : Math.min(8, s - this.serieScene & 255), r = []; for (let i = n - 1; i >= 0; i--) { const q = this.u16(a + 4 + ((s - i) & 7) * 2); r.push([q & 255, q >> 8]); } this.serieScene = s; return r; }
  // case du joueur dans la carte courante
  place() { const a = this.u32(this.a.sauve1) + this.t.oPos; return { x: this.s16(a), y: this.s16(a + 2) }; }
  // cartes voisines, placées par proximité depuis une carte ancrée
  placer(g, n, x, z, pas = 6) {
    const F = [[this.entete(g, n), x, z, 0]], P = new Map([[g + ',' + n, { e: F[0][0], x, z, d: 0 }]]); while (F.length) { const [e, X, Z, d] = F.shift(); if (d >= pas) continue; for (const r of e.raccords) { if (r.sens < 1 || r.sens > 4) continue; const k = r.g + ',' + r.n; if (P.has(k)) continue; const f = this.entete(r.g, r.n), x2 = r.sens === 4 ? X + e.l : r.sens === 3 ? X - f.l : X + r.decalage, z2 = r.sens === 1 ? Z + e.h : r.sens === 2 ? Z - f.h : Z + r.decalage; P.set(k, { e: f, x: x2, z: z2, d: d + 1 }); F.push([f, x2, z2, d + 1]); } } return P;
  }
}
