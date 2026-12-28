// Modèle de maîtrise : cinq dimensions, réussite immédiate et différée séparées. Une bonne réponse le jour même ne vaut jamais « maîtrisé ».
import { DAY, avg, clamp } from '../core/util.js';
export const DIMS = ['reconnaissance', 'rappel', 'comprehension', 'application', 'raisonnement'];
export const DIM_NAME = { reconnaissance: 'Reconnaître', rappel: 'Se rappeler', comprehension: 'Expliquer', application: 'Appliquer', raisonnement: 'Raisonner' };
const W = { reconnaissance: .5, rappel: 1, comprehension: 1.1, application: 1.1, raisonnement: 1.2 };
const DELAY = .75 * DAY;
// Une trace : {t, notionId, dim, ok:0|.5|1, conf, hints, difficulty, gap, skill}
export function mastery(evidence, now = Date.now(), retr = null) {
  const ev = [...evidence].sort((a, b) => a.t - b.t);
  const dims = {}; 
  for (const d of DIMS) {
    const e = ev.filter(x => x.dim === d).slice(-8); if (!e.length) { dims[d] = null; continue; }
    let s = 0, w = 0; e.forEach((x, i) => { const k = (i + 1) * (x.gap >= DELAY ? 2 : 1); s += k * clamp(x.ok - .15 * (x.hints || 0), 0, 1); w += k; }); dims[d] = s / w;
  }
  const known = DIMS.filter(d => dims[d] != null), delayed = ev.filter(x => x.gap >= DELAY), okDelayed = delayed.filter(x => x.ok >= 1 && !x.hints && x.dim !== 'reconnaissance');
  let score = known.length ? known.reduce((a, d) => a + dims[d] * W[d], 0) / known.reduce((a, d) => a + W[d], 0) : 0;
  const depth = clamp((okDelayed.length ? .7 : .45) + (known.some(d => d === 'comprehension' || d === 'application' || d === 'raisonnement') ? .15 : 0) + Math.min(.15, .05 * okDelayed.length), 0, 1);
  score = Math.min(score, depth);
  if (retr != null) score *= .5 + .5 * retr;
  const last = ev.at(-1), wasGood = okDelayed.length >= 1;
  const recent = ev.slice(-5), fails = recent.filter(x => x.ok < .5);
  const recurring = fails.length >= 2 && new Set(fails.map(x => Math.floor(x.t / 36e5))).size >= 1 && fails.length >= 2;
  let status = !ev.length ? 'nouvelle' : wasGood && (last.ok < .5 || retr != null && retr < .7) ? 'oubliee' : score >= .72 && okDelayed.length >= 2 ? 'maitrisee' : recurring || score < .35 ? 'fragile' : 'encours';
  return { score, dims, status, recurring, immediate: avg(ev.filter(x => !(x.gap >= DELAY)).map(x => x.ok)), delayed: delayed.length ? avg(delayed.map(x => x.ok)) : null, n: ev.length, falseCertainty: ev.slice(-6).filter(x => x.conf >= 3 && x.ok < .5).length, weakest: known.length ? known.reduce((a, d) => dims[d] < dims[a] ? d : a) : null };
}
export const STATUS = { nouvelle: 'À découvrir', fragile: 'Fragile', encours: 'En cours', maitrisee: 'Maîtrisée', oubliee: 'À réactiver' };
// Calibration : ce que l'élève annonce comparé à ce qu'il réussit.
export function calibration(ev) {
  const e = ev.filter(x => x.conf); if (e.length < 8) return null;
  const said = avg(e.map(x => (x.conf - 1) / 2)), did = avg(e.map(x => x.ok));
  return { said, did, gap: said - did, n: e.length };
}
