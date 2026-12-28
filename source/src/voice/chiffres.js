// « mille neuf cent quatorze » redevient 1914 : le cours écrit les nombres en chiffres, et la correction les compare.
const U = { zéro: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16 }, D = { vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, septante: 70, huitante: 80, octante: 80, nonante: 90 }, G = { mille: 1e3, million: 1e6, millions: 1e6, milliard: 1e9, milliards: 1e9 };
const is = w => w in U || w in D || w in G || w === 'cent' || w === 'cents';
export function valeur(l) {
  let all = 0, cur = 0; for (const [i, w] of l.entries()) { if (w === 'et') continue; if (w in G) { all += (cur || 1) * G[w]; cur = 0; } else if (/^cents?$/.test(w)) cur = (cur || 1) * 100; else if (/^vingts?$/.test(w) && l[i - 1] === 'quatre') cur = cur - 4 + 80; else cur += U[w] ?? D[w]; } return all + cur;
}
export function chiffres(text) {
  const T = text.split(/(\s+|-|(?=[.,;:!?])|(?<=['’]))/), out = []; for (let i = 0; i < T.length;) {
    const l = [], w = k => (T[k] || '').toLowerCase(); let j = i, end = i; while (j < T.length) { if (is(w(j))) { l.push(w(j)); end = ++j; } else if (l.length && /^(\s+|-)$/.test(T[j]) && (is(w(j + 1)) || w(j + 1) === 'et' && /^(une?|onze)$/.test(w(j + 3)) && l.at(-1) in D)) { j++; if (w(j) === 'et') { l.push('et'); j++; } } else break; }
    // Un petit nombre seul reste en lettres : « deux reins » se lit mieux que « 2 reins ». « un million » reste tel quel.
    const v = l.length ? valeur(l) : 0, unit = l.length && /^\s+$/.test(T[end] || '') && (w(end + 1) === 'virgule' && is(w(end + 3)) || w(end + 1) === 'pour' && /^cents?$/.test(w(end + 3))); if (unit || l.length > 1 && v >= 17 && !(l.length === 2 && l[1] in G && l[1] !== 'mille') || l.length === 1 && v >= 10) { let e = end, s = String(v); if (/^\s+$/.test(T[e] || '') && w(e + 1) === 'virgule' && is(w(e + 3))) { const f = []; let q = e + 3; while (is(w(q))) { f.push(w(q)); q += /^(\s+|-)$/.test(T[q + 1] || '') && is(w(q + 2)) ? 2 : 1; if (!is(w(q))) break; } s += ',' + '0'.repeat(f.filter(x => x === 'zéro').length) + (valeur(f) || ''); e = q; while (e > 0 && /^\s*$/.test(T[e - 1])) e--; } if (/^\s+$/.test(T[e] || '') && w(e + 1) === 'pour' && /^cents?$/.test(w(e + 3))) { s += ' %'; e += 4; } out.push(s); i = e; } else { out.push(T.slice(i, Math.max(end, i + 1)).join('')); i = Math.max(end, i + 1); }
  }
  return out.join('');
}
