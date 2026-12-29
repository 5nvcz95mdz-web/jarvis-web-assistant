// Envoyer un cours à un camarade, ou ouvrir celui qu'il a envoyé. Le fichier passe par l'élève : l'app n'envoie rien toute seule.
import { html, plural, toast, icon, slug } from './dom.js'; import { actions } from './registry.js'; import { ask, deliver, trouble } from './overlay.js'; import { go } from './app.js';
import * as store from '../core/store.js'; import { LEVELS, level } from '../core/levels.js'; import { personal, pack, unpack, isCourse, wordsIn } from '../core/share.js';
actions['course-share'] = async el => {
  const c = store.state.courses[el.dataset.id], found = personal(c);
  const r = await ask({ title: 'Envoyer ce cours', yes: 'Préparer le fichier', cls: 'share', body: html`<p>Ton camarade l’ouvrira dans son Learning OS. Rien ne part tout seul : c’est toi qui envoies le fichier, à qui tu veux.</p><div class="part"><section><h3>${icon('check', 18)}Dans le fichier</h3><p>Le titre, la matière et le texte du cours</p></section><section><h3>${icon('lock', 18)}Reste chez toi</h3><p>Tes réponses, tes notes, tes cahiers, ton agenda et tes réglages</p></section></div>${found.length ? html`<label class="check"><input type="checkbox" name="mask" checked>${plural(found.length, 'information personnelle trouvée', 'informations personnelles trouvées')} dans le texte : les cacher</label><ul class="found" translate="no">${found.slice(0, 8).map(x => html`<li>${x}</li>`)}</ul>` : html`<p class="small">Aucun nom, téléphone ni adresse e-mail repéré dans le texte. Jette quand même un œil avant d’envoyer.</p>`}` });
  if (r) await deliver(pack(c, { mask: found.length ? !!r.mask : true }), slug(c.title) + '-cours.json', 'Cours prêt à envoyer');
};
// Renvoie vrai si le fichier était un cours : l'élève voit ce qu'il contient avant de l'accepter.
export async function receive(file) {
  if (!/\.json$/i.test(file.name) || file.size > 6e6) return false; const text = await file.text(); if (!isCourse(text)) return false;
  let c; try { c = unpack(text, LEVELS.map(l => l.id)); } catch (e) { trouble(e); return true; }
  const first = c.docs[0].blocks.filter(b => b.type !== 'h').map(b => b.text).join(' ').slice(0, 220), twin = store.courses().some(x => x.title === c.title);
  const r = await ask({ title: 'Un cours reçu', yes: 'Ajouter à mes cours', cls: 'share', body: html`<div class="got" translate="no"><b>${c.title}</b><small>${[c.subject, c.level && level(c.level).name].filter(Boolean).join(', ')}</small><p>${first}…</p></div><p class="small">${plural(wordsIn(c.docs), 'mot')}. Ce texte vient de quelqu’un d’autre : compare-le avec ton cours ou demande à ton professeur.</p>` }); if (!r) return true;
  const made = store.addCourse({ ...c, level: c.level || undefined, title: twin ? c.title + ' (reçu)' : c.title }); toast('Cours ajouté'); go('c--' + made.id); return true;
}
