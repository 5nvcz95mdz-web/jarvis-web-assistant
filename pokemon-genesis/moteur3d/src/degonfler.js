// Lecture de fichiers sans rien demander d'exceptionnel au navigateur : gzip, zlib, PNG, ZIP et page « tout en un ».
// Tout a une version écrite ici : un vieux navigateur ou un aperçu très restreint ne bloque pas le jeu.
const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], ORDRE = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
function table(L) { // longueurs des codes → accès direct : symbole << 4 | longueur
  const N = new Uint16Array(17), D = new Uint16Array(17); let m = 1; for (const l of L) if (l) { N[l]++; if (l > m) m = l; } for (let i = 1, c = 0; i <= m; i++) { c = c + N[i - 1] << 1; D[i] = c; }
  const t = new Uint16Array(1 << m); for (let s = 0; s < L.length; s++) { const l = L[s]; if (!l) continue; let c = D[l]++, r = 0; for (let i = 0; i < l; i++) { r = r << 1 | c & 1; c >>= 1; } for (; r < 1 << m; r += 1 << l) t[r] = s << 4 | l; } return t;
}
let fixeL, fixeD;
export function brut(e, p = 0, taille = 0) { // « deflate » brut, à partir de l'octet p
  let s = new Uint8Array(taille || Math.max(4096, (e.length - p) * 4)), q = 0, b = 0, n = 0, fin = 0; const F = e.length + 8;
  const place = k => { if (q + k > s.length) { const t = new Uint8Array(Math.max(s.length * 2, q + k)); t.set(s.subarray(0, q)); s = t; } };
  const lire = k => { while (n < k) { b |= e[p++] << n; n += 8; } const v = b & (1 << k) - 1; b >>>= k; n -= k; return v; };
  const code = t => { while (n < 15) { b |= e[p++] << n; n += 8; } const v = t[b & t.length - 1], l = v & 15; if (!l) throw new Error('données compressées abîmées'); b >>>= l; n -= l; return v >> 4; };
  while (!fin) {
    if (p > F) throw new Error('fichier incomplet'); fin = lire(1); const type = lire(2);
    if (type === 0) { b = 0; p -= n >> 3; n = 0; const l = e[p] | e[p + 1] << 8; p += 4; place(l); if (p + l > e.length) throw new Error('fichier incomplet'); s.set(e.subarray(p, p + l), q); q += l; p += l; continue; }
    if (type === 3) throw new Error('données compressées abîmées'); let L, D;
    if (type === 1) { L = fixeL ??= table(Uint8Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); D = fixeD ??= table(new Uint8Array(30).fill(5)); }
    else { const nl = lire(5) + 257, nd = lire(5) + 1, nc = lire(4) + 4, C = new Uint8Array(19), A = new Uint8Array(nl + nd); for (let i = 0; i < nc; i++) C[ORDRE[i]] = lire(3); const t = table(C); for (let i = 0; i < nl + nd;) { const c = code(t); if (c < 16) A[i++] = c; else { const v = c === 16 ? A[i - 1] : 0; let r = c === 16 ? 3 + lire(2) : c === 17 ? 3 + lire(3) : 11 + lire(7); while (r-- && i < nl + nd) A[i++] = v; } } L = table(A.subarray(0, nl)); D = table(A.subarray(nl)); }
    for (;;) {
      const c = code(L); if (c < 256) { if (q >= s.length) place(1); s[q++] = c; continue; } if (c === 256) break; if (p > F) throw new Error('fichier incomplet');
      const l = LB[c - 257] + (LE[c - 257] ? lire(LE[c - 257]) : 0), x = code(D), d = DB[x] + (DE[x] ? lire(DE[x]) : 0); if (d > q) throw new Error('données compressées abîmées'); place(l); if (d >= l) { s.copyWithin(q, q - d, q - d + l); q += l; } else for (let i = 0; i < l; i++, q++) s[q] = s[q - d];
    }
  }
  return q === s.length ? s : s.subarray(0, q);
}
async function natif(o, sorte) { const f = new DecompressionStream(sorte); return new Uint8Array(await new Response(new Blob([o]).stream().pipeThrough(f)).arrayBuffer()); }
export async function degonfler(o, sorte = 'gzip', taille = 0) { // sorte : gzip, deflate (zlib) ou deflate-raw
  if (typeof DecompressionStream === 'function') try { return await natif(o, sorte); } catch { /* sorte inconnue ou flux interdit : on le fait nous-mêmes */ }
  let p = 0; if (sorte === 'deflate') p = 2; if (sorte === 'gzip') { const d = o[3]; p = 10; if (d & 4) p += 2 + (o[p] | o[p + 1] << 8); for (const b of [8, 16]) if (d & b) { while (o[p++]); } if (d & 2) p += 2; const n = o.length; taille = (o[n - 4] | o[n - 3] << 8 | o[n - 2] << 16 | o[n - 1] << 24) >>> 0; if (taille > 1 << 27) throw new Error('fichier incomplet'); const s = brut(o, p, taille); if (s.length !== taille) throw new Error('fichier incomplet'); return s; }
  return brut(o, p, taille);
}
export async function base64(t, avance) { // texte → octets, par tranches pour laisser la page vivre
  let d = 0, f = t.length; while (d < f && t.charCodeAt(d) <= 32) d++; while (f > d && t.charCodeAt(f - 1) <= 32) f--; const T = 1 << 20, l = f - d, o = new Uint8Array((l >> 2) * 3 - (t[f - 1] === '=' ? 1 : 0) - (t[f - 2] === '=' ? 1 : 0)); let q = 0, h = performance.now(); if (l & 3) throw new Error('fichier incomplet');
  for (let i = d; i < f; i += T) { const b = atob(t.slice(i, Math.min(f, i + T))); for (let k = 0; k < b.length; k++) o[q + k] = b.charCodeAt(k); q += b.length; if (performance.now() - h > 60) { avance?.((i - d) / l); await new Promise(r => setTimeout(r)); h = performance.now(); } } return o;
}
export async function png(o) { // image PNG à 8 bits par composante, non entrelacée → { width, height, data } en RVBA, au bit près
  const v = new DataView(o.buffer, o.byteOffset, o.byteLength), M = []; let L = 0, H = 0, sorte = 0, pal, tr, p = 8, total = 0; while (p < o.length) { const n = v.getUint32(p), t = v.getUint32(p + 4), d = o.subarray(p + 8, p + 8 + n); if (t === 0x49484452) { L = v.getUint32(p + 8); H = v.getUint32(p + 12); sorte = o[p + 17]; if (o[p + 16] !== 8 || o[p + 20]) throw new Error('PNG non pris en charge'); } else if (t === 0x504C5445) pal = d; else if (t === 0x74524E53) tr = d; else if (t === 0x49444154) { M.push(d); total += n; } p += n + 12; }
  const z = new Uint8Array(total); let q = 0; for (const m of M) { z.set(m, q); q += m.length; } const c = [1, 0, 3, 1, 2, 0, 4][sorte], pas = L * c, b = await degonfler(z, 'deflate', (pas + 1) * H), g = new Uint8Array(pas * H), s = new Uint8ClampedArray(L * H * 4);
  for (let y = 0; y < H; y++) { const f = b[y * (pas + 1)], a = y * (pas + 1) + 1, d = y * pas, h = d - pas; for (let x = 0; x < pas; x++) { const G = x >= c ? g[d + x - c] : 0, U = y ? g[h + x] : 0, C = y && x >= c ? g[h + x - c] : 0; let r = 0; if (f === 1) r = G; else if (f === 2) r = U; else if (f === 3) r = G + U >> 1; else if (f === 4) { const e = G + U - C, i = Math.abs(e - G), j = Math.abs(e - U), k = Math.abs(e - C); r = i <= j && i <= k ? G : j <= k ? U : C; } g[d + x] = b[a + x] + r; } }
  for (let i = 0, k = 0, n = L * H; i < n; i++, k += c) { const j = i * 4; if (sorte === 3) { const e = g[k]; s[j] = pal[e * 3]; s[j + 1] = pal[e * 3 + 1]; s[j + 2] = pal[e * 3 + 2]; s[j + 3] = tr && e < tr.length ? tr[e] : 255; } else if (c > 2) { s[j] = g[k]; s[j + 1] = g[k + 1]; s[j + 2] = g[k + 2]; s[j + 3] = c === 4 ? g[k + 3] : 255; } else { s[j] = s[j + 1] = s[j + 2] = g[k]; s[j + 3] = c === 2 ? g[k + 1] : 255; } } return { width: L, height: H, data: s };
}
// ---- le jeu, quel que soit l'emballage ----
const MARQUE = 'id="jeu-inclus">'; // suivie de « H4sI », début d'un gzip en base64 : ce programme contient lui-même la marque, sans les données
const texte = (o, a, b) => { let t = ''; for (let i = a; i < b; i += 32768) t += String.fromCharCode.apply(null, o.subarray(i, Math.min(b, i + 32768))); return t; };
function chercher(o, m, d = 0) { const a = m.charCodeAt(0); for (let i = o.indexOf(a, d); i >= 0 && i <= o.length - m.length; i = o.indexOf(a, i + 1)) { let k = 1; while (k < m.length && o[i + k] === m.charCodeAt(k)) k++; if (k === m.length) return i; } return -1; }
export async function ouvrirJeu(o, avance) { // .gba, .gz, .zip ou page « tout en un » → octets du jeu
  if (o[0] === 0x1F && o[1] === 0x8B) return ouvrirJeu(await degonfler(o));
  if (o[0] === 0x50 && o[1] === 0x4B) { const v = new DataView(o.buffer, o.byteOffset, o.byteLength); let e = o.length - 22; while (e > 0 && v.getUint32(e, true) !== 0x06054B50) e--; let p = v.getUint32(e + 16, true), mieux = null; for (let i = v.getUint16(e + 10, true); i-- && v.getUint32(p, true) === 0x02014B50;) { const nom = texte(o, p + 46, p + 46 + v.getUint16(p + 28, true)), f = { m: v.getUint16(p + 10, true), c: v.getUint32(p + 20, true), t: v.getUint32(p + 24, true), d: v.getUint32(p + 42, true) }; if (/\.(gba|html?|gz|jeu)$/i.test(nom) && !/__MACOSX/.test(nom) && (!mieux || f.t > mieux.t)) mieux = f; p += 46 + v.getUint16(p + 28, true) + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); } if (!mieux) throw new Error('Cette archive ne contient pas le jeu.'); const a = mieux.d + 30 + v.getUint16(mieux.d + 26, true) + v.getUint16(mieux.d + 28, true), d = o.subarray(a, a + mieux.c); return ouvrirJeu(mieux.m ? await degonfler(d, 'deflate-raw', mieux.t) : d); }
  if (o[0xB2] === 0x96 && o.length >= 0x100000) return o; let d = -1; while ((d = chercher(o, MARQUE, d + 1)) >= 0 && texte(o, d + MARQUE.length, d + MARQUE.length + 4) !== 'H4sI'); if (d >= 0) { let f = o.indexOf(60, d); if (f < 0) throw new Error('Ce fichier est incomplet : télécharge-le de nouveau.'); return degonfler(await base64(texte(o, d + MARQUE.length, f), avance)); } throw new Error('Ce fichier n’est pas celui du jeu.');
}
