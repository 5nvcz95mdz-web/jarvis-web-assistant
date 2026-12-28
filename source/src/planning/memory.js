// Répétition espacée : FSRS-6 (bibliothèque ts-fsrs), avec un plafond avant l'examen pour revoir chaque carte à temps.
import { fsrs, createEmptyCard, Rating } from 'ts-fsrs';
import { DAY, parseDay, startOfDay } from '../core/util.js';
const engines = {};
const engine = r => engines[r] ??= fsrs({ request_retention: r, enable_fuzz: false, enable_short_term: true, learning_steps: ['10m'], relearning_steps: ['10m'] });
const thaw = c => ({ ...c, due: new Date(c.due), last_review: c.last_review ? new Date(c.last_review) : undefined });
const freeze = c => ({ ...c, due: +c.due, last_review: c.last_review ? +c.last_review : undefined });
export const GRADE = { again: Rating.Again, hard: Rating.Hard, good: Rating.Good, easy: Rating.Easy };
export function schedule(card, grade, now = Date.now(), { retention = .9, exam = null } = {}) {
  const f = card.fsrs ? thaw(card.fsrs) : createEmptyCard(new Date(now));
  const next = freeze(engine(retention).next(f, new Date(now), grade).card);
  if (exam) {
    const last = parseDay(exam) - DAY + 8 * 36e5; // dernière révision utile : la veille
    if (now < last && next.due > last) next.due = Math.max(last, now + 6e5);
  }
  return next;
}
export const preview = (card, now, opt) => Object.fromEntries(Object.entries(GRADE).map(([k, g]) => [k, schedule(card, g, now, opt).due - now]));
export const recall = (card, now = Date.now()) => card.fsrs?.last_review ? engine(.9).get_retrievability(thaw(card.fsrs), new Date(now), false) : null;
export const isNew = c => !c.fsrs?.last_review;
export const isDue = (c, now = Date.now()) => !c.suspended && !isNew(c) && c.fsrs.due <= now;
export const dueByDay = (cards, now = Date.now()) => { const m = {}; for (const c of cards) if (!isNew(c) && !c.suspended) { const d = Math.max(startOfDay(now), startOfDay(c.fsrs.due)); m[d] = (m[d] || 0) + 1; } return m; };
