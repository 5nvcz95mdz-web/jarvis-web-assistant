# Catalogue des ressources

## Originales, faites pour Genesis (dans ce dépôt)
| Ressource | Contenu | Fabrication |
|---|---|---|
| `moteur3d/ressources/sols.png`, `reliefs.png` | 31 matières peintes 128×128 et leur relief : herbe, sous-bois, sentier, sable, dalles, roche, planches, pierre, tuiles, neige, cendre, paroi, caverne, glace… | `outils/textures3d.py` |
| `feuilles.png`, `fleurs.png` | feuillages et fleurs du monde | `outils/textures3d.py` |
| `plantes.png`, `dessins.json` | 39 plantes au pixel pour le paysage de l'accueil | `outils/dessins_accueil.py`, `outils/art/` |
| `police.woff`, `police_grasse.woff` | police « Genesis » au point, 152 caractères, accents français, symboles du jeu | `outils/police.py` (demande `fonttools`) |
| Accueil animé et logo GENESIS ∞ | paysage selon l'heure, 12 images par seconde | `moteur3d/src/titre.js` |
| Nappe brodée, photo du moulin, cartons d'acte, huit cousu | images du récit | `images.js`, `titre.js` |
| Carnet, menus, pavé tactile | cadres et signes au point | `style.js`, `carnet.js`, `interface.js` |
| 8 personnages | Véra, Orée, Basile, Philomène, Fusain, Sanguine, Lavis, Copiste : feuilles de sprites | `outils/personnages_jeu.py` |
| 220 textes du récit | dialogues originaux | `l10n/sources/genesis_textes.txt` |
| 11 essences | chêne, sapin, cerisier, érable, palmier, buisson, herbes… | `plantes.js` |
| 171 bâtiments sur 36 cartes | maisons, pavillon de soins, comptoir, arènes, musée, chantier naval, pagode, phare, moulin… | `batiments.js`, `monuments.js`, `frontiere.js` |
| 80 objets et décors | bancs, clôtures, puits, étals, voiliers, fontaines, ponts… | `objets.js`, `decors.js`, `ponts.js` |
| La vallée | 3 cartes, Grand Pont, 8 intérieurs, 8 jeux de tuiles | `outils/vallee.py`, `outils/art/` |

Règle : aucun personnage, accessoire ou décor célèbre modelé ; aucune copie d'un autre jeu.

## Lues dans le fichier du joueur, jamais publiées
Personnages, Pokémon, effets de combat, cadres et textes, intérieurs, cartes de Hoenn, musiques.

## Logiciels
Three.js (MIT) · mGBA 0.10.2 (MPL 2.0) · pokeemerald-expansion 1.18.0 (RHH) · pret/pokeemerald · PokéAPI (noms français).
