# Architecture technique

## Nature du projet
Jeu hybride 2D/3D dans une page web : **Three.js 0.188 (WebGL 2)** pour le monde, **noyau GBA (libmgba 0.10.2)** pour le jeu lui-même. Le noyau exécute notre version du jeu (base `pokeemerald-expansion` 1.18.0) ; la page lit son état à chaque image et dessine le monde. Ce n'est donc pas une ROM GBA en 3D : aucune console ne l'exécute.

```
sources du jeu (work/genesis) ─ construire.py + français de la ROM fournie ─► jeu compilé
jeu compilé ─► noyau (WebAssembly, ou JavaScript de secours) ─► annuaire + cliché (genesis_3d.c) ─► page 3D
```

## Page (`moteur3d/src/`)
| Rôle | Modules |
|---|---|
| Démarrage, causes d'échec, fichier du jeu, sauvegardes | `demarrage.js`, `degonfler.js`, `sauvegarde.js` (stockage), `parties.js` (trois places, copies datées) |
| Interface au pixel | `grille.js` (un facteur entier pour tous les menus, `Planche`), `dessins.js` (plantes du paysage d'accueil), `style.js` (cadres, ombres), `titre.js` (accueil, logo), `interface.js` |
| Récit | `recit.js` (demandes du jeu : carton, vague, caméra, lueur…), `carnet.js`, `images.js`, `points.js` |
| Boucle, modes, réglages, son, commandes | `principal.js`, `entrees.js`, `son.js`, `camera.js` |
| Liaison avec le jeu | `jeu.js` (annuaire, cliché, sprites, calques), `tuiles.js` |
| Rendu | `moteur.js`, `rendu.js` (matériaux, ombres), `post.js` (occlusion, rayons, halo, flou de profondeur, étalonnage), `ciel.js`, `particules.js` |
| Monde | `cartes.js` (géographie), `zone.js` (tronçons), `champ.js`, `terrain.js`, `relief.js`, `eau.js`, `ponts.js`, `plantes.js` |
| Hoenn converti à l'exécution | `convertir.js`, `hoenn_*.js`, `decorer.js` |
| Bâtiments et objets originaux | `modele.js`, `chantier.js`, `gabarits.js`, `batiments.js`, `monuments.js`, `frontiere.js`, `objets.js`, `decors.js` |
| Intérieurs, personnages | `interieur.js`, `personnages.js` |

Repère : 1 case = 1 unité = 16 px ; X est, Z sud, Y haut ; un niveau d'altitude = 1 unité. Tronçons de 16 cases.

## Liaison jeu ↔ page
`src/genesis_3d.c` publie un **annuaire** d'adresses (marque « GENESIS3D », 48 places, 33 prises) et un **cliché** par image (caméra, carte, joueur, météo, fondu, portes, 72 sprites). N'ajouter qu'en fin de table, des deux côtés (`AD`, `ME` dans `jeu.js`).

## Noyau (`moteur3d/noyau/`)
`construire.sh <dossier>` → `noyau.wasm`, `noyau.js` et `noyau_secours.js` (même code compilé en JavaScript, images identiques au bit près, deux fois plus lent).

## Fabrication du jeu
1. `amorcer.sh` : paquets, sources publiques épinglées, original recompilé à l'identique, alignement.
2. `align_fr.py`, `fr_dict.py`, `typo_fr.py` : textes français de la ROM fournie (SHA-1 `ca666651374d89ca439007bed54d839eb7bd14d0`), accents et noms actuels.
3. `construire.py` : `work/genesis` → injection → `work/build` → `make`. Un texte nouveau ou modifié porte une étiquette `Genesis_Texte_*`.
4. `sauver.sh` : exporte `correctifs/moteur.patch` et `ajouts/`, contrôle de publication, enregistrement.

Limites du moteur du jeu : carte (largeur+15)×(hauteur+14) ≤ 10 240 cases ; ROM 81 % de 32 Mo, EWRAM 87,5 %, IWRAM 85,4 %.

## Bancs d'essai
- `banc/` : jeu sans écran (3 800 images/s) ; `jeu.py`, `campagne.py` (14 épisodes), `recit.py` (prologue et acte I), `vie.py defis|sauvages`, `outils.py`, `dresseurs.py`. Lancer `campagne.py` en premier.
- `moteur3d/essais/` : `ouverture.cjs` (17 environnements), `firefox.py`, `webkit.py`, `partie.cjs`, `parcours.cjs` (marcheur automatique), `choisir.cjs` (page en ligne, choix du fichier), `chevauche.mjs` (placement des cartes).
