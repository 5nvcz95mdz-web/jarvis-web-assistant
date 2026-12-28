// Propose les tests à relancer selon les fichiers modifiés. À lancer depuis source/. Option : --tout.
import { execFileSync } from 'node:child_process';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).split('\n').filter(Boolean);
const top = git('rev-parse', '--show-toplevel')[0], files = process.argv.includes('--tout') ? ['source/build/build.mjs'] : [...new Set([...git('-C', top, 'diff', '--name-only', 'HEAD'), ...git('-C', top, 'ls-files', '--others', '--exclude-standard')])].filter(f => f.startsWith('source/'));
const ALL = ['cahiers', 'documents', 'application', 'ecrans', 'cours', 'son', 'schemas', 'annales', 'hasard'];
const RULES = [ // premier motif trouvé pour chaque fichier ; plusieurs suites possibles
  [/(build\/|index\.html|core\/(db|store|util)|ui\/(app|dom|registry|overlay)\.js|main\.js|package)/, ALL],
  [/\.css$/, ['ecrans', 'cahiers', 'hasard']],
  [/notebook\/recorder|ui\/recording/, ['son', 'cahiers']],
  [/notebook\/|ui\/notebook/, ['cahiers', 'documents', 'son', 'schemas', 'hasard']],
  [/plates/, ['schemas', 'annales', 'cours', 'hasard']],
  [/annals|exam/, ['annales', 'cours', 'hasard']],
  [/ai\/|ui\/teacher|privacy\//, ['cours', 'documents', 'application']],
  [/core\/backup|pwa\/|ui\/(install|settings)/, ['application', 'ecrans']],
  [/organize\/|ui\/(agenda|focus|home|palette)/, ['application', 'ecrans', 'hasard']],
  [/document\//, ['cours', 'documents', 'schemas', 'annales']],
  [/pedagogy\/|planning\/|learning\/|ui\//, ['cours', 'ecrans', 'hasard']],
];
const out = new Map(); let unit = false;
for (const f of files) { const t = f.match(/^source\/tests\/e2e\/(\w+)\.mjs$/)?.[1]; if (f.includes('tests/unit/')) unit = true; if (t) for (const s of ALL.includes(t) ? [t] : t === 'kit' ? ALL : []) out.set(s, [...(out.get(s) || []), f]); if (!f.startsWith('source/src/') && !f.startsWith('source/build/') && !/package/.test(f)) continue; unit = true; for (const s of RULES.find(r => r[0].test(f))?.[1] || ALL) out.set(s, [...(out.get(s) || []), f]); }
if (!out.size && !unit) console.log('Rien à relancer : aucun fichier de code modifié.');
else { console.log('npm run build'); if (unit) console.log('npm test'); for (const s of ALL) if (out.has(s)) console.log(`node tests/e2e/${s}.mjs   # ${[...new Set(out.get(s))].map(f => f.split('/').pop()).slice(0, 4).join(', ')}${out.get(s).length > 4 ? '…' : ''}`); }
