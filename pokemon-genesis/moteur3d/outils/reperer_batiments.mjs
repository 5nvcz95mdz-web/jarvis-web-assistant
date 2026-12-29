// Repère les bâtiments de toutes les cartes extérieures d'après des modèles relevés à la main, et écrit src/hoenn_batiments.js.
// Le résultat ne contient que des emplacements (nombres) : aucune image, aucune carte.
// usage : node reperer_batiments.mjs <rom> <liste des cartes .json> [--ecrire]
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { Banc } from '../essais/banc.mjs'; import { Tuiles, cases } from '../src/tuiles.js'; import { relief } from '../src/relief.js'; import { PORTES } from '../src/batir.js';
const ICI = path.dirname(fileURLToPath(import.meta.url)), [, , rom, liste, ecrire] = process.argv, b = await Banc.ouvrir(rom), j = b.j; b.tourner(2);
const CARTES = JSON.parse(fs.readFileSync(liste)).filter(q => [1, 2, 3, 6].includes(q.type) || /MtPyre|SkyPillar_(Top|Out)|Safari/.test(q.n));
// modèle : type, carte, x, y (coin haut gauche), largeur, hauteur [, décalage en y de l'emprise, hauteur de l'emprise]
const MODELES = `
soins PetalburgCity 19 13 4 4
boutique PetalburgCity 24 10 4 3 -1 4
arene DewfordTown 5 13 6 5
chaumiere Route119 32 106 4 4
chaumiere Route114 25 33 5 4
chaumiere Route109 10 2 5 4
chaumiere SlateportCity 24 41 6 4
myokara DewfordTown 1 0 5 4
myokara DewfordTown 7 5 4 4
fleuriste Route104 3 15 6 4
cabanon Route104 15 47 5 4
chapiteau SlateportCity 8 8 5 5
chapiteau VerdanturfTown 1 3 5 5
chapiteau FallarborTown 6 3 5 5
siege RustboroCity 7 7 10 9
ecole RustboroCity 9 25 9 6
gres RustboroCity 7 34 5 5
gres RustboroCity 24 30 7 5
gres RustboroCity 24 42 6 5
ardoise RustboroCity 31 15 5 5
ardoise RustboroCity 28 24 5 5
immeuble RustboroCity 3 43 7 9
immeuble RustboroCity 31 39 4 8
halle SlateportCity 25 7 7 6
pagode SlateportCity 2 22 5 5
musee_mer SlateportCity 28 22 6 5
chantier SlateportCity 24 32 8 7
lavandia MauvilleCity 34 2 5 4
lavandia MauvilleCity 18 11 4 4
lavandia MauvilleCity 31 11 5 4
brique MauvilleCity 36 11 4 5
brique Route110 14 12 6 5
brique Route111 11 109 5 5
casino MauvilleCity 5 10 7 4
mirage Route111 18 53 3 6
sommet Route111 29 105 5 9
vergazon VerdanturfTown 0 11 4 4
vergazon VerdanturfTown 8 11 5 4
vergazon VerdanturfTown 16 12 4 4
autequia FallarborTown 0 3 4 4
autequia FallarborTown 5 14 4 4
autequia Route113 32 2 4 4
autequia Route114 28 2 4 4
funiculaire Route112 27 23 6 5
funiculaire MtChimney 14 32 6 5
cabane FortreeCity 9 1 4 4
cabane FortreeCity 10 11 5 4
cabane FortreeCity 30 0 5 5
cabane FortreeCity 35 11 5 5
cabane FortreeCity 15 1 5 3
institut Route119 1 26 11 7
musee LilycoveCity 7 1 10 5
magasin LilycoveCity 23 0 9 7
nenucrique LilycoveCity 35 3 4 4
nenucrique LilycoveCity 37 11 5 4
concours LilycoveCity 20 19 7 6
halle LilycoveCity 9 27 7 6
bastide LilycoveCity 36 20 6 5
algatia MossdeepCity 18 7 4 4
algatia MossdeepCity 66 22 4 4
algatia MossdeepCity 35 21 5 4
spatial MossdeepCity 60 8 9 8
cube SootopolisCity 2 6 3 4
cube SootopolisCity 50 33 3 4
cube SootopolisCity 47 22 3 4
rotonde SootopolisCity 8 2 3 5
rotonde SootopolisCity 53 33 3 5
rotonde SootopolisCity 43 13 3 5
ligue EverGrandeCity 13 0 11 6
hutte PacifidlogTown 1 9 3 4
safari Route121 35 0 5 6
refuge SafariZone_South 30 29 10 5
pilier SkyPillar_Outside 12 0 5 6
dome BattleFrontier_OutsideWest 13 4 13 14
kiosque BattleFrontier_OutsideWest 43 2 3 4
kiosque BattleFrontier_OutsideWest 4 17 3 4
kiosque BattleFrontier_OutsideWest 44 41 6 4
accueil BattleFrontier_OutsideWest 23 61 7 5
accueil BattleFrontier_OutsideEast 32 8 7 5
accueil BattleFrontier_OutsideEast 7 24 7 5
usine BattleFrontier_OutsideWest 4 30 15 9
serpent BattleFrontier_OutsideWest 40 17 6 13
tour BattleFrontier_OutsideEast 8 0 17 15
dojo BattleFrontier_OutsideEast 35 23 9 8
pyramide BattleFrontier_OutsideEast 51 5 15 11
palais BattleFrontier_OutsideEast 40 50 11 7
`.trim().split('\n').map(l => { const [t, n, ...v] = l.split(' '), [x, y, w, h, dy = 0, H = h] = v.map(Number); return { t, n, x, y, w, h, dy, H }; });
const memo = new Map(), carte = q => { if (memo.has(q.n)) return memo.get(q.n); const e = j.entete(q.g, q.i), T = new Tuiles(j, e.primaire, e.secondaire), c = cases(j, e), R = relief(j, e, T, c), H = new Map();
  const sig = v => { const k = v & 0xFFF; if (H.has(k)) return H.get(k); const t = v & 1023; let s = 0; if (t && R.t[t] === undefined) { const D = new Uint32Array(64); const S = t < 512 ? T.A : T.B, i = (t & 511) * 64; s = 2166136261; for (let b = 0; b < 8; b++) for (let a = 0; a < 8; a++) s = Math.imul(s ^ (S.px[i + (v & 2048 ? 7 - b : b) * 8 + (v & 1024 ? 7 - a : a)] ?? 0), 16777619); s = s >>> 0 || 1; } H.set(k, s); return s; };
  const M = new Map(), cel = i => { const id = c.id(i); if (!M.has(id)) { const m = T.meta(id); M.set(id, [0, 1, 2, 3].map(q => { for (let z = m.e.length - 4 + q; z >= 0; z -= 4) { const s = sig(m.e[z]); if (s) return s; } return 0; })); } return M.get(id); }; const o = { e, T, c, cel, L: e.l, H: e.h }; memo.set(q.n, o); return o; };
const plans = new Set(), T_ = {}, vu = []; for (const p of MODELES) { const q = CARTES.find(c => c.n === p.n), A = carte(q); p.s = []; for (let b = 0; b < p.h; b++) for (let a = 0; a < p.w; a++) { const X = p.x + a, Y = p.y + b; if (Y < A.H && X < A.L && Y >= 0 && X >= 0) p.s.push([a, b, A.cel(Y * A.L + X)]); } p.n4 = p.s.reduce((s, q) => s + q[2].filter(v => v).length, 0); }
let total = 0; for (const q of CARTES) { const A = carte(q), C_ = []; for (const p of MODELES) for (let y = -2; y < A.H; y++) for (let x = 0; x + p.w <= A.L; x++) { let ok = 0, tot = 0; for (const [a, b, s] of p.s) { const Y = y + b; if (Y < 0 || Y >= A.H) { tot += 4; continue; } const c = A.cel(Y * A.L + x + a); for (let k = 0; k < 4; k++) if (s[k]) { tot++; if (s[k] === c[k]) ok++; } if (tot > 24 && ok < tot * .4) break; } if (!tot || ok < tot * .74 || tot < p.n4 * .5) continue; C_.push({ p, x, y, r: ok / tot, v: ok * (ok / tot) ** 3 }); }
  C_.sort((a, b) => b.v - a.v); const pris = new Uint8Array(A.L * A.H), O_ = []; for (const { p, x, y, r } of C_) { const K = []; for (const [a, b] of p.s) { const Y = y + b; if (Y >= 0 && Y < A.H) K.push(Y * A.L + x + a); } if (K.some(k => pris[k])) continue; for (const k of K) pris[k] = 1; const yb = y + p.dy + p.H, P = []; for (let Y = Math.max(0, y); Y < Math.min(A.H, y + p.h + 1); Y++) for (let X = x; X < x + p.w; X++) if (PORTES.has(A.T.meta(A.c.id(Y * A.L + X)).mb)) P.push([X - x, Y]); O_.push([p.t, x, yb, p.w, p.H]); vu.push(`${q.n} ${p.t} ${x},${yb - p.H} ${p.w}×${p.H} ${r.toFixed(2)} portes ${P.map(v => v.join(':')).join(' ')}`); } if (O_.length) { T_[q.g + ',' + q.i] = O_; total += O_.length; } }
console.log(vu.join('\n')); console.log(total, 'bâtiments sur', Object.keys(T_).length, 'cartes');
if (ecrire) { const noms = [...new Set(MODELES.map(p => p.t))]; let s = '// Emplacement des bâtiments d\'origine : type, colonne de gauche, rangée sous la façade, largeur, profondeur de l\'emprise (en cases).\n// Table produite par outils/reperer_batiments.mjs ; aucune image ni carte.\nexport const BATIMENTS = {\n'; for (const [k, O] of Object.entries(T_)) s += `  '${k}': '${O.map(o => o.join(' ')).join(', ')}',\n`; fs.writeFileSync(path.join(ICI, '../src/hoenn_batiments.js'), s + '};\n'); console.log('écrit'); }
process.exit(0);
