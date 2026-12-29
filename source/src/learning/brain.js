// La carte des connaissances : toutes les notions, ce qui les relie, où l'élève en est, et ce qu'on peut en conclure honnêtement.
// Rien n'est supposé : un lien vient d'une phrase du cours, un état vient des réponses. Une seule bonne réponse ne prouve rien, et c'est écrit.
import { links, place } from './graph.js'; import { bridges } from './bridges.js'; import { isNew } from '../planning/memory.js'; import { DAY } from '../core/util.js';
const WEAK = new Set(['fragile', 'nouvelle']), days = ms => Math.max(1, Math.round(ms / DAY));
export function brain({ courses, info, cards = [], evidence = [], now = Date.now() }) {
  const cs = courses.filter(c => c.kind !== 'lecture' && c.analysis?.notions.length), nodes = [], edges = [], by = new Map(), due = new Map(), tries = new Map();
  for (const k of cards) if (!isNew(k) && !k.suspended) due.set(k.notionId, Math.min(due.get(k.notionId) ?? Infinity, k.fsrs.due));
  for (const e of evidence) { const t = tries.get(e.notionId) || { ok: 0, later: 0, bad: 0, mix: {} }; if (e.ok >= 1) { t.ok++; if (e.gap >= .75 * DAY && !e.hints && e.dim !== 'reconnaissance') t.later++; } if (e.ok < .5) t.bad++; if (e.cause === 'confusion' && e.with) t.mix[e.with] = (t.mix[e.with] || 0) + 1; tries.set(e.notionId, t); }
  for (const c of cs) for (const n of c.analysis.notions) { const m = info(n), x = { id: n.id, n, c, m, st: m.status, title: n.title, main: !!n.main, due: due.get(n.id) ?? null, t: tries.get(n.id) || { ok: 0, later: 0, bad: 0, mix: {} }, base: [], serves: [], near: [], far: [] }; nodes.push(x); by.set(n.id, x); }
  for (const c of cs) for (const l of links(c)) { const a = by.get(l.a), b = by.get(l.b); if (!a || !b) continue; edges.push({ ...l, a, b }); if (l.k === 'base') { b.base.push(a); a.serves.push(b); } else { a.near.push({ x: b, verb: l.verb, dir: 1 }); b.near.push({ x: a, verb: l.verb, dir: -1 }); } }
  // Les ponts entre deux cours : chacun une fois, trois au plus par notion.
  const seen = new Set(); if (cs.length > 1) for (const c of cs) for (const p of bridges(c, cs).slice(0, 40)) { const a = by.get(p.a.id), b = by.get(p.b.id), key = [p.a.id, p.b.id].sort().join(); if (!a || !b || seen.has(key) || a.far.length > 2 || b.far.length > 2) continue; seen.add(key); edges.push({ k: 'pont', a, b, text: p.text }); a.far.push({ x: b, text: p.text }); b.far.push({ x: a, text: p.text }); }
  const G = { nodes, edges, by, courses: cs, now }; G.count = st => nodes.filter(x => x.st === st).length; G.due = nodes.filter(x => x.due != null && x.due <= now); return G;
}
// Pourquoi cet état : la phrase que l'élève lit.
export function why(x, now = Date.now()) {
  const { m, t } = x, n = m.n, s = k => k > 1 ? 's' : '';
  if (m.said === 'su') return 'Tu as dit que tu la savais. Une bonne réponse le confirmera.'; if (m.said === 'revoir') return 'Tu as demandé à la revoir.'; if (!n) return 'Tu ne l’as pas encore travaillée.';
  if (n === 1) return `${t.ok ? 'Une bonne réponse' : 'Une seule réponse'} pour l’instant : trop tôt pour conclure.`;
  if (x.st === 'maitrisee') return `${t.later} bonne${s(t.later)} réponse${s(t.later)} au moins un jour après l’avoir apprise.`;
  if (x.st === 'oubliee') return m.last && now - m.last > 6 * DAY ? `Tu l’as sue, mais tu ne l’as pas revue depuis ${days(now - m.last)} jours.` : 'Tu l’as sue, puis tu as hésité ou tu t’es trompé la dernière fois.';
  if (x.st === 'fragile') return m.recurring ? `${t.bad} réponse${s(t.bad)} fausse${s(t.bad)}, dont plusieurs récentes. On change de méthode.` : 'Les réponses sont encore trop hésitantes.';
  return m.delayed == null ? `${t.ok} bonne${s(t.ok)} réponse${s(t.ok)} le jour même. Il en faut une autre plus tard pour dire que c’est retenu.` : 'En bon chemin : encore une ou deux réussites espacées.';
}
// Les bases qui manquent : une notion déjà travaillée qui résiste, et sur laquelle s'appuie une autre jamais vue ou fragile.
export function holes(G) {
  const out = new Map(); for (const x of G.nodes) if (x.m.n && ['fragile', 'encours', 'oubliee'].includes(x.st)) for (const a of x.base) if (WEAK.has(a.st)) { const o = out.get(a.id) || { x: a, blocks: [] }; o.blocks.push(x); out.set(a.id, o); }
  return [...out.values()].sort((a, b) => b.blocks.length - a.blocks.length || a.x.m.score - b.x.m.score);
}
// Deux notions prises l'une pour l'autre au moins deux fois.
export function mixes(G) { const seen = new Set(), out = []; for (const x of G.nodes) for (const [id, n] of Object.entries(x.t.mix)) { const y = G.by.get(id), k = [x.id, id].sort().join(); if (!y || seen.has(k)) continue; const all = n + (y.t.mix[x.id] || 0); if (all > 1) { seen.add(k); out.push({ a: x, b: y, n: all }); } } return out.sort((a, b) => b.n - a.n); }
// La clé : la notion à découvrir ou fragile qui en débloque le plus.
export const keystone = G => G.nodes.filter(x => WEAK.has(x.st) && x.serves.length > 1 && !x.base.some(b => WEAK.has(b.st))).sort((a, b) => b.serves.length - a.serves.length)[0] || null;
// Le parcours conseillé vers une notion : d'abord ses bases non acquises, de la plus simple à la plus avancée. Un cercle dans le cours ne fait pas tourner en rond.
export function pathTo(x) { const out = [], seen = new Set(), go = n => { if (seen.has(n.id)) return; seen.add(n.id); for (const b of n.base) if (WEAK.has(b.st)) go(b); out.push(n); }; go(x); return out.slice(-6); }
// Chaque cours est une constellation. Les constellations se rangent côte à côte, plus ou moins grandes selon le nombre de notions, les cours reliés par des ponts se rapprochent.
export function sky(G, ratio = 1.5) {
  const cs = G.courses, R = new Map(cs.map(c => [c.id, 34 + 27 * Math.sqrt(c.analysis.notions.length)])), P = new Map(); cs.forEach((c, i) => { const a = i * 2.4, d = i ? 150 * Math.sqrt(i) : 0; P.set(c.id, [Math.cos(a) * d * ratio, Math.sin(a) * d]); });
  const pairs = new Map(); for (const e of G.edges) if (e.k === 'pont') { const k = [e.a.c.id, e.b.c.id].sort().join('|'); pairs.set(k, (pairs.get(k) || 0) + 1); }
  for (let t = 0; t < 220; t++) { for (const a of cs) { const p = P.get(a.id); p[0] -= p[0] * .012 / ratio; p[1] -= p[1] * .012 * ratio; } for (const k of pairs.keys()) { const [a, b] = k.split('|').map(i => P.get(i)); if (!a || !b) continue; const dx = b[0] - a[0], dy = b[1] - a[1]; a[0] += dx * .008; a[1] += dy * .008; b[0] -= dx * .008; b[1] -= dy * .008; }
    for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) { const a = P.get(cs[i].id), b = P.get(cs[j].id), dx = b[0] - a[0] || .1, dy = b[1] - a[1] || .1, d = Math.hypot(dx, dy), need = (R.get(cs[i].id) + R.get(cs[j].id)) * 1.12 + 26; if (d < need) { const k = (need - d) / d / 2; a[0] -= dx * k; a[1] -= dy * k; b[0] += dx * k; b[1] += dy * k; } } }
  const zones = []; for (const c of cs) { const ids = c.analysis.notions.map(n => n.id), [x0, y0] = P.get(c.id), r = R.get(c.id), pos = place(ids, links(c).map(l => [l.a, l.b])); for (const [id, [x, y]] of pos) { const n = G.by.get(id), k = r * 1.62; n.x = x0 + (x - .5) * k; n.y = y0 + (y - .5) * k; } zones.push({ c, x: x0, y: y0, r }); }
  const xs = zones.flatMap(z => [z.x - z.r, z.x + z.r]), ys = zones.flatMap(z => [z.y - z.r - 14, z.y + z.r]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; return { zones, box };
}
