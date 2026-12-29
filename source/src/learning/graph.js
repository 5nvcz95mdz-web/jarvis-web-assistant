// Disposition d'un réseau de notions. Calcul pur et toujours identique pour les mêmes notions : une étoile ne change pas de place d'un jour à l'autre, on finit par savoir où elle est.
export const seed = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rnd = n => { let a = n || 1; return () => { a |= 0; a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
// Rend les positions entre 0 et 1. « ratio » est la largeur divisée par la hauteur de la zone à remplir.
export function place(ids, edges, { ratio = 1, rounds } = {}) {
  const n = ids.length, out = new Map(); if (!n) return out; if (n === 1) return out.set(ids[0], [.5, .5]);
  const at = new Map(ids.map((id, i) => [id, i])), L = edges.map(([a, b]) => [at.get(a), at.get(b)]).filter(([a, b]) => a != null && b != null && a !== b), deg = ids.map(() => 0); for (const [a, b] of L) { deg[a]++; deg[b]++; }
  // Départ : les notions les plus reliées au centre, les autres en spirale autour.
  const order = ids.map((_, i) => i).sort((a, b) => deg[b] - deg[a] || seed(ids[a]) - seed(ids[b])), X = Array(n), Y = Array(n), r = rnd(seed(ids.join())); order.forEach((i, k) => { const a = k * 2.39996 + r() * .5, d = Math.sqrt((k + .4) / n); X[i] = Math.cos(a) * d * ratio; Y[i] = Math.sin(a) * d; });
  const T = rounds || Math.round(Math.min(160, 9000 / n)), ideal = 1.25 * Math.sqrt(ratio / n);
  for (let t = 0; t < T; t++) {
    const heat = .16 * (1 - t / T) ** 1.4 + .002, fx = Array(n).fill(0), fy = Array(n).fill(0);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { let dx = X[i] - X[j], dy = Y[i] - Y[j], q = dx * dx + dy * dy; if (q < 1e-6) { dx = .001 * (i - j); dy = .001; q = 2e-6; } const k = ideal * ideal / q; fx[i] += dx * k; fy[i] += dy * k; fx[j] -= dx * k; fy[j] -= dy * k; }
    for (const [a, b] of L) { const dx = X[a] - X[b], dy = Y[a] - Y[b], d = Math.hypot(dx, dy) || .001, k = d / ideal * .55 / (1 + Math.max(0, Math.min(deg[a], deg[b]) - 3) * .25); fx[a] -= dx * k; fy[a] -= dy * k; fx[b] += dx * k; fy[b] += dy * k; }
    for (let i = 0; i < n; i++) { fx[i] -= X[i] * .9 / ratio; fy[i] -= Y[i] * .9 * ratio; const f = Math.hypot(fx[i], fy[i]) || 1, m = Math.min(f, heat); X[i] += fx[i] / f * m; Y[i] += fy[i] / f * m; }
  }
  const x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), sx = x1 - x0 || 1, sy = y1 - y0 || 1; ids.forEach((id, i) => out.set(id, [x1 - x0 < 1e-6 ? .5 : (X[i] - x0) / sx, y1 - y0 < 1e-6 ? .5 : (Y[i] - y0) / sy])); return out;
}
// Les liens d'un cours, une fois chacun : ce sur quoi une notion s'appuie d'abord, puis les liens écrits dans le cours.
export function links(course) {
  const out = [], seen = new Set(), add = (a, b, k, o = {}) => { const key = a < b ? a + b : b + a; if (a === b || seen.has(key)) return; seen.add(key); out.push({ a, b, k, ...o }); };
  for (const n of course.analysis.notions) for (const p of n.prereq) add(p, n.id, 'base');
  for (const r of course.analysis.relations) add(r.a, r.b, 'lien', { verb: r.verb });
  for (const n of course.analysis.notions) for (const p of n.related) add(n.id, p, 'lien');
  return out;
}
