# État du projet

**Mise à jour :** 29/12/2026 · **Phase :** 2, monde ouvert

## Prochaine étape précise
Vallée Genesis : la composition graphique est terminée et tient dans les limites (`outils/vallee.py`, trois cartes : hauteurs, Valaurore, côte). Reste à : 1) coder la troisième couche et le Surf en altitude dans le moteur ; 2) exporter tuiles et cartes ; 3) redessiner Bourg-en-Vol, Route 101 et Rosyères avec le même atlas ; 4) connexions, PNJ, rencontres, intérieurs, quêtes ; 5) vérifier au banc.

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
