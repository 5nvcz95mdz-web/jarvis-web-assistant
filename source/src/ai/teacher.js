// Professeur conversationnel. Il s'appuie d'abord sur les passages du cours ; l'IA locale, si elle est chargée, reformule et complète.
// Chaque réponse porte une origine : 'cours', 'ia' (à vérifier) ou 'absent'.
import { Search, strip, cap, stems } from '../core/text.js';
import { withArticle } from '../document/analyze.js';
import { assess, hints } from '../pedagogy/feedback.js';
import { level, bandOf } from '../core/levels.js';
import * as llm from './providers.js'; import { act, PROMPT } from './roles.js'; import { verify, find } from './sources.js'; import { teach, brief, POINTS } from './style.js';
const INTENT = [
  ['gaps', /\b(lacunes?|points? faibles?|ce que je (?:ne )?sais pas|mes erreurs)\b/], ['progress', /\b(mes progres|ou j en suis|mon niveau)\b/], ['quiz', /\b(interroge|questionne|teste)[ -]?(moi)?\b|pose[ -]moi|une question$|quiz/], ['stop', /^(stop|arrete|fini|on arrete)/], ['indice', /\b(indice|aide[ -]moi|je bloque|coup de pouce)\b/], ['solution', /\b(la reponse|la solution|donne la reponse|je donne ma langue)\b/],
  ['simple', /plus simple|simplifie|pas compris|comprends? (?:pas|rien)|autrement|reformule|comme si j/], ['exemple', /\bexemples?\b/], ['resume', /\b(resume|synthese|l essentiel|fais le point)\b/], ['analogie', /\b(analogie|metaphore|image pour)\b/],
  ['compare', /\b(difference|compare|distingue|versus|vs)\b/], ['pourquoi', /^pourquoi\b|\bpourquoi\b/], ['plan', /\b(par quoi|commencer|quoi reviser|je revise quoi)\b/],
];
export const intent = s => { const t = strip(s).replace(/[’']/g, ' '); return INTENT.find(([, r]) => r.test(t))?.[0] || 'question'; };
const passages = course => course.docs.flatMap(d => d.blocks.filter(b => b.type !== 'h').map(b => ({ text: b.text, src: { doc: d.id, block: b.id, page: b.page } })));
export const notionIn = (course, text, all = false) => { const s = new Set(stems(text)), r = course.analysis.notions.filter(n => n.k.split(' ').every(k => s.has(k))).sort((a, b) => b.k.length - a.k.length); return all ? r : r[0] || null; };
const plain = n => n.def?.text || n.sentences[0]?.text || '';

// Pendant une leçon, une vraie question reçoit sa réponse, puis la leçon reprend où elle en était.
export async function reply(course, chat, text, o = {}) { const { lesson: L, train: M } = chat.ctx ??= {}, r = await respond(course, chat, text, o); if (M && chat.ctx.train === M && !r.q) { chat.ctx.ask = null; return { ...r, q: `On reprend. ${M.q.q}`, ...(M.q.options ? { choices: M.q.options.map(x => x.t) } : {}) }; } if (L && chat.ctx.lesson === L && !r.q) { chat.ctx.ask = null; return { ...r, q: `On reprend. ${L.q}`, ...(L.ex?.options ? { choices: L.ex.options.map(x => x.t) } : {}) }; } return r; }
// Le déroulé vient du rôle ; l'IA, si elle est là, ne fait que mieux dire l'explication. Ce qu'elle ajoute au cours est signalé.
async function voiced(done, course, role, profile, onText, via) {
  const { brief: plan, ...rest } = done; if (!plan || !llm.free('explications', via)) return rest; const lv = level(course.level || profile?.level), who = llm.current('explications', via), facts = plan.facts.map(text => ({ text }));
  try { const t = (await llm.chat([{ role: 'system', content: `${PROMPT[role]} Élève : ${lv.name}. Réponds en français. ${brief(profile)} Appuie-toi sur les EXTRAITS. N'invente ni chiffre, ni date, ni référence. Ne pose pas de question : elle est déjà prévue.` }, { role: 'user', content: `EXTRAITS DU COURS :\n${facts.map(f => `- ${f.text}`).join('\n')}\n\n${plan.ask}` }], { onText, max: 420, task: 'explications', via })).trim(); if (t.length < 40) return rest; const bad = checked(t, facts); return bad.wrong ? { ...rest, warn: 'La réponse de l’IA contredisait ton cours, je l’ai écartée.' } : { ...rest, text: `${plan.head ? plan.head + '\n\n' : ''}${t}`, origin: 'ia', place: who.place, by: who.name, cost: llm.last.cost, grounded: true, loose: bad.loose }; } catch (e) { return { ...rest, ...failed(e, 'explications', who) }; }
}
// Une IA qui échoue n'est jamais remplacée en silence par une autre : on dit ce qui s'est passé, et l'élève choisit.
const failed = (e, task, who) => ({ warn: `L’IA n’a pas répondu : ${e.message}`, others: e.stopped ? [] : [{ id: who.id, name: who.name, place: who.place, again: true }, ...llm.alternatives(task, who.id)] });
// Phrases d'une réponse d'IA que le cours n'appuie pas ; « wrong » si la même phrase du cours y est affirmée à l'envers.
export function checked(t, facts) { const out = [], parts = verify(t, facts).flatMap(l => l.parts); let wrong = false; for (const p of parts) if (p.k === 'hors') { out.push(p.t); const f = facts.find(f => assess(p.t, f.text).cover >= .7); if (f && ['contresens', 'valeur'].includes(assess(p.t, f.text).cause?.id)) wrong = true; } return { loose: out.slice(0, 4), wrong }; }
async function respond(course, chat, text, { info, profile, onText, image, role = 'prof', cards, grade, rand, via } = {}) {
  const task = image && llm.current('vision', via).vision ? 'vision' : role === 'correcteur' ? 'raisonnement' : 'principale';
  const done = act(role, course, chat, text, { cards, grade, rand, info, profile, level: profile?.level }); if (done?.brief) return voiced(done, course, role, profile, onText, via); if (done && !(role === 'correcteur' && llm.free(task, via))) return done;
  const T = teach(profile), say = (t, o = {}) => ({ role: 'prof', text: t, origin: 'cours', sources: [], ...o }), ctx = chat.ctx ??= {}, wants = intent(text), named = notionIn(course, text);
  // Une question est en attente : tout message qui n'est pas une commande est traité comme une réponse.
  if (ctx.ask && !['stop', 'indice', 'solution', 'quiz', 'simple', 'exemple'].includes(wants) && !/\?\s*$/.test(text)) {
    const n = course.analysis.notions.find(n => n.id === ctx.ask.notionId), others = course.analysis.notions.filter(x => x.def && x !== n).map(x => ({ id: x.id, title: x.title, text: x.def.text })), r = assess(text, ctx.ask.expected, { title: n.title, others });
    const ev = { notionId: n.id, dim: 'comprehension', ok: r.verdict === 'juste' ? 1 : r.verdict === 'partiel' ? .5 : 0, hints: ctx.ask.hints, cause: r.cause, skill: 'enseignement', source: 'prof' };
    if (r.verdict === 'juste') { const src = [ctx.ask.src]; ctx.ask = null; ctx.notionId = n.id; return say(`Oui, c’est ça. Le cours le dit ainsi : « ${plain(n)} »\n\n${n.prereq.length || n.related.length ? `Pour aller plus loin : quel lien vois-tu avec ${course.analysis.notions.find(x => x.id === (n.related[0] || n.prereq[0]))?.title} ?` : 'Peux-tu en donner un exemple à toi ?'}`, { sources: src, evidence: ev }); }
    ctx.ask.tries++;
    if (ctx.ask.tries >= (ctx.ask.max || 2)) { const src = [ctx.ask.src]; ctx.ask = null; return say(`On regarde ensemble. ${r.cause.text}\n\nCe que dit le cours : « ${plain(n)} »\n\nRedis-le maintenant avec tes mots, sans relire. On y reviendra plus tard.`, { sources: src, evidence: ev }); }
    const h = hints(ctx.ask.expected, n.title)[Math.min(2, ctx.ask.hints++)];
    return say(`${r.verdict === 'partiel' ? `Tu tiens une partie : ${r.found.slice(0, 4).join(', ')}.` : 'Pas encore.'} ${r.cause?.text || ''}\n\nIndice : ${h}`, { evidence: ev });
  }
  if (wants === 'stop') { ctx.ask = null; return say('D’accord, on arrête les questions. Tu peux me demander une explication, un exemple ou un résumé.'); }
  if (ctx.ask && wants === 'indice') return say(`Indice : ${hints(ctx.ask.expected)[Math.min(2, ctx.ask.hints++)]}`);
  if (ctx.ask && wants === 'solution') { if (!ctx.ask.tries) { ctx.ask.tries++; return say('Essaie d’abord, même une réponse incomplète : chercher aide à retenir. Écris ce qui te vient, ou demande un indice.'); } const a = ctx.ask; ctx.ask = null; return say(`Le cours dit : « ${a.expected} »`, { sources: [a.src], evidence: { notionId: a.notionId, dim: 'comprehension', ok: 0, hints: a.hints, cause: { id: 'oubli' }, skill: 'enseignement', source: 'prof' } }); }
  if (wants === 'quiz') {
    const pool = course.analysis.notions.filter(n => n.def && !n.formula && n.id !== ctx.ask?.notionId && (!named || n === named)), n = pool.sort((a, b) => info(a).score - info(b).score || info(a).last - info(b).last)[0]; if (!n) return say('Il n’y a pas encore assez de définitions dans ce cours pour t’interroger. Ajoute un document.', { origin: 'absent' });
    ctx.ask = { notionId: n.id, expected: plain(n), src: n.def.src, hints: 0, tries: 0, max: T.fix === 'direct' ? 1 : 2 }; ctx.notionId = n.id; return say(`Explique-moi avec tes mots : ${withArticle(n)}.\n\nRéponds sans relire. Si tu bloques, demande un indice.`);
  }
  if (wants === 'plan') { const l = [...course.analysis.notions].sort((a, b) => info(a).score - info(b).score).slice(0, 3); return say(`Commence par ce qui est le moins solide : ${l.map(n => n.title).join(', ')}. La séance du jour les met déjà dans le bon ordre.`); }
  if (wants === 'gaps' || wants === 'progress') {
    const l = course.analysis.notions.map(n => ({ n, m: info(n) })), seen = l.filter(x => x.m.n), weak = seen.filter(x => x.m.status === 'fragile' || x.m.status === 'oubliee' || x.m.recurring || x.m.falseCertainty).sort((a, b) => a.m.score - b.m.score).slice(0, 5), solid = seen.filter(x => x.m.status === 'maitrisee');
    if (!seen.length) return say('Je n’ai encore aucune réponse de toi sur ce cours, donc je ne peux pas mesurer tes lacunes. Dis « Interroge-moi » : trois questions suffisent pour commencer.', { origin: 'absent' });
    return say(`Mesuré sur tes réponses : ${solid.length} notion${solid.length > 1 ? 's' : ''} solide${solid.length > 1 ? 's' : ''}, ${seen.length} travaillée${seen.length > 1 ? 's' : ''} sur ${l.length}.${weak.length ? `\n\nÀ reprendre d’abord :\n${weak.map(({ n, m }) => `• ${n.title} : ${m.falseCertainty ? 'tu étais sûr, mais la réponse était fausse' : m.recurring ? 'la même erreur revient' : m.status === 'oubliee' ? 'sue, puis oubliée' : 'encore fragile'}`).join('\n')}\n\nOn commence par ${weak[0].n.title} ?` : '\n\nRien de fragile parmi ce que tu as travaillé. Attaque une notion nouvelle.'}`);
  }
  if (wants === 'resume' && !named) { const l = course.analysis.notions.filter(n => n.def && n.main).concat(course.analysis.notions.filter(n => n.def && !n.main)).slice(0, POINTS[T.long]); if (l.length) return say(`L’essentiel de « ${course.title} » :\n\n${l.map(n => `• ${n.title} : ${plain(n)}`).join('\n')}`, { sources: l.map(n => n.def.src) }); }
  const cur = named || (['simple', 'exemple', 'analogie', 'resume', 'pourquoi'].includes(wants) ? course.analysis.notions.find(n => n.id === ctx.notionId) : null);
  const S = new Search(passages(course)), hits = S.find(cur && !named ? cur.title + ' ' + text : text, 4), top = hits[0]; if (cur) ctx.notionId = cur.id;
  const strong = !!cur || top && top.cover >= .45, src = [], block = [];
  if (cur?.def) src.push(cur.def.src); for (const h of hits.slice(0, 3)) if ((h.cover >= .3 || cur) && !src.some(s => s.block === h.item.src.block)) src.push(h.item.src);
  const facts = src.slice(0, 3).map(s => passages(course).find(p => p.src.block === s.block)?.text).filter(Boolean);
  const offline = () => {
    if (!strong) return say(`Ce point n’apparaît pas dans ton cours, donc je ne l’invente pas.${top ? `\n\nLe passage le plus proche : « ${top.item.text.slice(0, 220)} »` : ''}\n\n${llm.ready() ? '' : 'Pour des réponses au-delà du cours, ajoute un document ou une IA, dans Connexions IA.'}`, { origin: 'absent', sources: top ? [top.item.src] : [] });
    if (wants === 'exemple') { const e = cur?.examples[0]; return e ? say(`Exemple tiré du cours : « ${e.text} »\n\nÀ toi : trouve un deuxième exemple.`, { sources: [e.src] }) : say(`Le cours ne donne pas d’exemple${cur ? ` pour ${withArticle(cur)}` : ''}. Inventes-en un : si tu y arrives, c’est que tu as compris. Je peux ensuite t’interroger.`, { origin: 'absent' }); }
    if (wants === 'analogie') return say(`Le cours ne contient pas d’analogie, et je ne veux pas en fabriquer une fausse sans l’IA locale. Essaie : « ${cap(cur ? withArticle(cur) : 'cette notion')}, c’est comme… parce que… », puis cherche où la comparaison s’arrête.`, { origin: 'absent' });
    if (wants === 'compare') { const two = notionIn(course, text, true).slice(0, 2); if (two.length === 2) return say(`${two[0].title} : ${plain(two[0])}\n\n${two[1].title} : ${plain(two[1])}\n\nCherche d’abord ce qui est commun, puis la différence. Laquelle vois-tu ?`, { sources: two.map(n => (n.def || n.sentences[0]).src) }); }
    if (wants === 'pourquoi') { const st = new Set(stems(text)), c = course.analysis.causes.map(c => ({ c, k: stems(c.claim).filter(x => st.has(x)).length })).sort((a, b) => b.k - a.k)[0]; if (c?.k >= 2) return say(`${c.c.claim}, ${c.c.why}.`, { sources: [c.c.src] }); }
    if (cur) { const pre = cur.prereq.map(i => course.analysis.notions.find(n => n.id === i)).filter(Boolean); const extra = cur.sentences.filter(s => !cur.def || !s.text.includes(cur.def.text.slice(1, 30))).slice(0, { courte: 0, normale: 2, complete: 5 }[T.long]);
      if (wants === 'question' && T.form === 'exemple' && cur.examples[0]) return say(`Un cas concret d’abord : « ${cur.examples[0].text} »\n\nL’idée générale : ${plain(cur)}\n\nÀ toi : redis-le sans regarder.`, { sources: [cur.examples[0].src, ...src].slice(0, 3) }); if (wants === 'question' && T.form === 'liste') return say(`${cap(withArticle(cur))}, en étapes :\n\n${[plain(cur), ...extra.map(s => s.text)].map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\nÀ toi : redis-le sans regarder.`, { sources: src.slice(0, 3) });
      if (wants === 'simple') return say(`On découpe.\n\n1. ${cap(withArticle(cur))} : ${plain(cur).split(/, | qui | que /)[0]}.\n${pre.length ? `2. Avant, il faut savoir : ${pre.map(p => `${p.title} (${plain(p)})`).join(' ; ')}\n` : ''}${extra[0] ? `${pre.length ? 3 : 2}. Ensuite : ${extra[0].text}\n` : ''}\nQuelle étape te gêne ?`, { sources: src.slice(0, 3) });
      return say(`${cap(withArticle(cur))} : ${plain(cur)}${extra.length ? '\n\n' + extra.map(s => s.text).join(' ') : ''}\n\nÀ toi : redis-le sans regarder.`, { sources: src.slice(0, 3) }); }
    const f = find(course, text); return f.out.length ? say(`Voici ce que dit ton cours : ${f.out.slice(0, 3).map(o => `« ${o.text} »`).join(' ')}`, { sources: f.out.slice(0, 3).map(o => o.src) }) : say(`Voici le passage le plus proche : « ${top.item.text.slice(0, 500)} »`, { sources: src.slice(0, 3) });
  };
  if (!llm.free(task, via)) return offline(); const who = llm.current(task, via);
  const lv = level(course.level || profile.level), sys = `${PROMPT[role] || PROMPT.prof} Élève : ${lv.name}. Réponds en français, avec un vocabulaire adapté à ce niveau. ${brief(profile)} Appuie-toi d'abord sur les EXTRAITS du cours. Si l'information n'y est pas, dis-le clairement avant de compléter. N'invente ni chiffre ni référence.${lv.band === 'sante' ? ' Finalité pédagogique uniquement, jamais de conseil médical personnel.' : ''}`;
  const hist = chat.messages.slice(-5, -1).map(m => ({ role: m.role === 'prof' ? 'assistant' : 'user', content: m.text.slice(0, 500) }));
  while (hist[0]?.role === 'assistant') hist.shift();
  const user = `EXTRAITS DU COURS « ${course.title} » :\n${facts.length && strong ? facts.map((f, i) => `[${i + 1}] ${f.slice(0, 700)}`).join('\n') : '(aucun extrait pertinent)'}\n\nDEMANDE : ${text}${cur && !named ? ` (à propos de : ${cur.title})` : ''}`;
  try { const t = await llm.chat([{ role: 'system', content: sys }, ...hist, { role: 'user', content: image && who.vision ? [{ type: 'text', text: user }, { type: 'image_url', image_url: { url: image } }] : user }], { onText, task, via }); if (!t.trim()) return done || offline(); return say(t, { origin: 'ia', place: who.place, by: who.name, cost: llm.last.cost, grounded: strong && facts.length > 0, sources: strong ? src.slice(0, 3) : [], ...(facts.length && strong ? { loose: checked(t, facts.map(text => ({ text }))).loose } : {}) }); }
  catch (e) { const o = done || offline(); return Object.assign(o, failed(e, task, who)); }
}
