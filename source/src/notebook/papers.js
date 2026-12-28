// Papiers. Une seule description sert à l'écran, aux miniatures et au PDF. 210 mm = 1000 unités.
const mm = 1000 / 210, V = '#c9bfe6', V2 = '#e6e0f4', RED = '#ee8da0', G = '#cfd6e4', G2 = '#e7ebf3';
const cache = new Map();
export function paper(kind, w, h) {
  const key = `${kind}|${w}|${h}`; if (cache.has(key)) return cache.get(key);
  const L = [], D = [], T = [], line = (x1, y1, x2, y2, c, t = 1) => L.push([x1, y1, x2, y2, c, t]), rows = (from, step, c, t, x0 = 0, to = h) => { for (let y = from; y < to; y += step) line(x0, y, w, y, c, t); }, cols = (from, step, c, t) => { for (let x = from; x < w; x += step) line(x, 0, x, h, c, t); };
  if (kind === 'seyes') { const top = 26 * mm, m = 26 * mm; for (let i = 0, y = top - 6 * mm; y < h - 8 * mm; y += 2 * mm, i++) if (i % 4 !== 3) line(0, y, w, y, V2, 1); rows(top, 8 * mm, V, 1.4, 0, h - 8 * mm); cols(m + 8 * mm, 8 * mm, V, 1.1); line(m, 0, m, h, RED, 1.8); }
  if (kind === 'ligne') { rows(26 * mm, 8 * mm, G, 1.3, 0, h - 8 * mm); line(26 * mm, 0, 26 * mm, h, RED, 1.6); }
  if (kind === 'petits') { rows(5 * mm, 5 * mm, G, 1); cols(5 * mm, 5 * mm, G, 1); }
  if (kind === 'points') for (let y = 5 * mm; y < h; y += 5 * mm) for (let x = 5 * mm; x < w; x += 5 * mm) D.push([x, y, 1.5, '#b3b9cc']);
  if (kind === 'maths') { for (let i = 1, x = mm; x < w; x += mm, i++) line(x, 0, x, h, i % 10 ? i % 5 ? '#fbe9e3' : '#f5cfc2' : '#eaa892', i % 10 ? .7 : 1.2); for (let i = 1, y = mm; y < h; y += mm, i++) line(0, y, w, y, i % 10 ? i % 5 ? '#fbe9e3' : '#f5cfc2' : '#eaa892', i % 10 ? .7 : 1.2); }
  if (kind === 'cornell') { const x = 62 * mm, top = 26 * mm, foot = h - 52 * mm; rows(top + 8 * mm, 8 * mm, G2, 1.2, x, foot); line(0, top, w, top, V, 1.8); line(x, top, x, foot, V, 1.8); line(0, foot, w, foot, V, 1.8); T.push([18, top + 26, 'Questions et mots clés'], [x + 18, top - 12, 'Notes'], [18, foot + 28, 'Résumé avec mes mots']); }
  const out = { lines: L, dots: D, texts: T }; cache.set(key, out); return out;
}
export function drawPaper(ctx, kind, w, h) {
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); const p = paper(kind, w, h), by = new Map();
  for (const l of p.lines) { const k = l[4] + '|' + l[5]; if (!by.has(k)) by.set(k, []); by.get(k).push(l); }
  for (const [k, ls] of by) { const [c, t] = k.split('|'); ctx.strokeStyle = c; ctx.lineWidth = +t; ctx.beginPath(); for (const l of ls) { ctx.moveTo(l[0], l[1]); ctx.lineTo(l[2], l[3]); } ctx.stroke(); }
  if (p.dots.length) { ctx.fillStyle = p.dots[0][3]; ctx.beginPath(); for (const [x, y, r] of p.dots) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7); } ctx.fill(); }
  ctx.fillStyle = '#8c80ad'; ctx.font = '600 17px "Atkinson Hyperlegible Next",sans-serif'; for (const [x, y, t] of p.texts) ctx.fillText(t, x, y);
}
