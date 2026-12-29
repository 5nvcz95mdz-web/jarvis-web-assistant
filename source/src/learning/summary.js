// Résumé par extraction : les phrases les plus centrales, reprises telles quelles et dans l'ordre. Rien n'est inventé.
import { stems, sentences, strip } from '../core/text.js';
const POINTER = /^(il|elle|ils|elles|cela|ceci|ce|cet|cette|ces|celui|celle|c['’]est|mais|donc|or|ainsi|de plus|en effet)\b/i;
export function summarize(course, share = .25, max = 9) {
  const l = course.docs.flatMap(d => d.blocks.filter(b => b.type !== 'h' && b.type !== 'table').flatMap((b, i) => sentences(b.text).map((text, j) => ({ text: text.trim(), first: j === 0, src: { doc: d.id, block: b.id, page: b.page } })))).filter(x => x.text.length > 24 && x.text.length < 420), freq = new Map();
  for (const x of l) { x.k = [...new Set(stems(x.text))]; for (const s of x.k) freq.set(s, (freq.get(s) || 0) + 1); } const known = new Set(course.analysis.notions.flatMap(n => n.k.split(' ')));
  for (const x of l) x.v = x.k.reduce((a, s) => a + Math.log(1 + freq.get(s)) * (known.has(s) ? 1.6 : 1), 0) / Math.sqrt(x.k.length + 3) * (POINTER.test(x.text) ? .55 : 1) * (x.first ? 1.12 : 1);
  const out = [], n = Math.min(max, Math.max(3, Math.round(l.length * share))); for (const x of [...l].sort((a, b) => b.v - a.v)) { if (out.length >= n) break; if (out.some(o => strip(o.text) === strip(x.text) || o.k.filter(s => x.k.includes(s)).length > .7 * Math.min(o.k.length, x.k.length))) continue; out.push(x); }
  return l.filter(x => out.includes(x)).map(({ text, src }) => ({ text, src }));
}
// Titre proposé pour une page : son premier titre, sinon la notion qui revient le plus.
export function titleOf(blocks, notions = []) { const h = blocks.find(b => b.type === 'h' && b.text.trim().length > 2); if (h) return h.text.trim().replace(/\s*[:.]$/, '').slice(0, 70); const t = strip(blocks.map(b => b.text || '').join(' ')), k = new Set(stems(t)), here = n => n.def && t.includes(strip(n.def.text).slice(0, 28)) ? 1 : 0, n = notions.filter(n => n.k.split(' ').every(s => k.has(s))).sort((a, b) => here(b) - here(a) || (b.main || 0) - (a.main || 0) || b.sentences.length - a.sentences.length)[0]; return n?.title || ''; }
