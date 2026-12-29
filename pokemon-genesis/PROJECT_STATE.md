# État du projet

**Mise à jour :** 29/12/2026 · **Phase :** 2, monde ouvert

## Direction actuelle
**Moteur 3D HD-2D (voie B, D31 à D33)**, exigence de l'utilisateur du 29/12/2026. La ROM 2D (voie A) est conservée et sert de noyau de jeu.

## Prochaine étape précise
1) **En cours** : petits décors extérieurs de Hoenn (`src/hoenn_tuiles.js`, `src/convertir.js`) : forêts denses et arbres propres aux régions, clôtures, murets, fleurs, pitons, ponts, viaduc cyclable, grottes, puis découpes dressées pour tout objet restant ; Cimetronelle (plates-formes en hauteur); 2) finir l'essai d'une vraie partie dans la page (sortie de pièce, combat, son, sauvegarde et reprise, tactile), puis envoyer la première version en privé ; 3) combats en 3D ; 4) contenu de la vallée (rencontres, Dresseurs, quêtes) ; 5) `MIGRATION_3D.md`.

## Reprise
- Conteneur vivant : dossier de travail `G=/tmp/claude-0/s/968150303267/scratchpad/genesis`.
- Conteneur neuf : attacher en lecture `rh-hideout/pokeemerald-expansion`, `pret/pokeemerald`, `pret/agbcc`, puis `outils/amorcer.sh <ZIP de la ROM> <G>` (la ROM doit être redonnée par l'utilisateur si `/root/.claude/uploads` est vide).
- Compiler : `python3 outils/construire.py $G` (en arrière-plan, 5 à 50 s) · Point de contrôle : `outils/sauver.sh $G "message"`.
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
| Moteur 3D : Bourg-en-Vol, Route 101, Rosyères et la vallée (relief, eau, forêts, bâtiments, personnages, lumière, heure, météo, caméra) | affichés et regardés dans la page depuis le vrai jeu ; partie en temps réel **à essayer** |
| Moteur 3D : intérieurs (232 pièces) en maquette, passages de porte | terminés, une trentaine de pièces regardées, dialogue et menu vérifiés |
| Moteur 3D : reste de Hoenn | routes converties en 3D à l'exécution (relief, forêts, plages, mer) et regardées ; 171 bâtiments originaux posés (Poivressel, Mérouville, Lavandia, Algatia regardées) ; petits décors en cours |
| Moteur 3D : combats | à faire (affichage 2D net en attendant) |
| Visuels, animations, équilibrage, interface, quêtes | à faire |
