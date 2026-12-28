// Ce que tous les rôles du prof partagent : la forme d'une réponse et la lecture du cours.
import { strip, stems } from '../core/text.js';
export const say = (text, o = {}) => ({ role: 'prof', text, origin: 'cours', sources: [], ...o }), none = text => say(text, { origin: 'absent' });
export const s = (n, w = 's') => n > 1 ? w : '', flat = t => strip(t).replace(/[’']/g, ' ');
export const skip = t => /^(je (ne )?(sais|vois) pas|je passe|passe|jsp|aucune idee|pas de reponse|\?+$)/.test(flat(t));
export const plain = n => n.def?.text || n.sentences[0]?.text || '';
export const passages = c => c.docs.flatMap(d => d.blocks.filter(b => b.type !== 'h').map(b => ({ text: b.text, src: { doc: d.id, block: b.id, page: b.page } })));
export const inText = (c, text) => { const k = new Set(stems(text)); return c.analysis.notions.filter(n => n.k.split(' ').every(x => k.has(x))).sort((a, b) => b.k.length - a.k.length); };
export const dot = t => t.replace(/\s*[.;:,]?\s*$/, m => /[!?…]/.test(t.trim().at(-1)) ? '' : '.');
export const others = (c, n) => c.analysis.notions.filter(x => x.def && x !== n).map(x => ({ id: x.id, title: x.title, text: x.def.text }));
// « Explique pourquoi : Les plantes… » devient une vraie phrase.
export const ask = q => q.replace(/^Explique pourquoi : (\p{Lu})(?=\p{Ll}|['’ ])/u, (_, a) => `Explique pourquoi ${a.toLowerCase()}`);
// Une définition en deux morceaux : ce que c'est, puis ce qui le distingue. Rien n'est réécrit, on coupe seulement.
export function halves(def) { const t = def.trim().replace(/\s*\.$/, ''), m = t.match(/^(.{4,70}?),? (par lequel|par laquelle|qui|que|qu['’]|dont|où|composée?s?|constituée?s?|formée?s?|située?s?|à partir|grâce à|afin de|destinée?s?|permettant) (.{12,})$/i); return m ? [m[1], `${m[2]} ${m[3]}`.replace(/(['’]) /, '$1')] : [t, '']; }
// Les mêmes morceaux avec une étiquette, pour avancer une idée à la fois.
export function ideas(def, many = false) {
  const [is, more] = halves(def); if (!more) return [{ t: 'Ce que c’est', x: dot(is) }]; const by = more.match(/^par (?:lequel|laquelle) (.+)$/i), who = is.match(/^(?:c['’]est )?(une?|le|la) /i)?.[1].toLowerCase(), body = by ? by[1] : who ? more.replace(/^qui (?!se?\b.*\bqui\b)/i, /^(une|la)$/.test(who) ? 'elle ' : 'il ') : more, cut = body.match(/^(.{18,}?) (à partir d[eu]s?|à partir d['’]|grâce (?:à|au|aux)|afin de|pour (?=\p{L}+(?:er|ir|re)\b)) ?(.{4,})$/iu), l = by ? [] : [{ t: 'Ce que c’est', x: dot(is) }];
  l.push({ t: by ? 'Ce qui se passe' : many ? 'Leur particularité' : 'Sa particularité', x: dot(cut ? cut[1] : body) }); if (cut) l.push({ t: /partir/i.test(cut[2]) ? 'Avec quoi' : /gr/i.test(cut[2]) ? 'Grâce à quoi' : 'Pour quoi faire', x: dot(cut[3].replace(/(^|, | et )(?:de |d['’])/g, '$1')) }); return l;
}
