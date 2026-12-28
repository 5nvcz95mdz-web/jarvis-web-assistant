# Learning OS

Un professeur particulier gratuit, privé, qui fonctionne sans internet, du CP à la médecine.

Tu lui donnes un cours (PDF, scan, photo, Word, PowerPoint, texte). Il repère les notions, choisit comment les faire apprendre, t'interroge, corrige, programme les révisions et suit ce que tu sais vraiment.

* **Ordinateur** : ouvre `LearningOS.html` d'un double-clic. C'est tout.
* **iPhone, iPad, Android** : voir [INSTALLATION](docs/INSTALLATION.md), il faut la version `web/`.

## Ce que ça fait, et son statut

Statuts : *non commencée*, *en développement*, *implémentée* (codée, jamais vérifiée en vrai), *testée* (vérifiée par un test exécuté ici, dans Chromium), *validée* (vérifiée par de vrais élèves ou sur le vrai appareil).
**Rien n'est « validé » pour l'instant** : aucun élève n'a encore utilisé le logiciel.

| Fonction | Statut |
|---|---|
| PDF avec texte, PDF scanné, photo, Word, texte, tableaux de PDF et Word | testée |
| PowerPoint, sous-titres, CSV | implémentée |
| Tableaux dans un scan ou une photo | non commencée : le texte est lu, pas les colonnes |
| Écriture manuscrite | implémentée au mieux : l'OCR est fait pour l'imprimé |
| Transcription d'un fichier audio | non commencée : importer une transcription écrite fonctionne |
| Analyse du cours, provenance de chaque phrase, passages manquants | testée |
| Fiches à trois niveaux, glossaire, carte du cours | testée |
| Dix Learning Skills et sélecteur adaptatif | testée |
| Cartes et répétition espacée FSRS-6 | testée |
| Séance guidée, confiance, indices, pauses, fatigue | testée |
| Examens : QCM, réponses multiples, phrases à compléter, questions ouvertes, pourquoi, liens | testée |
| Formats TCS, zones à pointer, dossiers progressifs de médecine | non commencée |
| Exercices de calcul, exemple puis guidé puis seul | testée |
| Apprentissage de la lecture (CP), avec un adulte | testée |
| Prof appuyé sur le cours, sans IA | testée |
| IA locale dans le navigateur | testée avec Qwen3 0.6B seulement |
| Écoute | testée avec la voix intégrée, implémentée avec les voix de l'appareil |
| Fichier audio WAV, vidéo MP4 | testée |
| Dictée vocale locale | implémentée, non testable ici |
| Planning adaptatif | testée |
| Sauvegarde chiffrée, fusion, effacement | testée |
| Fonctionnement hors ligne, blocage des envois | testée |
| Synchronisation automatique entre appareils | non commencée : la fusion de sauvegardes la remplace |
| iPhone, iPad, Android, Safari, Firefox | implémentée, jamais lancée sur ces appareils |

## Documentation

[Installation](docs/INSTALLATION.md) · [Mode d'emploi](docs/USER_GUIDE.md) · [Recherche scientifique](docs/SCIENTIFIC_RESEARCH.md) · [Learning Skills](docs/LEARNING_SKILLS.md) · [Architecture](docs/ARCHITECTURE.md) · [Confidentialité](docs/PRIVACY.md) · [Sécurité](docs/SECURITY.md) · [Tests](docs/TESTING.md) · [Dépendances et modèles](docs/DEPENDENCIES.md) · [Suite](docs/ROADMAP.md) · [Historique](docs/CHANGELOG.md)

## Développer

Le code est dans [source/](source/). La racine de ce dépôt contient l'application prête à l'emploi, publiée par GitHub Pages.

`npm install`, `npm run build`, `npm test`, `npm run test:e2e`. Node 22 ou plus récent.

Licence GPL-3.0 ou ultérieure, imposée par la voix intégrée (eSpeak).
