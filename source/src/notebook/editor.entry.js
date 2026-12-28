// Éditeur de texte riche des pages au clavier. Chargé seulement quand on ouvre une telle page.
import { Editor, Extension, Node, InputRule, mergeAttributes } from '@tiptap/core'; import { Plugin, PluginKey } from '@tiptap/pm/state'; import { Decoration, DecorationSet } from '@tiptap/pm/view'; import StarterKit from '@tiptap/starter-kit';
import { TableKit } from '@tiptap/extension-table'; import { TaskList, TaskItem } from '@tiptap/extension-list'; import { TextStyle, Color } from '@tiptap/extension-text-style';
import Highlight from '@tiptap/extension-highlight'; import TextAlign from '@tiptap/extension-text-align'; import { Placeholder } from '@tiptap/extensions'; import temml from 'temml';

export function renderMath(el, tex, block) { try { temml.render(tex, el, { displayMode: block, throwOnError: true, annotate: true }); el.classList.remove('bad'); el.removeAttribute('title'); return true; } catch (e) { el.textContent = tex || 'formule'; el.classList.add('bad'); el.title = 'Formule illisible : ' + e.message.split('\n')[0]; return false; } }
export const mathML = (tex, block) => temml.renderToString(tex, { displayMode: block, throwOnError: false, xml: true });

const mathNode = (name, block, hooks) => Node.create({
  name, group: block ? 'block' : 'inline', inline: !block, atom: true, selectable: true, draggable: true,
  addAttributes: () => ({ tex: { default: '' } }),
  parseHTML: () => [{ tag: `${block ? 'div' : 'span'}[data-tex]`, getAttrs: e => ({ tex: e.dataset.tex }) }],
  renderHTML: ({ node }) => [block ? 'div' : 'span', { 'data-tex': node.attrs.tex }, node.attrs.tex],
  addNodeView() { return ({ node, getPos, editor }) => { const dom = document.createElement(block ? 'div' : 'span'); dom.className = block ? 'mathblock' : 'math'; dom.setAttribute('role', 'button'); dom.setAttribute('aria-label', 'Formule : ' + node.attrs.tex); renderMath(dom, node.attrs.tex, block);
    dom.addEventListener('click', () => editor.isEditable && hooks.onMath(node.attrs.tex, block, tex => { const at = getPos(); if (at == null) return; editor.chain().focus().command(({ tr }) => { if (tex) tr.setNodeMarkup(at, undefined, { tex }); else tr.delete(at, at + node.nodeSize); return true; }).run(); }));
    return { dom, update: n => { if (n.type.name !== name) return false; node = n; dom.setAttribute('aria-label', 'Formule : ' + n.attrs.tex); renderMath(dom, n.attrs.tex, block); return true; } }; }; },
  addInputRules() { return block ? [] : [new InputRule({ find: /(^|\s)\$([^$\s](?:[^$]*[^$\s])?)\$$/, handler: ({ state, range, match }) => { state.tr.replaceWith(range.from + match[1].length, range.to, this.type.create({ tex: match[2] })); } })]; },
});
const imageNode = hooks => Node.create({
  name: 'image', group: 'block', atom: true, draggable: true, selectable: true,
  addAttributes: () => ({ file: { default: null }, alt: { default: '' }, width: { default: 60 } }),
  parseHTML: () => [{ tag: 'img[data-file]', getAttrs: e => ({ file: e.dataset.file, alt: e.alt, width: +e.dataset.width || 60 }) }],
  renderHTML: ({ node }) => ['img', { 'data-file': node.attrs.file, 'data-width': node.attrs.width, alt: node.attrs.alt }],
  addNodeView() { return ({ node }) => { const dom = document.createElement('figure'), img = document.createElement('img'); dom.className = 'docimg'; dom.append(img); const put = n => { img.alt = n.attrs.alt || ''; dom.style.width = n.attrs.width + '%'; }; put(node); hooks.url(node.attrs.file).then(u => { if (u) img.src = u; else dom.textContent = 'Image absente de cet appareil'; }); return { dom, update: n => { if (n.type.name !== 'image' || n.attrs.file !== node.attrs.file) return false; node = n; put(n); return true; } }; }; },
});
// Pendant un enregistrement, chaque paragraphe retient l'instant où il a été commencé : data-son="enregistrement:secondes".
const HEAR = new PluginKey('ecoute'), WITH = ['paragraph', 'heading', 'codeBlock'], cut = s => { const i = s.lastIndexOf(':'); return [s.slice(0, i), +s.slice(i + 1)]; };
const soundMarks = hooks => Extension.create({
  name: 'son',
  addGlobalAttributes: () => [{ types: WITH, attributes: { son: { default: null, keepOnSplit: false, parseHTML: () => null, renderHTML: a => a.son ? { 'data-son': a.son } : {} } } }],
  addProseMirrorPlugins: () => [new Plugin({
    key: HEAR, state: { init: () => null, apply: (tr, v) => { const m = tr.getMeta(HEAR); return m === undefined ? v : m; } },
    props: { decorations(st) { const h = HEAR.getState(st); if (!h) return null; const l = []; st.doc.descendants((n, at) => { if (!n.attrs.son) return; const [r, a] = cut(n.attrs.son); if (r === h.r && a > h.t) l.push(Decoration.node(at, at + n.nodeSize, { class: 'later' })); }); return DecorationSet.create(st.doc, l); } },
    appendTransaction(trs, _, st) { if (!trs.some(t => t.docChanged)) return null; const s = hooks.stamp?.(), $p = st.selection.$from, n = $p.parent; if (!s || !WITH.includes(n.type.name) || n.attrs.son || !n.textContent.trim()) return null; return st.tr.setNodeAttribute($p.before(), 'son', `${s.r}:${s.a}`).setMeta('addToHistory', false); },
  })],
});
export const extensions = hooks => [
  StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false, autolink: true, defaultProtocol: 'https', HTMLAttributes: { rel: 'noreferrer noopener', target: '_blank' } } }),
  TableKit.configure({ table: { resizable: false } }), TaskList, TaskItem.configure({ nested: true }), TextStyle, Color, Highlight.configure({ multicolor: true }), TextAlign.configure({ types: ['heading', 'paragraph'] }),
  Placeholder.configure({ placeholder: hooks.placeholder || '' }), mathNode('math', false, hooks), mathNode('mathBlock', true, hooks), imageNode(hooks), soundMarks(hooks),
];
const picks = l => [...(l || [])].filter(f => f.type.startsWith('image/'));
export function mount(el, { doc, label, hooks, onChange, onState }) {
  const addAll = (files, at) => { files.forEach(async f => { const id = await hooks.add(f); const c = editor.chain().focus(); (at == null ? c : c.setTextSelection(at)).insertContent({ type: 'image', attrs: { file: id, alt: f.name || '' } }).run(); }); };
  const editor = new Editor({
    element: el, extensions: extensions(hooks), content: doc || null, injectCSS: false, autofocus: false,
    // Le curseur ne se cache ni sous les barres du haut ni sous celles du bas.
    editorProps: { scrollMargin: { top: 140, bottom: 90, left: 0, right: 0 }, scrollThreshold: { top: 130, bottom: 70, left: 0, right: 0 }, attributes: { 'aria-label': label || 'Page', 'aria-multiline': 'true', role: 'textbox', spellcheck: 'true', lang: 'fr' },
      handlePaste: (v, e) => { const f = picks(e.clipboardData?.files); if (!f.length || e.clipboardData.types.includes('text/html') && e.clipboardData.getData('text/plain').trim()) return false; addAll(f); return true; },
      handleDrop: (v, e, s, moved) => { const f = picks(e.dataTransfer?.files); if (moved || !f.length) return false; e.stopPropagation(); e.preventDefault(); addAll(f, v.posAtCoords({ left: e.clientX, top: e.clientY })?.pos); return true; } },
    onUpdate: ({ editor: e }) => onChange(e.getJSON()), onTransaction: ({ editor: e }) => onState?.(e),
  });
  // Écoute : estompe les paragraphes écrits après l'instant t. Ne redessine que si l'un d'eux change.
  let shown = null; editor.listen = (r, t) => { let k = null; if (r) { k = r + ':'; editor.state.doc.descendants(n => { if (n.attrs.son) { const [x, a] = cut(n.attrs.son); if (x === r && a <= t) k += '1'; } }); } if (k === shown) return; shown = k; el.classList.toggle('hearing', !!r); editor.view.dispatch(editor.state.tr.setMeta(HEAR, r ? { r, t } : null)); };
  editor.soundAt = (node, r) => { const s = node.closest?.('[data-son]')?.dataset.son; if (!s) return null; const [x, a] = cut(s); return x === r ? a : null; };
  editor.addImages = addAll; return editor;
}
