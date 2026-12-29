// Lit textes.tsv : une ligne par texte, « français, anglais, espagnol, arabe », séparés par des tabulations.
// Deux raccourcis pour les pluriels : « +card+cards » (un, plusieurs) et « ~un~deux~peu~beaucoup » pour l'arabe, dont le nom change après 1, 2, 3 à 10 et 11 à 99.
const value = v => {
  if (/^\+[^+]+\+[^+]+$/.test(v)) { const [, one, other] = v.split('+'); return { one: '{} ' + one, other: '{} ' + other }; }
  if (/^~[^~]+~[^~]+~[^~]+~[^~]+$/.test(v)) { const [, one, two, few, many] = v.split('~'); return { one, two, few: '{} ' + few, many: '{} ' + many, other: '{} ' + many }; }
  return v;
};
export function tables(tsv) {
  const out = { en: {}, es: {}, ar: {} };
  for (const l of tsv.split('\n')) { if (!l.trim() || l.startsWith('#')) continue; const [fr, en, es, ar] = l.split('\t'); if (!fr || !en || !es || !ar) throw new Error('Traduction incomplète : ' + l.slice(0, 80)); out.en[fr] = value(en); out.es[fr] = value(es); out.ar[fr] = value(ar); }
  return out;
}
