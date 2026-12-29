// Fenêtres, menus et livraison de fichiers. Un menu devient une feuille en bas de l'écran sur téléphone.
import { html, raw, $, icon, toast } from './dom.js'; import { explain } from '../core/errors.js'; import { vanish } from './motion.js';
const dlg = () => $('#dialog');
// L'événement « close » arrive en différé : celui de la fenêtre précédente ne doit pas fermer la suivante, déjà ouverte.
export const closed = (d, f) => { d.onclose = () => { if (!d.open) { d.onclose = null; f(); } }; };
export const confirmBox = (text, yes = 'Supprimer') => new Promise(ok => { const d = dlg(); d.className = ''; d.innerHTML = html`<form method="dialog"><p>${text}</p><div class="row end"><button value="" class="btn">Annuler</button><button value="1" class="btn danger">${yes}</button></div></form>`; d.returnValue = ''; closed(d, () => ok(d.returnValue === '1')); d.showModal(); });
// Formulaire court. Renvoie les valeurs, ou null si l'élève annule.
export const ask = ({ title, body, yes = 'Enregistrer', cls = '', extra = '', after }) => new Promise(ok => { const d = dlg(); d.className = cls; d.innerHTML = html`<form method="dialog"><h2>${title}</h2>${body}<div class="row end wrap">${extra}<button value="" class="btn" formnovalidate>Annuler</button><button value="ok" class="btn main">${yes}</button></div></form>`; d.returnValue = ''; const f = $('form', d);
  // La touche Entrée valide : sans cela, le premier bouton (Annuler) serait choisi.
  f.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input:not([type=checkbox],[type=radio])')) { e.preventDefault(); f.requestSubmit($('[value=ok]', f)); } });
  closed(d, () => { const v = d.returnValue; ok(v ? { ...Object.fromEntries(new FormData(f)), _: v } : null); }); d.showModal(); after?.(d); (d.querySelector('[autofocus]') || d.querySelector('input:not([type=radio],[type=checkbox]),textarea'))?.focus({ preventScroll: true }); });
export const show = (body, cls = '') => { const d = dlg(); d.className = cls; d.innerHTML = String(body); d.returnValue = ''; d.onclose = null; d.showModal(); return d; };
export const close = v => dlg().close(v);

let pop = null, back = null;
export function closePop(focus = true) { if (!pop) return; const p = pop, low = p.classList.contains('sheet'); pop = null; vanish(p, low ? [{}, { opacity: 0, transform: 'translateY(40%)' }] : [{}, { opacity: 0, transform: 'scale(.9)' }]); document.removeEventListener('pointerdown', outside, true); if (focus && back?.isConnected) back.focus({ preventScroll: true }); back?.setAttribute('aria-expanded', 'false'); back = null; }
const outside = e => { if (pop && !pop.contains(e.target)) { const same = back?.contains(e.target); closePop(false); if (same) { e.preventDefault(); e.stopPropagation(); addEventListener('click', x => { x.stopPropagation(); x.preventDefault(); }, { capture: true, once: true }); } } };
export function popover(anchor, body, { cls = '', label = 'Options' } = {}) {
  closePop(false); back = anchor; pop = document.createElement('div'); pop.className = 'pop ink-ui ' + cls; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', label); pop.innerHTML = String(body); document.body.append(pop); anchor.setAttribute('aria-expanded', 'true');
  // La taille finale, pas celle du début de l'animation : un menu mesuré trop petit s'ouvrirait hors de l'écran.
  if (innerWidth > 640) { const a = anchor.getBoundingClientRect(), p = { width: pop.offsetWidth, height: pop.offsetHeight }, x = Math.max(8, Math.min(innerWidth - p.width - 8, a.left + a.width / 2 - p.width / 2)), under = a.bottom + 8 + p.height <= innerHeight; pop.style.setProperty('--ox', a.left + a.width / 2 - x + 'px'); pop.style.setProperty('--oy', under ? '0' : '100%'); pop.style.left = x + 'px'; pop.style.top = (under ? a.bottom + 8 : Math.max(8, a.top - p.height - 8)) + 'px'; } else pop.classList.add('sheet');
  setTimeout(() => document.addEventListener('pointerdown', outside, true)); pop.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); closePop(); } if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const l = [...pop.querySelectorAll('button:not(:disabled),a')], i = l.indexOf(document.activeElement); if (i >= 0) { e.preventDefault(); l[(i + (e.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length].focus(); } } });
  pop.querySelector('button,input,select,a')?.focus({ preventScroll: true }); return pop;
}
// items : [{ t, i, run, danger, on, sub }] ou null pour un filet de séparation
export function menu(anchor, items, label) { const list = items.filter(x => x !== false), p = popover(anchor, html`<div class="menu" role="menu">${list.map((x, k) => x ? html`<button role="menuitem" data-k="${k}" class="${x.danger ? 'danger' : ''}" ${raw(x.off ? 'disabled' : '')}>${icon(x.i || 'more', 20)}<span>${x.t}${x.sub ? html`<small>${x.sub}</small>` : ''}</span>${x.on ? icon('check', 18) : ''}</button>` : html`<hr>`)}</div>`, { label }); p.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const x = list[b.dataset.k]; closePop(); x.run?.(); }); return p; }

// Remise d'un fichier. Sur iPhone et iPad, une application installée ne sait pas télécharger : on passe par la feuille de partage, qui exige un toucher.
export const ios = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export function save(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); }
export async function deliver(blob, name, note = 'Fichier enregistré') {
  const file = new File([blob], name, { type: blob.type }); let share = false; try { share = ios() && navigator.canShare?.({ files: [file] }); } catch {} if (!share) { save(blob, name); toast(note); return 'téléchargé'; }
  return new Promise(ok => { const d = show(html`<form method="dialog"><h2>Fichier prêt</h2><p>${name}<br><small>${(blob.size / 1e6).toFixed(1).replace('.', ',')} Mo. Choisis « Enregistrer dans Fichiers » pour le garder.</small></p><div class="row end wrap"><button class="btn" value="">Fermer</button><button type="button" class="btn main" id="share">${icon('share')}Enregistrer ou envoyer</button></div></form>`); closed(d, () => ok('fermé')); $('#share', d).onclick = async () => { try { await navigator.share({ files: [file], title: name }); d.close(); toast(note); } catch (e) { if (e.name !== 'AbortError') { save(blob, name); d.close(); } } }; });
}
export const progress = (text, stop) => { const d = show(html`<div class="wait" role="status"><span class="spin" aria-hidden="true"></span><p>${text}</p>${stop ? html`<button type="button" class="btn" id="halt">Arrêter</button>` : ''}</div>`); d.oncancel = e => { e.preventDefault(); stop?.(); }; if (stop) $('#halt', d).onclick = stop; return { say: t => { const p = $('p', d); if (p) p.textContent = t; }, end: () => { d.oncancel = null; d.close(); } }; };
export const trouble = e => { const x = explain(e); toast(x.t, x.to ? () => { location.hash = x.to; } : null, 'Que faire ?'); };
// Exécute un travail long derrière une fenêtre d'attente et montre l'erreur en clair s'il échoue.
// Avec « stop », l'élève peut arrêter : la suite est abandonnée sans message d'erreur.
export async function busy(text, f, { stop } = {}) { let off = false, free; const halted = new Promise(ok => free = ok), p = progress(text, stop && (() => { if (off) return; off = true; stop(); free(null); })); try { const r = await (stop ? Promise.race([f(p.say), halted]) : f(p.say)); p.end(); return off ? null : r; } catch (e) { p.end(); if (off) return null; console.warn(e); trouble(e); return null; } }
