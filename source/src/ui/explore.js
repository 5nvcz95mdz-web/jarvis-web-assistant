// Explorer un cours : sa frise, et ses formules dont on fait varier les valeurs.
import { html, raw, $, icon, toast } from './dom.js'; import { actions } from './registry.js'; import * as store from '../core/store.js'; import { events } from '../learning/timeline.js'; import { parse, compute, trend, show, order, say } from '../learning/simulate.js'; import { sourceLink } from './shared.js'; import { play } from './motion.js';
export const frise = c => { const l = events(c); return l.length < 2 ? '' : html`<section><header class="row between wrap"><h2>Frise du cours</h2>${l.length > 2 ? html`<button class="btn" data-act="start-order" data-id="${c.id}">${icon('steps')}M’entraîner à remettre en ordre</button>` : ''}</header><ol class="frise">${l.map(e => html`<li><b>${e.show}</b><p>${e.text}</p>${sourceLink(e.src)}</li>`)}</ol></section>`; };
export const dated = () => store.courses().filter(c => events(c).length > 2);
const labs = new Map();
const start = f => Object.fromEntries(f.vars.map(v => [v, 5]));
export function lab(n) {
  const f = n.formula && parse(n.def.text); if (!f) return ''; const x = labs.get(n.id) || start(f); labs.set(n.id, x);
  return html`<section class="panel lab" data-lab="${n.id}"><h2>Fais varier les valeurs</h2><p>Avant de bouger un curseur, prédis : ${f.name} va monter ou descendre ?</p><p class="labf">${n.def.text}</p>${f.vars.map((v, i) => html`<label class="slide"><span>${v}</span><input type="range" min="1" max="10" step="0.5" value="${x[v]}" data-input="lab" data-v="${v}" aria-label="${v}"><output>${show(x[v])}</output></label>`)}<div class="labr">${result(f, x)}</div><div class="calc">${calc(f, x, at.get(n.id) || 0)}</div><p class="small">Les valeurs vont de 1 à 10 sans unité : on regarde le sens de l’effet, pas une vraie mesure.</p></section>`;
}
// Le calcul se construit sous les yeux : la formule, puis les nombres à la place des lettres, puis une opération à la fois. L'élève cherche la suivante avant de la montrer.
const at = new Map(), RANK = { '+': 1, '-': 1, '*': 2, neg: 3, '^': 4 };
function pieces(t, x, k, ops) {
  const i = ops.indexOf(t); if (i >= 0 && k >= i + 2) return html`<b class="cv${k === i + 2 ? ' neuf' : ''}">${show(compute(t, x))}</b>`;
  if (t.v) return k ? html`<b class="cv${k === 1 ? ' neuf' : ''}">${show(x[t.v])}</b>` : html`<i class="cl">${t.v}</i>`; if (t.n != null) return html`<span>${t.s && !k ? t.s : show(t.n)}</span>`;
  const next = i === k - 1 ? ' suiv' : '', sub = (c, min) => { const p = pieces(c, x, k, ops), j = ops.indexOf(c), open = c.op && c.op !== '/' && !(k >= j + 2) && RANK[c.op] < min; return open ? html`<span>(</span>${p}<span>)</span>` : p; };
  if (t.fn) return html`<span class="cg${next}"><span>${/racine|sqrt/.test(t.fn) ? '√' : t.fn}</span><span>(</span>${pieces(t.a, x, k, ops)}<span>)</span></span>`;
  if (t.op === '/') return html`<span class="cg cfr${next}"><span>${pieces(t.a, x, k, ops)}</span><span>${pieces(t.b, x, k, ops)}</span></span>`;
  if (t.op === '^') return html`<span class="cg${next}">${sub(t.a, 5)}<sup>${pieces(t.b, x, k, ops)}</sup></span>`; if (t.op === 'neg') return html`<span class="cg${next}"><span>−</span>${sub(t.a, 3)}</span>`;
  return html`<span class="cg${next}">${sub(t.a, RANK[t.op])}<span class="co">${{ '+': '+', '-': '−', '*': '×' }[t.op]}</span>${sub(t.b, RANK[t.op] + (t.op === '*' ? 0 : 1))}</span>`;
}
function calc(f, x, k) {
  const ops = order(f.tree), end = ops.length + 1; k = Math.min(k, end); const say1 = k === 0 ? 'Voici la formule. Par quoi commences-tu ?' : k === 1 ? 'Remplace chaque lettre par sa valeur.' : say(ops[k - 2], x);
  return html`<h3>Le calcul, pas à pas</h3><p class="cx" dir="ltr"><i class="cl">${f.name}</i><span class="co">=</span>${pieces(f.tree, x, k, ops)}</p><p class="cs" role="status">${say1}</p><div class="row"><button class="btn" data-act="calc" data-k="${k < end ? k + 1 : 0}">${icon(k < end ? 'next' : 'redo')}${k < end ? 'Étape suivante' : 'Recommencer'}</button><span class="small">${k ? `Étape ${k} sur ${end}` : ''}</span></div>`;
}
const drawCalc = (box, f, x, k) => { $('.calc', box).innerHTML = String(calc(f, x, k)); };
actions.calc = el => {
  const box = el.closest('[data-lab]'), { n } = store.notionOf(box.dataset.lab), k = +el.dataset.k; at.set(n.id, k); drawCalc(box, parse(n.def.text), labs.get(n.id), k); $('.calc .btn', box).focus({ preventScroll: true });
  for (const e of box.querySelectorAll('.calc .neuf')) play(e, [{ opacity: 0, transform: 'translateY(-14px) scale(.6)' }, { opacity: 1, transform: 'none' }], { d: 'page', ease: 'spring' }); play($('.cs', box), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { d: 'move', ease: 'soft' });
};
const result = (f, x) => html`<p class="res" role="status">${f.name} = <b>${show(compute(f.tree, x))}</b></p><ul class="plain">${f.vars.map(v => { const t = trend(f, x, v); if (!t) return ''; const k = t.ratio && t.ratio > 0 ? t.ratio : null; return html`<li>${icon(t.dir > 0 ? 'up' : t.dir < 0 ? 'down' : 'minus', 18)}<span>${`Si ${v} double, ${f.name} ${t.dir === 0 ? 'ne change pas' : k ? k > 1 ? `est multiplié par ${show(k)}` : `est divisé par ${show(1 / k)}` : t.dir > 0 ? 'augmente' : 'diminue'}.`}</span></li>`; })}</ul>`;
actions.lab = el => { const box = el.closest('[data-lab]'), { n } = store.notionOf(box.dataset.lab), x = labs.get(n.id), f = parse(n.def.text); x[el.dataset.v] = +el.value; el.nextElementSibling.textContent = show(+el.value); $('.labr', box).innerHTML = String(result(f, x)); drawCalc(box, f, x, at.get(n.id) || 0); };
