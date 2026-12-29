# État du projet

**Mise à jour :** 29/12/2026 · **Phase :** 2, monde ouvert

## Prochaine étape précise
Phase 2 : tester les outils (Surf, Vol…) et les Arènes dans le désordre, écrire les équipes de Champions par palier, puis construire la Vallée Genesis à l'est de Bourg-en-Vol (tileset original, 4 cartes reliées et plus, chemin vers Poivressel).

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
| Vallée Genesis (première région inédite) | **en cours** |
| Visuels, animations, équilibrage, interface, quêtes | à faire |
