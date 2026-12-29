# Notes techniques

Pour reprendre le code. L'architecture complète est dans ARCHITECTURE.md, le style dans DESIGN_SYSTEM.md, les versions et licences dans DEPENDENCIES.md, les défauts dans KNOWN_ISSUES.md. Ici : ce qu'il faut savoir avant de toucher à quelque chose.

## Démarrer
```
cd source && npm ci
npm run build        # dist/LearningOS.html (un fichier) et dist/web (installable)
npm test             # moteurs, moins d'une minute
node tests/e2e/run.mjs            # navigateur, environ 20 minutes
node tests/e2e/partage.mjs envoyer-puis-recevoir   # un seul scénario
```
Les tests dans le navigateur lisent `dist/` : construire avant. `LOS_VOIX=/chemin/voix` indique les fichiers de voix.

## Un écran, un bouton
* `views.nom = { render }` dessine l'écran `#nom--argument`. `actions.nom = el => …` répond à `data-act="nom"`. `leave` coupe le son et les minuteurs quand on quitte un écran.
* `html` est un gabarit qui échappe tout : ne jamais fabriquer de HTML autrement avec un texte d'élève.
* Un nom d'action ou une classe de style ne se définit qu'une fois. `npm test` le refuse sinon.
* Ordre des styles : `styles.css` (jetons, pièces), `look.css` (identité), `screens.css`, `notebook.css`. Une règle de `look.css` doit être plus précise que celle d'un écran pour l'emporter.
* `@dark(sélecteur){…}` est déplié à la construction pour l'appareil sombre et pour le thème choisi.

## Le mouvement
Tout passe par `ui/motion.js`. Pas de `@keyframes` ni de minuterie ailleurs.

| Fonction | Usage |
|---|---|
| `pass`, `swapTab` | changer d'écran, changer d'onglet |
| `morph`, `glide` | redessiner le même écran : ce qui a bougé glisse |
| `teach` | carte retournée, correction ouverte, étapes et frise |
| `play`, `cascade`, `trace`, `flip`, `burst`, `shake`, `nudge`, `vanish` | pièces de base |

Durées, courbes et ressorts sont les jetons `--m-…` de `styles.css`. « Réduire les animations », celui de l'appareil ou de l'application, coupe tout au même endroit. **Ne jamais animer la taille ou la place d'un bouton que l'on touche** : un appui pendant le mouvement tombe à côté. Animer un halo derrière lui.

## Le fond vivant
`ui/fond.js` n'écoute que des événements passifs, ne retient aucun geste, et s'arrête dès que tout est posé. Il devient immobile sur un appareil modeste ou si l'image ralentit. **La teinte d'un espace glisse sur `#fond` seul.** Posée sur `body`, cette transition faisait recalculer tous les éléments de la page à chaque image.

## Les langues
* Le français est écrit dans le code. `src/i18n/textes.tsv` donne l'anglais, l'espagnol et l'arabe : une ligne par texte, quatre colonnes.
* `{}` tient la place d'une valeur, `{#}` d'un nombre, `{1}` d'une valeur par son rang. Pluriels : `+card+cards` ; en arabe, `~un~deux~quelques~beaucoup`.
* La traduction se fait sur la page dessinée (`ui/langue.js`). Le contenu des cours est exclu par `translate="no"` et par une liste de sélecteurs. **Un motif trop large (« {} et {} ») traduirait un cours** : chercher un mot propre à l'interface.
* L'arabe se lit de droite à gauche. `build/logique.mjs` remplace « gauche » et « droite » par « début » et « fin » dans les styles à la construction ; les exceptions y sont listées. Une formule garde `dir="ltr"`.

## Données
* Rien n'écrit directement dans la base : passer par `core/store.js`, puis `changed()`.
* Une suppression laisse une trace dans `gone`, sinon l'objet revient par une vieille sauvegarde. Un cours supprimé attend 30 jours dans `core/bin.js`.
* `core/share.js` et `core/personal.js` décident de ce qui sort de l'appareil. Toute donnée nouvelle dans l'état est exclue d'un partage par construction : on part d'un état vide, on n'enlève pas.

## Points de vigilance
| Piège | Règle |
|---|---|
| Dessiner avant la fin du démarrage | attendre `booted` (`ui/app.js`), sinon un trait peut se perdre |
| IndexedDB annule ses écritures quand la page meurt | dépôt immédiat dans localStorage, `core/db.js` |
| Mesurer un débordement | avec `screen.width`, pas `innerWidth` |
| Rapprocher deux mots (`near`, `core/text.js`) | ne jamais confondre des contraires |
| Une notion a un `title`, pas un `term` | |
| Fenêtre `<dialog>` réutilisée | remettre `onclose` à zéro |
| Un texte français insère des espaces insécables | dans un test, écrire `\s` |
| `SpeechRecognition.available()` au démarrage | fait planter Chromium |

## Dépendances, en bref
Aucun cadriciel. Construction : esbuild. À l'exécution : wllama (IA locale), Tesseract et ONNX Runtime (lecture d'images et d'écriture), pdf.js et pdf-lib, TipTap (page au clavier), ts-fsrs, fflate, mp4-muxer. Les ressources lourdes sont des fichiers `assets/*.gz.bin` chargés à la demande.

## Limites techniques
Pas de serveur, donc pas de synchronisation automatique ni de rappel application fermée. Le verre est imité par le navigateur. Rien n'a été essayé dans Safari ni sur un appareil Apple.

## Vérifier une mise en ligne
Deux envois rapprochés peuvent donner deux déploiements portant le **même numéro de commit** : le second prend le bon contenu, mais s'enregistre sous l'ancien numéro. Un « success » ne suffit donc pas. Comparer `head_sha` du dernier déploiement avec le commit envoyé ; s'ils diffèrent, lire dans le journal du travail « build » le commit réellement extrait, puis envoyer la modification suivante seulement après la fin du déploiement en cours.
