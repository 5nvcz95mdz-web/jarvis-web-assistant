// Envoyer un cours à un camarade : un petit fichier de texte, fabriqué ici, que l'élève envoie lui-même. Aucun compte, aucun serveur, aucune liste de contacts.
// Seuls partent le titre, la matière, la classe visée et le texte du cours. Jamais les réponses, les notes, l'agenda, les cahiers, le nom d'un fichier ou la date d'un contrôle.
import { uid } from './util.js'; import { scrub } from './personal.js';
const KIND = 'cours', TYPES = ['h', 'p', 'li', 'table', 'formula'], MAX = { size: 6e6, docs: 60, blocks: 8000, text: 8000 }, BAD = 'Ce fichier n’est pas un cours envoyé depuis Learning OS.';

const each = (blocks, f) => blocks.map(b => ({ ...b, text: f(b.text || ''), ...(b.rows && { rows: b.rows.map(r => r.map(c => f(String(c ?? '')))) }) }));
export function personal(course) { const found = new Set(); for (const d of course.docs) each(d.blocks, t => scrub(t, found)); return [...found]; }

export function pack(course, { mask = true } = {}) {
  const f = mask ? t => scrub(t, new Set()) : t => t, docs = course.docs.map((d, i) => ({ name: course.docs.length > 1 ? `Document ${i + 1}` : 'Cours reçu', blocks: each(d.blocks, f).filter(b => TYPES.includes(b.type)).map(b => ({ type: b.type, text: b.text, ...(b.level && { level: b.level }), ...(b.rows && { rows: b.rows }) })) }));
  return new Blob([JSON.stringify({ app: 'learning-os', kind: KIND, v: 1, title: f(course.title), subject: course.subject || '', level: course.level || null, docs })], { type: 'application/json' });
}
export const isCourse = text => /^\s*\{\s*"app"\s*:\s*"learning-os"\s*,\s*"kind"\s*:\s*"cours"/.test(text);
// Un fichier reçu vient d'ailleurs : rien n'est repris tel quel. On relit chaque champ, on borne les tailles, et l'analyse du cours est refaite sur cet appareil.
export function unpack(text, levels = []) {
  if (text.length > MAX.size) throw new Error('Ce cours est trop gros pour être ouvert.'); let j; try { j = JSON.parse(text); } catch { throw new Error(BAD); } if (j?.app !== 'learning-os' || j.kind !== KIND || !Array.isArray(j.docs)) throw new Error(BAD);
  const s = (x, n = MAX.text) => typeof x === 'string' ? x.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, n) : ''; let left = MAX.blocks;
  const docs = j.docs.slice(0, MAX.docs).map(d => ({ id: uid('d'), name: s(d?.name, 80) || 'Cours reçu', kind: 'text', addedAt: Date.now(), blocks: (Array.isArray(d?.blocks) ? d.blocks : []).slice(0, Math.max(0, left)).filter(b => b && TYPES.includes(b.type)).map(b => { left--; return { id: uid('b'), type: b.type, text: b.type === 'table' ? '' : s(b.text), ...(Number.isInteger(b.level) && b.level > 0 && b.level < 7 && { level: b.level }), ...(b.type === 'table' && { rows: (Array.isArray(b.rows) ? b.rows : []).slice(0, 200).map(r => (Array.isArray(r) ? r : []).slice(0, 20).map(c => s(c, 500))) }) }; }) })).map(d => ({ ...d, blocks: d.blocks.map(b => b.rows ? { ...b, text: b.rows.map(r => r.join(' | ')).join('\n') } : b).filter(b => b.text.trim()) })).filter(d => d.blocks.length);
  if (!docs.length) throw new Error('Ce cours est vide.'); return { title: s(j.title, 120).trim() || 'Cours reçu', subject: s(j.subject, 60).trim(), level: levels.includes(j.level) ? j.level : null, docs };
}
export const wordsIn = docs => docs.reduce((a, d) => a + d.blocks.reduce((x, b) => x + (b.text.match(/\S+/g)?.length || 0), 0), 0);
