// Planning : révisions dues d'abord, puis notions nouvelles par priorité, avec une fin de parcours réservée à la consolidation.
import { DAY, startOfDay, addDays, daysUntil, dayKey } from '../core/util.js';
import { isDue, isNew, recall } from './memory.js';
import { choose } from '../pedagogy/selector.js';
import { ACTIVITIES } from '../pedagogy/skills.js';
import { level, bandOf } from '../core/levels.js';
const CARD_MIN = .3;
export function priority(n, m, examDays, chapterRank = 0) {
  const need = 1 - m.score, urgent = examDays == null || examDays < 0 ? .3 : 1 / (1 + examDays / 7);
  return need * (n.main ? 1.4 : 1) * (1 + .08 * n.difficulty) * (1 + urgent) + (m.recurring ? .35 : 0) + (m.status === 'oubliee' ? .4 : 0) - chapterRank * .02 + (m.falseCertainty ? .25 : 0);
}
// Un prérequis non vu passe avant la notion qui en dépend.
export function ordered(notions, info) {
  const by = new Map(notions.map(n => [n.id, n])), done = new Set(), out = [];
  const visit = (n, trail) => { if (done.has(n.id) || trail.has(n.id)) return; trail.add(n.id); for (const p of n.prereq) if (by.has(p) && info(by.get(p)).status === 'nouvelle') visit(by.get(p), trail); if (!done.has(n.id)) { done.add(n.id); out.push(n); } };
  for (const n of notions) visit(n, new Set()); return out;
}
// Un examen blanc aux quatre cinquièmes du chemin. Un second la veille seulement si le premier est assez loin : deux de suite n'apprennent rien.
const mock = (ex, d) => { const first = ex > 4 ? Math.round(ex * .8) : null; return d === first || ex - d === 1 && (first == null || d - first > 1); };
export function plan({ courses, cards, info, profile, stats, recent = {}, now = Date.now(), horizon = 14, focus = {}, only = false, foresee = false }) {
  const lv = level(profile.level), band = bandOf(profile.level), days = [];
  const pools = courses.filter(c => !c.archived && !(c.examDate && daysUntil(c.examDate, now) < 0)).map(c => {
    const ex = daysUntil(c.examDate, now), rank = Object.fromEntries(c.analysis.chapters.map((x, i) => [x.id, i]));
    const ns = c.analysis.notions.filter(n => { const m = info(n); return m.status !== 'maitrisee' && !(m.status === 'encours' && m.last > startOfDay(now)); }).map(n => ({ n, p: priority(n, info(n), ex, rank[n.chapterId]) })).sort((a, b) => b.p - a.p).map(x => x.n);
    // Un contrôle préparé donne l'ordre : ses notions d'abord, dans l'ordre choisi. Le reste du cours vient après, ou pas du tout.
    const f = focus[c.id], at = f && new Map(f.map((id, i) => [id, i])), queue = !at ? ordered(ns, info) : [...ns.filter(n => at.has(n.id)).sort((a, b) => at.get(a.id) - at.get(b.id)), ...(only ? [] : ordered(ns.filter(n => !at.has(n.id)), info))];
    return { c, ex, queue, total: ns.length };
  });
  for (let d = 0; d < horizon; d++) {
    const t = addDays(startOfDay(now), d), tired = d === 0 ? profile.fatigue || 0 : 0;
    const budget = Math.round((profile.minutes || 30) * [1, .8, .6, .4][tired]); let left = budget; const items = [];
    const due = cards.filter(c => !c.suspended && !isNew(c) && (d === 0 ? c.fsrs.due < t + DAY : c.fsrs.due >= t && c.fsrs.due < t + DAY));
    if (due.length) {
      const maxMin = budget * (tired ? .8 : .6), n = Math.max(1, Math.min(due.length, Math.floor(maxMin / CARD_MIN)));
      // Les cartes les plus proches de l'oubli d'abord, tous cours mélangés.
      const sel = [...due].sort((a, b) => (recall(a, now) ?? 1) - (recall(b, now) ?? 1)).slice(0, n), min = Math.max(1, Math.round(n * CARD_MIN));
      items.push({ kind: 'revision', cards: sel.map(c => c.id), total: due.length, min, activity: 'cartes', skill: 'memorisation', title: `${n} carte${n > 1 ? 's' : ''} à revoir`, goal: 'Retrouver de mémoire avant d’oublier' }); left -= min;
    }
    // Prévision : ce qui aura été appris un, trois et sept jours plus tôt demandera un rappel ce jour-là.
    const back = foresee ? [1, 3, 7].flatMap(k => days[d - k]?.items.filter(i => i.kind === 'notion') || []) : [];
    if (back.length) { const min = Math.min(Math.round(budget * .5), Math.max(2, Math.round(back.length * 1.2))); items.push({ kind: 'rappel', notionIds: back.map(i => i.notionId), titles: back.map(i => i.title), courseId: back[0].courseId, min, activity: 'cartes', skill: 'memorisation', title: 'Rappel', goal: 'Retrouver de mémoire avant d’oublier' }); left -= min; }
    let guard = 0, newToday = 0;
    while (left >= 4 && guard++ < 40 && newToday < band.newPerDay) {
      const live = pools.filter(p => p.queue.length && !(p.ex != null && d >= p.ex) && !(p.ex != null && p.ex > 4 && d > p.ex * .8)); if (!live.length) break;
      // Cours le plus pressé d'abord, puis alternance.
      live.sort((a, b) => (items.filter(i => i.courseId === a.c.id).length - items.filter(i => i.courseId === b.c.id).length) || ((a.ex ?? 99) - (b.ex ?? 99)));
      const p = live[0], n = p.queue.shift(), m = info(n);
      const s = choose({ notion: n, m, levelId: p.c.level || profile.level, examDays: p.ex == null ? null : p.ex - d, stats, fatigue: tired, available: availability(p.c, n), recent: recent[n.id] || [] });
      const min = Math.min(left, Math.round(ACTIVITIES[s.activity].min * (.8 + n.difficulty * .1)) + (m.status === 'nouvelle' ? 2 : 0));
      items.push({ kind: 'notion', courseId: p.c.id, notionId: n.id, title: n.title, status: m.status, min, difficulty: n.difficulty, skill: s.skill, support: s.support, activity: s.activity, reasons: s.reasons, goal: m.status === 'nouvelle' ? 'Découvrir puis dire avec ses mots' : m.status === 'oubliee' ? 'Réactiver' : 'Consolider' });
      left -= min; newToday++;
    }
    for (const p of pools) if (p.ex != null && d < p.ex && mock(p.ex, d) && left >= 0) items.push({ kind: 'examen', courseId: p.c.id, title: `Examen blanc : ${p.c.title}`, min: Math.min(20, Math.max(8, budget >> 1)), activity: 'examen', skill: 'examens', goal: 'Vérifier dans les conditions réelles' });
    days.push({ date: dayKey(t), t, budget, items, minutes: items.reduce((a, i) => a + i.min, 0), exams: pools.filter(p => p.ex === d).map(p => p.c.title) });
  }
  const unplanned = pools.map(p => ({ courseId: p.c.id, title: p.c.title, left: p.queue.length, ex: p.ex })).filter(x => x.left && x.ex != null && x.ex <= horizon);
  return { days, unplanned, block: { work: profile.work || lv.work, rest: profile.rest || lv.rest } };
}
export function availability(course, n) {
  const a = course.analysis;
  return { relier: a.relations.some(r => r.a === n.id || r.b === n.id), pourquoi: a.causes.some(c => c.chapterId === n.chapterId), expliquer: !!(n.def || n.sentences.length), exercices: n.nature === 'procedure' && (a.formulas.length > 0 || /math|calcul/i.test(course.subject)), examen: a.notions.length >= 4, pageblanche: a.notions.length >= 3, dictee: /français|anglais|espagnol|allemand|italien|langue|orthographe/i.test(course.subject), cartes: true, prof: true };
}
// Pause proposée quand les résultats ou le rythme se dégradent, ou à la fin du bloc choisi. Jamais imposée.
export function needBreak(answers, startedAt, block, now = Date.now()) {
  if (now - startedAt >= block.work * 6e4) return { why: `${block.work} minutes de travail`, min: block.rest };
  if (answers.length < 10 || now - startedAt < 6 * 6e4) return null;
  const a = answers.slice(0, -5), b = answers.slice(-5), av = (x, k) => x.reduce((s, y) => s + y[k], 0) / x.length;
  if (av(b, 'ok') < av(a, 'ok') - .3) return { why: 'tes réponses sont moins justes depuis quelques questions', min: block.rest };
  if (av(b, 'ms') > av(a, 'ms') * 1.8) return { why: 'tu ralentis nettement', min: block.rest };
  return null;
}
