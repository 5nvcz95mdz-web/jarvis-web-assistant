// Parties du joueur : trois places. Chacune a la sauvegarde du jeu (menu « Sauver »), une reprise instantanée et des copies précédentes.
// Rien n'est jamais remplacé en silence : ce qui va l'être est d'abord rangé parmi les copies.
import * as S from './sauvegarde.js';
export const PLACES = 3;
const GARDEES = 4, q = i => i > 1 ? '-' + i : '', kPile = i => 'pile-genesis' + q(i), kEtat = (i, v) => 'etat-' + v + q(i), kFiche = i => 'fiche-' + i, kAvant = i => 'avant-' + i;
const BADGE = 0x867, LIGUE = 0x864, UTILE = 3968, SECTEUR = 4096;
const badges = lire => { let n = 0; for (let i = 0; i < 8; i++) n += lire(BADGE + i); return n; };
export function ficheDePile(j, o) { // ce que dit une sauvegarde du jeu ; null si elle est vide ou abîmée
  if (!o || o.length < 28 * SECTEUR) return null; const d = new DataView(o.buffer, o.byteOffset, o.length); let mieux = -1, T = null; for (let p = 0; p < 2; p++) { const t = {}; let c = 0; for (let s = 0; s < 14; s++) { const b = (p * 14 + s) * SECTEUR; if (d.getUint32(b + 0xFF8, true) !== 0x8012025) continue; t[d.getUint16(b + 0xFF4, true)] = b; c = Math.max(c, d.getUint32(b + 0xFFC, true)); } if (Object.keys(t).length === 14 && c > mieux) { mieux = c; T = t; } } if (!T) return null;
  const u = T[0], a = n => T[1 + Math.floor(n / UTILE)] + n % UTILE; return fiche(j, i => o[u + i], d.getInt8(a(4)), d.getInt8(a(5)), n => o[a(j.t.oDrapeaux + (n >> 3))] >> (n & 7) & 1); }
export function ficheDuJeu(j) { const u = j.u32(j.a.sauve2), s = j.u32(j.a.sauve1); return fiche(j, i => j.u8(u + i), j.s8(s + 4), j.s8(s + 5), n => j.drapeau(n)); }
function fiche(j, u, g, n, drapeau) { let lieu = ''; try { lieu = j.nomLieu(j.entete(g, n)); } catch { } return { nom: j.lireLettres(u, 8), lieu, badges: badges(drapeau), ligue: !!drapeau(LIGUE), h: u(14) | u(15) << 8, m: u(16) }; }
async function ranger(i, sorte, contenu, fiche, v) { const L = (await S.lire(kAvant(i))) ?? [], date = fiche?.date ?? Date.now(), k = `avant-${i}-${Date.now()}-${sorte}`; if (!await S.ecrire(k, contenu)) return; L.unshift({ k, sorte, fiche, v, date }); for (const x of L.splice(GARDEES)) await S.effacer(x.k); await S.ecrire(kAvant(i), L); }
export async function lister(j, v) {
  let K = new Set(await S.cles()); if (!K.has(kPile(1))) for (const a of K) if (/^pile-[0-9a-f]+-/.test(a)) { const o = await S.lire(a); if (o && !S.vierge(o)) { await S.ecrire(kPile(1), o); K.add(kPile(1)); break; } } // sauvegarde d'une version 0.1
  const L = []; for (let i = 1; i <= PLACES; i++) { const F = (K.has(kFiche(i)) && await S.lire(kFiche(i))) || {}, o = K.has(kPile(i)) ? await S.lire(kPile(i)) : null, s = o && ficheDePile(j, o); L.push({ i, direct: K.has(kEtat(i, v)) ? F.direct ?? {} : null, sauve: s ? { ...s, date: F.sauve } : null, avant: (K.has(kAvant(i)) && await S.lire(kAvant(i)) || []).filter(x => x.sorte === 'pile' || x.v === v) }); } return L;
}
export async function ouvrir(j, i, v, quoi, n) { // 'direct' : là où on en était ; 'sauve' : dernière sauvegarde du menu ; 'avant' : n-ième copie → { pile, etat }
  const F = (await S.lire(kFiche(i))) ?? {}, pile = await S.lire(kPile(i)), etat = await S.lire(kEtat(i, v)); if (quoi === 'direct') return { pile, etat }; if (etat) { await ranger(i, 'etat', etat, F.direct, v); await S.effacer(kEtat(i, v)); } if (quoi !== 'avant') return { pile, etat: null };
  const L = (await S.lire(kAvant(i))) ?? [], x = L.find(x => x.k === n), o = x && await S.lire(x.k); if (!o) return { pile, etat: null }; if (x.sorte === 'etat') { await S.ecrire(kEtat(i, v), o); await S.ecrire(kFiche(i), { ...F, direct: x.fiche }); } else { if (pile) await ranger(i, 'pile', pile, { ...(ficheDePile(j, pile) ?? {}), date: F.sauve }, v); await S.ecrire(kPile(i), o); await S.ecrire(kFiche(i), { ...F, sauve: x.date }); }
  const L2 = ((await S.lire(kAvant(i))) ?? []).filter(y => y.k !== x.k); await S.ecrire(kAvant(i), L2); await S.effacer(x.k); return x.sorte === 'etat' ? { pile, etat: o } : { pile: o, etat: null }; }
export async function effacer(i) { for (const k of await S.cles()) if (k === kPile(i) || k === kFiche(i) || k === kAvant(i) || k.startsWith(kAvant(i) + '-') || (/^etat-[0-9a-f]+-[0-9a-f]+(-\d)?$/.test(k) && (i > 1 ? k.endsWith('-' + i) && k.split('-').length === 4 : k.split('-').length === 3))) await S.effacer(k); }
export async function importer(j, v, o) { if (!ficheDePile(j, o)) throw new Error('Cette sauvegarde est vide ou abîmée.'); const p = (await lister(j, v)).find(x => !x.direct && !x.sauve); if (!p) throw new Error('Les trois places sont prises : efface d’abord une partie.'); await S.ecrire(kPile(p.i), o); await S.ecrire(kFiche(p.i), { sauve: Date.now() }); return p.i; }
export const pile = i => S.lire(kPile(i));
export async function garder(i, v, j) { const e = j.etat(), f = { ...ficheDuJeu(j), date: Date.now() }; await S.ecrire(kEtat(i, v), e); const F = (await S.lire(kFiche(i))) ?? {}; await S.ecrire(kFiche(i), { ...F, direct: f }); }
export class Pile { // surveille la sauvegarde du jeu et la recopie quand il a fini de l'écrire (il met quelques secondes à tout enregistrer)
  constructor(j, i, v) { this.j = j; this.i = i; this.v = v; this.n = 0; this.vu = this.ecrit = S.somme(j.sauvegarde()); }
  veiller(images) { if ((this.n += images) < 75) return false; this.n = 0; const s = this.j.sauvegarde(), h = S.somme(s), fini = h === this.vu; this.vu = h; if (!fini || h === this.ecrit) return false; this.ecrit = h; this.noter(s); S.garantir(); return true; }
  async noter(s) { const { i, v, j } = this, a = await S.lire(kPile(i)), F = (await S.lire(kFiche(i))) ?? {}; if (a && !S.vierge(a)) await ranger(i, 'pile', a, { ...(ficheDePile(j, a) ?? {}), date: F.sauve }, v); await S.ecrire(kPile(i), s); await S.ecrire(kFiche(i), { ...((await S.lire(kFiche(i))) ?? {}), sauve: Date.now() }); }
}
