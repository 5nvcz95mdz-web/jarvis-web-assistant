// Le moteur de traduction de l'interface. Le français est écrit dans le code ; une table donne, pour chaque texte français, sa traduction.
// « {} » tient la place d'une valeur : « Ouvrir {} ». Une valeur est traduite à son tour si la table la connaît, sinon elle reste telle quelle : le contenu des cours n'est jamais changé.
const flat = t => String(t).replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ').trim(), esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), first = t => t.match(/^[^\s{]+/)?.[0] || '';
export function translator(table, lang = 'en') {
  const exact = new Map(), starts = new Map(), loose = [], memo = new Map(), rules = new Intl.PluralRules(lang);
  for (const [k, v] of Object.entries(table)) {
    if (!/\{#?\}/.test(k)) { exact.set(k, v); continue; }
    // « {#} » n'accepte qu'un nombre, comme tout texte dont la traduction change selon le nombre : « le point h » n'est pas « 3 h ».
    const parts = k.split(/\{#?\}/), num = [...k.matchAll(/\{(#?)\}/g)].map(m => !!m[1]); if (typeof v === 'object') num[0] = true;
    const rule = { re: new RegExp('^' + parts.map((x, i) => (i ? num[i - 1] ? '(\\d[\\d ,.]*)' : '(.+?)' : '') + esc(x)).join('') + '$', 's'), v, weight: parts.join('').length + num.filter(Boolean).length / 10 }, w = first(k), at = w && !k.startsWith(w + '{') ? w : '';
    if (at) (starts.get(at) || starts.set(at, []).get(at)).push(rule); else loose.push(rule);
  }
  const heavy = (a, b) => b.weight - a.weight; loose.sort(heavy); for (const l of starts.values()) l.sort(heavy);
  // Une traduction qui change selon le nombre est un objet : { one, two, few, many, other }.
  const form = (v, args) => { if (typeof v === 'string') return v; const n = args.map(a => parseFloat(String(a).replace(',', '.'))).find(Number.isFinite); return v[rules.select(n ?? 0)] ?? v.other; };
  const fill = (v, args) => { let i = 0; return v.replace(/\{(\d*)\}/g, (_, n) => args[n === '' ? i++ : n - 1] ?? ''); };
  const one = (t, deep) => {
    if (exact.has(t)) return form(exact.get(t), [t]); if (deep > 4) return null;
    // « cartes de rappel » au milieu d'une phrase est « Cartes de rappel » du menu, sans sa majuscule.
    const up = t[0].toUpperCase() + t.slice(1); if (up !== t && exact.has(up)) { const v = form(exact.get(up), [t]); return v[0].toLowerCase() + v.slice(1); }
    for (const l of [starts.get(first(t)), loose]) for (const r of l || []) { const m = t.match(r.re); if (m) { const args = m.slice(1); return fill(form(r.v, args), args.map(a => find(a, deep + 1) ?? a)); } }
    if (/[^.]\.$/.test(t)) { const r = one(t.slice(0, -1), deep + 1); if (r != null) return r + '.'; }
    return null;
  };
  // Plusieurs phrases collées dans un même texte : chacune est traduite, ou aucune.
  const find = (raw, deep = 0) => {
    const t = flat(raw); if (!t || !/\p{L}/u.test(t)) return null; if (memo.has(t)) return memo.get(t); let r = one(t, deep);
    if (r == null && /[.!?] \S/.test(t)) { const l = t.split(/(?<=[.!?])\s+(?=\S)/), o = l.map(x => one(x, deep)); if (l.length > 1 && o.every(x => x != null)) r = o.join(' '); }
    // Une énumération : chaque partie est traduite, ou aucune.
    if (r == null && t.includes(', ') && t.length < 240) { const l = t.replace(/\.$/, '').split(', '), o = l.map(x => one(x, deep)); if (o.every(x => x != null)) r = o.join(lang === 'ar' ? '، ' : ', ') + (t.endsWith('.') ? '.' : ''); }
    if (memo.size > 6000) memo.clear(); memo.set(t, r); return r;
  };
  return find;
}
