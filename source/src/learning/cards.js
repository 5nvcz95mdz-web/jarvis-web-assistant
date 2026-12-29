// Génération de cartes : on privilégie les questions qui obligent à aller chercher en mémoire.
import { withArticle } from '../document/analyze.js';
import { cap, stems, sentences, cut, strip, numbers, words } from '../core/text.js';
import { uid } from '../core/util.js';
export const DIM = { definition: 'rappel', terme: 'rappel', trou: 'rappel', liste: 'rappel', pourquoi: 'comprehension', formule: 'rappel', tableau: 'rappel', trad: 'rappel', lecture: 'rappel', libre: 'rappel' };
export const isAbout = (a, n) => a.chapterId === n.chapterId && n.k.split(' ').every(k => stems(a.text || a.claim || a.lead || a.about || '').includes(k));

// Notion créée par l'élève, hors de l'analyse du cours : elle porte les cartes faites à la main.
export function ownNotion(course, title) { const l = course.own ||= [], o = l.find(n => n.title === title); if (o) return o; const n = { id: uid('o'), title, art: '', own: true, chapterId: null, k: title.toLowerCase(), def: null, sentences: [], examples: [], related: [], prereq: [], terms: [], nature: 'fait', difficulty: 2, main: false }; l.push(n); return n; }
export function mask(sentence, target) {
  const i = sentence.indexOf(target); if (i < 0) return null;
  return sentence.slice(0, i) + '_____' + sentence.slice(i + target.length);
}
// « Elle se déroule dans les… » : sans savoir de qui on parle, la question est injuste. On nomme la notion, ou on ne pose pas la question.
export const POINTER = /^(il|elle|ils|elles|cela|ceci|ce|cet|cette|ces|celui|celle|c['’]est)\b/i;
const lead = (text, n) => !POINTER.test(text) ? 'Complète : ' : n?.sentences.some(x => x.text === text) ? `Complète (${n.title}) : ` : null;
export function makeCards(course) {
  const a = course.analysis, out = [], seen = new Set();
  const add = (type, notionId, front, back, src) => {
    const k = strip(front); if (!back || seen.has(k) || strip(back).length < 1) return; seen.add(k);
    out.push({ id: uid('k'), courseId: course.id, notionId, type, dim: DIM[type], front, back: cap(back.trim()), src, origin: 'cours' });
  };
  const near = item => a.notions.find(n => isAbout(item, n)) || a.notions.find(n => n.chapterId === item.chapterId);
  for (const n of a.notions) {
    const t = withArticle(n);
    if (n.nature === 'vocabulaire' && n.def) { add('trad', n.id, `Traduis : ${n.title}`, n.def.text, n.def.src); add('trad', n.id, `Comment dit-on « ${n.def.text.replace(/[.]$/, '')} » ?`, n.title, n.def.src); continue; }
    if (n.formula) continue;
    if (n.def) {
      add('definition', n.id, /^(les|des) /.test(t) ? `Que sont ${t.replace(/^des /, 'les ')} ?` : `Définis : ${t}.`, n.def.text, n.def.src);
      const hide = n.def.text.replace(new RegExp(n.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), '…');
      if (n.def.text.length < 260 && n.def.text.length > 15) add('terme', n.id, `Quel terme correspond à cette définition ? ${hide}`, n.title, n.def.src);
    } else if (n.sentences[0]) add('definition', n.id, `Que sais-tu de : ${t} ?`, n.sentences.slice(0, 2).map(s => s.text).join(' '), n.sentences[0].src);
  }
  for (const c of a.causes) { const n = near(c); if (n) add('pourquoi', n.id, `Explique pourquoi : ${c.claim.replace(/[.]$/, '')}.`, c.why, c.src); }
  for (const l of a.lists) { const n = near(l); if (n) add('liste', n.id, `${cap(l.lead)} : cite les ${l.items.length} éléments.`, l.items.map(x => x.replace(/[;.]$/, '')).join(' ; '), l.src); }
  for (const f of a.formulas) { const m = f.text.match(/^(.{1,60}?)\s*=\s*(.+)$/), n = a.notions.find(n => n.formula && n.def.text === f.text) || near({ ...f, text: f.text + ' ' + f.about }); if (m && n) add('formule', n.id, `Complète la formule : ${m[1]} = ?`, m[2], f.src); }
  for (const f of a.facts) {
    if (a.formulas.some(x => x.text === f.text)) continue;
    const m = f.text.match(/\b\d{1,2}\s(?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\s\d{4}\b|\b\d+(?:[  ]\d{3})*(?:[.,]\d+)?(?:\s?(?:%|°C|km|cm|mm|kg|mg|mmol\/L|g\/L|mL|m|L|ans?|jours?|heures?|h|min|bpm|mmHg|Hz|V|A|W|J|N|Pa))?(?![\w])/);
    const n = m && (a.notions.find(n => n.sentences.some(x => x.text === f.text)) || near(f)), l = n && lead(f.text, n); if (l && !/^\d$/.test(m[0])) add('trou', n.id, l + mask(f.text, m[0]), m[0], f.src);
  }
  for (const t of a.tables) {
    const [h, ...rows] = t.rows; if (!rows.length || h.length < 3) continue;
    for (const r of rows.slice(0, 20)) for (let i = 1; i < h.length; i++) if (r[i] && r[0]) { const n = near({ ...t, text: r[0] }) ; if (n) add('tableau', n.id, `${r[0]}, ${h[i].toLowerCase()} : que faut-il retenir ?`, r[i], t.src); }
  }
  // Phrase à trou sur un mot clé pour les notions qui n'ont encore qu'une carte.
  for (const n of a.notions) {
    if (out.filter(c => c.notionId === n.id).length > 1) continue;
    const s = n.sentences.find(x => x.text.length < 220 && x.text !== n.def?.text); if (!s) continue;
    const w = [...s.text.matchAll(/(?:\b(?:les?|la|du|des?|une?|aux?)\s|l['’]|d['’])([\p{L}-]{6,})/giu)].map(m => m[1]).filter(x => !n.k.includes(strip(x).slice(0, 5))).sort((x, y) => y.length - x.length)[0];
    if (w) add('trou', n.id, lead(s.text, n) + mask(s.text, w), w, s.src);
  }
  return out;
}
