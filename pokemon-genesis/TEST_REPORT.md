# Rapport d'essais

**Version 0.3.0 · 30/12/2026.** Tout est essayé dans un conteneur sans carte graphique (rendu logiciel).

## Ouverture (`moteur3d/essais/ouverture.cjs`, page finale)
| Situation | Résultat |
|---|---|
| Fichier ouvert dans un navigateur ; page servie par un site ; téléphone portrait et paysage (simulés) ; petite fenêtre ; fenêtre de taille nulle | ✔ joue |
| Aperçu isolé sans stockage ; règles strictes sans WebAssembly ; images intégrées interdites ; pas de décompression ; base bloquée ; base muette ; carte sans rendu flottant | ✔ joue |
| Aperçu qui n'exécute rien ; WebGL absent ; WebGL 1 | ✘ impossible, message juste affiché |

| Navigateur | Vraie partie |
|---|---|
| Chromium 159 | ✔ départ, marche, menu, sauvegarde, rechargement, reprise |
| Firefox 140 (ordinaire et anti-pistage renforcé) | ✔ monde affiché, marche |
| WebKitGTK 2.52 (moteur de Safari) | ✔ monde affiché, marche |
| Visionneuse d'artefacts, ordinateur et téléphone | ✔ choix du fichier, partie, rechargement, reprise, 0 erreur |

## Parties (`sauv.cjs`, page finale, 30/12/2026)
Commencer ✔ · quitter vers l'accueil et reprendre au même pas ✔ · sauvegarde par le menu du jeu ✔ · repartir de la dernière sauvegarde ✔, l'ancienne reprise devient une copie et se rouvre ✔ · import en place libre ✔ · effacement en deux touches ✔ · rechargement de la page ✔ · nouvelle partie en place 2 ✔.

## Reprise du projet
`outils/amorcer.sh` dans un dossier vierge, puis compilation : même jeu au bit près ✔ (30/12/2026).

## Pannes provoquées
Carte graphique retirée puis rendue ✔ · erreur répétée dans l'affichage ✔ (panneau, puis suite de la partie) · fichier coupé ou étranger ✔ refusé avec la raison.

## Jeu (`banc/`, version compilée)
14 épisodes de l'histoire et la Ligue ✔ · équipes des Champions par palier ✔ · outils de terrain ✔ · 0 faute mémoire.

## Non essayé
Vrai iPhone, iPad, Android ; vraie carte graphique (donc la fluidité) ; l'appareil de l'utilisateur ; partie de plusieurs heures ; PNJ et intérieurs de la vallée ; Champions dans le désordre ; Vol sans badge.
