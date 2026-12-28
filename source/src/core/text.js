// Outils de texte en français : découpe, racines, comparaison. Aucune dépendance.
export const strip = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae').toLowerCase();

const STOP = new Set(strip(`le la les l un une des du de d au aux ce cet cette ces c ca cela ceci se s sa son ses leur leurs mon ma mes ton ta tes notre nos votre vos
je j tu t il elle on nous vous ils elles me m te lui y en qui que qu quoi dont ou où et ni mais or donc car si ne n pas plus moins tres est sont etait etaient sera seront etre ete ont a as ai avait avoir ayant fait faire
par pour dans sur sous avec sans entre vers chez comme quand lorsque lors alors aussi ainsi puis tout tous toute toutes meme memes autre autres peut peuvent doit doivent soit selon afin apres avant pendant depuis jusque
appelle appele appelee nomme designe signifie correspond consiste represente definit defini definie quel quelle quels quelles c'est chaque certains certaines plusieurs deux type exemple permet`).split(/\s+/));

export const words = s => strip(s).replace(/[’']/g, ' ').match(/[a-z0-9]+(?:[.,]\d+)?/g) || [];
const SUFFIXES = ['issements', 'issement', 'atrices', 'ateurs', 'ations', 'atrice', 'ateur', 'ation', 'ements', 'ement', 'ments', 'ment', 'iques', 'ique', 'ismes', 'isme', 'ables', 'able', 'ences', 'ence', 'ances', 'ance', 'euses', 'euse', 'ives', 'ive', 'ites', 'ite', 'aient', 'erent', 'aux', 'eux', 'ees', 'ent', 'ant', 'ait', 'ion', 'ees', 'ee', 'er', 'ez', 'ir', 'if', 'al', 'es', 'e', 's', 'x'];
export function stem(w) {
  if (/^\d/.test(w)) return w.replace(',', '.');
  if (w.length <= 4) return w.replace(/s$/, '');
  for (const s of SUFFIXES) if (w.endsWith(s) && w.length - s.length >= 4) return w.slice(0, -s.length);
  return w;
}
export const isStop = w => STOP.has(w);
export const stems = s => words(s).filter(w => !STOP.has(w) && (w.length > 1 || /\d/.test(w))).map(stem);
export const key = s => stems(s).join(' ');

export function sentences(text) {
  return String(text).replace(/\s+/g, ' ')
    .replace(/\b(ex|cf|etc|env|p|pp|fig|art|M|Mme|Dr|Pr|vs|av|apr|J|C|chap|vol|n°)\.\s/gi, '$1\u0001 ')
    .split(/(?<=[.!?…])\s+(?=["«(]?\s?[A-ZÀ-ÖØ-Þ0-9])/)
    .map(s => s.replace(/\u0001/g, '.').trim()).filter(Boolean);
}

// Distance d'édition bornée : tolère une faute de frappe, pas un autre mot.
// Une faute de frappe est tolérée, jamais un contraire : hypo et hypertension, nitrite et nitrate, abduction et adduction.
const HEAD = [['hyper', 'hypo'], ['ab', 'ad'], ['aff', 'eff'], ['inter', 'intra'], ['endo', 'exo', 'ecto', 'epi'], ['macro', 'micro'], ['pre', 'post'], ['sus', 'sous', 'sub', 'supra'], ['ante', 'retro'], ['maxi', 'mini'], ['syst', 'diast'], ['homo', 'hetero'], ['eu', 'dys'], ['mono', 'poly', 'di', 'tri'], ['iso', 'aniso'], ['tachy', 'brady'], ['oligo', 'poly'], ['in', 'ex'], ['pro', 'eu'], ['an', 'cat'], ['gluc', 'glyc']], TAIL = [['ite', 'ate', 'ure', 'ique', 'eux'], ['it', 'at', 'ur'], ['phil', 'phob'], ['phile', 'phobe'], ['ase', 'ose'], ['as', 'os'], ['ane', 'ene', 'yne'], ['an', 'en', 'yn'], ['eur', 'e'], ['iel', 'iol']];
const opposed = (a, b) => HEAD.some(g => { const x = g.find(p => a.startsWith(p)), y = g.find(p => b.startsWith(p)); return x && y && x !== y; }) || TAIL.some(g => { const x = g.find(p => a.endsWith(p)), y = g.find(p => b.endsWith(p)); return x && y && x !== y; });
export function near(a, b) {
  if (a !== b && opposed(a, b)) return false;
  if (a === b) return true;
  if (/^\d/.test(a) || /^\d/.test(b)) return false;
  // « fabrique » et « fabriquent », « patient » et « patients » : la racine coupée plus court d'un côté reste le même mot.
  const [p, q] = a.length < b.length ? [a, b] : [b, a]; if (p.length >= 4 && q.startsWith(p) && /^(iqu|ic|ent)$/.test(q.slice(p.length))) return true;
  const n = Math.max(a.length, b.length);
  if (n < 5 || Math.abs(a.length - b.length) > 1) return false;
  const max = n >= 9 ? 2 : 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] !== b[j - 1]));
    prev = cur;
  }
  return prev[b.length] <= max;
}
// Nom d'un document sans ses extensions : « Fiche.docx.pdf » devient « Fiche ».
export const bare = name => String(name || '').normalize('NFC').replace(/(?:\.(?:pdf|docx?|pptx?|odt|rtf|txt|md|csv|tsv|srt|vtt|html?|jpe?g|png|webp|heic|gif))+$/i, '').trim();
export const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
export const lowerFirst = s => /^[A-ZÀ-Þ]{2}/.test(s) ? s : s ? s[0].toLowerCase() + s.slice(1) : s;
export const cut = (s, n) => s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1) > n / 2 ? s.lastIndexOf(' ', n - 1) : n - 1) + '…';
export const numbers = s => (strip(s).match(/\d+(?:[  ]\d{3})*(?:[.,]\d+)?/g) || []).map(n => n.replace(/[  ]/g, '').replace(',', '.'));

// Recherche de passages (BM25), utilisée par le professeur pour citer la source.
export class Search {
  constructor(items, text = x => x.text) {
    this.items = items; this.docs = items.map(i => stems(text(i))); this.df = new Map();
    for (const d of this.docs) for (const t of new Set(d)) this.df.set(t, (this.df.get(t) || 0) + 1);
    this.avg = this.docs.reduce((a, d) => a + d.length, 0) / (this.docs.length || 1) || 1;
  }
  idf(t) { const n = this.df.get(t) || 0; return Math.log(1 + (this.docs.length - n + .5) / (n + .5)); }
  find(q, k = 4) {
    const qs = [...new Set(stems(q))]; if (!qs.length) return [];
    const total = qs.reduce((a, t) => a + this.idf(t), 0) || 1;
    return this.docs.map((d, i) => {
      let score = 0, hit = 0;
      for (const t of qs) {
        const tf = d.filter(x => x === t || near(x, t)).length; if (!tf) continue;
        const idf = this.idf(t); hit += idf; score += idf * tf * 2.2 / (tf + 1.2 * (.25 + .75 * d.length / this.avg));
      }
      return { item: this.items[i], score, cover: hit / total };
    }).filter(r => r.score > 0).sort((a, b) => b.score - a.score).slice(0, k);
  }
}
