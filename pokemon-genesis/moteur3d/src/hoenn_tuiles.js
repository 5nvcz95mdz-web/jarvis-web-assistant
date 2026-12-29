// Relevé des tuiles du jeu d'origine : à quoi correspond chaque numéro de tuile 8×8. Aucune image, seulement des numéros.
// e escalier de pierre, F face avant de falaise, G pente à gauche (haut à droite), D pente à droite, B bord arrière, a arbre, w eau, W cascade, h herbe, H hautes herbes, s sable, t terre, p allée claire, r roche plate
export const plages = s => { const o = []; for (const q of s.trim().split(/\s+/)) { if (!q) continue; const [a, z] = q.split('-').map(v => parseInt(v, 16)); for (let i = a; i <= (z ?? a); i++) o.push(i); } return o; };
export const REPERES = { Lilycove: [0, 5], Rustboro: [0, 3], Mossdeep: [0, 6], Pacifidlog: [0, 15], Mauville: [0, 2], Slateport: [0, 1], Dewford: [0, 11], Lavaridge: [0, 12], Fallarbor: [0, 13], Fortree: [0, 4], Sootopolis: [0, 7], EverGrande: [0, 8], FrontiereO: [26, 4], FrontiereE: [26, 14], Memoria: [24, 21], Clementi: [0, 0] };
export const COMMUN = {
  h: '002 003 031 182 192 0BD', H: '010-013 020-023', s: '108 118', t: '10C 11C 0FC 12C', p: '106 116 0F6 126', w: '1C6-1C9 11E 10E 1C0 1C1', W: '1F0-1F5', r: '052 053 062 063 072 073',
  B: '041-045 047-049 030 032-035 0AE 0AF', G: '046 050 051 056 057 060 061 066 067 070 071 076 077', D: '04A-04D 054 055 05A-05D 064 065 06A 06B 074 075 07A 07B', F: '04E 04F 05E 05F 080-08C 090-09C 0D0 0D1 0E0 0E1',
  e: '0B8 0B9', a: '004 014 026 036 006 007 016 00E 01E 008-00D 018-01D 180 181 190 191 028-02F 038-03F 1A0-1A5 0CC 0CD 0EC',
};
export const SECONDS = {
  Fallarbor: { F: '300-305 310-315 340 341 350 351', D: '320 321 330 331', G: '324 325 334 335 344 345 354 355', a: '286-289 296-299 2A6-2A9 2B6-2B9 2C0-2C3 2D0-2D3 2E0-2E3 2F0-2F3' },
  Mossdeep: { a: '220-223 230-233 240 241 250 251 266 267 320-322 330-332 340-342 350-352 360-362 370-372' },
  Sootopolis: { e: '208 209' },
  Dewford: { a: '248 258 20A 21A 268 278' },
  Lavaridge: { a: '22C 22D 23C-23F 24C 24D 24F 25C 25F 26C 26E 26F 27C-27F 28C-28F 29C-29F' },
  Fortree: { a: '320 330 240-243 250 251 230-232 260-262 271-273 281-283', h: '302 303 312 313' },
};
// moitié gauche des troncs : 2 arbre géant (trois cases), 1 grand arbre (deux cases), 0 petit
export const TRONCS = { 0x01E: 0, 0x03D: 1, 0x03F: 1, 0x1A3: 1, 0x039: 1 }, TRONCS2 = { Mossdeep: { 0x251: 1, 0x267: 1, 0x372: 2 }, Lavaridge: { 0x28D: 1, 0x29D: 1 } };
// forêts serrées : une cime par case
export const DENSES = { COMMUN: '004 014 026 036', Fortree: '320 330', Dewford: '248 258 268 278 20A 21A' };
// coin haut gauche de petits objets reconnus
export const MOTIFS = { 0x058: 'rocher', 0x08D: 'recif', 0x19E: 'PANNEAU', 0x135: 'PANNEAU' };
// tuiles sans objet propre : rives, corniches, morceaux déjà rendus par un motif
export const CONNUES = new Set(plages('1D0-1D9 06C-06F 07C-07F 08F 09F 0FD 0FE 10D 11D 12D 12E 078 079 088 089 08E 09D 09E 059 068 069 136 145 146 0B5 0C5 1C0-1C5 1B0-1BF'));

// hauteurs entre cartes voisines : SOCLES décale toute une carte, TERRES seulement ce qui n'est pas au niveau de la mer
export const SOCLES = { '0,4': 8, '0,35': 4, '0,27': 2, '0,28': 2, '0,12': 3, '0,13': 2, '0,29': 2, '0,31': 1, '26,13': -3 }, TERRES = {};
