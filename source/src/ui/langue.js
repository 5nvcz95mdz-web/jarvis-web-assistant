// La langue de l'interface, appliquée à ce qui s'affiche. Un seul endroit : les écrans n'ont pas à y penser.
import { assetBytes } from '../core/assets.js'; import { L } from '../core/locale.js';
import { translator } from '../i18n/engine.js';
export const LANGS = { fr: 'Français', en: 'English', es: 'Español', ar: 'العربية' };
const RTL = new Set(['ar']), LOCALE = { fr: 'fr-FR', en: 'en-GB', es: 'es-ES', ar: 'ar-MA' }, ATTR = ['aria-label', 'title', 'placeholder', 'alt'], SKIP = 'script,style,textarea,[contenteditable],[translate=no],.ink-live,.opts,.ask,.sheet p,.sheet li,.sheet dd,.blk p,.cite,.psg,.exp,.formula,.dict,.chat .prof p,.chat .prof li,.eleve', root = document.documentElement;
let lang = 'fr', tr = null, tables = null, eye = null; const mine = new WeakMap();
export const current = () => lang, rtl = () => RTL.has(lang);
// Le mot juste pour un texte seul (titre de la fenêtre, menu du système).
export const say = t => tr?.(t) ?? t;

const text = n => {
  if (mine.get(n) === n.data) return; const t = tr(n.data);
  if (t != null) { const [, a, z] = n.data.match(/^(\s*)[\s\S]*?(\s*)$/); mine.set(n, a + t + z); n.data = a + t + z; }
  else if (rtl() && /\p{L}{2}/u.test(n.data) && n.parentElement && !n.parentElement.dir) n.parentElement.dir = 'auto'; // un texte resté en français garde son sens de lecture
};
const attrs = e => { for (const a of ATTR) { const v = e.getAttribute?.(a); if (!v || mine.get(e)?.[a] === v) continue; const t = tr(v); if (t != null) { mine.set(e, { ...mine.get(e), [a]: t }); e.setAttribute(a, t); } } };
export function tongue(node = document.body) {
  if (!tr || !node) return; if (node.nodeType === 3) return node.parentElement?.closest(SKIP) ? undefined : text(node); if (node.nodeType !== 1 || node.closest(SKIP) && !node.matches('textarea')) return node.nodeType === 1 && attrs(node);
  const w = document.createTreeWalker(node, 5, { acceptNode: n => n.nodeType === 1 && n.matches(SKIP) && n !== node ? (n.matches('textarea') && attrs(n), 2) : 1 }); for (let n = node; n; n = w.nextNode()) n.nodeType === 3 ? text(n) : attrs(n);
}
// Les menus, les messages et les dialogues passent aussi : tout ce qui arrive dans la page est vu avant d'être dessiné.
const watch = () => { eye ||= new MutationObserver(l => { for (const m of l) if (m.type === 'childList') m.addedNodes.forEach(tongue); else if (m.type === 'attributes') attrs(m.target); else tongue(m.target); }); eye.disconnect(); if (tr) eye.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR }); };
export async function speakIn(want) {
  const l = LANGS[want] ? want : 'fr'; if (l !== 'fr') { try { tables ??= JSON.parse(new TextDecoder().decode(await assetBytes('langues'))); } catch (e) { console.warn(e.message); return false; } }
  lang = L.code = l; L.tag = LOCALE[l]; tr = l === 'fr' ? null : translator(tables[l], l); root.lang = l; root.dir = RTL.has(l) ? 'rtl' : 'ltr'; tongue(document.body); watch(); return true;
}
// La langue de l'appareil, si l'application la connaît.
export const device = () => (navigator.languages || [navigator.language]).map(x => x?.slice(0, 2)).find(x => LANGS[x]) || 'fr';
