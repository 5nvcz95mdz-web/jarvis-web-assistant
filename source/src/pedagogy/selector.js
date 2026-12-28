// Choix de la stratégie : preuves, nature de la notion, besoin mesuré, contexte, puis résultats différés propres à l'élève.
import { SKILLS, skill, ACTIVITIES } from './skills.js';
import { level } from '../core/levels.js';
const NEED = { memorisation: ['rappel'], comprehension: ['comprehension'], examens: ['reconnaissance', 'rappel'], raisonnement: ['raisonnement'], langues: ['rappel'], visuel: ['raisonnement'], pratique: ['application'], metacognition: [], enseignement: ['comprehension'], organisation: [] };
// Résultat propre à l'élève : moyenne bêta avec un a priori de 6 observations, donc prudente au début.
export const learned = (stats, id, nature) => { const s = stats?.[id]?.[nature]; return s ? { rate: (s.ok + 4.2) / (s.n + 6), n: s.n } : { rate: .7, n: 0 }; };
export function recordOutcome(stats, id, nature, ok) { const a = stats[id] ??= {}, s = a[nature] ??= { ok: 0, n: 0 }; s.ok += ok; s.n++; return stats; }

export function choose({ notion, m, levelId, examDays = null, stats = {}, fatigue = 0, available = {}, recent = [] }) {
  const band = level(levelId).band, why = {}, scored = [];
  for (const s of SKILLS) {
    if (s.id === 'organisation') continue;
    const fit = s.fit[notion.nature] ?? .3; if (!fit) continue;
    const acts = s.activities.filter(a => available[a] !== false); if (!acts.length) continue;
    const r = []; let v = fit * s.evidence; r.push(`adaptée à : ${({ fait: 'des faits', concept: 'un concept', procedure: 'une méthode', vocabulaire: 'du vocabulaire' })[notion.nature]}`);
    if (m.status === 'nouvelle') { if (['comprehension', 'pratique', 'langues'].includes(s.id)) { v += .3; r.push('première rencontre avec la notion'); } if (s.id === 'examens' || s.id === 'metacognition') v -= .5; }
    if (m.status === 'oubliee' && s.id === 'memorisation') { v += .3; r.push('notion sue puis oubliée'); }
    if (m.status === 'encours' && m.dims.comprehension == null && s.id === 'comprehension') { v += .3; r.push('rappel correct, explication pas encore vérifiée'); }
    if (m.weakest && NEED[s.id].includes(m.weakest) && m.dims[m.weakest] < .6) { v += .25; r.push('vise ton point le plus faible'); }
    if (m.recurring) { const last = recent.at(-1); if (s.id === last) { v -= .45; } else if (['comprehension', 'visuel', 'pratique', 'enseignement'].includes(s.id)) { v += .2; r.push('erreur répétée : on change de méthode'); } }
    if (m.falseCertainty && s.id === 'metacognition') { v += .45; r.push('fausse certitude repérée'); }
    if (examDays != null && examDays >= 0 && examDays <= 10 && s.id === 'examens' && m.n > 1) { v += .3 + .04 * (10 - examDays); r.push(`examen dans ${examDays} jour${examDays > 1 ? 's' : ''}`); }
    if (band === 'primaire') { if (s.id === 'raisonnement' || s.id === 'enseignement') v -= .15; if (s.id === 'memorisation') v += .05; }
    if (fatigue >= 2) { if (['raisonnement', 'enseignement', 'examens'].includes(s.id)) v -= .2; if (s.id === 'memorisation') { v += .1; r.push('fatigue déclarée : tâche courte'); } }
    const l = learned(stats, s.id, notion.nature); v += (l.rate - .7) * 1.2 * Math.min(1, l.n / 8);
    if (l.n >= 5) r.push(`${Math.round(l.rate * 100)} % de réussite différée chez toi (${l.n} mesures)`);
    if (recent.slice(-2).every(x => x === s.id) && recent.length > 1) v -= .12;
    scored.push({ id: s.id, v, acts }); why[s.id] = r;
  }
  scored.sort((a, b) => b.v - a.v);
  const main = scored[0], support = scored.slice(1).filter(s => skill(main.id).combine.includes(s.id)).slice(0, 2);
  // Parmi les activités du skill, on préfère celle qui mesure la dimension la moins connue.
  const act = [...main.acts].sort((a, b) => (m.dims[ACTIVITIES[a].dim] ?? -1) - (m.dims[ACTIVITIES[b].dim] ?? -1))[0];
  return { skill: main.id, support: support.map(s => s.id), activity: act, reasons: why[main.id], ranking: scored.map(({ id, v }) => ({ id, v: +v.toFixed(2) })) };
}
// Difficulté : on vise la zone où l'on réussit souvent sans que ce soit automatique.
export function adaptDifficulty(current, lastResults, band) {
  const r = lastResults.slice(-5); if (r.length < 3) return current;
  const ok = r.reduce((a, b) => a + b, 0) / r.length, hi = band === 'primaire' ? .95 : .85, lo = band === 'primaire' ? .75 : .6;
  return ok >= hi ? Math.min(5, current + 1) : ok < lo ? Math.max(1, current - 1) : current;
}
