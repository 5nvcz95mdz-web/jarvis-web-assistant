// Éditeur de texte riche des pages au clavier. Chargé seulement quand on ouvre une telle page.
import { Editor, Node, InputRule, mergeAttributes } from '@tiptap/core'; import StarterKit from '@tiptap/starter-kit';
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
export const extensions = hooks => [
  StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false, autolink: true, defaultProtocol: 'https', HTMLAttributes: { rel: 'noreferrer noopener', target: '_blank' } } }),
  TableKit.configure({ table: { resizable: false } }), TaskList, TaskItem.configure({ nested: true }), TextStyle, Color, Highlight.configure({ multicolor: true }), TextAlign.configure({ types: ['heading', 'paragraph'] }),
  Placeholder.configure({ placeholder: hooks.placeholder || '' }), mathNode('math', false, hooks), mathNode('mathBlock', true, hooks), imageNode(hooks),
];
const picks = l => [...(l || [])].filter(f => f.type.startsWith('image/'));
export function mount(el, { doc, label, hooks, onChange, onState }) {
  const addAll = (files, at) => { files.forEach(async f => { const id = await hooks.add(f); const c = editor.chain().focus(); (at == null ? c : c.setTextSelection(at)).insertContent({ type: 'image', attrs: { file: id, alt: f.name || '' } }).run(); }); };
  const editor = new Editor({
    element: el, extensions: extensions(hooks), content: doc || null, injectCSS: false, autofocus: false,
    editorProps: { attributes: { 'aria-label': label || 'Page', 'aria-multiline': 'true', role: 'textbox', spellcheck: 'true', lang: 'fr' },
      handlePaste: (v, e) => { const f = picks(e.clipboardData?.files); if (!f.length || e.clipboardData.types.includes('text/html') && e.clipboardData.getData('text/plain').trim()) return false; addAll(f); return true; },
      handleDrop: (v, e, s, moved) => { const f = picks(e.dataTransfer?.files); if (moved || !f.length) return false; e.stopPropagation(); e.preventDefault(); addAll(f, v.posAtCoords({ left: e.clientX, top: e.clientY })?.pos); return true; } },
    onUpdate: ({ editor: e }) => onChange(e.getJSON()), onTransaction: ({ editor: e }) => onState?.(e),
  });
  editor.addImages = addAll; return editor;
}
