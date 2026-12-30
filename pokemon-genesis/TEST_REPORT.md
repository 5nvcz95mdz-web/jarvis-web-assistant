# Rapport d'essais

**Version 0.4.1 · 30/12/2026.** Tout est essayé dans un conteneur sans carte graphique (rendu logiciel).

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
| Page en ligne dans un cadre isolé (`choisir.cjs`) | ✔ choix du fichier, le jeu démarre ; la visionneuse de contrôle claude.ai, sans WebGL ce jour, n'a pas pu servir (✔ en 0.3.0) |

## Parties (`sauv.cjs`, page finale, 30/12/2026)
Commencer ✔ · quitter vers l'accueil et reprendre au même pas ✔ · sauvegarde par le menu du jeu ✔ · repartir de la dernière sauvegarde ✔, l'ancienne reprise devient une copie et se rouvre ✔ · import en place libre ✔ · effacement en deux touches ✔ · rechargement de la page ✔ · nouvelle partie en place 2 ✔.

## Reprise du projet
`outils/amorcer.sh` dans un dossier vierge, puis compilation : même jeu au bit près ✔ (30/12/2026).

## Pannes provoquées
Carte graphique retirée puis rendue ✔ · erreur répétée dans l'affichage ✔ (panneau, puis suite de la partie) · fichier coupé ou étranger ✔ refusé avec la raison.

## Jeu (`banc/`, version compilée, 30/12/2026)
| Essai | Résultat |
|---|---|
| `campagne.py` : 14 épisodes d'origine et la Ligue | ✔ 14/14, 0 faute mémoire |
| 0.5.0 : 17 ouvertures | ✔ 14 jouent, 3 impossibles et expliquées |
| `recit.py` : départ, prologue, acte I, vagues, appel du rival, vallée porte à porte | ✔ 13/13, 0 faute |
| `vie.py defis` : 6 habitants, sacoche, 6 indices | ✔ |
| `vie.py sauvages` : 4 cartes × 7 h, 13 h, 19 h, 22 h | ✔ |
| `outils.py`, `dresseurs.py` | ✔ |
| Version de distribution : raccourcis d'essai absents | ✔ |

## Tableau de validation
| Fonctionnalité | État | Test effectué | Problème |
|---|---|---|---|
| Monde HD-2D rétabli (flou, halo, rayons, reflets) | Testé et fonctionnel | vallée, Crêtes, Algatia, Grand Pont, lac, scènes du récit regardés en 0.4.1 ; rendu identique à celui de la 0.3.0 | fluidité réelle inconnue |
| Placement des cartes | Testé et fonctionnel | 360 positions, 0 recouvrement lointain | — |
| Intérieurs | Testé et fonctionnel | 6 pièces regardées en 0.4.1 | barre noire des bibliothèques |
| Police, accueil, menus, réglages, panne | Testé et fonctionnel | 1920×1080, 1280×720, téléphone debout et couché (simulé) | vrai téléphone jamais essayé |
| Carnet (six pages) | Testé et fonctionnel | ordinateur et téléphone simulé | — |
| Scènes du prologue et de l'acte I dans la page | Testé et fonctionnel | Véra, arrivée, vague, nappe, moulin, lac, sommet | autres réponses : liste ci-dessous |
| Entrée en combat | Testé et fonctionnel | photos d'un combat sauvage | combat encore en écran d'origine |
| Trois parties, reprise, export, import, effacement | Testé et fonctionnel | `sauv.cjs`, 13 étapes | — |
| Choix du fichier sur la page en ligne | Testé et fonctionnel | cadre isolé local | — |
| Berceuse, boîte à musique | Implémenté mais non testé | jamais écoutée | — |
| Grottes en 3D | En développement | — | module écrit, pas branché |
| Combats en 3D | Non commencé | — | conception prête (D45) |
| Acte II dans le jeu (`recit2.py`, 7 groupes : Véra, Copistes et combat, clé avec ses deux issues, Norman/Seko/Institut/Philomène/Basile, quatre récits, huit absents avec bon et mauvais prénom) | Testé et fonctionnel | 7/7, 0 faute mémoire | Véra vue dans 2 Centres sur 14 ; lieux atteints par téléportation, pas à pied ; présence de la chercheuse après l'attaque de la Team Aqua |
| Acte II dans la page 3D | Partiel | Centre de Rosyères, Clémenti-Ville, maison de Lavis, Carnet (sept pages) en 1280×720 | autres lieux, téléphone |
| Acte III à V | Non commencé | — | — |

## Non essayé
Vrai iPhone, iPad, Android ; vraie carte graphique (donc la fluidité) ; l'appareil de l'utilisateur ; partie de plusieurs heures ; Champions dans le désordre ; Vol sans badge.
Récit : autres réponses (Véra 1 et 3, silence chez Philomène, « Oui » à Orée, rendre le sac, « À plus tard ») ; souper commencé le soir ; capture du Cornèbre ; sortie de la vallée pendant le souper ; arrivée par le sud, le pont ou les Crêtes ; phrases des huit Champions ; défaite contre un habitant.
