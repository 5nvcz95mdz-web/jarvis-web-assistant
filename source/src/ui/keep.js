// « Garder et modifier » : une synthèse, une fiche ou une réponse devient une page de cahier, que l'élève change, imprime et révise. Un seul cahier par cours.
import { html, icon, toast, $ } from './dom.js'; import { actions } from './registry.js'; import { go } from './app.js'; import * as store from '../core/store.js'; import * as books from '../notebook/books.js'; import { A4, blankPage } from '../notebook/pages.js'; import { toDoc } from '../notebook/from-dom.js';
export const keepBtn = (c, title, pick, cls = 'btn') => html`<button class="${cls}" data-act="keep-page" data-id="${c.id}" data-t="${title}" data-pick="${pick}" data-tour="garder">${cls === 'btn' ? icon('notebook') : ''}Garder et modifier</button>`;
export const keptBook = id => books.visible().find(n => n.keeps === id);
let going = false;
actions['keep-page'] = async el => {
  if (going) return; going = true; try {
    const c = store.state.courses[el.dataset.id], from = el.dataset.pick === 'bulle' ? [el.closest('li')] : [$(el.dataset.pick)]; if (!c || !from[0]) return; const title = el.dataset.t.slice(0, 80), doc = toDoc(title, ...from);
    const nb = keptBook(c.id) || Object.assign(await books.create({ title: `Fiches : ${c.title}`.slice(0, 80), kind: 'text', color: 'turquoise', subject: c.subject || '', courseId: c.id, first: false }), { keeps: c.id });
    const p = await books.addPage(nb.id, { page: { ...blankPage('text', A4), doc } }), m = nb.pages.find(x => x.id === p.id); m.title = title; m.t = Date.now(); books.changed(nb);
    toast('Rangé dans ton cahier de fiches', () => go(`cahier--${nb.id}--${p.id}`), 'Ouvrir');
  } finally { going = false; }
};
