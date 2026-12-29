# Pokémon Genesis ∞

Évolution en monde ouvert de *Pokémon Version Émeraude* (France) : un monde en 3D éclairé en temps réel, des personnages en pixels, entièrement en français. Se joue dans un navigateur, sur ordinateur, au clavier, à la manette ou au doigt.
Projet de fan non commercial, sans lien avec Nintendo, Game Freak ni The Pokémon Company.

**Ce dépôt ne contient ni ROM, ni texte extrait du jeu.** Il faut fournir sa propre copie légale de la version française.

## Fabriquer
```
outils/amorcer.sh <archive.zip contenant la ROM> <dossier de travail>
python3 outils/construire.py <dossier de travail> --livraison
cd moteur3d && node construire.mjs <sortie> --rom <dossier de travail>/work/build/pokeemerald-release.gba
```

## Contenu
`moteur3d/` la page 3D · `correctifs/` et `ajouts/` les changements du jeu · `outils/` chaîne de fabrication · `banc/` essais · `l10n/` traductions originales

Suivi : `PROJECT_STATE.md`, `TODO.md`, `DESIGN_DECISIONS.md`, `KNOWN_ISSUES.md`, `TECHNICAL_ARCHITECTURE.md`, `TEST_REPORT.md`, `ASSET_CATALOG.md`, `DEVELOPMENT_LOG.md`

## Crédits
- Based off RHH's pokeemerald-expansion 1.18.x https://github.com/rh-hideout/pokeemerald-expansion/
- pret, pour la décompilation https://github.com/pret/pokeemerald
- PokéAPI, pour les noms officiels https://pokeapi.co
- mGBA (MPL 2.0) https://mgba.io · Three.js (MIT) https://threejs.org
