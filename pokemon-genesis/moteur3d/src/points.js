// L'alphabet en points : six positions par lettre, colonne de gauche 1 2 3, colonne de droite 4 5 6 (bits 0 à 5).
const L = { a: 1, b: 12, c: 14, d: 145, e: 15, f: 124, g: 1245, h: 125, i: 24, j: 245, k: 13, l: 123, m: 134, n: 1345, o: 135, p: 1234, q: 12345, r: 1235, s: 234, t: 2345, u: 136, v: 1236, w: 2456, x: 1346, y: 13456, z: 1356 };
export const POINTS = Object.fromEntries(Object.entries(L).map(([k, v]) => [k, [...String(v)].reduce((s, d) => s | 1 << d - 1, 0)]));
// positions des points d'un mot, en colonnes : [[x, y], …], une lettre tous les 3 pas ; y vers le bas
export const enPoints = mot => [...mot.toLowerCase()].flatMap((l, i) => [0, 1, 2, 3, 4, 5].filter(b => (POINTS[l] ?? 0) >> b & 1).map(b => [i * 3 + (b > 2 ? 1 : 0), b % 3]));
