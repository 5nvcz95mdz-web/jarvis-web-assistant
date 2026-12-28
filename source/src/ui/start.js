// Premier jour : la classe, le premier geste, puis cinq étapes qui se cochent toutes seules. Rien n'est obligatoire.
import { html, raw, icon, toast, plural } from './dom.js'; import { views, actions } from './registry.js'; import * as store from '../core/store.js'; import * as books from '../notebook/books.js';
import { LEVELS, level } from '../core/levels.js'; import { fromText } from '../document/extract.js'; import { installCard, installed, isReady, inBrowser } from './install.js'; import { render, go } from './app.js';
const GROUPS = [['Primaire', 'primaire'], ['Collège', 'college'], ['Lycée', 'lycee'], ['Supérieur', 'sup'], ['Santé', 'sante']];
views.bienvenue = { focus: true, render: () => html`<div class="welcome"><p class="date">Bienvenue</p><h1 tabindex="-1">Ton prof de poche, qui t’aide à retenir</h1><p class="lead">Écris ou ajoute tes cours. Learning OS les transforme en questions, et te les repose juste avant que tu oublies. Gratuit, sans compte, sans internet.</p>${installCard()}<section class="panel"><h2>Tu es en quelle classe ?</h2><p>Les questions, les mots et la durée des séances s’adaptent. Tu pourras changer plus tard.</p>${GROUPS.map(([t, b]) => html`<div class="lv"><h3>${t}</h3><div class="chips">${LEVELS.filter(l => l.band === b).map(l => html`<button class="chip" data-act="set-level" data-id="${l.id}">${l.name}</button>`)}</div></div>`)}</section><p class="small">Rien n’est envoyé sur internet. <a href="#reglages--sauvegarde">J’ai déjà une sauvegarde</a></p></div>` };
actions['set-level'] = el => { store.state.profile.level = el.dataset.id; store.state.profile.minutes = { primaire: 15, college: 25, lycee: 40, sup: 60, sante: 90 }[level(el.dataset.id).band]; store.changed(); go('depart'); };
views.depart = { focus: true, render: () => html`<div class="welcome"><p class="step">Étape 2 sur 2</p><h1 tabindex="-1">Par quoi veux-tu commencer ?</h1><p class="lead">Choisis un point de départ. Tout le reste sera là quand tu en auras besoin.</p><ul class="rows one">${[['first-book', 'cahiers', 'plume', 'Écrire dans un cahier', 'Au stylet, au doigt ou au clavier'], ['#ajouter', 'cours', 'import', 'Réviser un cours que j’ai déjà', 'Un PDF, une photo, un document, ou un texte collé'], ['#agenda', 'agenda', 'plan', 'Noter mes devoirs et mes contrôles', 'Les révisions se calent sur les dates'], ['demo', 'jour', 'eye', 'Regarder avec un exemple', 'Un petit cours tout prêt, facile à supprimer']].map(([to, s, i, t, d]) => { const b = html`<i class="tile lg">${icon(i)}</i><span><b>${t}</b><small>${d}</small></span>`; return html`<li>${to[0] === '#' ? html`<a href="${to}" data-s="${s}">${b}</a>` : html`<button data-act="${to}" data-s="${s}">${b}</button>`}</li>`; })}</ul><a class="link" href="#accueil">Aller directement à l’accueil</a></div>` };
actions['first-book'] = async () => { const nb = await books.create({ title: 'Mon premier cahier', color: 'bleu', paper: 'seyes', kind: 'ink' }); go('cahier--' + nb.id); };
// Le cours d'exemple suit le niveau. Il est signalé comme exemple et se supprime comme un autre.
const DEMO = {
  primaire: ['Le cycle de l’eau', 'Sciences', `Le cycle de l’eau
L’évaporation est le passage de l’eau liquide à l’état de vapeur. Le Soleil chauffe la mer, donc une partie de l’eau s’évapore.
La condensation est le passage de la vapeur d’eau à l’état liquide. En montant, la vapeur refroidit, donc elle forme de petites gouttes. Ces gouttes forment les nuages.
Les précipitations sont l’eau qui tombe des nuages. Par exemple, la pluie, la neige et la grêle sont des précipitations.
Le ruissellement est l’écoulement de l’eau à la surface du sol. Il conduit l’eau vers les rivières, puis vers la mer.
L’infiltration est l’entrée de l’eau dans le sol. Elle remplit les nappes souterraines.
Une nappe souterraine est une réserve d’eau située dans le sol.`],
  college: ['La photosynthèse', 'SVT', `La photosynthèse
La photosynthèse est le processus par lequel les plantes vertes fabriquent leur matière organique à partir de lumière, d’eau et de dioxyde de carbone. Elle libère du dioxygène.
Un chloroplaste est la partie de la cellule végétale où se déroule la photosynthèse. Les chloroplastes contiennent de la chlorophylle.
La chlorophylle est un pigment vert qui capte la lumière.
Un stomate est une petite ouverture à la surface de la feuille. Les stomates laissent entrer le dioxyde de carbone.
La sève brute est un liquide composé d’eau et de sels minéraux. Elle monte des racines vers les feuilles.
La sève élaborée est un liquide riche en sucres. Elle circule des feuilles vers tous les organes de la plante.
La nuit, la plante ne reçoit pas de lumière, donc la photosynthèse s’arrête. La respiration, elle, continue jour et nuit.`],
  sup: ['Le débit cardiaque', 'Physiologie', `Le débit cardiaque
Le débit cardiaque est le volume de sang éjecté par chaque ventricule en une minute. Au repos, il est d’environ 5 litres par minute chez l’adulte.
Dc = Fc × VES
La fréquence cardiaque est le nombre de battements du cœur par minute.
Le volume d’éjection systolique est le volume de sang éjecté par un ventricule à chaque battement.
La précharge est le degré d’étirement des fibres musculaires du ventricule à la fin de la diastole. Une hausse du retour veineux augmente la précharge, donc le volume d’éjection systolique augmente.
La postcharge est la résistance que le ventricule doit vaincre pour éjecter le sang. Une hausse de la pression artérielle augmente la postcharge.
La contractilité est la force de contraction du muscle cardiaque, indépendamment de la précharge et de la postcharge.
La diastole est la phase de relâchement et de remplissage du cœur. La systole est la phase de contraction et d’éjection.`],
};
actions.demo = () => { const b = level(store.state.profile.level).band, [title, subject, text] = DEMO[b === 'primaire' ? 'primaire' : b === 'sup' || b === 'sante' ? 'sup' : 'college'], old = store.courses().find(c => c.demo), c = old || store.addCourse({ title: 'Exemple : ' + title[0].toLowerCase() + title.slice(1), subject, docs: [fromText(text, 'Cours d’exemple')] }); c.demo = true; store.changed(); go('accueil'); toast('Voici un cours d’exemple. Appuie sur « Commencer » pour essayer une séance.'); };

// Les cinq étapes se vérifient sur l'état réel : rien n'est coché sur parole.
const steps = () => [
  { t: inBrowser() ? 'Mettre l’app sur cet appareil' : 'Garder l’app sans wifi', d: 'Pour l’ouvrir même en avion', ok: isReady() && (installed() || !inBrowser()), to: 'aide--installer', b: 'Voir comment' },
  { t: 'Écrire dans un cahier', d: 'Stylet, doigt ou clavier', ok: books.all().length > 0, act: 'first-book', b: 'Créer un cahier' },
  { t: 'Ajouter un cours', d: 'PDF, photo, document ou texte', ok: store.courses().some(c => c.kind !== 'lecture'), to: 'ajouter', b: 'Ajouter' },
  { t: 'Faire une première séance', d: 'Quelques minutes suffisent', ok: store.state.sessions.length > 0, act: 'start-session', b: 'Commencer', off: !store.courses().length },
  { t: 'Enregistrer une sauvegarde', d: 'Un fichier à garder ailleurs', ok: !!store.state.lastBackup, to: 'reglages--sauvegarde', b: 'Sauvegarder', off: !books.all().length && !store.courses().length },
];
let open = false;
export function startCard() {
  const card = installCard(); if (store.state.profile.start === 'off') return card; const l = steps(), n = l.filter(s => s.ok).length; if (n === l.length) return html`${card}<section class="start"><p><b>Tu as fait le tour.</b> Les guides restent dans Aide.</p><button class="btn sm" data-act="start-off">Compris</button></section>`;
  const next = l.find(s => !s.ok && !s.off), go1 = (s, main) => s.act ? html`<button class="btn sm ${main}" data-act="${s.act}">${s.b}</button>` : html`<a class="btn sm ${main}" href="#${s.to}">${s.b}</a>`;
  return html`${card}<section class="start" aria-label="Pour bien démarrer"><div class="startl"><span class="pie" style="--k:${n / l.length}" aria-hidden="true"></span><p><b>${next.t}</b><small>${next.d}. ${plural(n, 'étape faite', 'étapes faites')} sur ${l.length}.</small></p>${go1(next, '')}<button class="link" data-act="start-open" aria-expanded="${String(open)}">${open ? 'Réduire' : 'Toutes les étapes'}</button></div>${open ? html`<ul class="list">${l.map(s => html`<li class="${s.ok ? 'done' : ''}"><div><b>${s.t}</b><small>${s.ok ? 'C’est fait' : s.d}</small></div>${s.ok ? icon('check') : s.off ? html`<small>après un cours</small>` : go1(s, '')}</li>`)}</ul><button class="link" data-act="start-off">Ne plus afficher ces étapes</button>` : ''}</section>`;
}
actions['start-open'] = () => { open = !open; render(true); }; actions['start-off'] = () => { store.state.profile.start = 'off'; store.changed(); render(true); toast('Tu retrouveras tout dans Aide.'); };
// Une phrase au premier passage dans un espace, avec le guide à portée de doigt. Elle ne revient plus une fois comprise.
const TIPS = { cahiers: ['Un cahier s’ouvre d’un toucher. Tout ce que tu écris est enregistré tout seul.', 'cahier'], cours: ['Ajoute un document : il devient une fiche, des cartes et des questions, avec toujours le passage d’origine.', 'cours'], reviser: ['Si tu ne sais pas quoi faire, lance la séance du jour : elle choisit pour toi.', 'reviser'], prof: ['Le prof répond à partir de ton cours. Une IA gratuite, facultative, le rend plus bavard.', 'prof'], agenda: ['Écris une phrase, comme « contrôle de maths vendredi ». La date est comprise toute seule.', 'agenda'], concentration: ['25 minutes de travail, 5 de pause : change ces durées comme tu veux.', 'pomodoro'] };
export const tip = id => { const t = TIPS[id]; return !t || !store.state.profile.level || (store.state.profile.tips || []).includes(id) ? '' : html`<aside class="tip"><p>${t[0]}</p><a class="link" href="#aide--${t[1]}">Voir le guide</a><button class="btn sm" data-act="tip-ok" data-id="${id}">Compris</button></aside>`; };
actions['tip-ok'] = el => { (store.state.profile.tips ||= []).push(el.dataset.id); store.changed(); el.closest('.tip').remove(); };
