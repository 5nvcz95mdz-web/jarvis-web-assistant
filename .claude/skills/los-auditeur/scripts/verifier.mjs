// Contrôle tous les Skills du projet : format, longueurs, chemins cités, chevauchements, registre, essais de déclenchement.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'; import path from 'node:path';
const DIR = path.resolve(import.meta.dirname, '../..'), ROOT = path.resolve(DIR, '../..'), bad = [], warn = [], all = [];
const words = s => new Set(s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z]{5,}/g)?.filter(w => !/^(utiliser|learning|quand|toute|cette|projet|avant|apres|avec|dans|source|ajouter)$/.test(w)));
for (const name of readdirSync(DIR).filter(d => statSync(path.join(DIR, d)).isDirectory())) {
  const f = path.join(DIR, name, 'SKILL.md'); if (!existsSync(f)) { bad.push(`${name} : pas de SKILL.md`); continue; }
  const s = readFileSync(f, 'utf8'), h = s.match(/^---\n([\s\S]*?)\n---\n/); if (!h) { bad.push(`${name} : en-tête absent`); continue; }
  const get = k => h[1].match(new RegExp(`^${k}: *(.+)$`, 'm'))?.[1], d = get('description') || '', body = s.slice(h[0].length), lines = body.split('\n').length;
  if (get('name') !== name) bad.push(`${name} : le nom de l'en-tête est « ${get('name')} »`); if (!/^[a-z0-9-]{1,64}$/.test(name)) bad.push(`${name} : nom invalide`);
  if (d.length < 80) bad.push(`${name} : description trop courte`); if (d.length > 1024) bad.push(`${name} : description de ${d.length} caractères, 1024 au plus`); if (!/utiliser/i.test(d)) bad.push(`${name} : la description ne dit pas quand l'utiliser`);
  if (lines > 120) warn.push(`${name} : ${lines} lignes, viser 120`); if (!/^## (Vérifier|Réussi quand|Contrôle|Contrôler|Avant de publier|Fin de cycle)/m.test(body)) warn.push(`${name} : aucun critère de réussite`);
  for (const [, l] of body.matchAll(/\]\((?!http)([^)#]+)\)/g)) if (!existsSync(path.join(DIR, name, l))) bad.push(`${name} : lien mort ${l}`);
  for (const [, l] of body.matchAll(/`((?:docs|source|\.claude)\/[\w./-]+)`/g)) if (!existsSync(path.join(ROOT, l))) bad.push(`${name} : chemin absent ${l}`);
  all.push({ name, d, w: words(d) });
}
for (const [i, a] of all.entries()) for (const b of all.slice(i + 1)) { const n = [...a.w].filter(x => b.w.has(x)), r = n.length / Math.min(a.w.size, b.w.size); if (r > .34) warn.push(`${a.name} et ${b.name} : descriptions proches (${n.join(', ')})`); }
const reg = path.join(ROOT, 'docs/SKILL_REGISTRY.md'), R = existsSync(reg) ? readFileSync(reg, 'utf8') : ''; for (const a of all) if (!R.includes(a.name)) bad.push(`${a.name} : absent du registre`);
const ev = JSON.parse(readFileSync(path.join(DIR, 'los-auditeur/evals/declenchement.json'), 'utf8')); for (const a of all) if (!ev.some(e => e.attendu === a.name)) bad.push(`${a.name} : aucun essai de déclenchement`); for (const e of ev) if (e.attendu && !all.some(a => a.name === e.attendu)) bad.push(`essai vers un Skill absent : ${e.attendu}`);
console.log(`${all.length} Skills, ${ev.length} essais de déclenchement`); for (const w of warn) console.log('à revoir : ' + w); for (const b of bad) console.log('ERREUR : ' + b); process.exitCode = bad.length ? 1 : 0;
