// « Prépare mon contrôle » : sept assistants se passent le travail, dans l'ordre. Chacun fait une seule chose, dit ce qu'il a trouvé et ce dont il doute.
// Tout se passe sur l'appareil, sans IA en ligne. Un assistant se remplace sans toucher aux autres : il lit le dossier (ctx) et y ajoute son résultat.
import { summarize } from './summary.js';
import { buildExam } from './exam.js';
import { makeCards } from './cards.js';
import { brain, holes, keystone } from './brain.js';
import { plan, priority, ordered } from '../planning/planner.js';
import { bandOf } from '../core/levels.js';
import { active } from '../ai/sources.js';
import { stems, strip, numbers } from '../core/text.js';
import { daysUntil } from '../core/util.js';

const s = n => (n > 1 ? 's' : ''), n = (k, word, plural = word + 's') => `${k} ${k > 1 ? plural : word}`;
const names = (l, max = 3) => { const t = l.slice(0, max).map(x => x.title), more = l.length - t.length; return more > 0 ? `${t.join(', ')} et ${n(more, 'autre')}` : t.length > 1 ? `${t.slice(0, -1).join(', ')} et ${t.at(-1)}` : t[0] || ''; };
const NOT = /\b(ne|n|pas|jamais|aucune?|sans|ni)\b/, VAGUE = /^(?:complete|explique pourquoi) : (?:il|elle|ils|elles|cela|ceci|ce|cet|cette|ces|celui|celle|c['’]est)\b/;

// Les passages qui appartiennent aux chapitres choisis : du titre du chapitre jusqu'au titre du chapitre suivant.
export function scoped(course, scope = null) {
  const docs = active(course); if (!scope?.length) return docs;
  const start = new Map(course.analysis.chapters.map(c => [c.src?.block, c.id])), first = course.analysis.chapters[0]?.id;
  return docs.map(d => { let chap = first; return { ...d, blocks: d.blocks.filter(b => { if (start.has(b.id)) chap = start.get(b.id); return scope.includes(chap); }) }; }).filter(d => d.blocks.length);
}
// Une phrase tient si le passage cité contient presque tous ses mots porteurs, tous ses nombres et la même négation.
export function backed(text, passage) {
  if (!passage) return false; const have = new Set(stems(passage)), want = [...new Set(stems(text))]; if (!want.length) return strip(passage).includes(strip(text));
  const known = new Set(numbers(passage)); return want.filter(w => have.has(w)).length / want.length >= .85 && numbers(text).every(x => known.has(x)) && (NOT.test(strip(text)) ? NOT.test(strip(passage)) : true);
}
// Contrôle d'une question, sans regarder comment elle a été fabriquée. Rend la raison du refus, ou null.
export function flaw(q, passage) {
  if (!q.expected?.trim()) return 'la réponse est vide';
  if (VAGUE.test(strip(q.q))) return 'on ne sait pas de quoi parle la phrase'; if (q.type === 'ouverte' && /^[^=]{1,40}=/.test(q.expected)) return 'une formule se complète, elle ne s’explique pas en une phrase';
  if (q.options) {
    const good = q.options.filter(o => o.ok), t = q.options.map(o => strip(o.t).replace(/[^a-z0-9]+/g, ' ').trim());
    if (q.type === 'qcm' && good.length !== 1) return 'il faut exactement une bonne réponse'; if (!good.length) return 'aucune bonne réponse';
    if (new Set(t).size < t.length) return 'deux propositions sont identiques';
    if (q.type === 'qcm') { const g = strip(good[0].t); if (q.options.some(o => !o.ok && strip(o.t).length > 3 && (g.includes(strip(o.t)) || strip(o.t).includes(g)))) return 'deux propositions se recouvrent'; }
  }
  if (q.type === 'trou' && strip(q.q.replace(/^complète : /i, '')).split('_____').join(' ').split(/\W+/).includes(strip(q.expected))) return 'la réponse est écrite dans la question';
  if (q.type !== 'qrm' && !backed(q.type === 'trou' ? q.explain : q.expected, passage)) return 'la réponse n’a pas été retrouvée dans le cours';
  return null;
}

export const TEAM = [
  { id: 'lecteur', name: 'Lecture', does: 'Relit les sources du contrôle et repère ce qui manque', run(x) {
    const docs = scoped(x.course, x.scope), chap = x.scope?.length ? new Set(x.scope) : null, live = new Set(docs.map(d => d.id));
    x.docs = docs; x.words = docs.reduce((a, d) => a + d.blocks.reduce((b, k) => b + (k.text.match(/\S+/g)?.length || 0), 0), 0);
    x.notions = x.course.analysis.notions.filter(v => (!chap || chap.has(v.chapterId)) && live.has((v.def || v.sentences[0])?.src.doc));
    const bare = x.notions.filter(v => !v.def), doubts = [];
    if (bare.length) doubts.push(`${names(bare)} : le cours en parle sans donner de définition. Vérifie dans ton manuel ou demande à ton professeur.`);
    if (x.notions.length && x.words < 150) doubts.push('Ce cours est très court. Il manque peut-être une page : le contrôle peut porter sur plus que ce que je vois.');
    return { say: x.notions.length ? `${n(docs.length, 'source')}, ${x.words.toLocaleString('fr-FR')} mots, ${n(x.notions.length, 'notion')} au programme.` : 'Aucune notion expliquée dans ces chapitres.', doubts };
  } },
  { id: 'reperage', name: 'Repérage', does: 'Compare avec tes réponses passées et range par priorité', run(x) {
    const G = brain({ courses: [x.course], info: x.info, cards: x.cards, evidence: x.evidence, now: x.now }), inside = new Set(x.notions.map(v => v.id)), ex = daysUntil(x.date, x.now), rank = Object.fromEntries(x.course.analysis.chapters.map((c, i) => [c.id, i]));
    const gaps = holes(G).filter(h => inside.has(h.x.id)), blocked = new Set(gaps.map(h => h.x.id)), node = v => G.by.get(v.id);
    const left = x.notions.filter(v => x.info(v).status !== 'maitrisee'), weight = v => priority(v, x.info(v), ex, rank[v.chapterId]) + (blocked.has(v.id) ? .6 : 0) + Math.min(.5, .12 * (node(v)?.serves.length || 0));
    x.order = ordered([...left].sort((a, b) => weight(b) - weight(a)), x.info).map(v => v.id);
    const st = k => x.notions.filter(v => x.info(v).status === k), fresh = st('nouvelle'), weak = [...st('fragile'), ...st('oubliee')], key = keystone(G);
    x.groups = { fresh: fresh.map(v => v.id), weak: weak.map(v => v.id), good: [...st('encours'), ...st('maitrisee')].map(v => v.id) }; x.key = key && inside.has(key.id) ? key.id : null;
    const parts = [fresh.length && `${fresh.length} à découvrir`, weak.length && `${weak.length} à consolider (${names(weak, 2)})`, x.groups.good.length && `${x.groups.good.length} en bonne voie`].filter(Boolean);
    return { say: parts.join(', ') + '.' + (x.key ? ` ${node({ id: x.key }).title} d’abord : ${n(node({ id: x.key }).serves.length, 'autre')} en ${node({ id: x.key }).serves.length > 1 ? 'dépendent' : 'dépend'}.` : ''), doubts: [] };
  } },
  { id: 'synthese', name: 'Synthèse', does: 'Choisit les phrases à savoir, reprises telles quelles', run(x) {
    x.ess = summarize({ ...x.course, docs: x.docs }, .3, 8);
    const by = new Map(x.notions.map(v => [v.id, v])); x.must = x.order.map(i => by.get(i)).filter(v => v?.def).slice(0, 10).map(v => ({ id: v.id, title: v.title, text: v.def.text, src: v.def.src }));
    return { say: `${n(x.ess.length, 'phrase clé', 'phrases clés')} et ${n(x.must.length, 'définition')} à connaître.`, doubts: [] };
  } },
  { id: 'cartes', name: 'Cartes', does: 'Vérifie que chaque notion a de quoi être révisée de mémoire', run(x) {
    const mine = x.cards.filter(k => !k.suspended), has = new Set(mine.map(k => k.notionId)), need = new Set(x.order.filter(i => !has.has(i))), seen = new Set(mine.map(k => strip(k.front)));
    x.fresh = need.size ? makeCards(x.course).filter(k => need.has(k.notionId) && !seen.has(strip(k.front))) : []; const ids = new Set(x.notions.map(v => v.id)), total = mine.filter(k => ids.has(k.notionId)).length + x.fresh.length, still = [...need].filter(i => !x.fresh.some(k => k.notionId === i));
    return { say: `${n(total, 'carte prête', 'cartes prêtes')}${x.fresh.length ? `, dont ${n(x.fresh.length, 'nouvelle')}` : ''}.`, doubts: still.length ? [`${n(still.length, 'notion')} sans carte : le cours n’en dit pas assez pour poser une question.`] : [] };
  } },
  { id: 'questions', name: 'Questions', does: 'Écrit des questions sur les notions les plus importantes', run(x) {
    const b = bandOf(x.course.level || x.profile?.level), ids = [...x.order, ...x.groups.good.filter(i => !x.order.includes(i))].slice(0, 18); x.want = Math.max(4, Math.min(15, Math.round(ids.length * 1.3)));
    const types = b.exam.filter(t => /^(qcm|qrm|trou|ouverte|pourquoi|cas)$/.test(t)); x.ask = (count, rand = x.rand) => buildExam(x.course, { count, types: types.length ? types : ['qcm', 'ouverte'], choices: b.choices, notionIds: ids, cards: x.cards, rand });
    x.qs = ids.length ? x.ask(x.want) : []; return { say: x.qs.length ? `${n(x.qs.length, 'question')} de ${n(new Set(x.qs.map(q => q.type)).size, 'forme')}.` : 'Pas assez de matière pour écrire une question.', doubts: [] };
  } },
  { id: 'verification', name: 'Vérification', does: 'Relit le travail des autres et retire ce que le cours ne dit pas', run(x) {
    const text = new Map(x.course.docs.flatMap(d => d.blocks.map(b => [b.id, b.text || '']))), rows = b => x.course.docs.flatMap(d => d.blocks).find(k => k.id === b)?.rows?.flat().join(' ') || '', of = src => src && `${text.get(src.block) || ''} ${rows(src.block)}`;
    x.out = []; const keep = (l, bad, what) => l.filter(v => { const why = bad(v); if (why) x.out.push({ what: what(v), why }); return !why; }), lost = v => backed(v.text, of(v.src)) ? null : 'phrase introuvable dans le passage cité';
    x.ess = keep(x.ess, lost, v => v.text); x.must = keep(x.must, lost, v => v.title); const had = x.qs.length; x.qs = keep(x.qs, q => flaw(q, of(q.src)), q => q.q);
    // Les questions retirées sont remplacées, et les remplaçantes passent le même contrôle.
    for (let turn = 0; turn < 3 && x.qs.length < had; turn++) for (const q of x.ask(had * 2)) { if (x.qs.length >= had) break; if (!x.qs.some(k => strip(k.q) === strip(q.q)) && !flaw(q, of(q.src))) x.qs.push(q); }
    const checked = x.ess.length + x.must.length + x.qs.length + x.out.length; return { say: x.out.length ? `${n(checked, 'élément relu', 'éléments relus')}, ${n(x.out.length, 'retiré')}, ${n(x.qs.length, 'question gardée', 'questions gardées')}.` : `${n(checked, 'élément relu', 'éléments relus')} avec le cours, rien à retirer.`, doubts: [] };
  } },
  { id: 'planning', name: 'Planning', does: 'Répartit le travail jour par jour, avec des rappels', run(x) {
    const p = x.plan = agenda(x), days = p.days.filter(d => d.items.length); x.late = p.late;
    const ex = daysUntil(x.date, x.now), doubts = p.late.length ? [`${x.minutes} minutes par jour ne suffisent pas pour tout voir : il resterait ${names(p.late)}. ${p.enough ? `Avec ${p.enough} minutes, tout tient.` : 'Commence par le haut de la liste, elle est rangée par importance.'}`] : [];
    return { say: ex === 0 ? 'C’est aujourd’hui : relis l’essentiel, puis fais quelques questions.' : days.length ? `${n(days.length, 'jour')} de travail, ${x.minutes} minutes au plus.` : 'Rien à prévoir : tout est déjà solide.', doubts };
  } },
];

// Le calendrier de la préparation. Il se recalcule à chaque ouverture : il suit les réponses de l'élève.
export function agenda({ course, date, minutes, order, info, cards, profile = {}, stats = {}, recent = {}, now = Date.now() }) {
  const ex = daysUntil(date, now), horizon = ex == null ? 14 : Math.max(1, Math.min(60, ex)), only = new Set(order), mine = cards.filter(k => k.courseId === course.id);
  const go = m => plan({ courses: [{ ...course, examDate: date, archived: false }], cards: mine, info, profile: { ...profile, minutes: m }, stats, recent, now, horizon, focus: { [course.id]: order }, only: true, foresee: true });
  const p = go(minutes), by = new Map(course.analysis.notions.map(v => [v.id, v])), done = new Set(p.days.flatMap(d => d.items.filter(i => i.kind === 'notion').map(i => i.notionId))), late = ex == null || ex === 0 ? [] : [...only].filter(i => !done.has(i) && by.has(i) && open(info(by.get(i)), now)).map(i => by.get(i));
  let enough = null; if (late.length) for (const m of [20, 30, 45, 60, 75, 90]) if (m > minutes) { const q = go(m), k = new Set(q.days.flatMap(d => d.items.filter(i => i.kind === 'notion').map(i => i.notionId))); if (late.every(v => k.has(v.id))) { enough = m; break; } }
  return { days: p.days, late, enough };
}
const open = (m, now) => m.status !== 'maitrisee' && !(m.status === 'encours' && m.last > new Date(now).setHours(0, 0, 0, 0));

// Fait travailler l'équipe. `tell(i, état)` prévient l'écran, `breathe` lui laisse le temps de se redessiner : aucune attente n'est ajoutée.
export async function prepare(input, { tell = () => {}, breathe = async () => {}, clock = () => performance.now(), team = TEAM, stopped = () => false } = {}) {
  const x = { rand: Math.random, now: Date.now(), evidence: [], scope: null, date: null, minutes: 30, ...input }, steps = [];
  for (const [i, a] of team.entries()) {
    if (stopped()) return null; tell(i, { state: 'go' }); await breathe(); const t = clock(); let r;
    try { r = await a.run(x); } catch (e) { console.error(e); r = { say: 'Cette étape a échoué. Le reste est utilisable.', doubts: [], failed: true }; }
    const step = { id: a.id, say: r.say, doubts: r.doubts || [], ms: Math.round(clock() - t), ...(r.failed ? { failed: true } : {}) }; steps.push(step); tell(i, { state: 'ok', step });
    if (a.id === 'lecteur' && !x.notions?.length) return { ok: false, steps };
  }
  return { ok: true, t: x.now, date: x.date, minutes: x.minutes, scope: x.scope, steps, order: x.order || [], key: x.key || null, ess: x.ess || [], must: x.must || [], qs: x.qs || [], out: (x.out || []).slice(0, 12), fresh: x.fresh || [] };
}
// De nouvelles questions sur le même programme : seuls les assistants utiles retravaillent, et la vérification passe toujours.
export function again(input) {
  const x = { rand: Math.random, now: Date.now(), evidence: [], ess: [], must: [], ...input };
  for (const a of TEAM) if (['lecteur', 'reperage', 'questions', 'verification'].includes(a.id)) { a.run(x); if (!x.notions.length) return []; if (a.id === 'questions') Object.assign(x, { ess: [], must: [] }); }
  return x.qs;
}
