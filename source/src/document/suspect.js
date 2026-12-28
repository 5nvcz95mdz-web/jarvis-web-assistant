// Un cours écouté ou écrit à la main contient des mots mal lus. On ne corrige jamais tout seul : on montre les mots douteux, avec le mot voisin déjà vu dans le même cours.
import { strip, stem, isStop, sentences } from '../core/text.js';
export function gap(a, b) { // nombre de lettres à changer pour passer d'un mot à l'autre
  let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length];
}
// « circule » et « circulent », « riche » et « riches » : le même mot accordé, pas une erreur d'écoute.
const END = /^(?:s|x|e|es|ee|ees|nt|ent|r|er|ez|t|ait|aient|ant|ants|ment|que|ques|te|tes|ne|nes|le|les|if|ive|ifs|ives|al|ale|aux|al)?$/, accord = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i >= 4 && END.test(a.slice(i)) && END.test(b.slice(i)); };
const WORD = /\p{L}[\p{L}’'-]*\p{L}/gu, SURE = .48;
// doubt : [mot, confiance] donnés par l'écoute ; known : autres textes du même cours. Rend [{ w, as, says }] : le mot, celui qu'il pourrait être, la phrase où il se trouve.
export function suspects(text, doubt = [], known = '') {
  const seen = new Map(), add = (src, n) => { for (const [m] of src.matchAll(WORD)) for (const x of m.split(/[’']/)) { const k = strip(x); if (k.length > 3 && !isStop(k)) { const e = seen.get(k) || { w: x, n: 0, here: 0 }; e.n += n; if (src === text) e.here++; seen.set(k, e); } } }; add(text, 1); if (known) add(known, 2);
  const low = new Map(doubt.map(([w, p]) => [strip(w), p])), l = [...seen.keys()], phrases = sentences(text), out = [];
  for (const [k, e] of seen) {
    if (!e.here) continue; const p = low.get(k) ?? 1; let best = null;
    if (k.length > 5) for (const o of l) { const f = seen.get(o); if (o === k || Math.abs(o.length - k.length) > 3 || f.n < e.n || stem(o) === stem(k) || accord(o, k)) continue; const d = gap(k, o), max = p < SURE && o.slice(0, 4) === k.slice(0, 4) ? Math.min(4, Math.floor(k.length * .4)) : 1; if (d <= max && (!best || d < best.d || d === best.d && f.n > best.n)) best = { d, n: f.n, w: f.w }; }
    if (best && best.n === e.n && out.some(x => strip(x.w) === strip(best.w))) continue; // deux mots proches vus autant de fois : la paire n'est montrée qu'une fois
    if (p >= SURE && !best) continue; const says = phrases.find(s => strip(s).includes(k)); if (says) out.push({ w: e.w, as: best ? strip(best.w) === best.w.toLowerCase() ? best.w.toLowerCase() : best.w : '', says, p: best ? p - 1 : p });
  }
  return out.sort((a, b) => a.p - b.p).slice(0, 8).map(({ w, as, says }) => ({ w, as, says }));
}
// Remplace un mot entier partout, en gardant la majuscule du début.
export const swap = (text, from, to) => text.replace(new RegExp(`(?<![\\p{L}\\d])${from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\d])`, 'giu'), m => /^\p{Lu}/u.test(m) ? to[0].toUpperCase() + to.slice(1) : to);
