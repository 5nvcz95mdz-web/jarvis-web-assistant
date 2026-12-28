// Chronologie : les dates écrites dans le cours deviennent une frise, puis un exercice de remise en ordre. Une date absente n'est jamais devinée.
import { cap } from '../core/text.js';
import { shuffle } from '../core/util.js';
const M = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], ROMAN = { I: 1, V: 5, X: 10, L: 50 };
const roman = s => [...s].reduce((a, c, i, l) => a + (ROMAN[c] < (ROMAN[l[i + 1]] || 0) ? -ROMAN[c] : ROMAN[c]), 0);
const YEAR = String.raw`(1\d{3}|20\d{2})(?!\s*(?:[%°€$]|km|kg|ml|mL|cm|mm|m\b|g\b|L\b|W|V\b|kcal|élèves|habitants|morts|victimes|soldats|hommes|personnes|euros|millions))`;
const FULL = new RegExp(String.raw`\b(?:(\d{1,2})(?:er)?\s+)?(${M.join('|')})\s+${YEAR}\b`, 'i'), SPAN = new RegExp(String.raw`\b${YEAR}\s*(?:-|–|à|et|/)\s*(1\d{3}|20\d{2}|\d{2})\b`), ONE = new RegExp(String.raw`\b${YEAR}\b`), BC = /\b(?:en\s+)?(-?\d{1,4})\s+(?:av(?:ant|\.)\s*J\.?-?\s?C\.?|avant notre ère)/i, CENT = /\b([IVX]{1,6})(?:e|er|ème)\s+siècle(\s+av(?:ant|\.)\s*J)?/;
// Renvoie { at, show, hit } : place sur l'axe, texte de la date, passage trouvé.
export function dateIn(s) {
  let m; if (m = s.match(BC)) { const y = -Math.abs(+m[1]); return { at: y, show: `${-y} av. J.-C.`, hit: m[0] }; }
  if (m = s.match(FULL)) return { at: +m[3] + M.indexOf(m[2].toLowerCase()) / 12 + (+m[1] || 1) / 400, show: m[0].replace(/^\d+(er)?/, d => d), hit: m[0] };
  if (m = s.match(SPAN)) { const end = m[2].length === 2 ? m[1].slice(0, 2) + m[2] : m[2]; if (+end > +m[1]) return { at: +m[1], show: `${m[1]} à ${end}`, hit: m[0], end: +end }; }
  if (m = s.match(ONE)) return { at: +m[1], show: m[1], hit: m[0] };
  if (m = s.match(CENT)) { const c = roman(m[1]); return { at: m[2] ? -c * 100 : (c - 1) * 100 + 50, show: m[0], hit: m[0] }; }
  return null;
}
const tidy = (s, hit) => { const at = s.indexOf(hit); let a = s.slice(0, at).replace(/\s*(?:,|\(|:|–|-)?\s*(?:(?:en|le|de|depuis|vers|dès|au|du|à partir de|jusqu['’]en|jusqu['’]au|entre|pendant)\s+)*(?:l['’]an\s*)?$/i, ''), b = s.slice(at + hit.length).replace(/^\s*(?:[,):;=–-]|→|->)+\s*/, ' ').replace(/^\s+/, ' '); if (!/[\p{L}\p{N}]/u.test(b)) b = '';
  let t = (a + (a && /^\s*[a-zà-ÿ(]/.test(b) && b.trim() ? '' : a && b.trim() ? ',' : '') + b).replace(/\s+/g, ' ').replace(/^[\s,;:.)–-]+|[\s,;:(–-]+$/g, '').replace(/\s+([.,])/g, '$1').trim(); return cap(t); };
export function events(course) {
  const out = [], seen = new Set();
  for (const d of course.docs || []) for (const b of d.blocks) {
    if (b.type === 'formula') continue; const lines = b.type === 'table' ? b.rows.map(r => r.filter(Boolean).join(' : ')) : b.text.split(/(?<=[.!?;])\s+(?=[A-ZÀ-Þ0-9«])/);
    for (const s of lines) { const x = dateIn(s); if (!x || s.length > 320) continue; const text = tidy(s, x.hit).replace(/[.]$/, ''); if (text.length < 6 || text.split(' ').length < 2 && b.type !== 'table' && text.length < 9) continue; const k = x.show + text.slice(0, 30); if (seen.has(k)) continue; seen.add(k); out.push({ ...x, text: text.length > 150 ? text.slice(0, text.lastIndexOf(' ', 146)) + '…' : text, src: { doc: d.id, block: b.id, page: b.page } }); }
  }
  return out.sort((a, b) => a.at - b.at);
}
// Quelques repères à remettre en ordre : dates bien distinctes, mélangées pour de vrai.
export function puzzle(list, n = 5) {
  const pool = shuffle(list), pick = []; for (const e of pool) if (pick.length < n && !pick.some(p => Math.abs(p.at - e.at) < .01 || p.text === e.text)) pick.push(e);
  if (pick.length < 3) return null; const good = [...pick].sort((a, b) => a.at - b.at); let mix = shuffle(good); for (let i = 0; i < 9 && mix.every((e, k) => e === good[k]); i++) mix = shuffle(good); if (mix.every((e, k) => e === good[k])) mix.reverse(); return { good, mix };
}
// Part des couples bien rangés : une seule erreur ne met pas tout à zéro.
export const inOrder = l => { let ok = 0, n = 0; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { n++; if (l[i].at <= l[j].at) ok++; } return n ? ok / n : 1; };
