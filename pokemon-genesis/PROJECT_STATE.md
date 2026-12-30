# État du projet

**Mise à jour :** 30/12/2026 · **Version :** 0.3.0 · **Étape :** 4, direction artistique

## Un seul projet
**La version HD hybride 2D/3D** (D43, directive du 29/12/2026) : une page web en 3D (`moteur3d/`) qui exécute notre jeu compilé comme noyau (règles, combats, textes, cartes). Les sources du jeu font partie de ce projet et ne changent que pour le servir. Plus aucun travail de présentation 2D, plus de `.gba` livré, aucune autre version.

## Ordre imposé
1 réparer ✔ · 2 stabiliser ✔ · 3 audit ✔ · **4 direction artistique** · 5 environnements · 6 animation · 7 monde ouvert · 8 Pokédex · 9 équilibrage · 10 contenu · 11 finition · 12 essais · 13 livraison. Détail dans `TODO.md`.

## Prochaine étape précise
Direction artistique (D46 : lumière de midi, nuit, pavages), puis environnements en commençant par les 92 cartes souterraines en 3D, puis combats en 3D (D45).

## Reprise
- Dossier de travail `G=/tmp/claude-0/s/968150303267/scratchpad/genesis` (conteneur vivant). Conteneur neuf : attacher en lecture `rh-hideout/pokeemerald-expansion`, `pret/pokeemerald`, `pret/agbcc`, puis `outils/amorcer.sh <ZIP de la ROM> <G>` (essayé le 30/12/2026 dans un dossier vierge : jeu identique au bit près, ≈ 5 min ; la ROM doit être redonnée si `/root/.claude/uploads` est vide).
- Jeu : `python3 outils/construire.py $G` (≈ 50 s, avec banc d'essai) ; `--livraison` (≈ 75 s) → `work/build/pokeemerald-release.gba`.
- Page : `cd moteur3d && NODE_PATH=<dossier de three et esbuild>/node_modules node construire.mjs <sortie>` avec `--rom jeu.gba` (complète et privée, `Pokemon-Genesis.html`), `--ligne` (sans le jeu, à héberger), `--essai` ; `--lien <adresse>` dans les deux premières.
- Page en ligne : artefact privé `b7a95da1-a910-44c1-ad18-066b7f85c422`, https://claude.ai/artifact/PgQDc9wCM3TATFnQd4AY7K (jamais le jeu dedans).
- Enregistrer : `outils/sauver.sh $G "message"`.

## Avancement
| Système | État |
|---|---|
| Ouverture de la page | **réparée** : 14 situations sur 17 (les 3 autres sont impossibles et l'expliquent), Chromium, Firefox, moteur de Safari ; jamais essayée sur un vrai téléphone ni une vraie carte graphique (`TEST_REPORT.md`) |
| Sauvegarde | trois parties, reprise instantanée, sauvegarde du menu, quatre copies datées par partie, export et import, effacement confirmé ; vérifiée |
| Français | textes, images et glyphes repris de la ROM fournie ; vérifié en jeu ; restes dans `TODO.md` |
| Hoenn ouvert, histoire découplée, niveaux adaptatifs | terminé, 14 épisodes et la Ligue vérifiés au banc |
| Monde en 3D | 72 cartes de Hoenn converties à l'exécution, la vallée (région inédite), 232 pièces en maquette ; grottes encore en 2D |
| Combats | entrée en 3D ; le combat lui-même est encore l'écran 2D net sur le monde flouté |
| Vallée | 3 cartes, Grand Pont, 8 intérieurs ; ni rencontres, ni Dresseurs, ni quêtes |
| Animation, équilibrage, quêtes, interface HD | à faire |
