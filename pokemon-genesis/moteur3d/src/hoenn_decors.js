// Relevé des petits décors de Hoenn : numéros de tuiles et de métatuiles, aucune image. Les modèles sont dans decors.js.
import { plages } from './hoenn_tuiles.js';
// ouvrages en lignes, reconnus au quart de case. h : pièce horizontale (rangée du haut), v : pièce verticale, q : bloc de 8 px, d : bloc dont le dessus est décalé d'une rangée, x : morceau sans objet propre
const LIGNES = {
  COMMUN: { cloture: { h: '12F 15E 15F 17E 17F', v: '10F 0FF 18E', x: '13F 16E 16F 18F 017' }, muret: { q: '0AA-0AD 0BB 0BC' }, culture: { q: '024 025' }, poutre: { h: '178 179', v: '198 19C', x: '188 189 1A8 18C 19B 19A 1AA' } },
  Rustboro: { grille: { h: '35A 35B 359 35C 37A 37B', v: '379 37C', x: '36A 36B 369 36C 38A 38B 38D 38E' } },
  Lilycove: { garde: { h: '346 347 366 367 363', v: '365 368', x: '356 357 376 377 373' } },
  Mauville: { pieux: { h: '23C', v: '24C', x: '25C' } },
  EverGrande: { rempart: { d: '210 211 220 221 230 231 250 251 260 261 270 271', x: '240 241 280 281' } },
  Sootopolis: { creme: { d: '205-207 226-229 232-234 235 26F', x: '215-217 236-239 242-245 27F' } },
  Clementi: { haie: { q: '200-206 20C-20F 210 218 219 263-266 269' } },
  FrontiereO: { parterre: { q: '33B-33D 34B-34E 35C 35D 36B-36D 37B-37D 3E3 3F3' } },
  FrontiereE: { parterre: { q: '33B-33D 34B-34E 35C 35D 36B-36D 37B-37D 2BD' } },
};
// objets posés, reconnus par leur métatuile d'ancrage : « numéros type[:variante] [dx dz] », dx et dz depuis le coin haut gauche de la case (milieu du bord sud par défaut)
const POSES = {
  COMMUN: `004 fleurs:rouge`,
  Slateport: `20B,28D panier:bocaux; 20C,28E jarre:brun; 213,214 panier:fleurs; 21B,21C jarre:vert; 223 jarre:rouge; 22B jarre:orange; 344 panier:fruits; 366 etude; 32E,336,33F caisse; 32F,33E caisse:etiquette; 337 caisse:verte; 243 boule; 32D bitte; 2F2 parasol:bleu 1 .55; 2F4 parasol:rouge 1 .55; 2F6 parasol:vert 1 .55; 2E8 transat:bleu .5 1.4; 2E9 transat:blanc .5 1.4`,
  Rustboro: `21A,21B LAMPADAIRE; 2C1 boule`,
  Lilycove: `310 mangeoire`,
  Mauville: `206 fleurs:rouge; 208-20F fleurs:rose; 210-217 fleurs:jaune; 298 velos 1.5 .9; 2B3 jardiniere; 2B4 jardiniere:longue .5 2`,
  Mossdeep: `300 rocher:blanc`,
  EverGrande: `220,23B,23F,202,203 boule; 288-28F tulipes:rose; 290-297 tulipes:jaune; 298-29F tulipes:rose .5 .55; 2A0-2A7 tulipes:jaune .5 .55`,
  Lavaridge: `2A0 dome 0 .5; 304 machine; 20F,21E fleurs:rouge`,
  Fallarbor: `219,21A,223 eboulis; 29B,2EC,2ED,2FC,29F,2A7 pousses; 2F9 pousses`,
  Pacifidlog: `207,20F,2AD eboulis; 217,21F eboulis:gros`,
  Memoria: `325 stele; 324 stele:vive; 32B veilleuse; 32A veilleuse:arc`,
  FrontiereO: `202,203,205 boule; 39E drapeau .5 1.9; 3F6 drapeau .5 1.9; 3EE drapeau .9 1.9; 3C6 drapeau .55 1.9; 226 lanterne:colonne`,
  FrontiereE: `202,203 boule; 39E drapeau .5 1.9; 3F6 drapeau .5 1.9; 3EE drapeau .9 1.9; 3EA drapeau .9 1.9`,
};
// ouvrages propres à une carte : « type[:variante] x z [mesures…] », en cases
const LIEUX = {
  '0,1': `auvent:orange 8.5 32.9 4 2.2; auvent:orange 16.5 9.9 4 2.2; auvent:bleu 2.5 43.8 4 2.3; auvent:bleu 2.5 47.8 4 2.3; auvent:bleu 2.5 51.8 4 2.3; auvent:bleu 10.5 43.8 3 2.3; auvent:bleu 10.5 47.8 3 2.3; auvent:bleu 10.5 51.8 3 2.3; cale 22.5 36.7; voilier:deux 34.5 38.1; voilier 37.6 38.3; voilier 35.5 45.8; voilier 36.6 49.4; fanal 33 54.6`,
  '0,3': `fontaine 28.5 40.9`,
  '0,5': `balise 61.5 34.9; arche 70.5 6`,
  '0,6': `fusee 64 8; portique 61.5 8; portique 66.5 8 -1`,
};
const id = s => s.split(',').flatMap(q => plages(q)), memo = new Map();
export function tablesDecors(nom, carte) {
  const k = nom + '|' + carte; if (memo.has(k)) return memo.get(k); const lignes = new Map(), poses = new Map(), P = s => { const [n, v = ''] = s.split(':'); return [n, v]; };
  for (const o of [LIGNES.COMMUN, LIGNES[nom] ?? {}]) for (const [g, r] of Object.entries(o)) for (const [role, s] of Object.entries(r)) for (const i of plages(s)) lignes.set(i, [g, role]);
  for (const [s, base] of [[POSES.COMMUN, 0], [POSES[nom] ?? '', 0]]) for (const q of s.split(';').map(v => v.trim()).filter(Boolean)) { const [ids, type, dx = .5, dz = 1] = q.split(/\s+/); for (const i of id(ids)) (poses.get(i) ?? poses.set(i, []).get(i)).push([...P(type), +dx, +dz]); }
  const lieux = (LIEUX[carte] ?? '').split(';').map(v => v.trim()).filter(Boolean).map(q => { const [type, x, z, ...m] = q.split(/\s+/); return [...P(type), +x, +z, ...m.map(Number)]; }), r = { lignes, poses, lieux }; memo.set(k, r); return r;
}
