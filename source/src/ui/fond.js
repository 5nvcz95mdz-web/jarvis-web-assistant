// Le fond vivant : des halos de couleur, deux billes de verre et une orbite, qui répondent au doigt, à la souris, au défilement et au changement d'écran.
// Il ne travaille que lorsqu'on le touche : dès que tout est posé, plus rien ne tourne (batterie). Il n'écoute que, il ne retient jamais un geste.
import { play, still } from './motion.js';
const root = document.documentElement, body = document.body, fond = document.getElementById('fond');
const DEPTH = [.22, .5, 1], el = (c, inner = '') => { const e = document.createElement('div'); e.className = c; e.innerHTML = inner; return e; };
const layers = [el('ly', '<i class="orb a"></i><i class="orb b"></i>'), el('ly', '<i class="orb c"></i><i class="orb d"></i>'), el('ly', '<svg class="orbite" viewBox="0 0 400 400" fill="none"><circle cx="200" cy="200" r="198"/><circle cx="200" cy="200" r="142"/><circle class="pt" cx="60" cy="60" r="4.5"/><circle class="pt" cx="341" cy="225" r="3"/></svg><i class="bille m"></i><i class="bille n"></i>')];
const halo = el('halo'); fond.append(...layers, halo);
const fine = matchMedia('(hover:hover) and (pointer:fine)');
// Appareil modeste : le fond reste beau et immobile. Sinon, on mesure en route et on s'arrête si l'image ralentit.
let eco = (navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2 || !!navigator.connection?.saveData;
export const alive = () => !eco && !still() && (root.dataset.fond || 'vivant') === 'vivant' && !body.classList.contains('full');
const p = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 }, h = { x: innerWidth / 2, y: innerHeight / 2, tx: 0, ty: 0, o: 0, to: 0 };
let raf = 0, was = 0, slow = 0, n = 0, down = null, roll = 0, rest = 0;
const clamp = (v, m) => Math.max(-m, Math.min(m, v)), aim = (x, y) => { p.tx = clamp(x, 46); p.ty = clamp(y, 46); wake(); };
function wake() { if (!raf && alive()) { was = 0; raf = requestAnimationFrame(step); } }
function step(t) {
  raf = 0; if (!alive()) return quiet(); const dt = Math.min(.05, was ? (t - was) / 1000 : .016);
  if (was) { n++; slow += t - was; if (n >= 40) { if (slow / n > 36) { eco = true; return quiet(); } n = slow = 0; } } was = t;
  // Un ressort mou, sans rebond visible : la couleur arrive après le doigt.
  for (const [a, v, g] of [['x', 'vx', p.tx], ['y', 'vy', p.ty - roll]]) { p[v] += ((g - p[a]) * 26 - p[v] * 9.5) * dt; p[a] += p[v] * dt; }
  layers.forEach((l, i) => l.style.transform = `translate3d(${(p.x * DEPTH[i]).toFixed(2)}px,${(p.y * DEPTH[i]).toFixed(2)}px,0)`);
  const k = 1 - Math.exp(-dt * 11); h.x += (h.tx - h.x) * k; h.y += (h.ty - h.y) * k; h.o += (h.to - h.o) * (1 - Math.exp(-dt * (h.to > h.o ? 9 : 3.2)));
  halo.style.transform = `translate3d(${h.x.toFixed(1)}px,${h.y.toFixed(1)}px,0)`; halo.style.opacity = h.o.toFixed(3);
  if (Math.abs(p.vx) + Math.abs(p.vy) > .4 || Math.abs(p.tx - p.x) + Math.abs(p.ty - roll - p.y) > .3 || Math.abs(h.to - h.o) > .01 || (h.o > .02 && Math.abs(h.tx - h.x) + Math.abs(h.ty - h.y) > .5)) raf = requestAnimationFrame(step); else if (h.to === 0) halo.style.opacity = 0;
}
function quiet() { halo.style.opacity = 0; h.o = h.to = 0; if (eco) { layers.forEach(l => l.style.transform = ''); p.x = p.y = p.vx = p.vy = 0; } }
// Une onde douce part du point touché, derrière le contenu.
let waves = 0; function wave(x, y) { if (waves > 2) return; const w = el('onde'); w.style.left = x + 'px'; w.style.top = y + 'px'; fond.append(w); waves++; const a = play(w, [{ transform: 'translate(-50%,-50%) scale(.12)', opacity: 0 }, { opacity: 1, offset: .18 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { d: 'calm', ease: 'out', fill: 'both' }), end = () => { w.remove(); waves--; }; a ? a.finished.then(end, end) : end(); }
const force = () => body.classList.contains('focus') ? .45 : 1, writing = e => e.pointerType === 'pen' || e.target.closest?.('canvas,.ink-live,textarea,input,[contenteditable=true]');
addEventListener('pointerdown', e => { if (!e.isPrimary || !alive() || writing(e)) return; down = { x: e.clientX, y: e.clientY }; if (h.o < .03) { h.x = e.clientX; h.y = e.clientY; } h.tx = e.clientX; h.ty = e.clientY; h.to = force(); wave(e.clientX, e.clientY); aim((e.clientX - innerWidth / 2) * .045, (e.clientY - innerHeight / 2) * .045); }, { passive: true });
addEventListener('pointermove', e => { if (!e.isPrimary || !alive() || writing(e)) return; if (down) { h.tx = e.clientX; h.ty = e.clientY; aim(p.tx + (e.movementX || 0) * .1, p.ty + (e.movementY || 0) * .1); } else if (fine.matches && e.pointerType === 'mouse') { if (h.o < .03) { h.x = e.clientX; h.y = e.clientY; } h.tx = e.clientX; h.ty = e.clientY; h.to = .42 * force(); aim((e.clientX / innerWidth - .5) * -22, (e.clientY / innerHeight - .5) * -16); clearTimeout(rest); rest = setTimeout(() => { h.to = 0; wake(); }, 1600); } }, { passive: true });
const up = () => { if (!down) return; down = null; h.to = 0; aim(0, 0); }; for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, up, { passive: true });
document.addEventListener('pointerleave', () => { h.to = 0; wake(); });
addEventListener('scroll', () => { roll = clamp(scrollY * .05, 64); wake(); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } });
// Changer d'écran pousse légèrement le décor dans le même sens que la page.
export const drift = way => { if (!alive()) return; const [x, y] = { avant: [-210, 0], arriere: [210, 0], suite: [0, -130], retour: [0, 130], onglet: [-60, 0] }[way] || [0, 0]; p.vx += x; p.vy += y; wake(); };
export const fondState = () => ({ eco, running: !!raf, alive: alive() });
