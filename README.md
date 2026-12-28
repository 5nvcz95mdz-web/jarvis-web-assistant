# Learning OS

Un professeur particulier, un cahier numérique et un agenda scolaire, gratuits et privés, qui fonctionnent sans internet, du CP à la médecine.

* **iPhone, iPad, Android** : ouvre <https://5nvcz95mdz-web.github.io/jarvis-web-assistant/> une fois avec internet, puis ajoute-la à l'écran d'accueil. Détails dans [INSTALLATION](docs/INSTALLATION.md).
* **Ordinateur** : télécharge `LearningOS.html` et ouvre-le d'un double-clic.

## Ce que ça fait, et son statut

Statuts : *non commencée*, *en développement*, *implémentée* (codée, jamais vérifiée en vrai), *testée* (vérifiée par un test exécuté ici, dans Chromium sous Linux), *validée* (vérifiée par de vrais élèves ou sur le vrai appareil).
**Rien n'est « validé » pour l'instant** : aucun élève n'a encore utilisé le logiciel et il n'a jamais été lancé ici sur un vrai iPad.

| Partie | Fonction | Statut |
|---|---|---|
| Cahiers | Stylet, pression, gomme, surligneur, formes, sélection, zoom, deux doigts, annuler | testée avec un stylet simulé |
| | Page au clavier : titres, listes, tableaux, formules, images, liens | testée |
| | Sept papiers, couvertures, dossiers, chapitres, favoris, archives, corbeille, recherche | testée |
| | Import, annotation et export de PDF | testée |
| | Lecture de l'écriture | testée sur de l'écriture attachée simulée et des photos fabriquées ; quelques lettres fausses, à relire |
| | Réviser ces notes : cartes, exercices, fiche, résumé et cours depuis un cahier, sans changer les pages | testée |
| | Cours enregistré, lié à ce qu'on écrit | testée avec un micro simulé |
| | Enregistrement continu, reprise après une fermeture brutale, deux fenêtres ouvertes | testée |
| Prof | Leçon guidée : situe l'élève, explique, vérifie, change d'explication, exerce | testée |
| | Neuf rôles : professeur, tuteur, examinateur, coach de mémorisation, vulgarisateur, expert, débatteur, correcteur, créateur d'exercices | testée sans IA |
| | Oral : le prof parle, écoute et répond, sans internet | testée avec des voix de synthèse et un micro simulé |
| Studio | Douze créations depuis un cours : synthèse, fiche, schéma, vidéo animée, podcast, cartes, glossaire, parcours, questions, quiz, oral, examen | testée |
| | Discuter avec ses sources, un renvoi par phrase | testée |
| | Expliquer, simplifier, résumer, donner des exemples, interroger, corriger, faire des cartes, une fiche, un examen, à partir d'un cours, d'une photo, d'un PDF ou d'une page de cahier | testée sans IA |
| | IA dans l'appareil | testée avec Qwen3 0.6B seulement |
| | IA d'un serveur choisi par l'élève (Ollama, LM Studio, service compatible OpenAI), page à part | testée avec un faux serveur |
| Mémoriser | Dix méthodes et leur sélecteur, cartes FSRS-6, séances, examens, exercices, lecture au CP | testée |
| | Schémas à légender : légendes imprimées repérées et cachées, à montrer ou à nommer | testée sur des images fabriquées pour l'essai |
| | Frises à remettre en ordre, formules à manipuler, deviner avant de lire | testée |
| | Annales et QCM depuis un texte, un PDF ou une photo, dossiers progressifs | testée sur des sujets fabriqués pour l'essai |
| Organiser | Devoirs, contrôles, phrases comme « DM de maths vendredi », semaine, mois, export vers l'agenda du téléphone | testée |
| | Emploi du temps, semaines A et B, import d'un calendrier .ics | testée sur des calendriers fabriqués |
| | Minuteur, pauses, sons, historique | testée |
| | Accueil personnalisable, recherche partout | testée |
| Débuter | Premier lancement guidé, guides illustrés, vérification de l'appareil | testée |
| Affichage | Style iOS 26 : barres en verre flottantes, clair et sombre, transparence réduite, texte agrandi | testée dans Chromium ; imitation du verre d'Apple, à voir dans Safari |
| Écouter, voir | Dix voix naturelles (123 Mo, facultatif), sinon voix de l'appareil ou intégrée ; podcasts ; vidéo animée MP4 | testée sur ordinateur ; vitesse inconnue sur téléphone |
| Données | Hors ligne, aucun envoi, sauvegarde chiffrée, fusion de deux appareils | testée |
| | Synchronisation automatique entre appareils | non commencée : elle demande un serveur ; la sauvegarde la remplace |
| | Dictée et transcription d'un cours enregistré (54 Mo, facultatif), mots douteux à vérifier | testée avec des voix de synthèse |
| | Rappels quand l'application est fermée | non commencée : elle demande un serveur ; l'export vers l'agenda la remplace |
| Appareils | iPhone, iPad, Android, Safari, Firefox | implémentée, jamais lancée sur ces appareils |

## Documentation

[État du projet](docs/PROJECT_STATUS.md) · [Défauts connus](docs/KNOWN_ISSUES.md) · [Prochaines tâches](docs/NEXT_TASKS.md) · [Suite](docs/PRODUCT_ROADMAP.md) · [Design](docs/DESIGN_SYSTEM.md) · [Audit des écrans](docs/UX_AUDIT.md) · [Recherche](docs/RESEARCH_DATABASE.md) · [Historique](docs/CHANGELOG.md)

[Installation](docs/INSTALLATION.md) · [Mode d'emploi](docs/USER_GUIDE.md) · [Confidentialité](docs/PRIVACY.md) · [Sécurité](docs/SECURITY.md) · [Tests](docs/TEST_REPORT.md) · [Architecture](docs/ARCHITECTURE.md) · [Architecture de l'IA](docs/AI_ARCHITECTURE.md) · [Comparaison des IA](docs/AI_MODEL_COMPARISON.md) · [Dépendances et modèles](docs/DEPENDENCIES.md) · [Recherche scientifique](docs/LEARNING_SCIENCE.md) · [Learning Skills](docs/LEARNING_SKILLS.md)

## Développer

Le code est dans [source/](source/). La racine de cette branche contient l'application prête à l'emploi, publiée par GitHub Pages.

`npm install`, `npm run build`, `npm test`, `npm run test:e2e`. Node 22 ou plus récent.

Licence GPL-3.0 ou ultérieure, imposée par la voix intégrée (eSpeak).
