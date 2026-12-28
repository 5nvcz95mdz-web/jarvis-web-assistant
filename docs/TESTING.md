# Tests

Exécutés le 28 décembre 2026 sous Linux, 4 cœurs, 15 Go de mémoire, sans carte graphique, dans Chromium (Playwright). Sauf `web` et `reseau`, le navigateur est mis hors ligne **avant** l'ouverture.

**Moteurs** (`npm test`) : 21 réussis sur 21. **Application** (`npm run test:e2e`) : 16 scénarios réussis sur 16.

| Demande | Test | Résultat |
|---|---|---|
| Cours simple, cours complexe, notion mal comprise, réponse partielle, erreur répétée, prérequis | unitaires | réussi |
| PDF texte, PDF scanné, Word, photo, document incomplet, tableau | `documents` | réussi ; scan et photo **nets** reconnus à 95 % de confiance |
| Cartes, planification, progrès | `seance`, `erreurs` | réussi |
| Examen proche : mini-examens dans la séance | `veille` | réussi |
| Examen, correction, nouvelle question | `examen` | réussi, 10 questions |
| Exercices et lecture au CP | `primaire` | réussi |
| Prof sans IA, question hors du cours | `prof` | réussi, il dit que le cours n'en parle pas |
| IA locale | `ia` | réussi, Qwen3 0.6B, chargé en 2,6 s, réponse en 29 s |
| Fichier audio | `audio` | WAV de 57 s |
| Vidéo | `video` | MP4 1280 × 720 de 92 s, produit en moins de 10 s |
| Fermeture et réouverture, séance reprise | `persistance` | réussi |
| Sauvegarde chiffrée, mauvais mot de passe, récupération, effacement | `sauvegarde` | réussi |
| Serveur éteint et réseau coupé | `web` | réussi, OCR compris |
| Capture réseau, envois forcés | `reseau` | 0 requête reçue |
| Appareil faible | `faible` | processeur ralenti 6 fois : 76 000 caractères analysés en 2 s environ |
| Téléphone 390 × 844 | `mobile` | 18 écrans sans débordement, cibles de 44 px |

## Pas testé
* Aucun appareil réel : iPhone, iPad, Android, Windows, macOS. « Hors ligne » veut dire réseau coupé dans le navigateur, pas le mode avion d'un téléphone.
* Safari et Firefox : leurs moteurs n'ont pas pu être téléchargés ici.
* Vraies photos prises de travers, écriture manuscrite, voix du système, dictée vocale, PowerPoint, manque de mémoire réel.
* Les modèles conseillés (Qwen3.5, Gemma 4) : seul un modèle plus petit a été lancé.
* L'effet sur l'apprentissage : aucun élève n'a participé.

`LOS_MODEL=/chemin/modele.gguf node tests/e2e/run.mjs ia` relance le test de l'IA ; sans cette variable, il est ignoré.
