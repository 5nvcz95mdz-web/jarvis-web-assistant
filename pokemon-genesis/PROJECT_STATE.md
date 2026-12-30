# État du projet

**Mise à jour :** 30/12/2026 · **Version :** 0.4.0 · **Étape :** histoire, tranche 3 (acte II)

## Un seul projet
**La version HD hybride 2D/3D** (D43) : une page web en 3D (`moteur3d/`) qui exécute notre jeu compilé comme noyau (règles, combats, textes, cartes). Plus aucun travail de présentation 2D, plus de `.gba` livré, aucune autre version.

## Deux règles de fond
1. **L'histoire d'abord** (D47) : « Le Vœu d'oubli », acte par acte, chaque acte jouable et essayé avant le suivant.
2. **Tout en pixel art, dans le style de Pokémon** (D52, demande du 30/12/2026) : monde, images, menus, police. Rien de peint en lisse, aucune police du système.

## Prochaine étape précise
Acte II « Les trous dans la page » (`narration/ARCHITECTURE.md` §3, `BIBLE.md`) : Véra aux insignes 2, 4, 6, Copistes, Lavis, tablettes, cahier de Norman, indices sur les onze absents ; grottes en 3D pour Myokara et le Site Météore (`grotte.js` écrit, pas branché). Ensuite actes III à V, puis combats en 3D (D45).

## Reprise
- Dossier de travail `G=/tmp/claude-0/s/968150303267/scratchpad/genesis` (conteneur vivant). Conteneur neuf : attacher en lecture `rh-hideout/pokeemerald-expansion`, `pret/pokeemerald`, `pret/agbcc`, puis `outils/amorcer.sh <ZIP de la ROM> <G>` (essayé le 30/12/2026 dans un dossier vierge : jeu identique au bit près, ≈ 5 min ; la ROM doit être redonnée si `/root/.claude/uploads` est vide).
- Jeu : `python3 outils/construire.py $G` (≈ 50 s, avec banc d'essai) ; `--livraison` (≈ 75 s) → `work/build/pokeemerald-release.gba`.
- Page : `cd moteur3d && NODE_PATH=<dossier de three et esbuild>/node_modules node construire.mjs <sortie>` avec `--rom jeu.gba` (complète et privée, `Pokemon-Genesis.html`), `--ligne` (sans le jeu, à héberger), `--essai` ; `--lien <adresse>` dans les deux premières.
- Page en ligne : artefact privé `b7a95da1-a910-44c1-ad18-066b7f85c422`, https://claude.ai/artifact/PgQDc9wCM3TATFnQd4AY7K (jamais le jeu dedans).
- Enregistrer : `outils/sauver.sh $G "message"`.

## Avancement
| Système | État |
|---|---|
| Ouverture de la page | 14 situations sur 17 (les 3 autres sont impossibles et l'expliquent), Chromium, Firefox, moteur de Safari ; jamais essayée sur un vrai téléphone ni une vraie carte graphique (`TEST_REPORT.md`) |
| Sauvegarde | trois parties, reprise, copies datées, export et import, effacement confirmé ; vérifiée |
| Histoire | **prologue et acte I jouables** (13 étapes au banc, scènes regardées dans la page) ; acte II à écrire |
| Carnet, cartons, vague d'oubli, plans de caméra, lueur du lac | faits, au pixel |
| Vallée | 3 cartes, Grand Pont, 8 intérieurs ; 6 habitants à défier, rencontres selon le lieu et l'heure, indices sur 10 absents |
| Pixel art | monde, plantes, eau, ciel, effets, police, accueil, menus, Carnet, images : faits |
| Français | textes, images et glyphes repris de la ROM fournie ; restes dans `TODO.md` |
| Hoenn ouvert, histoire d'origine découplée, niveaux adaptatifs | terminé, 14 épisodes et la Ligue vérifiés au banc |
| Monde en 3D | 72 cartes de Hoenn converties à l'exécution, la vallée, 232 pièces en maquette ; grottes encore en 2D |
| Combats | entrée en 3D ; le combat est encore l'écran d'origine, en pixels nets sur le monde en mosaïque |
| Écran-titre, crédits, sac, équipe, Pokédex, carte | encore ceux d'origine |
