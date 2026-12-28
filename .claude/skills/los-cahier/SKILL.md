---
name: los-cahier
description: Cahier numérique de Learning OS, encre, Apple Pencil, pages, PDF, page au clavier, lecture de l'écriture et son relié aux notes. À utiliser dès qu'on touche source/src/notebook, ui/notebook.js ou ui/recording.js, qu'un trait est lent, perdu, décalé ou mal lu, ou qu'il est question d'export PDF, de papier, de gomme ou de paume.
---

# Une page où rien ne se perd

## Où est quoi
| Fichier | Rôle |
|---|---|
| `notebook/ink.js` | deux calques de dessin, outils, gestes, sélection |
| `notebook/geometry.js`, `render.js` | tracés compressés, dessin, papiers |
| `notebook/pages.js`, `books.js` | pages, cahiers, versions, corbeille |
| `notebook/pdf-export.js`, `import.js` | PDF dans les deux sens |
| `notebook/recognize.js` | écriture vers texte |
| `notebook/recorder.js`, `ui/recording.js` | son par morceaux, lien avec les traits |
| `ui/notebook.js` | écran, barre d'outils, menus |

## Règles
1. **Un trait posé est enregistré dans le quart de seconde.** À la fermeture, IndexedDB annule ce qui est en cours : le dépôt dans localStorage (`core/db.js`) prend le relais. Ne jamais contourner `pages.save`.
2. **Le stylet a priorité.** Dès qu'un stylet touche l'écran, le doigt déplace. Pas d'outil qui se déclenche au doigt sans l'avoir demandé.
3. **Rien ne redessine l'écran pendant un trait.** L'écran du cahier a un `update()` ; `render()` complet est interdit pendant l'écriture.
4. **Coordonnées de page, pas d'écran.** Une page fait 1000 × 1414 unités ; tout le reste est une échelle.
5. **Une version par appareil.** Si deux copies d'une page ont divergé, garder les deux.
6. L'original et ce qui est généré restent séparés : un texte lu ou résumé ne remplace jamais l'encre.

## Limites du web sur iPad, à dire et non à cacher
Pas d'accès au double toucher ni au pincement du Pencil. Pas de survol garanti. Le micro s'arrête si l'app passe derrière une autre. Le Griffonnage de l'iPad marche dans les champs de texte.

## Vérifier
`node tests/e2e/cahiers.mjs`, `documents.mjs`, `son.mjs`. Un changement de dessin se mesure avec `gros-cahier` (page de 4 000 traits, processeur ralenti 4 fois). Un changement d'enregistrement se vérifie avec `arret-brutal` et `fermeture-immediate`.

Le stylet des tests est simulé : ne pas écrire « marche avec l'Apple Pencil », mais « testé avec un stylet simulé ».
