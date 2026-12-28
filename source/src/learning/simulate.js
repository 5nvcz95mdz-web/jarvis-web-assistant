// Une formule du cours devient une expérience : on fait varier une valeur et on voit l'effet. Le calcul est lu par un petit analyseur, jamais exécuté comme du code.
const OPS = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 4 }, FN = { racine: Math.sqrt, sqrt: Math.sqrt, sin: x => Math.sin(x), cos: x => Math.cos(x), ln: Math.log, log: Math.log10, exp: Math.exp };
const SUP = { '²': 2, '³': 3, '⁴': 4 };
export function parse(text) {
  const m = String(text).replace(/[−–]/g, '-').match(/^\s*([^=]{1,40}?)\s*=\s*([^=]{1,80}?)\s*[.;]?\s*$/); if (!m || /[<>≤≥≈≠|{}[\]]/.test(m[2])) return null;
  const name = m[1].trim(), src = m[2].replace(/[×·∙⋅]|\*/g, '*').replace(/[÷:]/g, '/').replace(/√/g, ' racine '), toks = [], re = /\s*(?:(\d+(?:[.,]\d+)?)|([A-Za-zÀ-ÿΔΑ-Ωα-ωπ][\wÀ-ÿ₀-₉'’]*(?:\s(?!racine)[a-zà-ÿ][\wÀ-ÿ'’]*)*)|([+\-*/^()])|([²³⁴]))/y; let i = 0, t;
  while (i < src.length) { if (/^\s*$/.test(src.slice(i))) break; re.lastIndex = i; t = re.exec(src); if (!t) return null; i = re.lastIndex; if (t[1]) toks.push({ n: +t[1].replace(',', '.') }); else if (t[2]) toks.push(t[2].toLowerCase() in FN ? { f: t[2].toLowerCase() } : t[2] === 'π' ? { n: Math.PI } : { v: t[2].trim() }); else if (t[3]) toks.push({ o: t[3] }); else toks.push({ o: '^' }, { n: SUP[t[4]] }); }
  // Un nombre ou une parenthèse collés à une lettre se multiplient : 2πr, 3(x + 1).
  const l = []; toks.forEach((x, k) => { const p = toks[k - 1]; if (p && (p.n != null || p.v || p.o === ')') && (x.n != null || x.v || x.f || x.o === '(')) l.push({ o: '*' }); l.push(x); });
  let k = 0; const vars = [], expr = (min = 0) => { let x = l[k++], a; if (!x) throw 0; if (x.o === '-') a = { op: 'neg', a: expr(3) }; else if (x.o === '(') { a = expr(); if (l[k++]?.o !== ')') throw 0; } else if (x.f) a = { fn: x.f, a: expr(4) }; else if (x.n != null) a = { n: x.n }; else if (x.v) { if (!vars.includes(x.v)) vars.push(x.v); a = { v: x.v }; } else throw 0; for (;;) { const o = l[k]; if (!o?.o || !(o.o in OPS) || OPS[o.o] < min) return a; k++; a = { op: o.o, a, b: expr(OPS[o.o] + (o.o === '^' ? 0 : 1)) }; } };
  let tree; try { tree = expr(); if (k < l.length) return null; } catch { return null; }
  if (!vars.length || vars.length > 6 || vars.some(v => v.length > 40 || v.split(' ').length > 4) || vars.includes(name)) return null; return { name, vars, tree };
}
export function compute(t, x) {
  if (t.n != null) return t.n; if (t.v) return x[t.v]; if (t.fn) return FN[t.fn](compute(t.a, x)); const a = compute(t.a, x); if (t.op === 'neg') return -a; const b = compute(t.b, x);
  return t.op === '+' ? a + b : t.op === '-' ? a - b : t.op === '*' ? a * b : t.op === '/' ? a / b : a ** b;
}
// Quand une valeur augmente, le résultat monte, descend ou ne bouge pas ? Mesuré autour des valeurs choisies.
export function trend(f, x, v) { const y0 = compute(f.tree, x), y2 = compute(f.tree, { ...x, [v]: x[v] * 2 }); if (!isFinite(y0) || !isFinite(y2)) return null; const r = y0 ? y2 / y0 : null, same = Math.abs(y2 - y0) < 1e-9; return { dir: same ? 0 : Math.sign(y2 - y0), ratio: r }; }
export const show = n => !isFinite(n) ? 'impossible' : (Math.abs(n) >= 1e6 || n && Math.abs(n) < .001 ? n.toExponential(2).replace('e', ' × 10^').replace('+', '') : String(+n.toPrecision(4))).replace('.', ',');
