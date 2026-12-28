// Leçon guidée. Le déroulé est écrit ici, jamais laissé à l'IA : situer l'élève, vérifier les bases, expliquer par morceaux,
// faire redire, comprendre l'erreur, expliquer autrement, exercer un cran plus haut, puis dire quand revoir. Voir docs/LEARNING_SCIENCE.md.
import { withArticle } from '../document/analyze.js'; import { assess, hints } from '../pedagogy/feedback.js'; import { buildExam, correct } from '../learning/exam.js'; import { named, told, twin, setPeers, because, example } from '../learning/podcast.js'; import { cap, lowerFirst, strip } from '../core/text.js';
import { say, none, s, skip, inText, dot, others, ideas, flat, ask } from './common.js'; import { teach, SPAN } from './style.js';
const many = n => /^les /i.test(withArticle(n)), what = n => `${many(n) ? 'Que sont' : 'Qu’est-ce que'} ${named(n)} ?`, get = (c, id) => c.analysis.notions.find(n => n.id === id);
const firm = m => m && (m.status === 'maitrisee' || m.status === 'encours' && m.score >= .6);
// Demander une leçon en pleine leçon, c'est changer de sujet, pas répondre à la question posée.
const AGAIN = /\blecon (sur|de|du|des)\b|\b(autre|nouvelle) lecon\b|\b(fais|donne) moi une lecon\b|^(apprends? moi|enseigne moi)\b/;
export const LESSON = /\b(lecon|apprends? moi|apprends? le|enseigne|explique moi (tout|le cours)|fais moi (un )?cours|cours particulier)\b/;

// Le plan : les notions visées, dans l'ordre du cours, précédées de celles qu'il faut déjà savoir.
export function plan(c, text = '', info = () => null, max = 5, want = 3) {
  const ok = n => n.def && !n.formula, all = c.analysis.notions.filter(ok), asked = inText(c, text).filter(ok); let aim = asked.slice(0, 2);
  if (!aim.length) { const weak = all.filter(n => !firm(info(n))), first = (weak[0] || all[0])?.chapterId, l = weak.length ? weak : all; aim = [...l.filter(n => n.chapterId === first), ...l.filter(n => n.chapterId !== first)].slice(0, want); }
  const out = []; for (const n of aim) { for (const id of n.prereq) { const p = get(c, id); if (p && ok(p) && !firm(info(p)) && !out.some(x => x.id === p.id) && !aim.includes(p) && out.length < max - 1) out.push({ id: p.id, base: n.id }); } if (!out.some(x => x.id === n.id) && out.length < max) out.push({ id: n.id }); }
  return out;
}
// Quatre façons d'expliquer la même notion. On en change quand l'élève bloque, au lieu de répéter la même phrase.
export function explain(c, n, used = [], cause = null, form = 'texte') {
  setPeers(c); const A = c.analysis, ws = new Set(strip(n.def.text).split(/[^a-z0-9]+/)), terms = A.notions.filter(x => x !== n && x.def && !x.formula && x.k.split(' ').every(k => [...ws].some(w => w.startsWith(k)))).slice(0, 2), ex = example(n), title = n.k.split(' '), why = A.causes.find(x => { const t = strip(x.claim + ' ' + x.why); return title.every(k => t.includes(k)); }), o = cause?.with && get(c, cause.with) || twin(n, A.notions.filter(x => x.def)), bits = ideas(n.def.text, many(n));
  const src = [n.def.src], use = x => { src.push(x); return ''; }, W = {
    morceaux: () => `${told(n)}${bits.length > 1 ? `\n\nDécoupons :\n${bits.map(b => `• ${b.t} : ${lowerFirst(b.x)}`).join('\n')}` : ''}${terms.length ? `\n\nLes mots à connaître : ${terms.map(t => { use(t.def.src); return dot(told(t)); }).join(' ')}` : ''}`,
    contraste: () => o && `Comparons avec une notion voisine.\n\n• ${told(n)}\n• ${told(o)}${use(o.def.src)}\n\nCherche ce qui change entre les deux phrases : c’est cela qu’il faut retenir.`,
    raison: () => why && `Partons de la raison, c’est plus facile à retenir qu’une phrase.\n\n${dot(cap(why.claim))} Pourquoi ? ${dot(because(why.why))}${use(why.src)}\n\nDonc : ${lowerFirst(told(n))}`,
    exemple: () => ex && `Partons d’un cas concret.\n\n« ${ex.text} »${use(ex.src)}\n\nMaintenant, l’idée générale : ${lowerFirst(told(n))}`,
    mots: () => `${cap(named(n))}, une idée à la fois.\n\n${bits.map((b, i) => `${i + 1}. ${b.t} : ${lowerFirst(b.x)}`).join('\n')}\n\nFerme les yeux, imagine la scène, puis relis seulement le point 1.`,
  };
  const order = cause?.id === 'confusion' ? ['contraste', 'morceaux', 'raison', 'exemple', 'mots'] : cause?.id === 'contresens' ? ['raison', 'contraste', 'morceaux', 'exemple', 'mots'] : form === 'exemple' ? ['exemple', 'morceaux', 'raison', 'contraste', 'mots'] : form === 'liste' ? ['mots', 'morceaux', 'raison', 'exemple', 'contraste'] : ['morceaux', 'raison', 'exemple', 'contraste', 'mots'], l = order.map(k => [k, W[k]]).filter(([k, f]) => k === 'mots' || f()); const [k, f] = l.find(([k]) => !used.includes(k)) || l[used.length % l.length]; src.length = 1;
  return { way: k, text: f(), sources: src, facts: [n.def, why, ex, ...terms.map(t => t.def)].filter(Boolean).map(x => x.text || `${x.claim}, ${x.why}`) };
}
const LABEL = { 1: 'tu l’expliques', .5: 'encore incomplet', 0: 'à revoir' };

export function lesson(c, ctx, text, env) {
  const t = flat(text), T = teach(env.profile), up = T.hard === 'facile' ? ['qcm', 'trou'] : T.hard === 'difficile' ? ['cas', 'pourquoi'] : ['pourquoi', 'cas', 'trou'], L = ctx.lesson && AGAIN.test(flat(text).replace(/-/g, ' ')) ? ctx.lesson = null : ctx.lesson, info = env.info || (() => null), ev = (n, ok, o = {}) => ({ notionId: n.id, ok, dim: 'comprehension', skill: 'enseignement', source: 'prof', ...o });
  const put = (r, q, o = {}) => { ctx.lesson.q = q; return { ...r, q, ...o }; };
  // Commencer une notion : une question avant l'explication, pour ne pas réexpliquer ce qui est su.
  const open = head => { const L = ctx.lesson, x = L.list[L.i], n = get(c, x.id); Object.assign(L, { step: 'avant', tries: 0, used: [] }); setPeers(c); return put(say(`${head}${x.base ? `Avant d’aborder ${named(get(c, x.base))}, vérifions une base. ` : ''}${L.i ? '' : 'Dis-moi d’abord ce que tu en sais, même si tu n’es pas sûr. Chercher avant de lire aide à retenir.'}`.trim() || 'Notion suivante.', { origin: null }), what(n)); };
  const next = (head, o = {}) => { const L = ctx.lesson; L.i++; if (L.i < L.list.length) { const r = open(`${head}\n\nÉtape ${L.i + 1} sur ${L.list.length}. `); return { ...r, ...o }; } return { ...finish(head), ...o }; };
  const finish = head => { const L = ctx.lesson; ctx.lesson = null; const done = L.list.slice(0, L.i).filter(x => x.after != null); if (!done.length) return say('Leçon arrêtée. Rien n’est perdu : redemande-la quand tu veux.', { origin: null }); const weak = done.filter(x => x.after < 1), up = done.filter(x => (x.before ?? 0) < x.after).length;
    return say(`${head}\n\nBilan de la leçon :\n${done.map(x => `• ${get(c, x.id).title} : ${x.before === 1 ? 'déjà su' : LABEL[x.after]}`).join('\n')}\n\n${up ? `${up} notion${s(up)} de plus qu’au début. ` : ''}${weak.length ? `${get(c, weak[0].id).title} reviendra vite dans tes séances.` : 'Tu y arrives juste après la leçon, c’est normal. Le vrai test, c’est demain : ces notions reviendront dans ta séance.'}`, { origin: null }); };
  if (!L) {
    const list = plan(c, text, info, SPAN[T.pace][1], SPAN[T.pace][0]); if (!list.length) return none('Ce cours n’a pas encore de notion expliquée. Ajoute un document avec des phrases complètes, par exemple « Une cellule est… ».');
    ctx.ask = null; ctx.lesson = { list, i: 0 }; setPeers(c); const names = list.map((x, i) => `${i + 1}. ${cap(named(get(c, x.id)))}${x.base ? `, la base pour comprendre ${named(get(c, x.base))}` : ''}`);
    return open(`${list.length > 1 ? `Voici la leçon, environ ${list.length * 3} minutes :\n\n${names.join('\n')}\n\nJ’explique, tu redis, et je m’adapte à tes réponses.\n\n` : `On apprend ${named(get(c, list[0].id))}. J’explique, tu redis, et je m’adapte.\n\n`}`);
  }
  const x = L.list[L.i], n = get(c, x.id); if (!n) return finish('Le cours a changé.'); ctx.notionId = n.id; setPeers(c);
  if (/^(stop|arrete|fini|on arrete|terminer)/.test(t)) return finish('On s’arrête là.');
  const show = (head, cause) => { const e = explain(c, n, L.used, cause, T.form); L.used.push(e.way); L.step = 'redire'; return put(say(`${head ? head + '\n\n' : ''}${e.text}`, { sources: e.sources, brief: { head, facts: e.facts, ask: `Explique ${named(n)} à cet élève en trois phrases simples${cause ? `, en corrigeant cette erreur : ${cause.text}` : ''}.` } }), `Sans remonter : ${lowerFirst(what(n))}`); };
  if (/\b(autrement|plus simple\w*|simplifie|pas compris|comprends? (pas|rien)|reexplique)\b/.test(t)) return show('D’accord, je m’y prends autrement.');
  if (/\b(indice|aide moi|coup de pouce)\b/.test(t) && L.step !== 'avant') return put(say(hints(L.ex?.expected || n.def.text, n.title)[Math.min(2, L.tries++)], { origin: 'methode' }), L.q, L.ex?.options && L.step !== 'redire' ? { choices: L.ex.options.map(o => o.t) } : {});
  if (/\?\s*$/.test(text) && text.length > 8) return null; // une vraie question : le prof ordinaire répond, puis la leçon reprend
  // Exercice, du plus facile au plus exigeant selon ce que l'élève vient de réussir.
  const exercise = (types, head, o = {}) => { const q = buildExam(c, { count: 1, types, cards: env.cards || [], rand: env.rand, notionIds: [n.id] }).find(q => q.type !== 'zone' && q.notionId === n.id && strip(ask(q.q)) !== strip(L.q || '')); if (!q || types[0] !== 'qcm' && q.type === 'ouverte') return null; L.step = 'exercice'; L.ex = q; return put(say(head, { origin: null, ...o }), ask(q.q), q.options ? { choices: q.options.map(o => o.t) } : {}); };
  if (L.step === 'exercice') {
    const q = L.ex, given = skip(text) ? '' : text, i = q.options ? q.options.findIndex(o => strip(o.t) === strip(given)) : -1, r = correct(q, q.options ? i < 0 ? [] : [i] : given, c); L.ex = null; x.after = Math.min(x.after ?? 1, r.ok === 1 ? 1 : r.ok ? .5 : L.easy ? 0 : .5); const e = { evidence: ev(n, r.ok, { dim: q.dim, cause: r.cause }) };
    if (r.ok === 1) { if (L.easy) { L.easy = false; L.step = 'redire'; L.tries = 1; x.after = .5; return put(say('Oui. Maintenant sans les propositions.', { origin: null }), `Avec tes mots : ${lowerFirst(what(n))}`, e); } return next('Exact, tu sais t’en servir.', e); }
    return next(`${skip(text) ? 'Pas grave, regarde.' : r.cause?.text || 'Pas tout à fait.'}\n\nLa réponse : ${dot(q.type === 'pourquoi' ? because(q.expected) : cap(r.expected ?? q.expected))}`, { ...e, sources: q.src ? [q.src] : [], origin: 'cours' });
  }
  const r = skip(text) ? { verdict: 'faux', blank: true, cause: { id: 'oubli', text: '' }, found: [], missing: [] } : assess(text, n.def.text, { title: n.title, others: others(c, n) }), ok = { juste: 1, partiel: .5, faux: 0 }[r.verdict];
  if (L.step === 'avant') {
    x.before = ok; if (ok === 1) { x.after = 1; const e = { evidence: ev(n, 1) }; return exercise(up, 'Tu le sais déjà, donc je ne te le réexplique pas. On monte d’un cran.', e) || next('Tu le sais déjà. On avance.', e); }
    return show(r.blank ? 'Pas de souci, c’est justement ce qu’on va voir.' : ['confusion', 'contresens', 'valeur'].includes(r.cause?.id) ? r.cause.text : ok ? `Bon début : ${r.found.slice(0, 3).join(', ')}. Complétons.` : 'Garde ta réponse en tête, et compare-la.', r.blank ? null : r.cause);
  }
  if (ok === 1) { x.after = Math.max(x.after ?? 0, L.tries ? .5 : 1); const e = { evidence: ev(n, 1, { hints: L.tries }) }; if (L.tries) x.after = 1; return exercise(L.tries ? ['trou', 'qcm'] : up, 'Oui, c’est bien ça. Vérifions que tu sais t’en servir.', e) || next('Oui, c’est bien ça.', e); }
  L.tries++; const e = { evidence: ev(n, ok, { hints: L.tries - 1, cause: r.cause }) };
  if (ok && L.tries < 3 && r.cover >= .3 && r.cause?.id !== 'confusion') return put(say(`Tu tiens une bonne partie : ${r.found.slice(0, 4).join(', ')}.${['incomplet', 'incompris'].includes(r.cause?.id) ? '' : ' ' + (r.cause?.text || '')}${r.missing.length ? `\n\n${T.fix === 'direct' ? `Il manque : ${r.missing.slice(0, 3).join(', ')}.` : `Il manque une idée. Pense à : ${r.missing.slice(0, 2).map(m => m.slice(0, 3) + '…').join(' et ')}`}` : ''}`, { origin: 'methode' }), `Complète ta réponse : ${lowerFirst(what(n))}`, e);
  if (L.tries === 1) { const h = show(r.blank ? 'On change de méthode.' : `${['incomplet', 'incompris'].includes(r.cause?.id) ? ok ? 'C’est un début, mais il manque l’essentiel.' : 'Pas encore.' : r.cause?.text || 'Pas encore.'} Je l’explique autrement.`, r.cause); return { ...h, ...e }; }
  if (L.tries === 2 && !L.easy) { L.easy = true; const q = exercise(['qcm'], 'On passe par plus facile : choisis.', e); if (q) return q; }
  L.easy = false; x.after = ok || 0; return next(`On ne force pas, elle reviendra bientôt. À retenir pour l’instant : ${told(n)}`, { ...e, origin: 'cours', sources: [n.def.src] });
}
