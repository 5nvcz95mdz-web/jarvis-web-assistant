// Schémas dessinés à partir de l'analyse : carte du cours et relations entre notions.
import { html, raw, esc } from '../ui/dom.js';
import { cut } from '../core/text.js';
const wrap = (t, n) => { const o = ['']; for (const w of t.split(' ')) (o.at(-1) + ' ' + w).trim().length > n ? o.push(w) : o[o.length - 1] = (o.at(-1) + ' ' + w).trim(); if (o.length > 2) { o.length = 2; o[1] = cut(o[1] + ' …', n); } return o.filter(Boolean); };
const txt = (x, y, lines, cls, anchor = 'start') => `<text class="${cls}" text-anchor="${anchor}">${lines.map((l, i) => `<tspan x="${x}" y="${y + (i - (lines.length - 1) / 2) * 18 + 5}">${esc(l)}</tspan>`).join('')}</text>`;
export function mindmap(course, status, hide = false) {
  const a = course.analysis, ch = a.chapters.filter(c => c.notionIds.length); let y = 14, out = '', links = ''; const H = 46, mid = [];
  for (const c of ch) { const y0 = y; for (const id of c.notionIds) { const n = a.notions.find(n => n.id === id), cy = y + H / 2; out += `<g class="mm ${status(n)}" data-act="open-notion" data-id="${n.id}" tabindex="0" role="button" aria-label="${esc(n.title)}"><rect x="500" y="${y + 3}" width="250" height="${H - 8}" rx="8"/>${txt(514, cy - 1, hide ? ['?'] : wrap(n.title, 30), 'mt')}</g>`; c._ys = [...(c._ys || []), cy]; y += H; } const cy = (y0 + y) / 2; mid.push(cy); for (const q of c._ys) links += `<path d="M432 ${cy}C466 ${cy} 466 ${q} 500 ${q}"/>`; delete c._ys; out += `<g class="mc"><rect x="232" y="${cy - 24}" width="200" height="48" rx="10"/>${txt(332, cy, wrap(c.title, 24), 'ct', 'middle')}</g>`; y += 16; }
  const cy = y / 2 - 4; for (const m of mid) links += `<path d="M176 ${cy}C206 ${cy} 204 ${m} 232 ${m}"/>`;
  return raw(`<div class="scroll"><svg class="map" viewBox="0 0 764 ${y}" width="764" height="${y}" role="group" aria-label="Carte du cours ${esc(course.title)}"><g class="ln">${links}</g><rect class="root" x="8" y="${cy - 32}" width="168" height="64" rx="14"/>${txt(92, cy, wrap(course.title, 18), 'rt', 'middle')}${out}</svg></div>`);
}
export const relations = course => { const f = id => course.analysis.notions.find(n => n.id === id); return course.analysis.relations.map(r => html`<li class="rel"><b>${f(r.a).title}</b><span>${r.verb}</span><b>${f(r.b).title}</b></li>`); };
