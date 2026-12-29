// Tuiles et métatuiles du jeu, lues dans le fichier du joueur au moment de l'affichage. Rien n'est copié dans le projet.
const taille = q => 6 - (31 - Math.clz32(q));
// données compressées « smol » (tANS et répétitions) ou LZ77 ; renvoie des octets
export function decomprimer(j, a) {
  const w0 = j.u32(a), mode = w0 & 15; if (mode === 0) { const n = w0 >>> 8, p = j.N._malloc(n), r = j.N._n_lz77(a, p, n); const o = r ? j.N.HEAPU8.slice(p, p + n) : new Uint8Array(n); j.N._free(p); return o; } if (mode > 6) throw new Error('compression inconnue ' + mode);
  const w1 = j.u32(a + 4), total = (w0 >>> 4 & 0x3FFF) * 4, nSym = w0 >>> 18, etat0 = w1 & 63, nMots = w1 >>> 6 & 0x1FFF, nLo = w1 >>> 19, lo2 = mode >= 4, sy2 = mode === 2 || mode === 3 || mode >= 5, delta = mode === 3 || mode === 6; let p = a + 8, tLo, tSy;
  const table = q => { const f = new Array(16).fill(0); for (let i = 0; i < 3; i++) { const v = j.u32(q + i * 4); for (let k = 0; k < 5; k++) f[i * 5 + k] = v >>> 6 * k & 63; f[15] += (v >>> 30) << 2 * i; } const t = []; f.forEach((n, s) => { for (let q = n; q < 2 * n; q++) { const k = taille(q); t.push([k, (q << k) - 64, s]); } }); return t; };
  if (lo2) { tLo = table(p); p += 12; } if (sy2) { tSy = table(p); p += 12; }
  let etat = etat0, bit = 0; const flux = p, lire = k => { if (!k) return 0; const m = flux + (bit >> 5) * 4, d = bit & 31, v = j.u32(m) >>> d | (d ? j.u32(m + 4) << 32 - d : 0); bit += k; return v & (1 << k) - 1; }, demi = t => { const [k, y, s] = t[etat]; etat = y + lire(k); return s; };
  let lo, sy; if (lo2) { lo = new Uint8Array(nLo); for (let i = 0; i < nLo; i++) lo[i] = demi(tLo) | demi(tLo) << 4; }
  if (sy2) { sy = new Uint16Array(nSym); let c = 0; for (let i = 0; i < nSym; i++) { let v = 0; for (let k = 0; k < 4; k++) { const s = demi(tSy); c = delta ? c + s & 15 : s; v |= c << 4 * k; } sy[i] = v; } }
  if (lo2 || sy2) p += 4 * nMots; if (!sy) { sy = j.mots(p, nSym).slice(); p += nSym * 2; } lo ??= j.octets(p, nLo).slice();
  const o = new Uint16Array(total >> 1); let d = 0, s = 0; for (let i = 0; i < nLo && d < o.length;) { let n = lo[i++]; if (n & 128) n = n & 127 | lo[i++] << 7; let r = lo[i++]; if (r & 128) r = r & 127 | lo[i++] << 7; if (n) { o[d++] = sy[s++]; for (let k = 0; k < n; k++, d++) o[d] = o[d - r]; } else for (let k = 0; k < r; k++) o[d++] = sy[s++]; }
  return new Uint8Array(o.buffer);
}
const JEUX = new WeakMap();
// un jeu de tuiles : pixels 0–15 dépliés, palettes, métatuiles, attributs
function jeuDeTuiles(j, a) {
  const c = JEUX.get(j.rom) ?? JEUX.set(j.rom, new Map()).get(j.rom); if (c.has(a)) return c.get(a);
  const comp = j.u8(a) & 1, tu = j.u32(a + 4), b = comp ? decomprimer(j, tu) : j.octets(tu, 512 * 32), px = new Uint8Array(b.length * 2); for (let i = 0; i < b.length; i++) { px[i * 2] = b[i] & 15; px[i * 2 + 1] = b[i] >> 4; }
  const q = { a, px, n: b.length >> 5, second: !!j.u8(a + 1), palettes: j.mots(j.u32(a + 8), 16 * 16).slice(), meta: j.u32(a + 12), attr: j.u32(a + 16), haute: j.u32(a + 24) }; c.set(a, q); return q;
}
export class Tuiles {
  constructor(j, primaire, secondaire) { this.j = j; this.A = jeuDeTuiles(j, primaire); this.B = secondaire ? jeuDeTuiles(j, secondaire) : this.A; this.cle = primaire + ',' + secondaire; this.memo = new Map(); }
  // {mb, couche, e : entrées de tuiles (4 par couche, du bas vers le haut)}
  meta(id) {
    let m = this.memo.get(id); if (m) return m; const s = id < 512 ? this.A : this.B, i = id & 511, j = this.j, at = j.u16(s.attr + i * 2), couche = at >> 12, e = Array.from(j.mots(s.meta + i * 16, 8)); if (couche === 3 && s.haute) { const q = this.triple ??= new Map(); let r = q.get(s); if (!r) { r = []; let k = 0; for (let z = 0; z < 512; z++) r.push(j.u16(s.attr + z * 2) >> 12 === 3 ? k++ : -1); q.set(s, r); } if (r[i] >= 0) e.push(...j.mots(s.haute + r[i] * 8, 4)); }
    m = { id, mb: at & 255, couche, e }; this.memo.set(id, m); return m;
  }
  // pose une tuile 8×8 dans une image RGBA 32 bits
  tuile(v, D, pas, x, y) { const t = v & 1023, pal = v >> 12, s = t < 512 ? this.A : this.B, i = (t & 511) * 64, P = (pal < 6 ? this.A : this.B).palettes, h = v & 1024, w = v & 2048; if ((t & 511) >= s.n) return; for (let b = 0; b < 8; b++) for (let a = 0; a < 8; a++) { const c = s.px[i + (w ? 7 - b : b) * 8 + (h ? 7 - a : a)]; if (c) { const q = P[pal * 16 + c], r = q & 31, g = q >> 5 & 31, u = q >> 10 & 31; D[(y + b) * pas + x + a] = (255 << 24 | (u << 3 | u >> 2) << 16 | (g << 3 | g >> 2) << 8 | r << 3 | r >> 2) >>> 0; } } }
  // plans : 'tout', 'bas' (sous les personnages), 'haut' (au-dessus d'eux)
  image(id, D, pas, x, y, plan = 'tout') { const m = this.meta(id), n = m.e.length >> 2; for (let k = 0; k < n; k++) { const haut = m.couche !== 1 && k === n - 1; if (plan === 'bas' && haut || plan === 'haut' && !haut) continue; for (let q = 0; q < 4; q++) { const v = m.e[k * 4 + q]; if (v & 1023) this.tuile(v, D, pas, x + (q & 1) * 8, y + (q >> 1) * 8); } } }
  // couleur moyenne et part opaque d'une métatuile
  moyenne(id, plan = 'tout') { const k = id + plan; if ((this.moy ??= new Map()).has(k)) return this.moy.get(k); const D = this.tmp ??= new Uint32Array(256); D.fill(0); this.image(id, D, 16, 0, 0, plan); let r = 0, g = 0, b = 0, n = 0; for (const v of D) if (v >>> 24) { r += v & 255; g += v >> 8 & 255; b += v >> 16 & 255; n++; } const o = [r / (n || 1), g / (n || 1), b / (n || 1), n / 256]; this.moy.set(k, o); return o; }
}
// carte : cases du plan
export function cases(j, e) { const v = j.mots(e.cases, e.l * e.h).slice(); return { l: e.l, h: e.h, id: i => v[i] & 1023, mur: i => v[i] >> 10 & 3, alt: i => v[i] >> 12, v }; }
