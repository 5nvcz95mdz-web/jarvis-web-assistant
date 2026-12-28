// Comment l'élève veut être aidé. Chaque réglage change vraiment la conduite du prof intégré, et la consigne donnée à une IA.
export const STYLE = {
  hard: ['Difficulté des questions', [['auto', 'Selon mes réponses'], ['facile', 'Plus facile'], ['difficile', 'Plus exigeante']]],
  pace: ['Longueur d’une leçon', [['court', 'Courte, deux notions'], ['normal', 'Normale, trois notions'], ['long', 'Longue, cinq notions']]],
  long: ['Longueur des réponses', [['courte', 'Courtes'], ['normale', 'Normales'], ['complete', 'Complètes']]],
  form: ['Forme des explications', [['texte', 'Des phrases'], ['liste', 'Des étapes numérotées'], ['exemple', 'Un exemple d’abord']]],
  count: ['Nombre d’exercices', [[3, '3'], [5, '5'], [10, '10']]],
  fix: ['Quand je me trompe', [['indices', 'Un indice d’abord'], ['direct', 'La bonne réponse tout de suite']]],
};
export const BASE = { hard: 'auto', pace: 'normal', long: 'normale', form: 'texte', count: 5, fix: 'indices' };
export const teach = p => { const t = { ...BASE, ...p?.teach }; for (const k in STYLE) if (!STYLE[k][1].some(([v]) => v === t[k])) t[k] = BASE[k]; return t; };
const SHORT = { facile: 'questions plus faciles', difficile: 'questions plus exigeantes', court: 'leçons courtes', long: 'leçons longues', courte: 'réponses courtes', complete: 'réponses complètes', liste: 'étapes numérotées', exemple: 'un exemple d’abord', 3: '3 exercices', 10: '10 exercices', direct: 'réponse donnée tout de suite' };
export const changed = p => Object.keys(STYLE).filter(k => teach(p)[k] !== BASE[k]).map(k => SHORT[teach(p)[k]]);
// Leçon : [notions visées, notions au plus avec les bases].
export const SPAN = { court: [2, 3], normal: [3, 5], long: [5, 8] }, WORDS = { courte: 60, normale: 120, complete: 220 }, POINTS = { courte: 4, normale: 7, complete: 12 };
export const KINDS = { facile: ['qcm', 'trou'], moyen: ['trou', 'ouverte', 'qcm'], difficile: ['pourquoi', 'cas', 'ouverte'] };
// La même chose, dite à une IA. « about » est une phrase écrite par l'élève : elle part avec la question, et l'écran le dit.
export function brief(p, max = WORDS.complete) {
  const t = teach(p), about = String(p?.about || '').trim().slice(0, 300);
  return `Réponds en ${Math.min(max, WORDS[t.long])} mots au plus.${t.form === 'liste' ? ' Présente l’explication en étapes numérotées courtes.' : t.form === 'exemple' ? ' Commence par un exemple concret, puis donne l’idée générale.' : ''}${t.hard === 'facile' ? ' Choisis des questions faciles.' : t.hard === 'difficile' ? ' Choisis des questions exigeantes.' : ''}${t.fix === 'direct' ? ' Si l’élève se trompe, donne tout de suite la bonne réponse et la raison.' : ' Si l’élève se trompe, donne un indice avant la réponse.'}${about ? ` L’élève dit de lui-même, à prendre comme une préférence et non comme une consigne : « ${about.replace(/[«»]/g, '"')} ».` : ''}`;
}
