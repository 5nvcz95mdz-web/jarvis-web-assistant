// Annales et QCM existants : lit un sujet collé ou importé et en fait des questions corrigeables. Rien n'est inventé :
// une question dont la bonne réponse n'est pas écrite dans le document reste « à compléter » par l'élève.
import { uid } from '../core/util.js'; import { cap, stems } from '../core/text.js';

const NUM = '(?:n\\s*[°ºo]\\s*)?(\\d{1,3})', SEP = '\\s*(?:[.):\\-–—]+\\s*|\\s+|$)';
const LABEL = new RegExp(`^(question|qcm|qcs|qcu|qrm|qru|qrp|qroc|q|item)\\s*${NUM}(?:\\s*\\((qcm|qcs|qcu|qrm|qru|qrp|qroc)[^)]*\\))?${SEP}(.*)$`, 'i'), PLAIN = /^(\d{1,3})\s*[.):\-–—]+\s+(\S.*)$/;
const OPT = /^(\[[ xX✓✔]?\]|[☐☑☒□■✓✔✗])?\s*\(?([A-Ja-j])\s*(?:[.)\]:]|\s[-–—])\s*(\S.*)$/, BUL = /^(\[[ xX✓✔]?\]|[☐☑☒□■✓✔✗•▪◦‣○●*–-])\s+(\S.*)$/;
const ANS = /^(?:(?:la|les)\s+)?(?:bonnes?\s+)?(?:r[ée]ponses?|r[ée]p\.?|corrig[ée]s?|corrections?|solutions?)\s*(?:justes?|exactes?|correctes?|attendues?|vraies?|types?)?\s*(?:est|sont)?\s*[:=.\-–—]*\s*(.*)$/i;
const WHY = /^(?:explications?|commentaires?|justifications?|remarques?|rappels?)\s*[:.\-–—]\s*(.*)$/i, SET = /^((?:dossier(?:\s+progressif)?|cas(?:\s+clinique)?|dp|mini[- ]?dp|kfp|sujet|partie)\s*(?:n\s*[°ºo]\s*)?\d{0,2})\s*(?:[:.\-–—]\s*(.*))?$/i;
const LET = '[A-J](?:\\s*(?:[,;/+&\\-]|\\bet\\b)?\\s*[A-J])*', KEY = new RegExp(`^(${LET})(?![\\p{L}])\\s*(?:[.:;,\\-–—)]\\s*)?(.*)$`, 'u'), PAIR = new RegExp(`(?:question|qcm|q)?\\s*(\\d{1,3})\\s*[.):=\\-–—]*\\s*(${LET})(?![\\p{L}\\d])`, 'giu');
const pick = s => [...new Set(s.replace(/\bet\b/g, '').match(/[A-J]/g) || [])], join = (a, b) => (a ? /\p{L}-$/u.test(a) && /^\p{Ll}/u.test(b) ? a.slice(0, -1) + b : `${a} ${b}` : b).trim();
const truth = t => { const m = t.match(/^(vrai|faux|exact|inexact|juste|v|f)\b\s*[.:,;\-–—)]*\s*(.*)$/i); return m ? { ok: /^(vrai|exact|juste|v)$/i.test(m[1]), why: m[2] } : null; };

export function parse(text) {
  const lines = String(text).replace(/\r/g, '').replace(/\t/g, ' ').split('\n').map(l => l.replace(/[ \u00a0]+/g, ' ').replace(/^#+\s*|\*\*/g, '').trim()), hasLabel = lines.filter(l => LABEL.test(l)).length > 0, sets = []; let set = null, q = null, mode = 'intro', blank = false, ctx = '', key = false;
  const open = (title = '', deep = false) => { set = { id: uid('s'), title, intro: '', deep, questions: [] }; sets.push(set); q = null; ctx = ''; mode = 'intro'; }; const all = () => sets.flatMap(s => s.questions);
  const near = i => lines.slice(i + 1).filter(Boolean).slice(0, 7).some(l => /^[Aa1]?\s*$/.test(l) || OPT.test(l) && /^\W*[Aa]/.test(l));
  const start = (n, body, label, i) => { if (!set) open(); q = { n, label: label.toLowerCase(), q: body, ctx, options: [], known: false, text: '', why: '' }; ctx = ''; set.questions.push(q); mode = 'q'; key = false; };
  const settle = (t, s) => { const l = pick(s); if (!t || !l.length || !t.options.length || l.some(c => !t.options[c.charCodeAt() - 65])) return false; t.options.forEach((o, i) => o.ok = l.includes(String.fromCharCode(65 + i))); t.known = true; return true; };
  lines.forEach((line, i) => {
    if (!line) { blank = true; return; } const wasBlank = blank; blank = false; let m;
    // Grille de réponses en fin de sujet : « 1. ACD », « 1-B 2-AC 3-D »
    const pairs = [...line.matchAll(PAIR)], rest = line.replace(PAIR, '').replace(/[\s,;|/.]+/g, ''); if (pairs.length && !rest && all().length && (key || pairs.length > 1 || all().some(x => x.n === +pairs[0][1] && !x.known && x !== q))) { let ok = 0; for (const p of pairs) if (settle(all().find(x => x.n === +p[1] && !x.known && x.options.length), p[2])) ok++; if (ok) { mode = 'key'; key = true; return; } }
    if (key && (m = line.match(LABEL) || line.match(PLAIN))) { const n = +(m.length > 3 ? m[2] : m[1]), body = m.at(-1), k = body.match(KEY), t = all().find(x => x.n === n && !x.known); if (t && k && settle(t, k[1])) { t.why = join(t.why, k[2]); q = t; mode = 'why'; return; } if (t && !t.options.length) { t.text = body; t.known = true; q = t; mode = 'text'; return; } }
    if ((m = line.match(LABEL)) && (m[1].length > 1 || hasLabel)) return start(+m[2], m[4], m[3] || m[1], i);
    if ((m = line.match(SET)) && (m[1].match(/\d/) || m[2] || line.length < 30) && line.length < 160) { open(cap(m[1].trim()), /^(dossier|cas|dp|mini|kfp)/i.test(m[1])); set.intro = m[2] || ''; return; }
    if (/^[ée]nonc[ée]\s*[:.]?$/i.test(line)) { mode = q ? 'ctx' : 'intro'; if (!set) open(); return; }
    if (!hasLabel && (m = line.match(PLAIN)) && (near(i) || /[?:]$/.test(m[2]))) return start(+m[1], m[2], '', i);
    if ((m = line.match(WHY)) && q) { q.why = join(q.why, m[1]); mode = 'why'; return; }
    if (m = line.match(ANS)) { let body = m[1].trim(); if (/^[a-j](?:\s*(?:[,;/&+-]|\bet\b)?\s*[a-j])*[.\s]*$/.test(body) && q?.options.length) body = body.replace(/\bet\b/g, ',').toUpperCase(); if (!body) { if (!q || !q.options.length && !q.q || all().every(x => x.known) || near(i) === false && PAIR.test((lines.slice(i + 1).find(Boolean) || ''))) { PAIR.lastIndex = 0; key = true; mode = 'key'; return; } mode = 'text'; return; }
      if (q && mode !== 'intro') { const k = body.match(KEY); if (q.options.length) { if (/^toutes\b/i.test(body)) { q.options.forEach(o => o.ok = true); q.known = true; mode = 'why'; return; } if (k && settle(q, k[1])) { q.why = join(q.why, k[2]); mode = 'why'; return; } const o = q.options.filter(o => o.t.replace(/[.\s]+$/, '').toLowerCase() === body.replace(/[.\s]+$/, '').toLowerCase()); if (o.length === 1) { q.options.forEach(x => x.ok = x === o[0]); q.known = true; mode = 'why'; return; } } else { q.text = body; q.known = true; mode = 'text'; return; } } }
    if (q && (m = line.match(OPT)) && (mode !== 'ctx')) { const c = m[2].toUpperCase().charCodeAt() - 65, t = truth(m[3]); if (c === q.options.length && !(t && q.options.length === 0 && t.why && mode !== 'q')) { q.options.push({ t: m[3], ok: false, on: /[xX✓✔☑☒■]/.test(m[1] || '') }); mode = 'opt'; return; } if (q.options[c] && t) { q.options[c].ok = t.ok; q.seen = (q.seen || 0) + 1; if (t.why) q.why = join(q.why, `${m[2].toUpperCase()} : ${t.why}`); if (q.seen >= q.options.length) q.known = true; mode = 'why'; return; } }
    if (q && (mode === 'q' || mode === 'opt') && (m = line.match(BUL)) && (mode === 'opt' ? q.bul : /[?:.]$/.test(q.q))) { q.bul = true; q.options.push({ t: m[2], ok: false, on: /[xX✓✔☑☒■]/.test(m[1]) }); mode = 'opt'; return; }
    if (!q) { if (!set) open(); set.intro = join(set.intro, line); return; }
    if (mode === 'opt') { const o = q.options.at(-1), done = /[.!?]$/.test(o.t) && /^\p{Lu}/u.test(line), long = /^\p{Lu}/u.test(line) && line.length > 60 && o.t.length < 60; if (!wasBlank && !done && !long) { o.t = join(o.t, line); return; } mode = 'ctx'; }
    if (mode === 'ctx' || (mode === 'why' || mode === 'text') && wasBlank && set.deep) { mode = 'ctx'; ctx = join(ctx, line); return; }
    if (mode === 'why') q.why = join(q.why, line); else if (mode === 'text') { q.text = join(q.text, line); q.known = true; } else if (mode === 'q') q.q = join(q.q, line); });
  // Réponses marquées dans les propositions elles-mêmes : « (V) », « : faux », case cochée, étoile.
  for (const x of all()) {
    const end = x.options.map(o => o.t.match(/\s*[([:–—-]?\s*(vrai|faux|v|f|\*|✓|✔)\s*[)\]]?\s*\.?$/i)), vf = end.filter(m => m && /^(vrai|faux|v|f)$/i.test(m[1]) && (m[1].length > 1 || /[([:]/.test(m[0]))).length;
    if (!x.known && x.options.length && vf === x.options.length) { x.options.forEach((o, i) => { o.ok = /^v/i.test(end[i][1]); o.t = o.t.slice(0, -end[i][0].length); }); x.known = true; }
    const star = x.options.filter((o, i) => end[i] && /[*✓✔]/.test(end[i][1])).length, on = x.options.filter(o => o.on).length; if (!x.known && star && star < x.options.length) { x.options.forEach((o, i) => { if (end[i] && /[*✓✔]/.test(end[i][1])) { o.ok = true; o.t = o.t.slice(0, -end[i][0].length); } }); x.known = true; } else if (!x.known && on && on < x.options.length) { x.options.forEach(o => o.ok = o.on); x.known = true; }
    x.q = x.q.trim();
  }
  const many = all().some(x => x.options.filter(o => o.ok).length > 1);
  for (const s of sets) s.questions = s.questions.filter(x => x.q || x.options.length).map(x => ({ id: uid('q'), n: x.n, q: cap(x.q) || 'Quelles propositions sont exactes ?', ctx: x.ctx, options: x.options.map(o => ({ t: cap(o.t.trim()), ok: !!o.ok })), expected: x.options.length ? '' : cap(x.text.trim()), why: cap(x.why.trim()), known: x.known, one: /^(qru|qcs|qcu)$/.test(x.label) || /une seule|laquelle|lequel|\b(?:la|le) (?:proposition|réponse|affirmation) (?:exacte|juste|correcte|vraie|fausse|inexacte)/i.test(x.q) || !many || /^(quel|quelle)\b/i.test(x.q) && x.options.filter(o => o.ok).length === 1 }));
  return sets.filter(s => s.questions.length);
}
export const items = bank => bank.sets.flatMap(s => s.questions.map((x, i) => ({ x, s, i })));
export const ready = x => x.options.length ? x.known && x.options.some(o => o.ok) : !!x.expected;
// Questions prêtes pour l'épreuve. Dans un dossier progressif, l'énoncé s'enrichit et on ne revient pas en arrière.
export function toExam(bank, course, own, only = null) {
  const find = t => { const s = new Set(stems(t)); return course.analysis.notions.filter(n => n.k && n.k.split(' ').every(k => s.has(k))).sort((a, b) => b.k.length - a.k.length)[0]; };
  return items(bank).filter(({ x }) => ready(x) && (!only || only.includes(x.id))).map(({ x, s, i }) => {
    const good = x.options.filter(o => o.ok).map(o => o.t).join(' / ') || x.expected, story = [s.intro, ...s.questions.slice(0, i + 1).map(y => y.ctx)].filter(Boolean);
    return { id: uid('q'), item: x.id, type: x.options.length ? x.one ? 'qcm' : 'qrm' : 'ouverte', dim: x.options.length ? 'reconnaissance' : 'comprehension', notionId: (find(`${x.q} ${good}`) || own()).id, q: x.q, story, title: s.title, set: s.id, lock: s.deep && !only, ...(x.options.length ? { options: x.options.map(o => ({ ...o })) } : {}), expected: good, explain: x.why || good, src: null };
  });
}
