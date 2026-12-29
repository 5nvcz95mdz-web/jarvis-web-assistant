# État du projet

**Mise à jour :** 29/12/2026 · **Phase :** 2, monde ouvert

## Direction actuelle
**Moteur 3D HD-2D (voie B, D31 à D33)**, exigence de l'utilisateur du 29/12/2026. La ROM 2D (voie A) est conservée et sert de noyau de jeu.

## Prochaine étape précise
**Première version envoyée à l'utilisateur en privé le 29/12/2026** (page 3D tout en un et ROM 2D, version de distribution). Ensuite : 1) **en cours** : combats en 3D (arène, Pokémon dressés, caméra) ; 2) grottes, marges boisées, repli en découpes dressées pour tout objet inconnu ; 3) contenu de la vallée (rencontres, Dresseurs, quêtes) ; 4) `MIGRATION_3D.md` ; 5) deuxième envoi.

## Reprise
- Conteneur vivant : dossier de travail `G=/tmp/claude-0/s/968150303267/scratchpad/genesis`.
- Conteneur neuf : attacher en lecture `rh-hideout/pokeemerald-expansion`, `pret/pokeemerald`, `pret/agbcc`, puis `outils/amorcer.sh <ZIP de la ROM> <G>` (la ROM doit être redonnée par l'utilisateur si `/root/.claude/uploads` est vide).
- Compiler : `python3 outils/construire.py $G` (en arrière-plan, 5 à 50 s) ; version à distribuer : `--livraison` → `work/build/pokeemerald-release.gba`, sans banc d'essai ni menus de mise au point (le banc en a besoin : garder l'autre pour les essais) · Point de contrôle : `outils/sauver.sh $G "message"`.
- Tester : `banc/jeu.py` (`Jeu(G).nouvelle()`, `.aller('MAP_…', x, y)`, `.ordre('sauvage', 'SPECIES_…', niveau)`, `.vue()`, `.planche()`), servi par `src/genesis_banc.c` dans le jeu.

## Avancement
| Système | État |
|---|---|
| Audit de la ROM, sauvegarde, compilation reproductible | terminé, vérifié |
| Banc d'essai sans écran (jeu réel, captures, mémoire, commandes) | terminé |
| Français : textes, images et glyphes repris de la ROM fournie | terminé, vérifié en jeu (dialogues, combat, menus, Pokédex, PokéNav) |
| Fonctions modernes activées : Pokémon visibles, suiveurs, cycle jour/nuit (24 h = 72 min), Navidex, CT réutilisables, plafond de niveau par badges | activées ; combat et menus vérifiés |
| Hoenn ouvert, histoire découplée, niveaux adaptatifs | terminé ; 14 épisodes et la Ligue vérifiés au banc (`banc/campagne.py`) |
| Vallée Genesis (première région inédite) : 3 cartes, Grand Pont, 8 intérieurs, Bourg-en-Vol, Route 101 et Rosyères redessinés | dans le jeu, vérifiée au banc en 2D ; quêtes et rencontres à faire |
| Noyau du jeu en WebAssembly (0,54 ms par image) et liaison `genesis_3d.c` | terminés, vérifiés (0 faute mémoire) |
| Moteur 3D : Bourg-en-Vol, Route 101, Rosyères et la vallée (relief, eau, forêts, bâtiments, personnages, lumière, heure, météo, caméra) | affichés depuis le vrai jeu ; partie en temps réel essayée : départ, marche entre 9 cartes sans rupture, portes, combats, dialogues, son, sauvegarde, reprise, tactile |
| Moteur 3D : intérieurs (232 pièces) en maquette, passages de porte | terminés, une trentaine de pièces regardées, dialogue et menu vérifiés |
| Moteur 3D : reste de Hoenn | 72 cartes extérieures converties à l'exécution (0 erreur) : relief en terrasses, forêts, plages, mer, 171 bâtiments originaux, clôtures, murets, mobilier, ponts, viaduc, passerelles et radeaux |
| Moteur 3D : combats | entrée en combat en 3D faite ; le combat lui-même est encore l'écran 2D net sur le monde flouté |
| Visuels, animations, équilibrage, interface, quêtes | à faire |
