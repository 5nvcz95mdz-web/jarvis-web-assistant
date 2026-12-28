// Qui répond à quoi. Le routeur ne fait que choisir et dire pourquoi ; il n'appelle personne.
// Règle automatique : la plus privée et la moins chère des IA prêtes qui convient à la tâche. Si aucune ne convient, la plus capable. Sinon, le professeur intégré.
// « force » est une hypothèse tirée de l'endroit où l'IA tourne (appareil 1, ordinateur 2, internet 3), pas une mesure : l'écran le dit.
export const TASKS = [
  { id: 'principale', name: 'Questions au prof', d: 'Quand tu discutes librement', need: 2 },
  { id: 'documents', name: 'Questions sur tes documents', d: 'Dans le Studio, onglet Discuter', need: 2 },
  { id: 'raisonnement', name: 'Corrections et raisonnement', d: 'Quand le prof corrige ta réponse', need: 3 },
  { id: 'explications', name: 'Explications reformulées', d: 'Quand le prof redit ton cours autrement', need: 1 },
  { id: 'vision', name: 'Photos et schémas', d: 'Quand tu montres une image au prof', need: 2, caps: ['vision'] },
  { id: 'supports', name: 'Cartes proposées', d: 'Quand une IA écrit des cartes à relire', need: 2 },
];
export const task = id => TASKS.find(t => t.id === id) || TASKS[0];
const FORCE = { appareil: 1, ordinateur: 2, internet: 3 }, rank = c => c.place === 'appareil' ? 0 : c.place === 'ordinateur' ? 1 : c.paid ? 3 : 2;
const fits = (t, c) => (t.caps || []).every(k => c[k] === true);
// list : les IA prêtes, chacune { id, name, place, paid, vision, pout }. chosen : le choix de l'élève pour cette tâche, ou 'auto'.
export function route(id, list, chosen = 'auto', known = []) {
  const t = task(id), none = why => ({ id: 'integre', why });
  if (chosen === 'integre') return none('Tu as choisi le professeur intégré.');
  if (chosen !== 'auto') { const c = list.find(c => c.id === chosen), name = c?.name || known.find(k => k.id === chosen)?.name || 'ton choix'; if (!c) return none(`${name} n’est pas prête : le professeur intégré répond à sa place.`); return fits(t, c) ? { id: c.id, why: 'C’est ton choix.' } : none(`${name} ne sait pas lire les images : le professeur intégré lit le texte de la photo.`); }
  const ok = list.filter(c => fits(t, c)).sort((a, b) => rank(a) - rank(b) || (a.pout ?? 1e9) - (b.pout ?? 1e9)); if (!ok.length) return none(t.caps ? 'Aucune IA prête ne sait lire les images : le texte de la photo est lu sur ton appareil.' : 'Aucune autre IA n’est prête.');
  const c = ok.find(c => FORCE[c.place] >= t.need); if (c) return { id: c.id, why: ok[0] !== c ? `Cette tâche demande plus que ${ok[0].name}.` : ok.length > 1 ? 'La plus privée et la moins chère de tes IA prêtes.' : 'Ta seule IA prête pour ça.' };
  const best = ok.reduce((a, b) => FORCE[b.place] > FORCE[a.place] ? b : a); return { id: best.id, why: 'Elle est petite pour cette tâche : relis sa réponse.' };
}
// Après un échec : ce que l'élève peut essayer lui-même. Rien n'est tenté sans son geste.
export const others = (id, list, not) => list.filter(c => c.id !== not && fits(task(id), c)).sort((a, b) => rank(a) - rank(b));
