# État du projet

**Mise à jour :** 29/12/2026 · **Version :** 0.2.0 · **Étape :** 2, stabiliser

## Un seul projet
**La version HD hybride 2D/3D** (D43, directive du 29/12/2026) : une page web en 3D (`moteur3d/`) qui exécute notre jeu compilé comme noyau (règles, combats, textes, cartes). Les sources du jeu font partie de ce projet et ne changent que pour le servir. Plus aucun travail de présentation 2D, plus de `.gba` livré, aucune autre version.

## Ordre imposé
1 réparer ✔ · **2 stabiliser** · 3 audit · 4 direction artistique · 5 environnements · 6 animation · 7 monde ouvert · 8 Pokédex · 9 équilibrage · 10 contenu · 11 finition · 12 essais · 13 livraison. Détail dans `TODO.md`.

## Prochaine étape précise
Mode allégé pour les appareils sans accélération graphique (mesuré : 300 ms par image en rendu logiciel, dont ombres 90, sol 100, géométrie le reste), puis audit écrit des faiblesses, puis combats en 3D (conception dans `DESIGN_DECISIONS.md`, D45).

## Reprise
- Dossier de travail `G=/tmp/claude-0/s/968150303267/scratchpad/genesis` (conteneur vivant). Conteneur neuf : attacher en lecture `rh-hideout/pokeemerald-expansion`, `pret/pokeemerald`, `pret/agbcc`, puis `outils/amorcer.sh <ZIP de la ROM> <G>` (jamais essayé ; la ROM doit être redonnée si `/root/.claude/uploads` est vide).
- Jeu : `python3 outils/construire.py $G` (≈ 50 s, avec banc d'essai) ; `--livraison` (≈ 75 s) → `work/build/pokeemerald-release.gba`.
- Page : `cd moteur3d && NODE_PATH=<dossier de three et esbuild>/node_modules node construire.mjs <sortie>` avec `--rom jeu.gba` (complète et privée, `Pokemon-Genesis.html`), `--ligne` (sans le jeu, à héberger), `--essai` ; `--lien <adresse>` dans les deux premières.
- Page en ligne : artefact privé `b7a95da1-a910-44c1-ad18-066b7f85c422`, https://claude.ai/artifact/PgQDc9wCM3TATFnQd4AY7K (jamais le jeu dedans).
- Enregistrer : `outils/sauver.sh $G "message"`.

## Avancement
| Système | État |
|---|---|
| Ouverture de la page | **réparée** : 14 situations sur 17 (les 3 autres sont impossibles et l'expliquent), Chromium, Firefox, moteur de Safari ; jamais essayée sur un vrai téléphone ni une vraie carte graphique (`TEST_REPORT.md`) |
| Sauvegarde | du jeu, instantanée, export et import ; une même sauvegarde pour toutes les versions ; vérifiée |
| Français | textes, images et glyphes repris de la ROM fournie ; vérifié en jeu ; restes dans `TODO.md` |
| Hoenn ouvert, histoire découplée, niveaux adaptatifs | terminé, 14 épisodes et la Ligue vérifiés au banc |
| Monde en 3D | 72 cartes de Hoenn converties à l'exécution, la vallée (région inédite), 232 pièces en maquette ; grottes encore en 2D |
| Combats | entrée en 3D ; le combat lui-même est encore l'écran 2D net sur le monde flouté |
| Vallée | 3 cartes, Grand Pont, 8 intérieurs ; ni rencontres, ni Dresseurs, ni quêtes |
| Animation, équilibrage, quêtes, interface HD | à faire |
