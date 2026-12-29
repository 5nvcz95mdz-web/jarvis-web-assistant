// Moteur de mouvement. Toute l'application passe par lui : une seule source pour les durées, les courbes et les ressorts (les jetons « --m-… » de styles.css), un seul endroit qui respecte « réduire les animations ».
// Règle : un mouvement répond à un geste ou montre d'où vient quelque chose. Rien ne bouge en permanence, et rien ne retient un appui.
const root = document.documentElement, quiet = matchMedia('(prefers-reduced-motion:reduce)');
export const still = () => quiet.matches || root.classList.contains('calm') || document.hidden;
const css = getComputedStyle(root), memo = {}, token = n => memo[n] ??= css.getPropertyValue('--m-' + n).trim();
const ms = n => typeof n === 'number' ? n : (v => v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000)(token(n)) || 300;
// Un navigateur sans ressorts garde la courbe simple.
const springs = globalThis.CSS?.supports?.('transition-timing-function', 'linear(0,1)'), curve = n => { const v = token(n); return v.startsWith('linear') && !springs ? token('out') : v; };
export function play(el, frames, { d = 'move', ease = 'out', delay = 0, pseudo, fill = 'backwards' } = {}) {
  if (!el?.animate || still()) return null;
  try { return el.animate(frames, { duration: ms(d), easing: curve(ease), delay, fill, ...(pseudo ? { pseudoElement: pseudo } : {}) }); } catch { return null; }
}
const shown = r => r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;

// La scène : une couche inerte, fermée aux lecteurs d'écran et aux clics, où passent les éléments qui s'en vont et ceux qui voyagent d'un écran à l'autre.
let stage = null, sheet = null, host = null;
function scene(z = 9) {
  if (host) host.style.zIndex = z; if (stage) return stage; if (!('adoptedStyleSheets' in document)) return null;
  try { sheet = new CSSStyleSheet(); sheet.replaceSync([...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch { return []; } }).map(r => r.cssText).join('\n') + '#view{min-height:0!important}'); } catch { return null; }
  host = document.createElement('div'); host.className = 'scene'; host.style.zIndex = z; host.setAttribute('aria-hidden', 'true'); host.inert = true; document.body.append(host); const s = host.attachShadow({ mode: 'closed' }); s.adoptedStyleSheets = [sheet]; return stage = s;
}
const box = (el, r, z = 0) => { Object.assign(el.style, { position: 'absolute', margin: 0, left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', zIndex: z }); return el; };
const after = (a, f) => { if (!a) return f(); a.finished.then(f, f); };

// Départ d'un élément que l'on vient de fermer (menu, fenêtre, ligne supprimée) : il est retiré tout de suite, son image finit le mouvement.
export function vanish(el, frames = [{}, { opacity: 0, transform: 'scale(.94)' }], o = {}) {
  const r = el.getBoundingClientRect(), s = !still() && shown(r) && scene(29); el.remove(); if (!s) return;
  box(el, r); for (const [k, v] of [['left', r.left + 'px'], ['top', r.top + 'px'], ['right', 'auto'], ['bottom', 'auto'], ['height', r.height + 'px'], ['animation', 'none']]) el.style.setProperty(k, v, 'important'); s.append(el); after(play(el, frames, { d: 'quick', ease: 'in', fill: 'forwards', ...o }), () => el.remove());
}

// Passage d'un écran à l'autre. « way » : avant (on entre), arriere (on revient), suite ou retour (onglet voisin).
const WAY = { avant: [1, 0], arriere: [-1, 0], suite: [0, 1], retour: [0, -1] };
let running = [];
const settle = () => { for (const a of running) try { a.finish(); } catch {} running = []; stage?.replaceChildren(); };
const TINTS = ['--space', '--acc', '--main', '--vif', '--accb', '--hue2'];
export function pass(view, next, draw, { way = 'suite', flat = false, bare = false } = {}) {
  if (still()) return draw(next); settle();
  const phone = innerWidth < 700, side = !!(WAY[way][0]) || phone, flow = side && root.dir === 'rtl' ? -1 : 1, sign = flow * (WAY[way][0] || WAY[way][1]), far = way === 'avant' || way === 'arriere', px = Math.min(innerWidth * (far ? .16 : .07), far ? 84 : 36), go = k => side ? `translateX(${sign * px * k}px)` : `translateY(${sign * 22 * k}px)`;
  const from = new Map(); for (const e of view.querySelectorAll('[data-m]')) { const r = e.getBoundingClientRect(); if (shown(r) && !from.has(e.dataset.m)) from.set(e.dataset.m, { e, r, round: getComputedStyle(e).borderRadius }); }
  const tint = getComputedStyle(document.body), dye = TINTS.map(n => [n, tint.getPropertyValue(n)]), s = !bare && view.getElementsByTagName('*').length < 1600 && scene(), r = view.getBoundingClientRect(), old = s && document.createElement('main');
  if (old) { old.id = 'view'; old.className = view.className; for (const [n, v] of dye) old.style.setProperty(n, v); const rolled = [...view.querySelectorAll('.strip,.subtabs,.scroll')].map(e => [e, e.scrollLeft]); old.append(...view.childNodes); box(old, r); s.append(old); for (const [e, x] of rolled) e.scrollLeft = x; }
  draw(next);
  // Les éléments communs aux deux écrans voyagent au lieu de disparaître.
  const twins = []; if (s && from.size) for (const e of view.querySelectorAll('[data-m]')) { const f = from.get(e.dataset.m); if (!f) continue; from.delete(e.dataset.m); const to = e.getBoundingClientRect(); if (!shown(to)) continue; f.e.style.visibility = 'hidden'; const fly = e.cloneNode(true), end = getComputedStyle(e).borderRadius, size = x => ({ left: x.left + 'px', top: x.top + 'px', width: x.width + 'px', height: x.height + 'px' }); box(fly, to, 2); fly.style.height = to.height + 'px'; s.append(fly); twins.push(e); const a = play(fly, [{ ...size(f.r), borderRadius: f.round }, { ...size(to), borderRadius: end }], { d: 'page', ease: 'soft', fill: 'both' }), hide = play(e, [{ opacity: 0 }, { opacity: 0 }], { d: 'page', ease: 'out' }); running.push(a, hide); after(a, () => fly.remove()); if (twins.length > 5) break; }
  if (old) { const a = play(old, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: flat ? 'scale(1.04)' : go(-.55) }], { d: 'quick', ease: 'in', fill: 'forwards' }); running.push(a); after(a, () => old.remove()); }
  let k = 0; for (const e of view.children) { if (k > 9) break; const b = e.getBoundingClientRect(); if (b.top > innerHeight) break; if (flat || e.classList.contains('up')) { running.push(play(e, [{ opacity: 0 }, { opacity: 1 }], { d: 'move' })); continue; } running.push(play(e, [{ opacity: 0, transform: go(1) }, { opacity: 1, transform: 'none' }], { d: 'page', ease: 'soft', delay: (old ? 50 : 0) + k++ * 22 })); }
  running = running.filter(Boolean); view.classList.add('enter'); clearTimeout(pass.t); pass.t = setTimeout(() => view.classList.remove('enter'), ms('show') + 500);
}

// Même écran redessiné : ce qui a changé de place glisse, la pastille d'un choix glisse vers la nouvelle réponse, ce qui arrive apparaît.
export function morph(view, draw) {
  if (still()) return draw(); const was = new Map(), segs = [...view.querySelectorAll('.seg')].map(s => s.querySelector('[aria-pressed=true]')?.getBoundingClientRect()), names = [...view.querySelectorAll('.seg')].map(s => s.textContent);
  const all = view.querySelectorAll('[data-f]'); for (const e of all) was.set(e.dataset.f, e.getBoundingClientRect()); draw();
  if (all.length) for (const e of view.querySelectorAll('[data-f]')) { const a = was.get(e.dataset.f), b = e.getBoundingClientRect(); if (!shown(b)) continue; if (!a) play(e, [{ opacity: 0, transform: 'scale(.96)' }, {}], { d: 'move', ease: 'spring' }); else { const x = a.left - b.left, y = a.top - b.top; if (Math.abs(x) + Math.abs(y) > 2) play(e, [{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { d: 'page', ease: 'spring' }); } }
  view.querySelectorAll('.seg').forEach((s, i) => { const on = s.querySelector('[aria-pressed=true]'), a = segs[i]; if (on && a && names[i] === s.textContent) glide(on, a); });
}
// La pastille est dessinée derrière le texte : seul le fond glisse, le mot reste en place.
export function glide(on, a) { const b = on.getBoundingClientRect(), x = a.left - b.left; if (Math.abs(x) > 2 && Math.abs(a.top - b.top) < 4) play(on, [{ transform: `translateX(${x}px) scaleX(${a.width / b.width})` }, { transform: 'none' }], { d: 'page', ease: 'spring', pseudo: '::before' }); }

// Une liste qui arrive : chaque ligne suit la précédente, dix au plus.
export const cascade = (els, o = {}) => [...els].slice(0, 10).forEach((e, i) => play(e, [{ opacity: 0, transform: `translateY(${o.y ?? 14}px)` }, { opacity: 1, transform: 'none' }], { d: 'move', ease: 'soft', delay: (o.delay || 0) + i * (o.step || 40) }));
// Un trait qui se dessine.
export const trace = (els, o = {}) => [...els].forEach((e, i) => { const n = e.getTotalLength?.() || 0; if (n) play(e, [{ strokeDasharray: n + ' ' + n, strokeDashoffset: n }, { strokeDasharray: n + ' ' + n, strokeDashoffset: 0 }], { d: 'show', ease: 'both', delay: (o.delay || 0) + i * (o.step || 60), ...o }); });
// Une carte que l'on retourne.
export const flip = el => play(el, [{ transform: 'perspective(1100px) rotateX(-68deg)', opacity: .2 }, { transform: 'perspective(1100px) rotateX(0)', opacity: 1 }], { d: 'page', ease: 'spring' });
// Réponse juste, tâche finie : quelques étoiles partent du point touché, une seule fois.
export function burst(el, n = 9) {
  const s = el && !still() && scene(29); if (!s) return; const r = el.getBoundingClientRect(); if (!shown(r)) return; const x = r.left + Math.min(r.width / 2, 60), y = r.top + r.height / 2;
  for (let i = 0; i < n; i++) { const e = document.createElement('i'), a = i / n * 6.283 + .4, far = 34 + (i % 3) * 17, k = 7 + (i % 3) * 3; e.className = 'spark'; Object.assign(e.style, { left: x - k / 2 + 'px', top: y - k / 2 + 'px', width: k + 'px', height: k + 'px' }); s.append(e); after(play(e, [{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${Math.cos(a) * far}px,${Math.sin(a) * far}px) scale(1)`, opacity: 1, offset: .55 }, { transform: `translate(${Math.cos(a) * far * 1.25}px,${Math.sin(a) * far * 1.25 + 8}px) scale(0)`, opacity: 0 }], { d: 'show', ease: 'out', fill: 'both' }), () => e.remove()); }
}
// Refus ou erreur : un léger non de la tête.
export const shake = el => play(el, [0, -7, 6, -4, 2, 0].map(x => ({ transform: `translateX(${x}px)` })), { d: 'page', ease: 'both' });
export const nudge = (el, to = 1.06) => play(el, [{ scale: '1' }, { scale: String(to), offset: .35 }, { scale: '1' }], { d: 'page', ease: 'out' });
// Les animations qui enseignent, sur un écran redessiné : la carte se retourne, la correction s'ouvre, les étapes et la frise arrivent une à une, la barre avance, la question suivante glisse.
const look = v => { const q = s => v.querySelector(s); return { fb: q('.fb')?.textContent, open: !!q('.card.open'), n: v.querySelectorAll('.steps li').length, frise: !!q('.frise'), ask: (q('.study .ask,.study .card>p') || {}).textContent, bar: q('.prg>i')?.style.width }; };
export function teach(view, draw) {
  if (still()) return draw(); const a = look(view); draw(); const b = look(view), q = s => view.querySelector(s), fb = q('.fb');
  if (a.bar && b.bar && a.bar !== b.bar) play(q('.prg>i'), [{ width: a.bar }, { width: b.bar }], { d: 'show', ease: 'soft' });
  if (b.open && !a.open) { flip(q('.card.open')); cascade(view.querySelectorAll('.grades .btn'), { delay: 160, step: 30, y: 10 }); }
  else if (a.ask && b.ask && a.ask !== b.ask && !b.fb) for (const e of view.querySelectorAll('.study>:not(header,.prg)')) play(e, [{ opacity: 0, transform: `translateX(${root.dir === 'rtl' ? -34 : 34}px)` }, { opacity: 1, transform: 'none' }], { d: 'move', ease: 'soft' });
  if (b.fb && a.fb !== b.fb) { play(fb, [{ opacity: 0, transform: 'translateY(16px) scale(.97)' }, { opacity: 1, transform: 'none' }], { d: 'page', ease: 'spring' }); if (fb.classList.contains('juste')) burst(fb.querySelector('h2') || fb); }
  if (b.n && a.n !== b.n) { const l = [...view.querySelectorAll('.steps li')]; cascade(a.n < b.n && a.n ? l.slice(a.n) : l, { delay: a.n ? 0 : 200, step: 150, y: 10 }); }
  if (b.frise && !a.frise) cascade(view.querySelectorAll('.frise li'), { step: 90 });
}
// Onglets d'un même cours : le haut de la page ne bouge pas, la pastille glisse et le contenu arrive du côté de l'onglet touché.
export function swapTab(view, draw) {
  if (still()) return draw(); settle(); const cur = () => view.querySelector('.subtabs [aria-current]'), a = cur(), ra = a?.getBoundingClientRect(), i = a ? [...a.parentElement.children].indexOf(a) : 0, x0 = a?.parentElement.scrollLeft || 0; draw();
  const b = cur(); if (!a || !b) return; const j = [...b.parentElement.children].indexOf(b), x = b.parentElement.scrollLeft - x0; if (i !== j) glide(b, { left: ra.left - x, top: b.getBoundingClientRect().top, width: ra.width });
  let e = b.parentElement.nextElementSibling, k = 0; const dx = (root.dir === 'rtl' ? -1 : 1) * (j === i ? 0 : j > i ? 28 : -28); for (; e && k < 8; e = e.nextElementSibling) { if (e.getBoundingClientRect().top > innerHeight) break; running.push(play(e, [{ opacity: 0, transform: `translate(${dx}px,${dx ? 0 : 10}px)` }, { opacity: 1, transform: 'none' }], { d: 'move', ease: 'soft', delay: k++ * 22 })); } running = running.filter(Boolean);
}
