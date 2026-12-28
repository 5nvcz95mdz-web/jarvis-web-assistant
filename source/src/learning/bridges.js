// Ponts entre les cours : la même notion, ou une notion expliquée dans une autre matière. Rien n'est inventé, chaque pont cite la phrase du cours qui le porte.
import { stems } from '../core/text.js';
export function bridges(course, all) {
  const out = [], mine = course.analysis?.notions || [];
  for (const c of all) {
    if (c === course || c.id === course.id || c.kind === 'lecture' || !c.analysis?.notions.length) continue;
    for (const a of mine) {
      if (!a.k || a.k.length < 4) continue; const twin = c.analysis.notions.find(n => n.k === a.k);
      if (twin) { const t = twin.def?.text || twin.sentences[0]?.text; if (t && t !== a.def?.text) out.push({ a, b: twin, course: c, text: t, w: 3 }); continue; }
      // Une notion de l'autre cours s'explique avec celle-ci : seuls les mots assez précis comptent.
      const ks = a.k.split(' '); if (ks.length < 2 && ks[0].length < 6) continue;
      const user = c.analysis.notions.find(n => n.def && (s => ks.every(k => s.has(k)))(new Set(stems(n.def.text)))); if (user) out.push({ a, b: user, course: c, text: user.def.text, w: 1 });
    }
  }
  const seen = new Set(), other = b => (b.course.subject || '') !== (course.subject || '') ? 1 : 0;
  return out.sort((x, y) => y.w + other(y) - x.w - other(x)).filter(b => !seen.has(b.a.id + b.course.id) && seen.add(b.a.id + b.course.id));
}
