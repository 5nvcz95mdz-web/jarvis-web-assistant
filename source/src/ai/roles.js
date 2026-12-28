// Neuf façons d'être aidé. Chaque rôle a sa propre conduite, pas seulement un autre nom.
// Tout ce fichier fonctionne sans IA, à partir du cours. Renvoie null quand le prof ordinaire (teacher.js) doit répondre.
import { Search, strip, stems, near, sentences } from '../core/text.js'; import { withArticle } from '../document/analyze.js'; import { assess, hints } from '../pedagogy/feedback.js'; import { buildExam, correct } from '../learning/exam.js'; import { makeExercise, topicsFor } from '../learning/practice.js'; import { isDue, isNew } from '../planning/memory.js';
import { say, none, s, skip, plain, passages, inText } from './common.js'; import { lesson, LESSON } from './lesson.js'; import { vulgarisateur, expert, debatteur } from './modes.js';
export const ROLES = [
  { id: 'prof', name: 'Professeur', icon: 'bulb', does: 'Te fait une vraie leçon : il teste, explique, vérifie et s’adapte.', place: 'Pose ta question', busy: 'lesson', during: [['Un indice'], ['Explique autrement'], ['Je ne sais pas'], ['Arrêter']], tools: [['Fais-moi une leçon'], ['Résume', 'Résume le cours'], ['Plus simplement'], ['Donne un exemple'], ['Mes lacunes'], ['Notions clés', null, 'pf-notions'], ['Faire une fiche', null, 'pf-sheet']] },
  { id: 'tuteur', name: 'Tuteur', icon: 'steps', does: 'Ne donne pas la réponse : il te guide avec des indices.', place: 'Écris ce qui te bloque', busy: 'ask', during: [['Un indice'], ['Je ne sais pas'], ['La réponse']], tools: [['Interroge-moi'], ['Un exercice de calcul me bloque']] },
  { id: 'examinateur', name: 'Examinateur', icon: 'timer', does: 'Cinq questions sans aide, une note et la correction à la fin.', place: 'Ta réponse', busy: 'oral', during: [['Je passe'], ['Arrêter et corriger']], tools: [['Commencer l’oral'], ['Examen écrit', null, 'pf-exam']] },
  { id: 'memoire', name: 'Coach de mémorisation', short: 'Coach mémoire', icon: 'cards', does: 'Te fait réciter tes cartes et programme le prochain rappel.', place: 'Ta réponse', busy: 'mem', during: [['Je ne sais pas'], ['Une astuce'], ['Arrêter']], tools: [['Commencer'], ['Créer des cartes', null, 'pf-cards']] },
  { id: 'vulgarisateur', name: 'Vulgarisateur', icon: 'child', does: 'Rend une notion toute simple, puis te la fait expliquer à un enfant.', place: 'Une notion à rendre simple', busy: 'simple', during: [['Une idée d’image'], ['Une autre notion'], ['Arrêter']], tools: [['Commencer'], ['Le mot le plus dur du cours', 'Commencer']] },
  { id: 'expert', name: 'Expert', icon: 'search', does: 'Va au fond d’une notion, montre les manques du cours, exige le mot juste.', place: 'Une notion à approfondir', busy: 'expert', during: [['Je ne sais pas'], ['Arrêter']], tools: [['Commencer']] },
  { id: 'debatteur', name: 'Débatteur', icon: 'swap', does: 'Défend exprès une idée fausse. À toi de le battre avec une raison.', place: 'Ton argument', busy: 'debat', during: [['Un indice'], ['La réponse'], ['Arrêter']], tools: [['Commencer le débat']] },
  { id: 'correcteur', name: 'Correcteur', icon: 'check', does: 'Compare ton texte au cours, sans le réécrire à ta place.', place: 'Écris ton texte', tools: [['Corriger une notion', null, 'pf-correct'], ['Comment tu corriges ?']] },
  { id: 'createur', name: 'Créateur d’exercices', short: 'Exercices', icon: 'edit', does: 'Fabrique des exercices sur ton cours, au niveau que tu veux.', place: '5 questions faciles', tools: [['5 questions faciles'], ['5 questions difficiles'], ['Un QCM'], ['Des calculs'], ['Créer des cartes', null, 'pf-cards']] },
];
export const role = id => ROLES.find(r => r.id === id) || ROLES[0];
const HELLO = {
  prof: t => `On travaille sur « ${t} ». Je peux te faire une leçon, ou répondre à tes questions.`, tuteur: t => `Dis-moi ce qui te bloque dans « ${t} ». Je ne donnerai pas la réponse tout de suite : je t’aiderai à la trouver.`,
  examinateur: () => 'Je pose cinq questions, sans indice et sans commentaire. La note et la correction viennent à la fin.', memoire: () => 'Je te montre le début de tes cartes, tu réponds de mémoire. Chaque réponse règle la date du prochain rappel.',
  vulgarisateur: t => `Je choisis une notion de « ${t} » et je la dis simplement. Ensuite, c’est toi qui l’expliques, et je repère les mots compliqués.`, expert: t => `Donne-moi une notion de « ${t} ». Je te dis tout ce que le cours en affirme, ce qu’il oublie, et je te demande la définition exacte.`,
  debatteur: () => 'Je vais soutenir des idées fausses, exprès, tirées de ton cours. Prouve-moi que j’ai tort, avec une raison.',
  correcteur: t => `Écris un paragraphe sur « ${t} », sans regarder le cours si tu peux. Je te dirai ce qui est juste, ce qui manque et ce qui est à revoir.`, createur: t => `Quels exercices veux-tu sur « ${t} » ? Précise le nombre, le type ou la notion.`,
};
export const hello = (id, title) => HELLO[role(id).id](title);
// Consigne donnée à l'IA facultative, une par rôle.
export const PROMPT = {
  prof: 'Tu es un professeur particulier patient. Explique clairement, avec un exemple. Termine par une courte question qui fait réfléchir.',
  tuteur: 'Tu es un tuteur. Ne donne jamais la réponse ni le résultat final. Pose une seule question qui fait avancer, ou donne un seul indice, puis attends.',
  vulgarisateur: 'Tu es un vulgarisateur. Tu expliques à un enfant de dix ans : phrases courtes, mots de tous les jours, une seule comparaison concrète. Tu restes exact.',
  expert: 'Tu es un expert du domaine. Tu es précis, complet et rigoureux, tu emploies les termes exacts et tu distingues ce qui est établi de ce qui dépend des conditions.',
  debatteur: 'Tu es un débatteur. Tu défends une position discutable pour faire argumenter l’élève. Tu réponds par une objection courte. Tu ne laisses jamais croire qu’une idée fausse est vraie : tu rappelles que tu joues un rôle.',
  correcteur: 'Tu es un correcteur. Ne réécris pas le texte de l’élève. Donne au plus trois remarques : ce qui est juste, ce qui manque, ce qui est faux, en citant ses mots.',
};
export const empty = c => !c.analysis.notions.length && !c.analysis.formulas.length;

export function act(id, course, chat, text, env = {}) { const f = RUN[id], t0 = strip(text).replace(/[’']/g, ' ').replace(/-/g, ' '); if (id === 'prof' && !(chat.ctx ??= {}).lesson && !LESSON.test(t0)) return null; if (!f) return null; if (id !== 'tuteur' && id !== 'createur' && empty(course)) return none('Choisis d’abord un cours en haut de l’écran : je travaille à partir de lui.'); return f(course, chat.ctx ??= {}, text, strip(text).replace(/[’']/g, ' '), env); }
const RUN = { prof: (c, ctx, text, t, env) => lesson(c, ctx, text, env), tuteur, examinateur, memoire, vulgarisateur, expert, debatteur, correcteur, createur };

// Tuteur : demande un essai, guide, et ne dévoile qu'après plusieurs tentatives.
function tuteur(c, ctx, text, t) {
  if (ctx.ask || /\b(interroge|questionne|teste)\b|^stop|lacunes?/.test(t)) return ctx.ask && skip(text) ? say(`Pas grave, on cherche ensemble. ${hints(ctx.ask.expected)[Math.min(2, ctx.ask.hints++)]}`) : null;
  if (/\b(indice|la reponse|la solution)\b/.test(t) || skip(text)) return say('Écris d’abord l’énoncé ou la question. Ensuite je te donnerai un premier indice.');
  const n = inText(c, text)[0], calc = /[=+×÷*/^]|\b(calcul\w*|resou\w+|combien|equation|exercice)\b/.test(t) && /\d|=|calcul|resou|equation/.test(t);
  if (calc) { const k = new Set(stems(text)), f = c.analysis.notions.filter(x => x.formula && (n === x || stems(plain(x)).some(w => k.has(w)))).slice(0, 2); return say(`On avance par étapes, à toi de jouer.\n\n1. Qu’est-ce qu’on cherche exactement ? Écris-le avec son unité.\n2. Quelles valeurs connais-tu ?\n3. ${f.length ? `Quelle formule relie les deux ? Ton cours en contient ${f.length > 1 ? 'qui peuvent' : 'une qui peut'} aider : cherche « ${f.map(x => x.title).join(' » et « ')} ».` : 'Quelle règle ou quelle formule relie les deux ?'}\n\nRéponds à la première question, puis on continue.`, { origin: f.length ? 'cours' : 'methode', sources: f.map(x => (x.def || x.sentences[0]).src) }); }
  if (n?.def) { ctx.ask = { notionId: n.id, expected: plain(n), src: n.def.src, hints: 0, tries: 0, max: 3 }; ctx.notionId = n.id; return say(`Avant que je réponde : qu’est-ce que tu sais déjà sur ${withArticle(n)} ? Même un bout de phrase suffit.`); }
  const h = new Search(passages(c)).find(text, 1)[0]; if (h?.cover >= .45) return say(`La réponse est dans ce passage de ton cours :\n\n« ${h.item.text.slice(0, 420)} »\n\nQuel mot ou quelle phrase répond à ta question ?`, { sources: [h.item.src] });
  return none('Je ne trouve pas ce point dans ton cours. Dis-moi ce que tu cherches et ce que tu as déjà essayé.');
}

// Examinateur : aucune aide pendant l'oral, tout à la fin.
const ask = (q, i, n) => say(`Question ${i + 1} sur ${n}`, { q: q.q, choices: q.options?.map(o => o.t), origin: null });
function examinateur(c, ctx, text, t, env) {
  const E = ctx.oral;
  if (!E) { if (/^(stop|arrete)/.test(t)) return say('Aucun oral en cours.', { origin: null }); const n = inText(c, text), qs = buildExam(c, { count: 5, types: ['ouverte', 'qcm', 'trou', 'pourquoi', 'cas'], choices: 4, cards: env.cards || [], rand: env.rand, notionIds: n.length ? n.map(x => x.id) : null }).filter(q => q.type !== 'zone'); if (qs.length < 2) return none('Ce cours n’a pas assez de notions expliquées pour un oral. Ajoute un document.'); ctx.oral = { qs, i: 0, res: [], t0: Date.now() }; return ask(qs[0], 0, qs.length); }
  if (/\b(indice|aide moi|la reponse)\b/.test(t)) return say('Pas d’aide pendant l’oral. Réponds avec ce que tu sais, ou touche « Je passe ».', { origin: null });
  const stop = /^(stop|arrete|fini)/.test(t), q = E.qs[E.i];
  if (!stop) { const given = skip(text) ? '' : text, i = q.options ? q.options.findIndex(o => strip(o.t) === strip(given)) : -1; E.res.push({ ...correct(q, q.options ? i < 0 ? [] : [i] : given, c), q: q.q, dim: q.dim }); E.i++; if (E.i < E.qs.length) { const r = ask(E.qs[E.i], E.i, E.qs.length); r.text = `C’est noté. ${r.text}`; return r; } }
  ctx.oral = null; if (!E.res.length) return say('Oral arrêté avant la première réponse. Rien n’est compté.', { origin: null });
  const pts = E.res.reduce((a, r) => a + r.ok, 0), weak = E.res.filter(r => r.ok < 1);
  return say(`Note : ${String(Math.round(pts / E.res.length * 200) / 10).replace('.', ',')} sur 20, sur ${E.res.length} question${s(E.res.length)}.\n\n${E.res.map((r, i) => `${i + 1}. ${r.ok === 1 ? 'Juste' : r.ok ? 'En partie juste' : 'Faux'} : ${r.q.split('\n')[0]}${r.ok < 1 ? `\nIl fallait dire : ${r.expected}` : ''}`).join('\n\n')}\n\n${weak.length ? 'Reprends les réponses fausses avec le tuteur, puis repasse l’oral un autre jour.' : 'Tout est juste aujourd’hui. Le vrai test sera dans quelques jours.'}`, { sources: weak.slice(0, 3).map(r => r.src).filter(Boolean), evidence: E.res.map(r => ({ notionId: r.notionId, dim: r.dim, ok: r.ok, cause: r.cause, skill: 'rappel', source: 'oral' })) });
}

// Coach : récite les cartes dues, la note règle le calendrier.
const DATE = d => { const n = Math.round((d - Date.now()) / 864e5); return n <= 0 ? 'plus tard aujourd’hui' : n === 1 ? 'demain' : n < 30 ? `dans ${n} jours` : `dans ${Math.round(n / 30)} mois`; };
function trick(k) { const l = String(k.back).split(/[,;•\n]| et /).map(x => x.trim()).filter(x => x.length > 2); if (l.length > 2 && l.length < 9) return `Retiens les initiales : ${l.map(x => x[0].toUpperCase()).join(' ')}. Invente une phrase dont les mots commencent par ces lettres.`; const n = String(k.back).match(/\d[\d\s.,]*\d|\d/); if (n) return `Accroche le nombre ${n[0].trim()} à une image ou à une date que tu connais déjà, puis dis-le à voix haute.`; return `Commence par : ${String(k.back).split(/\s+/).slice(0, 2).join(' ').slice(0, 14)}… Ensuite, relie cette réponse à un exemple de ta vie : une image précise se retrouve mieux qu’une phrase.`; }
// Deux cartes sur la même notion ne se suivent pas : la première donnerait la réponse de la seconde.
function apart(l) { const o = [], q = [...l]; while (q.length) { const i = q.findIndex(k => k.notionId !== o.at(-1)?.notionId); o.push(q.splice(Math.max(0, i), 1)[0]); } return o; }
function memoire(c, ctx, text, t, env) {
  const all = (env.cards || []).filter(k => !k.suspended && k.back && !k.image && k.type !== 'lecture'), M = ctx.mem, cur = M && all.find(k => k.id === M.ids[M.i]);
  const show = (m, head, o) => say(`${head}Carte ${m.i + 1} sur ${m.ids.length}`, { q: all.find(x => x.id === m.ids[m.i]).front, origin: null, ...o });
  if (!cur) { if (/^stop|^arrete/.test(t)) { ctx.mem = null; return say('On s’arrête là.', { origin: null }); } const d = all.filter(k => isDue(k)), f = all.filter(isNew), l = apart([...d, ...f].slice(0, 8)); if (!l.length) { const next = Math.min(...all.map(k => k.fsrs?.due || Infinity)); return all.length ? say(`Rien à réciter aujourd’hui : le prochain rappel est ${DATE(next)}. Réviser plus tôt aide moins qu’attendre un peu.`, { origin: null }) : none('Ce cours n’a pas encore de carte. Touche « Créer des cartes ».'); } ctx.mem = { ids: l.map(k => k.id), i: 0, ok: 0, hint: 0 }; return show(ctx.mem, d.length ? `${d.length} carte${s(d.length)} à revoir.\n\n` : 'Aucun retard : on découvre de nouvelles cartes.\n\n'); }
  if (/^stop|^arrete/.test(t)) { const m = M; ctx.mem = null; return say(`Pause. ${m.ok} carte${s(m.ok)} retrouvée${s(m.ok)} sur ${m.i}.`, { origin: null }); }
  if (/\b(astuce|indice|aide)\b/.test(t)) { M.hint = 1; return say(`${trick(cur)}\n\nEssaie maintenant.`, { q: cur.front, origin: 'methode' }); }
  const e = [...new Set(stems(cur.back))], g = stems(text), r = skip(text) ? { verdict: 'faux', blank: true } : e.length < 4 ? { verdict: e.length ? e.every(x => g.some(y => near(x, y))) ? 'juste' : e.some(x => g.some(y => near(x, y))) ? 'partiel' : 'faux' : strip(text) === strip(cur.back) ? 'juste' : 'faux' } : assess(text, cur.back), grade = r.verdict === 'juste' ? M.hint ? 'hard' : 'good' : r.verdict === 'partiel' ? 'hard' : 'again', k = env.grade(cur, grade, { hints: M.hint, cause: r.cause || (grade === 'again' ? { id: 'oubli' } : null) });
  if (grade !== 'again') M.ok++; M.i++; M.hint = 0; const head = `${{ juste: 'Oui.', partiel: 'Presque.', faux: r.blank ? 'On la revoit.' : 'Non.' }[r.verdict]} La carte dit : ${cur.back}\nProchain rappel : ${DATE(k.fsrs.due)}.`;
  if (M.i < M.ids.length) return show(M, `${head}\n\n`, { sources: cur.src && r.verdict !== 'juste' ? [cur.src] : [] }); const m = M; ctx.mem = null; return say(`${head}\n\nTerminé : ${m.ok} sur ${m.ids.length}. Les dates sont réglées, tu n’as rien à programmer.`, { origin: null });
}

// Correcteur : compare au cours, notion par notion. Ne réécrit rien.
function correcteur(c, ctx, text, t) {
  if (/comment tu corriges|quels criteres/.test(t)) return say('Je cherche les notions du cours dans ton texte. Pour chacune, je compare tes idées à celles du cours : ce qui y est, ce qui manque, ce qui dit le contraire. Je ne juge ni le style ni l’orthographe, et je signale les phrases que je ne peux pas vérifier.', { origin: 'methode' });
  const sents = sentences(text); if (stems(text).length < 5) return say('Écris au moins une phrase complète, avec tes mots. Je la comparerai au cours.', { origin: 'methode' });
  const by = new Map(), lost = []; let last = null; for (const x of sents) { const n = inText(c, x).find(n => n.def) || (/^(il|elle|ils|elles|cela|ce|c['’]|cette|ces)\b/i.test(x) ? last : null); if (n) { by.set(n, [...(by.get(n) || []), x]); last = n; } else lost.push(x); }
  if (!by.size) return none('Je ne reconnais aucune notion de ce cours dans ton texte, donc je ne peux pas le corriger honnêtement. Utilise les mots du cours, ou choisis le bon cours en haut.');
  const out = [], src = [], miss = {}, old = ctx.draft || {};
  for (const [n, l] of by) { const r = assess(l.join(' '), n.def.text, { title: n.title, others: c.analysis.notions.filter(x => x.def && x !== n).map(x => ({ id: x.id, title: x.title, text: x.def.text })) }), won = (old[n.id] || []).filter(w => !r.missing.includes(w)); miss[n.id] = r.missing; if (r.verdict !== 'juste') src.push(n.def.src);
    out.push(`${n.title} : ${{ juste: 'juste.', partiel: 'en partie juste.', faux: 'à revoir.' }[r.verdict]}${won.length ? ` Bien ajouté depuis ta première version : ${won.join(', ')}.` : ''}${r.cause && !['incomplet', 'incompris'].includes(r.cause.id) ? ` ${r.cause.text}` : ''}${r.missing.length && r.verdict !== 'juste' ? `\nIl manque l’idée de : ${r.missing.slice(0, 4).join(', ')}.` : ''}`); }
  const long = sents.filter(x => x.split(/\s+/).length > 35).length, again = Object.keys(old).length > 0; ctx.draft = miss;
  return say(`${again ? 'Deuxième lecture.\n\n' : ''}${out.join('\n\n')}${lost.length ? `\n\nPas vérifiable avec ce cours : « ${lost[0].length > 90 ? lost[0].slice(0, 90) + '…' : lost[0].replace(/\s*[.!?]$/, '')} »${lost.length > 1 ? ` et ${lost.length - 1} autre${s(lost.length - 1)} phrase${s(lost.length - 1)}` : ''}.` : ''}${long ? `\n\n${long} phrase${s(long)} de plus de 35 mots : coupe-la${s(long)} en deux.` : ''}${src.length ? '\n\nCorrige toi-même, puis renvoie ton texte : je comparerai les deux versions.' : ''}`, { sources: src.slice(0, 3) });
}

// Créateur : exercices au niveau demandé, corrigé seulement quand on le demande.
const LEVELS = { facile: ['qcm', 'trou'], moyen: ['trou', 'ouverte', 'qcm'], difficile: ['pourquoi', 'cas', 'ouverte'] };
function createur(c, ctx, text, t, env) {
  if (/\b(corrige|correction|reponses?|solutions?)\b/.test(t) && !/\bquestions?\b/.test(t)) { if (!ctx.set) return say('Demande d’abord des exercices.', { origin: null }); if (!ctx.set.shown) { ctx.set.shown = 1; return say('As-tu essayé ? Écris tes réponses sur une feuille ou dans un cahier, même incomplètes. Puis redemande le corrigé.', { origin: 'methode' }); } const l = ctx.set.l; ctx.set = null; return say(`Corrigé :\n\n${l.map((q, i) => `${i + 1}. ${q.expected ?? q.a}${q.steps ? `\n${q.steps.join('\n')}` : ''}`).join('\n\n')}`, { sources: l.map(q => q.src).filter(Boolean).slice(0, 3), origin: l[0].a != null ? 'methode' : 'cours' }); }
  const n = Math.min(12, +(t.match(/\d+/)?.[0] || 0) || 4), hard = /\b(difficiles?|durs?|dures?|complexes?|concours)\b/.test(t) ? 'difficile' : /\b(faciles?|simples?|debut\w*)\b/.test(t) ? 'facile' : 'moyen';
  if (/\b(calculs?|maths?|equations?)\b/.test(t)) { const T = topicsFor(c.level || env.level), l = Array.from({ length: n }, (_, i) => makeExercise(T[hard === 'facile' ? i % Math.min(3, T.length) : T.length - 1 - i % Math.min(4, T.length)].id, env.rand)); ctx.set = { l }; return say(`${l.map((q, i) => `${i + 1}. ${q.q}${q.ask ? ` (${q.ask})` : ''}`).join('\n\n')}\n\nÉcris « corrigé » quand tu as fini.`, { origin: 'methode' }); }
  if (empty(c)) return none('Choisis un cours en haut de l’écran, ou demande « des calculs » : ceux-là n’ont pas besoin de cours.');
  const on = inText(c, text), types = /\bqcm\b/.test(t) ? ['qcm', 'qrm'] : /\btrous?\b/.test(t) ? ['trou'] : /\b(ouvertes?|redaction|expliquer)\b/.test(t) ? ['ouverte', 'pourquoi'] : LEVELS[hard], l = buildExam(c, { count: n, types, cards: env.cards || [], rand: env.rand, notionIds: on.length ? on.map(x => x.id) : null });
  if (!l.length) return none('Ce cours ne me permet pas de fabriquer ce type d’exercice. Essaie « 5 questions faciles ».'); ctx.set = { l }; const lt = 'ABCDEF';
  return say(`${l.length < n ? `Ton cours permet d’en faire ${l.length}, pas ${n}.\n\n` : ''}${l.map((q, i) => `${i + 1}. ${q.q}${q.options ? '\n' + q.options.map((o, j) => `${lt[j]}. ${o.t}`).join('\n') : ''}`).join('\n\n')}`, { take: true });
}
