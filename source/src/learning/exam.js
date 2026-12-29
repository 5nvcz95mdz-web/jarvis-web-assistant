// Examens : QCM, réponses multiples, trous, questions ouvertes, « pourquoi », cas. Les propositions fausses viennent du même cours.
import { withArticle } from '../document/analyze.js';
import { mask, POINTER } from './cards.js';
import { shuffle, pick, uid } from '../core/util.js';
import { strip, cut, stems, near, cap } from '../core/text.js';
import { assess } from '../pedagogy/feedback.js';
const bare = (n, t = n.def.text) => cut(t.replace(new RegExp(n.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), '…'), 190);
export function buildExam(course, { count = 10, types = ['qcm', 'ouverte'], choices = 4, rand = Math.random, notionIds = null, cards = [], zones = [] } = {}) {
  const a = course.analysis, defs = a.notions.filter(n => n.def), out = [], used = new Set();
  const target = shuffle(notionIds ? a.notions.filter(n => notionIds.includes(n.id)) : a.notions, rand);
  const wrong = (n, k) => shuffle(defs.filter(d => d.id !== n.id && strip(d.def.text) !== strip(n.def.text)), rand).sort((x, y) => (y.chapterId === n.chapterId) - (x.chapterId === n.chapterId)).slice(0, k);
  const add = q => { const k = q.type + strip(q.q); if (used.has(k)) return false; used.add(k); out.push({ id: uid('q'), ...q }); return true; };
  const spots = shuffle(zones, rand);
  const make = {
    zone: () => { const s = spots.shift(); return s && { type: 'zone', dim: 'reconnaissance', notionId: s.notionId, q: `Sur « ${s.title} », où est : ${s.name} ?`, plate: s.plate, zone: s.zone, names: s.names, expected: s.name, explain: `${s.name}, sur le schéma « ${s.title} ».`, src: null }; },
    qcm: n => { if (!n.def) return; const w = wrong(n, choices - 1); if (w.length < 2) return; const rev = rand() < .5;
      return rev ? { type: 'qcm', dim: 'reconnaissance', notionId: n.id, q: `Quel terme correspond à : ${bare(n)}`, options: shuffle([{ t: n.title, ok: true }, ...w.map(x => ({ t: x.title, of: x.id }))], rand), expected: n.title, explain: n.def.text, src: n.def.src }
        : { type: 'qcm', dim: 'reconnaissance', notionId: n.id, q: `Quelle est la bonne définition : ${withArticle(n)} ?`, options: shuffle([{ t: bare(n), ok: true }, ...w.map(x => ({ t: bare(x), of: x.id }))], rand), expected: n.def.text, explain: n.def.text, src: n.def.src }; },
    qrm: n => { // vrai ou faux multiple : chaque proposition associe une notion à une définition, exacte ou empruntée
      const pool = shuffle(defs, rand).slice(0, choices); if (pool.length < 4) return; if (n.def && !pool.includes(n)) pool[0] = n; let ok = 0;
      const options = pool.map((x, i) => { const good = i === 0 ? rand() < .6 : rand() < .5, o = good ? x : wrong(x, 1)[0]; if (good) ok++; return { t: `${cap(withArticle(x))} : ${cut(bare(o), 130)}`, ok: good, of: good ? null : o.id }; });
      if (!ok || ok === options.length) { const f = options[0]; f.ok = !f.ok; f.t = `${cap(withArticle(pool[0]))} : ${cut(bare(f.ok ? pool[0] : wrong(pool[0], 1)[0]), 130)}`; }
      return { type: 'qrm', dim: 'reconnaissance', notionId: n.id, q: 'Quelles associations sont exactes ? (une ou plusieurs réponses)', options: shuffle(options, rand), expected: options.filter(o => o.ok).map(o => o.t).join(' / '), explain: pool.map(x => `${x.title} : ${x.def.text}`).join('\n'), src: n.def?.src || pool[0].def.src }; },
    ouverte: n => { const e = n.def?.text || n.sentences[0]?.text; return e && { type: 'ouverte', dim: 'comprehension', notionId: n.id, q: `Explique avec tes mots : ${withArticle(n)}.`, expected: e, explain: e, src: (n.def || n.sentences[0]).src }; },
    trou: n => { const c = cards.find(c => c.notionId === n.id && c.type === 'trou' && !used.has('trou' + strip(c.front))); if (c) return { type: 'trou', dim: 'rappel', notionId: n.id, q: c.front, expected: c.back, explain: c.front.replace(/^Complète(?: \([^)]*\))? : /, '').replace('_____', c.back), src: c.src };
      const s = n.sentences.find(s => !POINTER.test(s.text) && (s.text.includes(n.title) || s.text.includes(n.title.toLowerCase()))); if (!s) return; const t = s.text.includes(n.title) ? n.title : n.title.toLowerCase(); return { type: 'trou', dim: 'rappel', notionId: n.id, q: `Complète : ${mask(s.text, t)}`, expected: t, explain: s.text, src: s.src }; },
    pourquoi: n => { const c = a.causes.find(c => c.chapterId === n.chapterId && !used.has('pourquoi' + strip(`Explique pourquoi : ${c.claim}.`))); return c && { type: 'pourquoi', dim: 'raisonnement', notionId: n.id, q: `Explique pourquoi : ${c.claim}.`, expected: c.why, explain: `${c.claim}, ${c.why}`, src: c.src }; },
    cas: n => { const r = a.relations.find(r => (r.a === n.id || r.b === n.id) && !used.has('cas' + r.text)); if (!r) return; const A = a.notions.find(x => x.id === r.a), B = a.notions.find(x => x.id === r.b); used.add('cas' + r.text); return { type: 'cas', dim: 'raisonnement', notionId: n.id, q: `Quel est le lien entre « ${A.title} » et « ${B.title} » ? Justifie.`, expected: r.text, explain: r.text, src: r.src }; },
  };
  for (let round = 0; round < 6 && out.length < count; round++) (target.length ? target : spots.map(() => ({ id: null }))).forEach((n, i) => { if (out.length >= count) return; const order = [types[(i + round) % types.length], ...types]; for (const t of order) { const q = make[t]?.(n); if (q && add(q)) break; } });
  return out;
}
export function correct(q, given, course, confidence) {
  const notion = course.analysis.notions.find(n => n.id === q.notionId), name = id => course.analysis.notions.find(n => n.id === id);
  let ok = 0, cause = null, found = [], missing = [];
  if (q.type === 'zone') { const g = [].concat(given ?? [])[0]; ok = g === q.zone ? 1 : 0; if (!ok) cause = g ? { id: 'confusion', text: q.names[g] ? `Tu as montré « ${q.names[g]} ».` : 'Ce n’est pas le bon endroit.' } : { id: 'oubli', text: 'Pas de réponse.' }; }
  else if (q.options) {
    const g = new Set([].concat(given ?? []).map(Number)), diff = q.options.filter((o, i) => !!o.ok !== g.has(i)).length;
    ok = !g.size ? 0 : diff === 0 ? 1 : q.type === 'qrm' ? (diff === 1 ? .5 : diff === 2 ? .2 : 0) : 0; // barème inspiré des QRM : 1 discordance 0,5, 2 discordances 0,2
    const bad = q.options.find((o, i) => !o.ok && g.has(i) && o.of);
    if (!g.size) cause = { id: 'oubli', text: 'Pas de réponse.' }; else if (ok < 1) cause = bad && name(bad.of) ? { id: 'confusion', text: `Confusion possible avec « ${name(bad.of).title} ».`, with: bad.of } : { id: 'incompris', text: 'Une proposition exacte a été oubliée.' };
    if (ok < .5 && confidence >= 3 && g.size) cause = { ...cause, falseCertainty: true, text: cause.text + ' Tu étais sûr de toi : à revoir en priorité.' };
  } else if (q.type === 'trou') {
    const e = stems(q.expected), g = stems(given || ''), hit = e.length ? e.every(x => g.some(y => near(x, y))) : strip(given) === strip(q.expected); ok = hit ? 1 : 0;
    if (!hit) cause = { id: given ? 'valeur' : 'oubli', text: given ? 'Ce n’est pas le mot ou la valeur du cours.' : 'Pas de réponse.' };
  } else {
    const r = assess(given, q.expected, { confidence, title: notion?.title, others: course.analysis.notions.filter(n => n.def && n.id !== q.notionId).map(n => ({ id: n.id, title: n.title, text: n.def.text })) });
    ok = r.verdict === 'juste' ? 1 : r.verdict === 'partiel' ? .5 : 0; ({ cause, found, missing } = r);
  }
  return { ok, cause, found, missing, expected: q.expected, explain: q.explain, src: q.src, notionId: q.notionId, retry: notion };
}
// Nouvelle question ciblée sur la même notion, sous une autre forme.
export const followUp = (q, course, cards, rand) => buildExam(course, { count: 1, types: [q.dim === 'reconnaissance' ? 'ouverte' : 'qcm', 'trou', 'ouverte'], notionIds: [q.notionId], cards, rand })[0] || null;
