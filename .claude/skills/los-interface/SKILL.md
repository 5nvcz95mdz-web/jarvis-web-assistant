---
name: los-interface
description: Design et code des écrans de Learning OS. À utiliser pour créer, modifier ou critiquer un écran, un composant, une couleur, une animation, un parcours, un premier lancement, une page d'aide ou pour réécrire un message, une erreur ou un nom de bouton, et pour adapter à l'iPad, au téléphone ou à l'ordinateur. Contient les règles du système de design, des mots et du code d'interface.
---

# Des écrans clairs, au même langage

Source de vérité du dessin : `docs/DESIGN_SYSTEM.md`. Code : `source/src/ui/`, sans cadriciel.

## Avant de dessiner
1. Nommer la personne, le moment et **la seule action** qui compte sur cet écran.
2. Regarder l'écran actuel en vrai (capture) à 390, 820, 1180 et 1440 points de large.
3. Chercher si un composant existe déjà. Un nouveau composant doit être utile à deux écrans au moins.

## Règles d'écran
* Une action principale par écran, et une seule en couleur pleine.
* Les réglages rares sont repliés sous « Avancé » ou dans le menu « … ».
* Un écran vide dit quoi faire et donne le bouton pour le faire.
* Jamais d'étiquette en capitales au-dessus d'un titre, de dégradé décoratif, d'émoji à la place d'une icône, de carte dans une carte.
* Une icône seule a toujours un nom lisible (`aria-label` et `title`). Si son sens n'est pas évident, elle a un texte.

## Trois appareils, trois expériences
| | iPad | Ordinateur | Téléphone |
|---|---|---|---|
| Navigation | barre latérale, repliée en portrait | barre latérale et raccourcis | onglets en bas |
| Cahier | plein écran, outils près du pouce | panneaux côte à côte | lecture d'abord |
| Cibles | 44 points | 32 points au moins | 44 points, actions en bas |

## Mots
Phrases courtes, tutoiement, verbes. Un bouton dit ce qui va se passer et garde son nom jusqu'au message final. Jamais : npm, serveur, cache, API, erreur 500, JSON. Détails et exemples : [references/mots.md](references/mots.md).

## Code
* Gabarits `html` : tout est échappé. `raw` seulement pour un texte que l'application a écrit elle-même.
* Un écran s'inscrit dans `views`, une action dans `actions`. Un test vérifie que chaque bouton mène à une action.
* Circularité : ne jamais lire un import au chargement du module. Écrire `after(v) { hydrate(v); }`, pas `after: hydrate`.
* Après un `await`, l'écran a pu changer : vérifier que l'élément existe encore.
* Aucune valeur de couleur, de rayon ou d'espace en dur : prendre un jeton.
* Animation de 120 à 240 ms, seulement en réponse à un geste. Rien si l'élève a demandé moins d'animations.

## Réussi quand
* `node tests/e2e/ecrans.mjs` passe, avec le nouvel écran dans sa liste ;
* une personne qui découvre l'écran sait dire ce qu'elle peut y faire en cinq secondes ;
* clair et sombre ont été regardés, pas seulement testés.
