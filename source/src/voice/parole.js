// De l'écrit à l'oral et retour : ce que le prof dit à voix haute, et ce que l'élève désigne en parlant.
import { stems, strip, near } from '../core/text.js';
const RANG = ['premiere?', '(deuxieme|seconde?)', 'troisieme', 'quatrieme', 'cinquieme', 'sixieme'], DITS = ['Premièrement', 'Deuxièmement', 'Troisièmement', 'Quatrièmement', 'Cinquièmement'];
// Une réponse écrite devient des répliques : pas de puce, pas de tiret, les choix annoncés par une lettre.
export function spoken(m) {
  const out = [], add = (text, pause = .3) => { const t = text.replace(/_{3,}/g, ', trou,').replace(/\s*\n\s*/g, ' ').trim(); if (t) out.push({ who: 0, text: t, pause }); };
  for (const p of String(m.text || '').split(/\n+/)) { const l = p.trim(), n = l.match(/^(\d)\.\s+(.*)$/); add(n && DITS[n[1] - 1] ? `${DITS[n[1] - 1]}, ${n[2]}` : l.replace(/^[•*–-]\s*/, '')); }
  if (m.q) for (const p of m.q.split('\n')) add(p, .45); (m.choices || []).forEach((c, i) => add(`Réponse ${'ABCDEF'[i]} : ${c}`, .35)); return out;
}
// « la deuxième », « réponse B » ou quelques mots de la proposition désignent le bon choix.
export function choice(text, choices) {
  const t = strip(text).replace(/[’'.,!?]/g, ' ').trim(), L = t.match(/^(?:je (?:dis|choisis|pense) )?(?:c est )?(?:la )?(?:reponse|proposition|lettre)?\s*([a-f]|be|ce|de)$/)?.[1], i = L ? { be: 1, ce: 2, de: 3 }[L] ?? 'abcdef'.indexOf(L) : RANG.findIndex(r => new RegExp(`\\b(la |le )?${r}\\b`).test(t)); if (i >= 0 && choices[i]) return choices[i]; if (/\bderniere?\b/.test(t)) return choices.at(-1);
  const k = stems(text), s = choices.map(c => { const w = stems(c); return w.length ? w.filter(x => k.some(y => y === x || near(x, y))).length / w.length : 0; }), best = Math.max(...s); return best >= .4 && s.filter(x => x > best - .15).length === 1 ? choices[s.indexOf(best)] : text;
}
