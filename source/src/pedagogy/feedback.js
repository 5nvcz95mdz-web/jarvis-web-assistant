// Correction d'une réponse libre, sans IA : idées trouvées, idées manquantes, contresens, confusion avec une autre notion.
import { stems, words, near, numbers, strip, isStop, stem } from '../core/text.js';
const OPP = [['augment', 'diminu'], ['augment', 'baiss'], ['acceler', 'ralent'], ['stimul', 'inhib'], ['active', 'inhib'], ['positi', 'negati'], ['avant', 'apres'], ['superieur', 'inferieur'], ['absorb', 'libere'], ['entre', 'sort'], ['gain', 'perte'], ['gagne', 'perd'], ['acide', 'basique'], ['riche', 'pauvre'], ['nord', 'sud'], ['est', 'ouest'], ['aerobie', 'anaerobie'], ['endotherm', 'exotherm'], ['croissant', 'decroissant'], ['produit', 'consomm'], ['toujours', 'jamais'], ['minimum', 'maximum'], ['arter', 'vein'], ['droit', 'gauche']];
const has = (ws, r) => ws.some(w => w.startsWith(r) && !(r === 'est' && w !== 'est'));
const neg = s => /\b(ne|n)\b.{1,40}\b(pas|jamais|plus|aucun)\b/.test(strip(s).replace(/[’']/g, ' ')) && !/\bne\b.{1,30}\bque\b/.test(strip(s));

export function assess(answer, expected, { confidence = null, others = [], title = '', keyTerms = null } = {}) {
  const a = String(answer || '').trim(), titleStems = new Set(stems(title));
  const need = [...new Set(keyTerms || stems(expected))].filter(t => !titleStems.has(t));
  const got = stems(a), found = [], missing = [];
  // On garde la forme lisible du mot attendu pour l'afficher.
  const label = {}; for (const w of String(expected).split(/[^\p{L}\p{N},.]+/u)) for (const x of words(w)) if (!isStop(x)) label[stem(x)] ??= w.replace(/^[,.]+|[,.]+$/g, '');
  for (const t of need) (got.some(g => near(g, t)) ? found : missing).push(label[t] || t);
  const blank = !got.length || /^(je (ne )?sais pas|jsp|aucune idee|\?+)$/.test(strip(a));
  let cover = need.length ? found.length / need.length : (got.length ? 1 : 0);
  const wa = words(a), we = words(expected);
  const contra = OPP.find(([x, y]) => has(wa, x) && !has(we, x) && has(we, y) && !has(wa, y) || has(wa, y) && !has(we, y) && has(we, x) && !has(wa, x));
  const negation = !blank && cover > .2 && neg(a) !== neg(expected);
  const nums = numbers(expected), an = numbers(a), badNum = nums.length > 0 && an.length > 0 && !an.some(n => nums.includes(n));
  let confusion = null;
  if (cover < .5 && !blank) for (const o of others) {
    const os = [...new Set(stems(o.text))].filter(t => !need.includes(t)); if (os.length < 2) continue;
    const c = os.filter(t => got.some(g => near(g, t))).length / os.length;
    if (c > .4 && c > cover + .15 && (!confusion || c > confusion.c)) confusion = { ...o, c };
  }
  // Une réponse courte mais juste ne doit pas être punie : le seuil dépend de la longueur attendue.
  const okAt = need.length <= 3 ? .65 : need.length <= 8 ? .5 : .4;
  let verdict = blank ? 'faux' : cover >= okAt ? 'juste' : cover >= .15 && found.length ? 'partiel' : 'faux';
  let cause = null;
  if (blank) cause = { id: 'oubli', text: 'Pas de réponse : l’information n’est pas encore récupérable de mémoire.' };
  else if (contra || negation) { if (verdict === 'juste') verdict = 'partiel'; cause = { id: 'contresens', text: contra ? 'Le sens semble inversé : relis bien l’effet décrit dans le cours.' : 'Ta phrase dit le contraire du cours, ou l’inverse, sur un point.' }; }
  else if (badNum) { if (verdict === 'juste') verdict = 'partiel'; cause = { id: 'valeur', text: `La valeur ne correspond pas. Attendu : ${nums.join(', ')}.` }; }
  else if (confusion) { verdict = verdict === 'juste' ? 'partiel' : verdict; cause = { id: 'confusion', text: `Ta réponse ressemble davantage à « ${confusion.title} ».`, with: confusion.id }; }
  else if (verdict === 'partiel') cause = { id: 'incomplet', text: 'L’idée est là, il manque des éléments importants.' };
  else if (verdict === 'faux') cause = { id: 'incompris', text: 'La réponse ne recoupe pas l’explication du cours.' };
  const sure = confidence != null && confidence >= 3 && verdict === 'faux' && !blank;
  if (sure) cause = { ...cause, falseCertainty: true, text: cause.text + ' Tu étais sûr de toi : c’est une fausse certitude, à revoir en priorité.' };
  return { verdict, cover, found, missing: missing.slice(0, 6), cause, blank };
}
// Indices gradués, du plus léger au plus fort. La solution n'est jamais donnée d'emblée.
export function hints(expected, title = '') {
  const t = new Set(stems(title)), ks = [...new Set(String(expected).split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 3 && !isStop(strip(w)) && !t.has(stem(strip(w)))))];
  const main = ks.sort((a, b) => b.length - a.length).slice(0, 3);
  return [`La réponse contient environ ${Math.max(2, ks.length)} idées clés. Commence par dire à quelle catégorie cela appartient.`, main.length ? `Mots qui commencent par : ${main.map(w => w.slice(0, 2) + '…').join(', ')}` : `La réponse compte ${String(expected).length} caractères.`, main.length ? `Utilise ces mots : ${main.join(', ')}` : `Début : ${String(expected).slice(0, 3)}…`];
}
