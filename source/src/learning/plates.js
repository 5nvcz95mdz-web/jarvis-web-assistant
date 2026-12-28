// Schémas à légender : une image, des légendes cachées ou des points, et une carte de mémorisation par légende.
// Un schéma est rangé dans state.plates. Les positions sont des fractions de l'image, de 0 à 1.
import * as store from '../core/store.js'; import { uid } from '../core/util.js'; import { cap, near, stems, strip } from '../core/text.js'; import { ownNotion } from './cards.js';

const clean = t => t.replace(/^[^\p{L}\d(]+|[^\p{L}\d)%+]+$/gu, ''), letters = t => (t.match(/\p{L}/gu) || []).length;
const union = (a, b) => ({ x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) }), tall = b => b.y1 - b.y0;
// Transforme les mots lus sur l'image en légendes. Un grand espace sépare deux légendes d'une même ligne ; une suite en minuscules, juste dessous, prolonge la précédente.
export function labels(lines, W, H) {
  const bits = [];
  for (const words of lines) {
    let run = null; const end = () => { if (run) bits.push(run); run = null; };
    for (const w of words) { const t = clean(w.text); if (!t || w.confidence < 40) continue; if (run && w.bbox.x0 - run.box.x1 > 1.5 * tall(run.box)) end(); run = run ? { box: union(run.box, w.bbox), text: `${run.text} ${t}`, conf: [...run.conf, w.confidence] } : { box: { ...w.bbox }, text: t, conf: [w.confidence] }; }
    end();
  }
  const list = bits.sort((a, b) => a.box.y0 - b.box.y0), out = [];
  for (const b of list) {
    const p = out.findLast(o => { const g = b.box.y0 - o.box.y1, over = Math.min(o.box.x1, b.box.x1) - Math.max(o.box.x0, b.box.x0); return g > -.4 * tall(b.box) && g < .75 * tall(b.box) && over > .4 * Math.min(o.box.x1 - o.box.x0, b.box.x1 - b.box.x0); });
    if (p && (/^\p{Ll}/u.test(b.text) || /(?:\b(?:de|du|des|la|le|les|et|à)|[-’'])$/iu.test(p.text))) { p.box = union(p.box, b.box); p.text = `${p.text} ${b.text}`.replace(/(\p{L})- (\p{Ll})/gu, '$1$2'); p.conf.push(...b.conf); } else out.push(b);
  }
  const ok = out.map(b => ({ ...b, conf: Math.round(b.conf.reduce((a, c) => a + c, 0) / b.conf.length) })).filter(b => letters(b.text) >= 2 && b.text.length <= 70 && b.conf >= 50);
  // Un texte nettement plus grand, tout en haut, est le titre de la planche : il ne faut pas le cacher.
  const med = l => l.sort((a, b) => a - b)[l.length >> 1] || 0, wide = b => (b.box.x1 - b.box.x0) / b.text.length, size = med(ok.map(wide)), pad = .22 * med(ok.map(b => tall(b.box))), head = ok.length > 3 && ok.find(b => wide(b) > 1.4 * size && b.text.length > 4 && b.box.y1 < .2 * H);
  const zones = ok.filter(b => b !== head).map(b => { const x = Math.max(0, b.box.x0 - pad), y = Math.max(0, b.box.y0 - pad); return { x: x / W, y: y / H, w: Math.min(W, b.box.x1 + pad) / W - x / W, h: Math.min(H, b.box.y1 + pad) / H - y / H, name: cap(b.text), conf: b.conf }; });
  return { title: head ? cap(head.text) : '', zones };
}

export const fresh = z => ({ name: '', ...z, id: uid('z') });
export const all = courseId => Object.values(store.state.plates).filter(p => !courseId || p.courseId === courseId).sort((a, b) => b.updatedAt - a.updatedAt);
export const named = p => p.zones.filter(z => z.name.trim());
export const cardOf = z => Object.values(store.state.cards).find(k => k.zone === z.id);
const home = () => store.courses().find(c => c.forPlates) || Object.assign(store.addCourse({ title: 'Mes schémas', docs: [] }), { forPlates: true });
export function create({ title = '', image, w, h, courseId = null, zones = [] }) {
  const id = uid('s'), p = { id, title: title.trim() || 'Schéma', courseId: store.state.courses[courseId] ? courseId : home().id, image, w, h, createdAt: Date.now(), updatedAt: Date.now(), zones: zones.map(fresh) };
  store.state.plates[id] = p; sync(p); return p;
}
// Une carte par légende nommée. L'historique de révision suit la légende, même renommée ou déplacée.
export function sync(p) {
  if (!store.state.courses[p.courseId]) p.courseId = home().id; p.updatedAt = Date.now(); const course = store.state.courses[p.courseId], old = new Map(Object.values(store.state.cards).filter(k => k.plate === p.id).map(k => [k.zone, k]));
  let note = null; const own = () => { if (note) return note; const id = [...old.values()].map(k => k.notionId).find(i => course.own?.some(n => n.id === i)), n = id && course.own.find(n => n.id === id); if (n) { n.title = `Schéma : ${p.title}`; n.k = strip(n.title); return note = n; } return note = ownNotion(course, `Schéma : ${p.title}`); };
  for (const z of named(p)) {
    const name = z.name.trim(), known = course.analysis.notions.find(n => strip(n.title) === strip(name)), notionId = (known || own()).id, k = old.get(z.id), text = { front: `Sur « ${p.title} », où est : ${name} ?`, back: name, courseId: course.id, notionId };
    if (k) { Object.assign(k, text); old.delete(z.id); } else { const id = uid('k'); store.state.cards[id] = { id, type: 'zone', dim: 'rappel', origin: 'eleve', edited: true, plate: p.id, zone: z.id, ...text }; }
  }
  for (const k of old.values()) { store.forget(k.id); delete store.state.cards[k.id]; } store.changed(); return p;
}
export function remove(p) { for (const k of Object.values(store.state.cards)) if (k.plate === p.id) { store.forget(k.id); delete store.state.cards[k.id]; } store.forget(p.id); delete store.state.plates[p.id]; store.changed(); }

// Légende touchée : la plus proche du doigt, dans une limite raisonnable (en points d'écran).
export function hit(zones, x, y, W, H, reach = 26) {
  let best = null, d = reach; for (const z of zones) { const dx = Math.max(z.x * W - x, 0, x - (z.x + z.w) * W), dy = Math.max(z.y * H - y, 0, y - (z.y + z.h) * H), k = Math.hypot(dx, dy) + (z.w ? 0 : -8); if (k < d) { d = k; best = z; } } return best;
}
// Le nom est accepté avec une faute de frappe, jamais s'il désigne un autre repère du même schéma.
export function judge(p, zone, given) {
  const same = (a, b) => { const e = stems(a), g = stems(b); return e.length ? e.every(x => g.some(y => near(x, y))) && g.every(y => e.some(x => near(x, y))) : strip(a).trim() === strip(b).trim(); }, t = String(given || '').trim();
  if (!t) return { ok: 0, other: null }; const other = named(p).find(z => z.id !== zone.id && strip(z.name) !== strip(zone.name) && (strip(z.name) === strip(t) || same(z.name, t) && !same(zone.name, t))) || null;
  return other ? { ok: 0, other } : { ok: same(zone.name, t) ? 1 : 0, other: null };
}
// On commence par retrouver l'endroit (plus facile), puis on alterne avec redonner le nom.
export const sideOf = k => (k.fsrs?.reps || 0) % 2 ? 'nom' : 'place';
