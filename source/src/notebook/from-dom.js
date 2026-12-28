// Une création de l'application (synthèse, fiche, réponse) devient le document d'une page au clavier : titres, listes, tableaux, passages cités.
// L'élève peut ensuite tout changer. Les boutons et les liens de l'écran ne sont pas repris ; le nom du passage d'origine, si.
const tag = e => e.nodeType === 1 ? e.tagName : '', text = t => ({ type: 'text', text: t });
const skip = e => /^(BUTTON|SCRIPT|STYLE|FOOTER|SVG|svg)$/.test(tag(e)) || e.hidden || e.classList?.contains('btn');
function inline(el, marks = []) {
  const out = []; for (const n of el.childNodes) {
    if (n.nodeType === 3) { const t = n.data.replace(/\s+/g, ' '); if (t) out.push({ ...text(t), ...(marks.length && { marks }) }); }
    else if (skip(n)) continue; else if (n.classList?.contains('src')) { const t = n.textContent.trim(); if (t && t !== 'Passage') out.push({ ...text(` (${t})`), marks: [{ type: 'italic' }] }); }
    else out.push(...inline(n, tag(n) === 'B' || tag(n) === 'STRONG' ? [...marks, { type: 'bold' }] : marks));
  }
  return out;
}
const trim = l => { l = l.filter(x => x.text); while (l.length && !(l[0].text = l[0].text.trimStart())) l.shift(); while (l.length && !(l.at(-1).text = l.at(-1).text.trimEnd())) l.pop(); return l; };
const para = el => { const c = trim(inline(el)); return c.length ? { type: 'paragraph', content: c } : null; };
const cell = (x, head) => ({ type: head ? 'tableHeader' : 'tableCell', content: [para(x) || { type: 'paragraph' }] });
export function toDoc(title, ...roots) {
  const out = [{ type: 'heading', attrs: { level: 1 }, content: [text(title)] }]; const walk = el => {
    if (skip(el)) return; const t = tag(el);
    if (/^H[1-6]$/.test(t)) { const c = trim(inline(el)).map(({ marks, ...x }) => x); if (c.length) out.push({ type: 'heading', attrs: { level: Math.min(3, +t[1]) }, content: c }); }
    else if (t === 'UL' || t === 'OL') { const l = [...el.children].filter(x => tag(x) === 'LI').map(para).filter(Boolean).map(p => ({ type: 'listItem', content: [p] })); if (l.length) out.push({ type: t === 'OL' ? 'orderedList' : 'bulletList', content: l }); }
    else if (t === 'TABLE') { const rows = [...el.rows].map(r => ({ type: 'tableRow', content: [...r.cells].map(c => cell(c, tag(c) === 'TH')) })); if (rows.length) out.push({ type: 'table', content: rows }); }
    else if (t === 'DL') for (const d of el.querySelectorAll('dt')) { const a = trim(inline(d)).map(x => ({ ...x, marks: [{ type: 'bold' }] })), b = trim(inline(d.nextElementSibling || d)); out.push({ type: 'paragraph', content: [...a, text(' : '), ...b] }); }
    else if (t === 'P' || el.classList?.contains('src') || ![...el.children].some(x => /^(P|DIV|H\d|UL|OL|DL|TABLE|SECTION|ARTICLE|B)$/.test(tag(x)))) { if (tag(el) === 'A') { const s = el.textContent.trim(), last = out.at(-1); if (s && s !== 'Passage' && last?.type === 'paragraph') last.content.push({ ...text(` (${s})`), marks: [{ type: 'italic' }] }); return; } const p = para(el); if (p) out.push(p); }
    else for (const x of el.children) tag(x) === 'B' ? out.push({ type: 'paragraph', content: [{ ...text(x.textContent.trim()), marks: [{ type: 'bold' }] }] }) : walk(x);
  };
  roots.forEach(walk); return { type: 'doc', content: out };
}
