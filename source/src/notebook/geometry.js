// Géométrie des tracés. Un tracé garde ses points à plat [x, y, pression, …] en dixièmes d'unité de page (page A4 = 1000 unités de large).
export const Q = 10;
export const pointsOf = s => { const o = []; for (let i = 0; i < s.p.length; i += 3) o.push([s.p[i] / Q, s.p[i + 1] / Q, s.p[i + 2] / 100]); return o; };
export const pack = pts => { const o = []; for (const [x, y, p = .5] of pts) o.push(Math.round(x * Q), Math.round(y * Q), Math.round(p * 100)); return o; };
export const bboxOf = pts => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const [x, y] of pts) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > d) d = y; } return { x: a, y: b, w: c - a, h: d - b }; };
export const union = boxes => boxes.length ? bboxOf(boxes.flatMap(b => [[b.x, b.y], [b.x + b.w, b.y + b.h]])) : null;
export const grow = (b, m) => ({ x: b.x - m, y: b.y - m, w: b.w + 2 * m, h: b.h + 2 * m });
export const meets = (a, b) => a.x <= b.x + b.w && b.x <= a.x + a.w && a.y <= b.y + b.h && b.y <= a.y + a.h;
export const inBox = (b, x, y) => x >= b.x && y >= b.y && x <= b.x + b.w && y <= b.y + b.h;
export function distToSegment(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); }
const cross = (ax, ay, bx, by, cx, cy) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
export function segmentsDistance(a, b, c, d) {
  const o1 = cross(...a, ...b, ...c), o2 = cross(...a, ...b, ...d), o3 = cross(...c, ...d, ...a), o4 = cross(...c, ...d, ...b); if (o1 * o2 < 0 && o3 * o4 < 0) return 0;
  return Math.min(distToSegment(...a, ...c, ...d), distToSegment(...b, ...c, ...d), distToSegment(...c, ...a, ...b), distToSegment(...d, ...a, ...b));
}
const pairs = (pts, close) => { const o = []; for (let i = 1; i < pts.length; i++) o.push([pts[i - 1], pts[i]]); if (close && pts.length > 2) o.push([pts.at(-1), pts[0]]); return o.length ? o : [[pts[0], pts[0]]]; };
export const hits = (pts, from, to, radius, close = false) => pairs(pts, close).some(([a, b]) => segmentsDistance([a[0], a[1]], [b[0], b[1]], from, to) <= radius);
export function inPolygon(poly, x, y) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }

// Gomme précise : renvoie les morceaux restants, ou null si le tracé n'est pas touché.
export function cut(pts, from, to, radius, close = false) {
  if (!hits(pts, from, to, radius, close)) return null; const dense = [], step = Math.max(1, radius / 3);
  for (const [a, b] of pairs(pts, close)) { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let i = 0; i < n; i++) { const t = i / n; dense.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (a[2] ?? .5) + ((b[2] ?? .5) - (a[2] ?? .5)) * t]); } }
  if (!close) dense.push(pts.at(-1)); const out = []; let run = [];
  for (const q of dense) if (distToSegment(q[0], q[1], ...from, ...to) > radius) run.push(q); else { if (run.length > 1) out.push(run); run = []; } if (run.length > 1) out.push(run);
  if (close && out.length > 1 && distToSegment(...dense[0].slice(0, 2), ...from, ...to) > radius && distToSegment(...dense.at(-1).slice(0, 2), ...from, ...to) > radius) out[0] = [...out.pop(), ...out[0]];
  return out;
}
export function simplify(pts, eps) {
  if (pts.length < 3) return pts; let far = 0, at = 0; const a = pts[0], b = pts.at(-1);
  for (let i = 1; i < pts.length - 1; i++) { const d = distToSegment(pts[i][0], pts[i][1], a[0], a[1], b[0], b[1]); if (d > far) { far = d; at = i; } }
  return far <= eps ? [a, b] : [...simplify(pts.slice(0, at + 1), eps).slice(0, -1), ...simplify(pts.slice(at), eps)];
}
export const ellipse = (cx, cy, rx, ry, n = 56) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos(i / n * 2 * Math.PI), cy + ry * Math.sin(i / n * 2 * Math.PI)]);
export const snapLine = (a, b) => { const ang = Math.abs(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI) % 180; return ang < 4 || ang > 176 ? [a, [b[0], a[1]]] : Math.abs(ang - 90) < 4 ? [a, [a[0], b[1]]] : [a, b]; };
// Un tracé tenu immobile à la fin est redressé en droite, triangle, quadrilatère, ellipse ou angle.
export function recognise(raw) {
  const pts = raw.map(p => [p[0], p[1]]); let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const a = pts[0], z = pts.at(-1), gap = Math.hypot(a[0] - z[0], a[1] - z[1]), box = bboxOf(pts), diag = Math.hypot(box.w, box.h); if (len < 30) return null;
  if (gap / len > .92) return { kind: 'droite', pts: snapLine(a, z), close: false };
  if (gap < .2 * len) {
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2, rx = box.w / 2 || 1, ry = box.h / 2 || 1, off = pts.reduce((s, p) => s + Math.abs(Math.hypot((p[0] - cx) / rx, (p[1] - cy) / ry) - 1), 0) / pts.length;
    // On part du point le plus éloigné du centre : c'est un vrai coin, contrairement au point de départ du geste.
    const s = pts.reduce((m, p, i) => Math.hypot(p[0] - cx, p[1] - cy) > Math.hypot(pts[m][0] - cx, pts[m][1] - cy) ? i : m, 0), ring = [...pts.slice(s), ...pts.slice(0, s), pts[s]], half = ring.reduce((m, p, i) => Math.hypot(p[0] - ring[0][0], p[1] - ring[0][1]) > Math.hypot(ring[m][0] - ring[0][0], ring[m][1] - ring[0][1]) ? i : m, 0);
    const corners = [...simplify(ring.slice(0, half + 1), diag * .09).slice(0, -1), ...simplify(ring.slice(half), diag * .09).slice(0, -1)];
    if (off < .09 || corners.length > 4) return off < .16 ? { kind: 'ellipse', pts: Math.abs(rx - ry) < .12 * Math.max(rx, ry) ? ellipse(cx, cy, (rx + ry) / 2, (rx + ry) / 2) : ellipse(cx, cy, rx, ry), close: true } : null;
    if (corners.length === 3) return { kind: 'triangle', pts: corners, close: true };
    if (corners.length === 4) { const flat = corners.every((p, i) => { const q = corners[(i + 1) % 4], g = Math.abs(Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI) % 90; return Math.min(g, 90 - g) < 14; }); return { kind: flat ? 'rectangle' : 'quadrilatère', pts: flat ? [[box.x, box.y], [box.x + box.w, box.y], [box.x + box.w, box.y + box.h], [box.x, box.y + box.h]] : corners, close: true }; }
    return null;
  }
  const c = simplify(pts, diag * .05); return c.length === 3 ? { kind: 'angle', pts: c, close: false } : null;
}
export const arrow = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], h = Math.min(28, l * .35); return [a, b, [b[0] - h * u[0] + h * .55 * u[1], b[1] - h * u[1] - h * .55 * u[0]], b, [b[0] - h * u[0] - h * .55 * u[1], b[1] - h * u[1] + h * .55 * u[0]]]; };
