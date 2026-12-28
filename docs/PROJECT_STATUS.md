# État du projet

Mis à jour le 28 décembre 2026. Ce fichier dit ce qui est vrai maintenant et comment reprendre. Il ne répète pas les autres : l'historique est dans CHANGELOG.md, les défauts dans KNOWN_ISSUES.md, la suite dans NEXT_TASKS.md.

## Phase actuelle
**Version 7.0.0, cycle 7, « Project Ascension ».** Terminé : audit, conception, code, tests automatiques. **Pas commencé : l'essai par de vrais élèves et sur de vrais appareils.** Rien n'est donc « validé ».

## Objectif du cycle
Une application simple en surface et complète à l'intérieur : un débutant sait quoi faire sans aide, comprend qui lui répond, et sait ce qui marche sans internet.

## Tâches terminées

| Priorité | Travail | Où |
|---|---|---|
| P0 | Audit de la 6.0 : cinq grands problèmes, mesures avant et après | UX_AUDIT.md |
| P0 | Menu simple ou complet, page « Tous les outils », accueil allégé | `ui/app.js`, `ui/home.js` |
| P0 | Dix visites guidées qui constatent les vrais gestes | ONBOARDING.md |
| P1 | Centre de connexions IA : six services possibles, états honnêtes, clés protégées | AI_PROVIDERS.md, SECURITY.md |
| P1 | Prof réglable, entraîneur d'exercices, mémoire de l'élève visible et modifiable | `ui/memory.js`, `ai/style.js` |
| P2 | Choix automatique de l'IA, expliqué ; budgets ; aucun changement sans geste | AI_ROUTER.md |
| P2 | Centre hors ligne : contrôle fichier par fichier et réparation | OFFLINE_ARCHITECTURE.md |
| P3 | Studio : garder une création dans un cahier, la modifier, la réutiliser | `ui/keep.js` |
| P3 | Aide et page d'un cours allégées, petits iPhone corrigés | UX_AUDIT.md |

## Tâches restantes
Dans l'ordre, dans NEXT_TASKS.md. La première : le retour d'un vrai iPhone ou d'un vrai iPad.

## Fichiers modifiés
68 fichiers de code et de tests, dont 22 nouveaux. Nouveaux modules : `ai/` catalog, adapters, router, keys, style ; `core/ready.js` ; `notebook/from-dom.js` ; `ui/` connections, offline, memory, keep, tour, tours, demo. L'application compte 129 modules. Point de retour : version 6.0.0, commit `90a45fc`.

## Tests effectués et résultats
Tous réussis, sauf un scénario non exécuté (IA locale, son modèle n'est pas sur la machine de test). Détail, niveaux de validation et liste de ce qui n'a **pas** été testé : TEST_REPORT.md.

## Blocages
| Blocage | Ce qu'il faut |
|---|---|
| Safari, iPhone, iPad, Apple Pencil : inaccessibles ici | un essai sur l'appareil |
| Aucune IA en ligne essayée pour de vrai | un compte, une clé et une petite dépense : décision de la propriétaire |
| Synchronisation et rappels application fermée | un serveur : décision de la propriétaire |
| Gemini | ses conditions interdisent une application ouverte aux moins de 18 ans |

## Prochaine action exacte
Lire NEXT_TASKS.md, tâche 1.

## Classement de chaque fonction
« Testée » veut dire vérifiée par un test exécuté ici, dans Chromium sous Linux.

| Fonction | Classement | Ce qui manque |
|---|---|---|
| Import (PDF, photo, Word, texte, son), analyse, fiches | fonctionnelle et testée | de vrais cours variés |
| Séances, cartes FSRS-6, quiz, examens, annales, schémas à légender | fonctionnelle et testée | des élèves |
| Prof intégré, leçon guidée, entraîneur, mémoire de l'élève | fonctionnelle et testée | relire vingt leçons sur de vrais cours |
| Studio : douze créations, discussion avec les sources, garder et modifier | fonctionnelle et testée | des élèves |
| Cahiers : stylet, clavier, PDF, recherche | fonctionnelle et testée | un vrai Apple Pencil |
| Agenda, emploi du temps, minuteur, recherche | fonctionnelle et testée | |
| Visites guidées, aide illustrée, menus simple et complet | fonctionnelle et testée | un vrai débutant |
| Hors ligne, mise à jour, sauvegarde, fusion, contrôle des fichiers | fonctionnelle et testée | mode avion sur un vrai appareil |
| Lecture de l'écriture | fonctionnelle, insuffisamment testée | de vraies pages d'élèves |
| Voix naturelle, écoute, oral, podcasts | fonctionnelle, insuffisamment testée | un vrai iPhone, de vraies voix, un cours d'une heure |
| Style iOS 26 | fonctionnelle, insuffisamment testée | Safari |
| IA sur l'appareil | fonctionnelle, insuffisamment testée | un seul petit modèle essayé, avant la 7.0 |
| Ollama, LM Studio, Claude, OpenAI, OpenRouter, autre service | partiellement vérifiée : code complet, essayé avec des services imités | un vrai serveur, une vraie clé |
| Synchronisation automatique, rappels application fermée | bloquée par une dépendance externe | un serveur |
| Vidéo fabriquée par une IA | absente, volontairement | payante partout ; l'application dessine une vidéo animée et le dit |

Aucune fonction affichée n'est une démonstration. Un écran qui ne peut pas marcher dit pourquoi.

## Cycles d'amélioration

| Cycle | Trois faiblesses choisies | Résultat |
|---|---|---|
| 0 | Perte de données à deux fenêtres ; pas de cahier ; pas d'organisation | corrigé, écrit, testé |
| 1 | Boutons et plantages jamais cherchés au hasard ; pas de lien entre la voix du professeur et les notes ; passage de page et zoom peu fluides | 2 plantages corrigés, enregistrement lié à l'écriture, page tirée. En route, 4 pertes de données trouvées et corrigées |
| 2 | Barre d'outils cachée par le clavier à l'écran ; son non relié au texte tapé ; écrans bavards quand ils sont vides | corrigés, plus « Annuler » éteint sur les pages au clavier. Fonctions absentes de Safari retirées une à une : l'app marche |
| 3 | Rien pour l'anatomie ni pour les annales, base des études de santé ; on ne sait pas si l'app est prête sans wifi ; le formulaire de l'agenda n'avait aucun test | schémas à légender, annales et dossiers progressifs, état hors ligne affiché. Les clics au hasard ont trouvé quatre défauts, dont deux graves (tâche effacée, prof muet) : corrigés, chacun avec son test, et une règle ajoutée : aucun objet rangé sous un mauvais identifiant |
| 4 | Design jugé dépassé et trop d'entrées au même niveau ; un débutant ne savait pas par où commencer ; le prof répondait toujours de la même façon | refonte de tous les écrans, premier lancement et aide illustrée, six rôles. Relire chaque écran en images a trouvé ce que les tests ne voyaient pas : un choix illisible en sombre, un bouton étiré, un samedi manquant |
| 5 | Style demandé : iOS 26 ; barres opaques qui mangeaient la page du cahier ; textes gris trop pâles dans l'agenda du mois | tout l'habillage refait, feuille du cahier en plein écran sous des îlots, contrastes contrôlés écran par écran |
| 6 | Le prof répondait sans enseigner ; voix robotique ; aucun endroit où tout créer depuis un cours | leçon guidée et neuf rôles, voix naturelle et oral sans internet, Learning Studio. En route, une perte de trait présente depuis la 3.0 trouvée et corrigée |
| 7 | Un débutant ne savait pas par où commencer ; l'IA extérieure était cachée derrière un formulaire technique ; rien ne prouvait que tout était prêt sans internet | menu simple, visites qui constatent les gestes, centre de connexions et choix expliqué, contrôle hors ligne. En route, une page de cours abîmée par deux styles du même nom et des débordements sur petit iPhone que l'ancien test ne voyait pas : corrigés, chacun avec son test |

L'audit de la version 1.0.0, fait avant la 3.0, reste lisible dans l'historique de ce fichier (commit `90a45fc`).
