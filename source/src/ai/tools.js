// Outils du prof sur un document ou une page : résumé, notions, fiche, exercices, cartes, examen, lacunes.
// Sans IA, tout vient du texte lui-même. Avec IA, ce qu'elle écrit est marqué et doit être relu avant d'entrer dans les révisions.
import * as ai from './providers.js'; import { analyze } from '../document/analyze.js'; import { fromText } from '../document/extract.js'; import { makeCards } from '../learning/cards.js'; import { buildExam } from '../learning/exam.js'; import { level } from '../core/levels.js'; import { uid } from '../core/util.js'; import { strip } from '../core/text.js';
export function asCourse({ name, text, level: lv, subject = '' }) { const c = { id: uid('v'), title: name, subject, level: lv, docs: [fromText(text, name)], kind: 'page', createdAt: Date.now() }; c.analysis = analyze(c.docs, c); return c; }
const J = s => { const i = s.indexOf('['), j = s.lastIndexOf(']'); if (i < 0) throw new Error('vide'); try { return JSON.parse(s.slice(i, j + 1)); } catch { return JSON.parse(s.slice(i, s.lastIndexOf('}') + 1) + ']'); } };
// Cartes proposées par l'IA. Chacune doit s'appuyer sur un mot du document ; sinon elle est écartée.
export async function proposeCards(text, lv, n = 6) {
  const out = await ai.chat([{ role: 'system', content: `Tu prépares des cartes de révision en français pour un élève de ${level(lv).name}. Utilise uniquement le TEXTE. Réponds seulement par un tableau JSON : [{"q":"question courte","r":"réponse courte"}]` }, { role: 'user', content: `TEXTE :\n${text.slice(0, 6000)}\n\nÉcris ${n} cartes.` }], { max: 700, temperature: .3, task: 'supports' }), known = new Set(strip(text).split(' ').filter(w => w.length > 3));
  return J(out).filter(x => x?.q && x?.r).map(x => ({ front: String(x.q).trim(), back: String(x.r).trim() })).filter(x => strip(x.back).split(' ').some(w => w.length > 3 && known.has(w)) || /\d/.test(x.back)).slice(0, n);
}
export const localCards = c => makeCards(c).map(k => ({ front: k.front, back: k.back })); export const quiz = (c, count = 5) => buildExam(c, { count, types: ['qcm', 'trou', 'ouverte', 'pourquoi'], choices: 4, cards: makeCards(c) });
