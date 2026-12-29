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
| | Neuf rôles : professeur, tuteur, examinateur, coach de mémorisation, vulgarisateur, expert, débatteur, correcteur, entraîneur d'exercices | testée sans IA |
| | Réglages du prof, et ce que l'application a retenu de l'élève, à lire et à corriger | testée |
| | Oral : le prof parle, écoute et répond, sans internet | testée avec des voix de synthèse et un micro simulé |
| Studio | Douze créations depuis un cours : synthèse, fiche, schéma, vidéo animée, podcast, cartes, glossaire, parcours, questions, quiz, oral, examen | testée |
| | Discuter avec ses sources, un renvoi par phrase | testée |
| | Garder une création dans un cahier et la modifier | testée |
| | Expliquer, simplifier, résumer, donner des exemples, interroger, corriger, faire des cartes, une fiche, un examen, à partir d'un cours, d'une photo, d'un PDF ou d'une page de cahier | testée sans IA |
| | IA dans l'appareil | testée avec Qwen3 0.6B seulement |
| | Connexions IA facultatives (Ollama, LM Studio, Claude, OpenAI, OpenRouter, autre), choix automatique expliqué, budget, clés protégées | testée avec des services imités, jamais avec un vrai compte |
| Mémoriser | Dix méthodes et leur sélecteur, cartes FSRS-6, séances, examens, exercices, lecture au CP | testée |
| | Schémas à légender : légendes imprimées repérées et cachées, à montrer ou à nommer | testée sur des images fabriquées pour l'essai |
| | Frises à remettre en ordre, formules à manipuler, deviner avant de lire | testée |
| | Annales et QCM depuis un texte, un PDF ou une photo, dossiers progressifs | testée sur des sujets fabriqués pour l'essai |
| | Carte de tes connaissances : notions, liens, ponts entre cours, et la raison de chaque état | testée |
| | Préparer un contrôle : sept assistants, plan jour par jour, questions vérifiées dans le cours | testée |
| | Le calcul d'une formule, pas à pas | testée |
| Organiser | Devoirs, contrôles, phrases comme « DM de maths vendredi », semaine, mois, export vers l'agenda du téléphone | testée |
| | Emploi du temps, semaines A et B, import d'un calendrier .ics | testée sur des calendriers fabriqués |
| | Minuteur, pauses, sons, historique | testée |
| | Accueil personnalisable, recherche partout | testée |
| Débuter | Menu simple ou complet, dix visites guidées qui constatent les vrais gestes, guides illustrés | testée, jamais observée avec un débutant |
| Affichage | Identité « Aube », inspirée d'iOS 26 : fond vivant réglable, commandes en verre, clair et sombre, animations et transparence réduites, texte agrandi | testée dans Chromium ; verre imité, à voir dans Safari |
| | Français, anglais, espagnol, arabe de droite à gauche : l'interface, pas les cours | testée ; traductions jamais relues par une personne dont c'est la langue |
| Écouter, voir | Dix voix naturelles (123 Mo, facultatif), sinon voix de l'appareil ou intégrée ; podcasts ; vidéo animée MP4 | testée sur ordinateur ; vitesse inconnue sur téléphone |
| Partager | Envoyer un cours ou un cahier par fichier, informations personnelles repérées et cachées, aucun compte | testée entre deux navigateurs |
| Données | Cours supprimés récupérables 30 jours, historique des créations | testée |
| | Hors ligne, contrôle et réparation de chaque fichier, aucun envoi, sauvegarde chiffrée, fusion de deux appareils | testée |
| | Synchronisation automatique entre appareils | non commencée : elle demande un serveur ; la sauvegarde la remplace |
| | Dictée et transcription d'un cours enregistré (54 Mo, facultatif), mots douteux à vérifier | testée avec des voix de synthèse |
| | Rappels quand l'application est fermée | non commencée : elle demande un serveur ; l'export vers l'agenda la remplace |
| Appareils | iPhone, iPad, Android, Safari, Firefox | implémentée, jamais lancée sur ces appareils |

## Documentation

**Où en est le projet** : [État](docs/PROJECT_STATUS.md) · [Prochaines tâches](docs/NEXT_TASKS.md) · [Défauts connus](docs/KNOWN_ISSUES.md) · [Feuille de route](docs/ROADMAP.md) · [Historique](docs/CHANGELOG.md) · [Tests](docs/TEST_REPORT.md)

**Produit** : [Vision](docs/PRODUCT_VISION.md) · [Audit de l'expérience](docs/UX_AUDIT.md) · [Premiers pas](docs/ONBOARDING.md) · [Design](docs/DESIGN_SYSTEM.md) · [Mode d'emploi](docs/USER_GUIDE.md) · [Installation](docs/INSTALLATION.md)

**Technique** : [Notes techniques](docs/TECHNICAL_NOTES.md) · [Architecture](docs/ARCHITECTURE.md) · [Sans internet](docs/OFFLINE_ARCHITECTURE.md) · [Ce que l'IA fait](docs/AI_CAPABILITIES.md) · [Services d'IA](docs/AI_PROVIDERS.md) · [Choix de l'IA](docs/AI_ROUTER.md) · [Comparaison des modèles](docs/AI_MODEL_COMPARISON.md) · [Sécurité](docs/SECURITY.md) · [Confidentialité](docs/PRIVACY.md) · [Dépendances](docs/DEPENDENCIES.md)

**Recherche** : [Apprentissage](docs/LEARNING_SCIENCE.md) · [Learning Skills](docs/LEARNING_SKILLS.md) · [Fiches de recherche](docs/RESEARCH_DATABASE.md) · [Travailler à plusieurs](docs/COMMUNITY_STUDY.md)

## Développer

Le code est dans [source/](source/). La racine de cette branche contient l'application prête à l'emploi, publiée par GitHub Pages.

`npm install`, `npm run build`, `npm test`, `npm run test:e2e`. Node 22 ou plus récent.

Licence GPL-3.0 ou ultérieure, imposée par la voix intégrée (eSpeak).
