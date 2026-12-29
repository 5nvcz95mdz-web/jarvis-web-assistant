# État du projet

Mis à jour le 29 décembre 2026. Ce fichier dit ce qui est vrai maintenant et comment reprendre. Il ne répète pas les autres : l'historique est dans CHANGELOG.md, les défauts dans KNOWN_ISSUES.md, la suite dans NEXT_TASKS.md, les pièges du code dans TECHNICAL_NOTES.md.

## Phase actuelle
**Version 8.0.1, cycle 8, « Genesis ∞ » et « Visual Identity Genesis ».** Terminé : audit, identité, code, tests automatiques. **Pas commencé : l'essai par de vrais élèves et sur de vrais appareils.** Rien n'est donc « validé ».

## Objectif du cycle
Une identité que l'on reconnaît, calme et vivante ; des outils qui relient les notions entre elles et préparent un vrai contrôle ; une application lisible en quatre langues.

## Tâches

| Priorité de la mission | Travail | État | Où |
|---|---|---|---|
| 1, 2 | Défauts trouvés en chemin : cahier envoyé avec des données en trop, π mal lu, en-tête de copie pris pour une notion, bouton de l'oral | Vérifiée | CHANGELOG.md |
| 6 | Identité « Aube », clair et sombre, tous les écrans recomposés | Vérifiée dans Chromium | DESIGN_SYSTEM.md |
| 6 | Fond vivant réglable | Vérifiée dans Chromium | `ui/fond.js` |
| 6 | Moteur d'animations unique | Vérifiée | `ui/motion.js` |
| 7 | Carte des connaissances | Vérifiée | `learning/brain.js`, `ui/brain.js` |
| 7 | Préparer un contrôle : sept assistants | Vérifiée | `learning/prepare.js` |
| 7 | Formule pas à pas | Vérifiée | `learning/simulate.js` |
| 3 | Studio : historique, annuler ; corbeille des cours | Vérifiée | `ui/made.js`, `core/bin.js` |
| 9 | Anglais, espagnol, arabe | Vérifiée pour l'affichage ; relecture humaine à faire | `src/i18n` |
| 9 | Travail à plusieurs : étude, envoi d'un cours | Vérifiée | COMMUNITY_STUDY.md |
| 8 | Vitesse mesurée, une lenteur corrigée | Vérifiée | TEST_REPORT.md |
| 9 | IA en ligne pour de vrai, synchronisation, rappels | Bloquée | tableau ci-dessous |

## Reprendre
Lire NEXT_TASKS.md, puis TECHNICAL_NOTES.md. Point de retour : version 7.0.0, commit `5383c49`. Résultats des tests et liste de ce qui n'a **pas** été testé : TEST_REPORT.md.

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
| Identité « Aube », fond vivant, animations | fonctionnelle, insuffisamment testée | Safari, un vrai iPad |
| Carte des connaissances, préparation d'un contrôle, formule pas à pas | fonctionnelle et testée | des élèves |
| Langues | fonctionnelle, insuffisamment testée | une relecture par langue |
| Envoi d'un cours ou d'un cahier | fonctionnelle et testée | un vrai envoi entre deux iPhone |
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
