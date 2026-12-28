// Tous les tests navigateur. Usage : node tests/e2e/run.mjs [fichier…], par exemple « node tests/e2e/run.mjs cahiers ».
// Chaque fichier tourne dans son propre navigateur, trois à la fois. Un scénario seul : « node tests/e2e/cahiers.mjs stylet ».
import { spawn } from 'node:child_process'; import path from 'node:path'; import './preparer.mjs';
const D = import.meta.dirname, want = process.argv.slice(2), jobs = ['cahiers', 'documents', 'fichiers', 'application', 'ecrans', 'cours', 'voix', 'studio', 'son', 'schemas', 'annales', 'nouveautes', 'hasard'].filter(f => !want.length || want.includes(f)); let ko = 0, n = 0;
const one = f => new Promise(ok => { let out = ''; const c = spawn(process.execPath, [path.join(D, f + '.mjs')]); c.stdout.on('data', d => out += d); c.stderr.on('data', d => out += d); c.on('close', code => { if (code) ko++; n += (out.match(/^OK /gm) || []).length; console.log(`\n== ${f}\n${out.trimEnd()}`); ok(); }); });
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await one(jobs.shift()); })); console.log(`\n${n} scénarios réussis${ko ? `, ${ko} fichier(s) avec un échec` : ', aucun échec'}`); process.exit(ko ? 1 : 0);
