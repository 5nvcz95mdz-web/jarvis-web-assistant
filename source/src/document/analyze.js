// Analyse d'un cours : chapitres, notions, définitions, exemples, relations. Chaque élément garde sa provenance {doc, block}.
import { stems, key, sentences, cap, words, strip, numbers, near, bare } from '../core/text.js';
import { uid } from '../core/util.js'; import { header } from '../core/personal.js';

const ART = `(?:l['’]|les?\\s+|la\\s+|une?\\s+|des\\s+)`;
const TERM = `([^.:;!?()]{2,70}?)`;
const DEF = [
  new RegExp(`^on (?:appelle|nomme)\\s+(${ART})?${TERM}\\s*(?:,|:|\\s(?=(?:une?|les?|la|l['’]|tout|toute|ce|des)\\s?))\\s*(.{8,})$`, 'i'),
  new RegExp(`^(${ART})?${TERM}(?:\\s*\\([^)]{1,60}\\))?\\s*,?\\s+(?:est|sont)\\s+(?:défini(?:e|es|s)?\\s+(?:comme|par)\\s+)?((?:une?|les?|la|l['’]|des|du|de l|tout|toute|ce|ceux|celui|celle|constitué|composé|situé)\\s?.{8,})$`, 'i'),
  new RegExp(`^(${ART})?${TERM}(?:\\s*\\([^)]{1,60}\\))?\\s+(?:désigne|correspond(?:ent)? à|signifie|représente|consiste (?:à|en)|se définit comme|regroupe)\\s+(.{8,})$`, 'i'),
  new RegExp(`^(${ART})?${TERM}\\s*,\\s*c['’]est\\s+(.{8,})$`, 'i'),
];
const COLON = /^(?:[-•*▪–]\s*)?([A-ZÀ-Þa-zà-ÿ0-9][^:.!?]{1,60}?)\s*(?::|=|→)\s+(.{3,})$/;
const GENERIC = /^(?:les? |la |l['’]|des )?(définitions?|introduction|conclusion|acteurs?|formules?|généralités|traitements?|exemples?|tableau.*|résumé|rappels?|contexte|causes?|conséquences?|méthodes?|propriétés?|physiopathologie|diagnostic|épidémiologie|objectifs?|plan|vocabulaire|dates?.*|bilan|essentiel|exercices?|remarques?|échanges?)$/i;
const BAD_TERM = /^(il|elle|ils|elles|on|ce|c['’]|cela|ceci|qui|que|dont|exemples?|ex|remarques?|attention|nb|note|rappel|définition|propriété|théorème|méthode|conclusion|introduction|objectifs?|source|plan|voir|cf|tu|vous|nous|je|cette|ces|cet|l['’]un|son|sa|ses|leur|leurs|mais|donc|or|car|si|quand|lorsque|dans|pour|par|avec|sans|selon|d['’]abord|ensuite|enfin|puis|parfois|souvent|aujourd|en \w+|au \w+|ainsi|toutefois|cependant)\b/i;
const CAUSE = /\b(provoque(?:nt)?|entraîne(?:nt)?|cause(?:nt)?|permet(?:tent)? (?:de|à|la|le|l)|produi(?:t|sent)|déclenche(?:nt)?|favorise(?:nt)?|inhibe(?:nt)?|stimule(?:nt)?|augmente(?:nt)?|diminue(?:nt)?|dépend(?:ent)? de|nécessite(?:nt)?|résulte(?:nt)? de|contrôle(?:nt)?|régule(?:nt)?|transforme(?:nt)?|libère(?:nt)?|contien(?:t|nent)|comprend|se compose(?:nt)? de|précède(?:nt)?|sui(?:t|vent)|remplace(?:nt)?|s['’]oppose(?:nt)? à)\b/i;
const BECAUSE = /^(.{12,}?)[,\s]+(?:car\s|parce qu(?:e\s|['’])|puisqu(?:e\s|['’])|en raison d(?:es?\s|u\s|['’])|à cause d(?:es?\s|u\s|['’])|grâce (?:à|aux?)\s)\s*(.{8,}?)[.]?$/i;
const EXAMPLE = /\b(?:par exemple|exemples?\s*:|ex\.?\s*:|tels? que|telles? que|comme (?:le|la|les|l['’]))\b/i;
const FORMULA = /(?:[A-Za-zΔλρσθφπΣα-ω][\w₀-₉()'’²³]*\s*=\s*[^=.;]{1,60}[\w)²³⁰-⁹])|(?:→|⇌|⟶)/;
const MISSING = /\b(à compléter|voir (?:le )?(?:schéma|tableau|figure|livre|manuel|doc)|cf\.? (?:schéma|figure|livre)|\?\?\?|TODO|manquant)\b|\.{4,}|_{4,}/i;

const isHeading = (t, next) => {
  if (/^#{1,6}\s/.test(t)) return true;
  if (t.length > 90 || /[;,]$/.test(t)) return false;
  if (/^(chapitre|partie|section|leçon|séance|thème|item|cours)\s*[\dIVX]+/i.test(t)) return true;
  if (/^(?:[IVX]{1,5}|[A-H]|\d{1,2}(?:\.\d{1,2}){0,3})\s*[.)\-–/]\s*[A-ZÀ-Þa-z]/.test(t) && !/[.!?]$/.test(t) && !COLON.test(t) && words(t).length <= 12) return true;
  if (/[.!?:]$/.test(t)) return false;
  if (t.length > 3 && t === t.toUpperCase() && /[A-ZÀ-Þ]{3}/.test(t) && words(t).length <= 12) return true;
  return words(t).length <= 9 && /^[A-ZÀ-Þ]/.test(t) && !!next && next.length > 60 && !COLON.test(t);
};
const headLevel = t => /^#/.test(t) ? t.match(/^#+/)[0].length : /^(chapitre|partie|cours|thème|item)/i.test(t) ? 1 : /^[IVX]+\s*[.)\-–]/.test(t) ? 2 : /^\d+\.\d/.test(t) ? 3 : /^\d+\s*[.)]/.test(t) ? 3 : /^[A-H]\s*[.)]/.test(t) ? 3 : 2;
export const cleanHead = t => t.replace(/^#+\s*/, '').replace(/^(?:(?:[IVX]{1,5}|[A-H]|\d{1,2}(?:\.\d{1,2}){0,3})\s*[.)\-–/]\s*)/, '').trim();

// Texte brut -> blocs typés (titre, paragraphe, liste, tableau, formule).
export function toBlocks(text, page) {
  const lines = String(text).replace(/\r/g, '').replace(/\u00ad/g, '').split('\n').map(l => l.replace(/[ \u00a0]+/g, ' ').trimEnd());
  const out = []; let para = [];
  const flush = () => { if (para.length) out.push({ type: 'p', text: para.join(' ').replace(/(\p{L})- (\p{Ll})/gu, '$1$2').trim() }); para = []; };
  lines.forEach((raw, i) => {
    const t = raw.trim(); if (!t) return flush();
    if (/\|/.test(t) && t.split('|').filter(c => c.trim()).length >= 2 || /\t/.test(raw.trim()) && raw.split('\t').filter(c => c.trim()).length >= 2) {
      flush(); const cells = t.replace(/^\||\|$/g, '').split(/\||\t/).map(c => c.trim());
      if (cells.every(c => /^:?-{2,}:?$/.test(c))) return;
      const last = out.at(-1); if (last?.type === 'table') last.rows.push(cells); else out.push({ type: 'table', rows: [cells] }); return;
    }
    const next = lines.slice(i + 1).find(l => l.trim())?.trim();
    // Un titre collé sous une phrase finie, sans ligne vide : court, puis une ligne bien plus longue, ou une ligne qui reprend ses mots.
    const fresh = !para.length || /[.!?]$/.test(para.at(-1)) && !!next && t.length < 60 && (strip(next).startsWith(strip(t) + ' ') || t.length < .6 * next.length);
    if (fresh && !/ = /.test(t) && isHeading(t, next)) { flush(); return out.push({ type: 'h', level: headLevel(t), text: cleanHead(t) }); }
    if (/^(?:[-•*▪◦–‣]|\d{1,2}[.)])\s+/.test(t)) { flush(); return out.push({ type: 'li', text: t.replace(/^(?:[-•*▪◦–‣]|\d{1,2}[.)])\s+/, '') }); }
    if (!para.length && COLON.test(t) && t.length < 260 && (/[.;]$/.test(t) || !next || COLON.test(next) || !/^[a-zà-ÿ]/.test(next))) return out.push({ type: 'p', text: t });
    if (FORMULA.test(t) && t.length < 80 && !/[.]$/.test(t)) { flush(); return out.push({ type: 'formula', text: t }); }
    para.push(t); if (/[.!?]$/.test(t) && t.length < 60 && (!next || /^[A-ZÀ-Þ]/.test(next))) flush();
  });
  flush();
  return out.map(b => ({ id: uid('b'), page, ...b, text: b.text ?? b.rows.map(r => r.join(' | ')).join('\n') }));
}

function matchDef(s) {
  for (let i = 0; i < DEF.length; i++) {
    const m = s.match(DEF[i]); if (!m) continue;
    const art = (m[1] || '').trim(), term = m[2].trim().replace(/^["«]\s*|\s*["»]$/g, ''), def = m[3].trim();
    if (/\s=\s/.test(s) && FORMULA.test(s)) return null;
    if ((words(term).length > 11 || stems(term).length > 5) || BAD_TERM.test(term) || BAD_TERM.test(art + ' ' + term) || /\b(qui|que|dont|ne|pas)\b/i.test(term) || !stems(term).length) continue;
    return { art: art.toLowerCase(), term, def };
  }
  const c = s.match(COLON);
  if (c && !(/\s=\s/.test(s) && /[×*/+\-^²()]|\d/.test(c[2])) && !BAD_TERM.test(c[1]) && words(c[1]).length <= 7 && stems(c[1]).length && !/^\d+$/.test(c[1])) {
    const a = c[1].match(new RegExp(`^(${ART})(.+)$`, 'i'));
    return { art: (a?.[1] || '').trim().toLowerCase(), term: (a?.[2] || c[1]).trim(), def: c[2].trim(), colon: true };
  }
  return null;
}

export function analyze(docs, { subject = '', level = 'tle' } = {}) {
  const chapters = [], notions = new Map(), facts = [], causes = [], lists = [], formulas = [], tables = [], gaps = [];
  const langue = /anglais|espagnol|allemand|italien|latin|langue|vocab|arabe|chinois|portugais/i.test(subject);
  let chap = null, sub = null, freq = new Map();
  const newChap = (title, src) => { chap = { id: uid('c'), title, src, notionIds: [], text: 0 }; chapters.push(chap); sub = null; };
  const addNotion = (term, o) => {
    const k = key(term) || strip(term).trim(); if (!k) return null;
    let n = notions.get(k);
    if (!n) { n = { id: uid('n'), title: cap(term.trim()), art: o.art || '', chapterId: chap.id, defs: [], sentences: [], examples: [], related: [], prereq: [], k, head: !!o.head }; notions.set(k, n); chap.notionIds.push(n.id); }
    if (o.art && !n.art) n.art = o.art;
    if (o.def && !n.defs.some(d => d.text === o.def)) n.defs.push({ text: cap(o.def), src: o.src });
    return n;
  };
  const all = [];
  // Une formule isolée « X = ... » devient une notion à part entière, à savoir appliquer.
  const addFormula = (text, src, about) => {
    formulas.push({ text, src, chapterId: chap.id, about });
    const m = text.match(/^([^=]{1,40}?)\s*=\s*[^=]{2,}$/); if (!m || words(m[1]).length > 4 || !words(m[1]).length || BAD_TERM.test(m[1])) return;
    const n = addNotion(m[1], { src, def: text }); if (n && n.defs[0].text === cap(text)) { n.formula = true; n.title = m[1].trim().replace(/^(.{3,}?)\s*:\s*(\S{1,6})$/, '$1 ($2)'); n.defs[0].text = text; }
  };
  for (const doc of docs) {
    let li = null;
    doc.blocks.forEach((b, bi) => {
      const src = { doc: doc.id, block: b.id, page: b.page };
      if (header(b.text)) return;
      if (b.type === 'h') {
        if (li?.items.length) li = null;
        if (!chap || b.level <= 2) newChap(b.text, src); else sub = { title: b.text, src };
        return;
      }
      if (!chap) newChap(bare(doc.name), src);
      chap.text += b.text.length;
      if (MISSING.test(b.text)) gaps.push({ text: b.text.slice(0, 160), src, why: 'Passage incomplet ou qui renvoie à un support absent.' });
      if (b.type === 'table') {
        tables.push({ rows: b.rows, src, chapterId: chap.id });
        if (b.rows.length > 1 && b.rows[0].length === 2) for (const r of b.rows.slice(1)) if (r[0] && r[1] && words(r[0]).length <= 7) addNotion(r[0], { def: r[1], src });
        return;
      }
      if (b.type === 'formula') { addFormula(b.text, src, sub?.title || chap.title); all.push({ s: b.text, src, chap, sub }); return; }
      if (b.type === 'li') {
        if (!li) { const p = doc.blocks[bi - 1]; li = p && /[:]\s*$/.test(p.text) ? { lead: p.text.replace(/\s*:\s*$/, ''), items: [], src: { doc: doc.id, block: p.id, page: p.page }, chapterId: chap.id } : { items: [], skip: true }; if (!li.skip) lists.push(li); }
        li.items.push(b.text);
      } else li = null;
      for (const s of sentences(b.text)) {
        all.push({ s, src, chap, sub });
        const d = matchDef(s);
        if (d) addNotion(d.term, { ...d, src });
        const f = s.match(FORMULA); if (f && s.length < 220) addFormula(s.length < 90 ? s.replace(/[.]$/, '') : f[0], src, sub?.title || chap.title);
        const c = s.match(BECAUSE); if (c && !EXAMPLE.test(s) && !/^(il|elle|ils|elles|cela|ce) /i.test(c[1])) causes.push({ claim: c[1].trim(), why: s.slice(c[1].length).replace(/^[,\s]+/, ''), src, chapterId: chap.id });
        if (numbers(s).length && s.length < 260 && s.length > 20) facts.push({ text: s, src, chapterId: chap.id });
      }
      for (const w of words(b.text)) if (w.length > 4) freq.set(w, (freq.get(w) || 0) + 1);
    });
    // Un titre sans définition devient une notion si du texte le suit.
    let lastH = null;
    for (const b of doc.blocks) {
      if (b.type === 'h') { if (lastH && !lastH.has && lastH.b.level > 1) gaps.push({ text: lastH.b.text, src: { doc: doc.id, block: lastH.b.id, page: lastH.b.page }, why: 'Titre sans contenu dans le document.' }); lastH = { b, has: false }; }
      else if (lastH && !lastH.has) {
        lastH.has = true; const saved = chap; chap = chapters.find(c => c.src.block === lastH.b.id) || chapters.filter(c => c.src.doc === doc.id).findLast(c => doc.blocks.findIndex(x => x.id === c.src.block) <= doc.blocks.indexOf(lastH.b)) || chap;
        const t = lastH.b.text.replace(/^(chapitre|partie|leçon|thème|item|cours)\s*[\dIVX]+\s*[:.\-–]?\s*/i, '');
        if (b.type === 'p' && b.text.length > 40 && words(t).length <= 7 && !BAD_TERM.test(t) && !GENERIC.test(t)) addNotion(t.replace(new RegExp('^' + ART, 'i'), ''), { art: (t.match(new RegExp('^' + ART, 'i')) || [''])[0].trim().toLowerCase(), src: { doc: doc.id, block: b.id, page: b.page }, def: null, head: true });
        chap = saved;
      }
    }
    if (lastH && !lastH.has) gaps.push({ text: lastH.b.text, src: { doc: doc.id, block: lastH.b.id, page: lastH.b.page }, why: 'Titre sans contenu dans le document.' });
  }
  const list = [...notions.values()];
  // Rattachement des phrases, des exemples et des relations.
  const bags = list.map(n => n.k.split(' ')), relations = [];
  let subject_ = null; // notion dont on parle dans le bloc : sert aux phrases qui commencent par un pronom
  for (const { s, src, chap: c } of all) {
    const st = stems(s), set = new Set(st), hits = [];
    bags.forEach((ks, i) => { if (ks.every(k => set.has(k))) hits.push(i); });
    const best = hits.filter(i => !hits.some(j => j !== i && bags[j].length > bags[i].length && bags[i].every(k => bags[j].includes(k))));
    for (const i of best) { const n = list[i]; (EXAMPLE.test(s) ? n.examples : n.sentences).push({ text: s, src }); }
    const first = best.map(i => ({ i, p: st.indexOf(bags[i][0]) })).sort((x, y) => x.p - y.p)[0];
    if (/^(?:(?:par exemple|ainsi|de plus|ensuite|enfin)[, ]+)?(?:elles?|ils?|on|ces?|cette|cela|leur|sa|son|ses|par exemple|ex)\b/i.test(s) && subject_?.block === src.block) { if (!best.includes(subject_.i)) (EXAMPLE.test(s) ? list[subject_.i].examples : list[subject_.i].sentences).push({ text: s, src }); }
    else if (first && first.p <= 2) subject_ = { i: first.i, block: src.block };
    if (best.length > 1) {
      const pos = best.map(i => ({ i, p: st.indexOf(bags[i][0]) })).sort((a, b) => a.p - b.p), v = s.match(CAUSE);
      for (let a = 0; a + 1 < pos.length && a < 3; a++) {
        const A = list[pos[a].i], B = list[pos[a + 1].i];
        if (A === B || relations.some(r => r.a === A.id && r.b === B.id)) continue;
        let verb = 'lié à';
        if (v) { const cutAt = strip(s).indexOf(strip(v[0])), iA = strip(s).indexOf(bags[pos[a].i][0]), iB = strip(s).lastIndexOf(bags[pos[a + 1].i][0]); if (iA < cutAt && cutAt < iB && !/\b(ne|n['’]|baisse|diminution|augmentation|hausse|absence|manque|excès|défaut|perte)\b/i.test(s)) verb = v[0].toLowerCase(); }
        relations.push({ a: A.id, b: B.id, verb, text: s, src });
        A.related.push(B.id); B.related.push(A.id);
      }
    }
  }
  for (const n of list) {
    if (!n.defs.length && n.sentences.length) n.defs = [];
    n.def = n.defs[0] || null;
    const ds = new Set(stems(n.def?.text || ''));
    n.prereq = list.filter((m, i) => m !== n && bags[i].every(k => ds.has(k)) && !n.k.includes(bags[i].join(' '))).map(m => m.id);
    const text = [n.def?.text, ...n.sentences.map(s => s.text)].join(' ');
    const proc = /\b(étapes?|méthode|calcul(?:er|e)|on applique|procéder|pour (?:calculer|résoudre|trouver))\b/i.test(text) || formulas.some(f => key(f.about).includes(n.k));
    n.nature = langue ? 'vocabulaire' : n.formula || proc ? 'procedure' : /\b(1[0-9]{3}|20\d\d)\b/.test(text) && !CAUSE.test(text) ? 'fait' : 'concept';
    const ws = words(n.def?.text || text.slice(0, 300)), longW = ws.filter(w => w.length > 10).length / (ws.length || 1);
    n.difficulty = Math.min(5, Math.max(1, Math.round(1 + ws.length / 18 + longW * 5 + n.prereq.length * .5 + (n.nature === 'procedure' ? .6 : 0))));
    const c = chapters.find(x => x.id === n.chapterId);
    n.main = !!n.def && (n.sentences.length > 1 || n.related.length > 1) || key(c?.title || '').includes(n.k);
    n.terms = [...new Set(stems(n.def?.text || n.sentences[0]?.text || ''))].slice(0, 14);
    delete n.defs;
  }
  // Une notion sans définition ni phrase n'est pas enseignable : on la signale plutôt que d'inventer.
  const kept = list.filter(n => n.def || n.sentences.length);
  for (const n of list) if (!kept.includes(n) && !n.head) gaps.push({ text: n.title, why: 'Notion citée sans explication dans le document.', src: null });
  const ids = new Set(kept.map(n => n.id));
  for (const n of kept) { n.prereq = n.prereq.filter(i => ids.has(i)); n.related = [...new Set(n.related.filter(i => ids.has(i)))]; }
  for (const c of chapters) c.notionIds = c.notionIds.filter(i => ids.has(i));
  const chars = docs.reduce((a, d) => a + d.blocks.reduce((x, b) => x + b.text.length, 0), 0);
  if (chars < 200) gaps.push({ text: 'Document très court', why: 'Il y a peu de texte exploitable : ajoute une autre source pour de meilleures questions.', src: null });
  return { chapters: chapters.filter(c => c.text || c.notionIds.length), notions: kept, relations: relations.filter(r => ids.has(r.a) && ids.has(r.b)), facts, causes, lists: lists.filter(l => l.items.length > 1 && l.items.length < 12), formulas: formulas.filter((f, i, a) => a.findIndex(x => x.text === f.text) === i), tables, gaps, chars };
}
export const withArticle = n => (n.art ? n.art + (/['’]$/.test(n.art) ? '' : ' ') : '') + (/^[A-ZÀ-Þ]{2}/.test(n.title) ? n.title : n.art ? n.title[0].toLowerCase() + n.title.slice(1) : n.title);
