# Tests

Exécutés le 28 décembre 2026 sous Linux, 4 cœurs, sans carte graphique, dans Chromium (Playwright). Sauf mention, le navigateur est mis hors ligne **avant** l'ouverture.

**Moteurs** (`npm test`) : 44 réussis sur 44. **Application** (`npm run test:e2e`) : 69 scénarios réussis sur 69, plus 3 parcours de clics au hasard. Un scénario seul : `node tests/e2e/cahiers.mjs stylet`.

| Fichier | Ce qui est vérifié | Résultats notables |
|---|---|---|
| `cahiers` (12) | pression, gomme au dos du stylet, paume ignorée, pincement, formes, caches, lasso, texte, image, deux fenêtres, navigateur tué, 300 pages, téléphone, page tirée, gomme pour surligneur | 12 traits sur 12 retrouvés, navigateur tué 0,4 s après le dernier. Page de 4 000 traits affichée en 57 ms, processeur ralenti 4 fois |
| `documents` (9) | éditeur, texte collé dangereux, PDF importé, annoté et exporté, accents et formules dans le PDF, lecture de l'écriture, carte depuis un dessin, prof sur une page, photo | PDF relu avec un autre logiciel (poppler). Capitales tracées au stylet lues à 95 % |
| `son` (7) | cours enregistré, son décodé et comparé à la durée, réécoute, pages qui suivent, navigateur arrêté, deux fenêtres, sauvegarde, micro absent | 8 s gardées sur 9,3 s après un arrêt brutal. **Micro simulé** |
| `application` (16) | hors ligne, reprise des données de la version 1, sauvegardes, deux versions d'une page, effacement, mise à jour, mode connecté, réseau, agenda, minuteur, recherche, stockage plein, fermeture immédiate, corbeille | 0 perte sur 120 fermetures dans l'instant qui suit un trait et une tâche. Stockage plein **simulé** |
| `ecrans` (13) | 23 écrans en six tailles sans débordement, règles WCAG 2.1 A et AA (axe-core) en clair et en sombre, clavier seul, zoom 200 %, clavier à l'écran simulé, fonctions récentes retirées comme dans un Safari plus ancien | 0 violation automatique. Cela ne remplace pas un essai avec un lecteur d'écran |
| `cours` (12) | documents, séance, erreurs, veille d'examen, examen, prof, reprise, audio, vidéo, IA locale, primaire, appareil faible | Vidéo de 92 s en 8 s. Qwen3 0.6B : réponse en 29 s. 76 000 caractères analysés en 1,6 s, processeur ralenti 6 fois |
| `hasard` (3) | clics au hasard sur tous les écrans, graine fixe | plus de 7 000 actions ; deux plantages trouvés, corrigés |
| `boutons` (unitaire) | chaque bouton écrit dans le code mène à une action, chaque lien à un écran | aucun bouton sans effet |

## Pas testé
* **Aucun appareil réel** : iPad, iPhone, Android, Windows, macOS. L'Apple Pencil est remplacé par un stylet simulé qui passe par le vrai chemin d'entrée de Chromium. « Hors ligne » veut dire réseau coupé dans le navigateur, pas le mode avion.
* **Safari et Firefox** : leurs moteurs n'ont pas pu être téléchargés ici.
* Écriture attachée, vraies photos prises de travers, voix du système, dictée, PowerPoint, vrai manque de place, longue réunion enregistrée (le plus long essai dure 10 secondes).
* Un vrai service d'IA en ligne : seulement un faux serveur. Les modèles conseillés (Qwen3.5, Gemma 4) : seulement Qwen3 0.6B.
* L'effet sur l'apprentissage : aucun élève n'a participé.

`LOS_MODEL=/chemin/modele.gguf node tests/e2e/cours.mjs ia` relance le test de l'IA ; sans cette variable, il est ignoré.
