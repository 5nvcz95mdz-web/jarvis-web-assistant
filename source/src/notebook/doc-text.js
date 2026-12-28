// Texte brut d'une page au clavier (document TipTap), avec une structure que l'analyse de cours sait lire.
const inline = n => (n.content || []).map(c => c.type === 'text' ? c.text : c.type === 'hardBreak' ? '\n' : c.type === 'math' ? c.attrs.tex : '').join('');
export function docText(doc) {
  const out = [];
  const walk = (n, depth = 0, mark = '') => {
    switch (n.type) {
      case 'heading': out.push('', '#'.repeat(Math.min(3, n.attrs?.level || 1)) + ' ' + inline(n), ''); break;
      case 'paragraph': { const t = inline(n); if (t.trim()) out.push(mark + t); if (!mark) out.push(''); break; }
      case 'codeBlock': out.push(inline(n), ''); break;
      case 'mathBlock': out.push(n.attrs.tex, ''); break;
      case 'bulletList': case 'orderedList': case 'taskList': (n.content || []).forEach(li => { (li.content || []).forEach((c, i) => walk(c, depth + 1, i === 0 ? '- ' : '')); }); if (!depth) out.push(''); break;
      case 'table': for (const r of n.content || []) out.push((r.content || []).map(c => (c.content || []).map(inline).join(' ')).join(' | ')); out.push(''); break;
      default: (n.content || []).forEach(c => walk(c, depth, mark));
    }
  };
  if (doc) walk(doc); return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
export const docImages = doc => { const out = []; const walk = n => { if (n.type === 'image' && n.attrs?.file) out.push(n.attrs.file); (n.content || []).forEach(walk); }; if (doc) walk(doc); return out; };
export const wordCount = t => (t.match(/[\p{L}\p{N}]+/gu) || []).length;
