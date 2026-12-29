// Deux écrans ne doivent pas se partager un nom de classe sans le savoir : l'un abîmerait l'autre.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFile, readdir } from 'node:fs/promises';
const KNOWN = new Set(['.nbv', '.pager', '.blk', '.opening']); // compléments voulus du même élément
const flat = s => { let out = '', i = 0; s = s.replace(/\/\*[\s\S]*?\*\//g, ''); while (i < s.length) { if (/^@(media|supports|container)/.test(s.slice(i, i + 11))) { let j = s.indexOf('{', i) + 1, n = 1; while (n) n += { '{': 1, '}': -1 }[s[j++]] || 0; i = j; } else out += s[i++]; } return out; };
test('une classe n’est définie qu’une fois', async () => {
  const seen = {}, twice = []; for (const f of ['styles', 'look', 'screens', 'notebook']) for (const [, c] of flat(await readFile(new URL(`../../src/ui/${f}.css`, import.meta.url), 'utf8')).matchAll(/(?:^|\})\s*(\.[\w-]+)(?=\{)/g)) { if (seen[c] && !KNOWN.has(c)) twice.push(c); seen[c] = 1; }
  assert.deepEqual(twice, []);
});
test('une action n’est définie qu’une fois', async () => {
  const seen = {}, twice = []; for (const f of (await readdir(new URL('../../src/ui/', import.meta.url))).filter(f => f.endsWith('.js'))) { const s = await readFile(new URL('../../src/ui/' + f, import.meta.url), 'utf8'), names = new Set([...s.matchAll(/\bactions(?:\.([a-z]\w*)|\['([\w-]+)'\]) = /g)].map(m => m[1] || m[2]));
    for (const [, body] of s.matchAll(/Object\.assign\(actions, \{([\s\S]*?)\n\}\);/g)) for (const m of body.matchAll(/^  (?:'([\w-]+)'|(\w+))(?:: |\()/gm)) names.add(m[1] || m[2]); for (const n of names) { if (seen[n]) twice.push(`${n} : ${seen[n]}, ${f}`); seen[n] = f; } }
  assert.deepEqual(twice, []); assert.ok(Object.keys(seen).length > 150, 'les actions sont bien lues');
});
