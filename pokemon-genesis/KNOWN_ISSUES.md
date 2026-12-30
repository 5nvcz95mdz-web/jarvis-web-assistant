# Problèmes connus et solutions testées

## Audit du 30/12/2026, par gravité
**Bloquant** : aucun connu (17 situations d'ouverture rejouées en 0.3.0).

**Majeur**
1. Combats encore en 2D nette sur le monde flouté : rupture à chaque rencontre → étape 6.
2. 92 cartes souterraines (grottes, repaires, Tour Mirage, Pilier Céleste) en 2D plein cadre → étape 5.
3. ~~Vallée vide~~ : réglé (récit, défis, rencontres, indices) ; quêtes secondaires à venir.
4. Écran-titre, introduction et crédits d'origine : première impression en 2D → étape 11.
5. Sac, équipe, Pokédex, carte : écrans d'origine en plein cadre → étape 11.
6. Fluidité jamais mesurée sur une vraie carte graphique ni un vrai téléphone.

**Moyen**
7. ~~Midi trop clair~~ : réglé (D46).
8. Portes de grotte réduites à un rectangle noir (~~nuit trop saturée~~ : réglé).
9. Allées de Nénucrique en herbe (~~pavages identiques, Route 113 sans cendre~~ : réglé).
10. Marges nues (Myokara, Vermilava, nord de la Route 120) ; objets sans modèle (liste plus bas).
11. Vue rapprochée qui entre dans les toits ; toits du premier plan qui cachent la scène.

**Mineur** : berges rayées, traits noirs en haut d'Atalanopolis, tiges au-dessus du mur du Centre Spatial, barre noire des bibliothèques de l'Institut Météo, boutons par-dessus les menus sur petite fenêtre.

## Constats et solutions

| Sujet | Constat | Solution / piste rejetée |
|---|---|---|
| Textes japonais dans la table d'alignement | 3 étiquettes `gJPText_*` et des chaînes contenant `{MN}` ou `{?F…}` sont des données mal décodées | Filtrées à l'injection |
| Variables de combat ambiguës | `B_BUFF2` partage ses octets avec `PLAYER` : 58 messages illisibles | Le décodeur garde tous les noms possibles par paire d'octets : 0 échec |
| Noms homonymes en capitales | « TENEBRES » (type ou ancienne attaque), « INTIMIDATION », « PIEGE »… | Exclus du remplacement automatique dans les dialogues |
| 19 désaccords d'alignement | Fonctions modifiées par la localisation officielle | Sans effet sur les textes retenus |
| Horloge du banc d'essai | « La pile interne est épuisée » avec une initialisation matérielle manuelle | Initialisation supprimée, `rtc` réglée par le banc |
| Dépôt `kleeenexfeu/pokeemerald-french` | Accès refusé | Rejeté : les textes viennent de la ROM fournie |
| Journaux « Bad memory Store16 0x2E–0x36 » | Produits par le jeu d'origine lui-même | Sans gravité |
| Outils de compilation | `make` lent (2 min 20 s à froid) | Copie de compilation incrémentale |
| Palette de l'écran d'équipe fausse | Image réécrite en 4 bits : palette de plus de 16 couleurs tronquée | Palette complète conservée dans `images_vers_png.py` |
| « Bad memory Load8 0x2201… » à l'ouverture du Pokédex | Numéro 0 passé à `GetSetPokedexFlag` | Contrôle ajouté |
| Bandeau de lieu transparent | Couleurs fausses la nuit selon la documentation du moteur | Transparence laissée désactivée |
| « Bad memory Load8 0xe3a02005 » après le surnom d'un Pokémon | Défaut du moteur : l'écran de surnom anime ses éléments une image après sa libération | Test ajouté dans `CB2_NamingScreen` |
| « Bad memory » dans `BuildNewString` pendant les combats | Défaut du moteur : la coupure automatique des lignes lit des lignes jamais remplies | Seules les lignes utilisées sont relues (`src/line_break.c`) |
| Scène du port de Poivressel | Archie absent si l'on entre au port sans parler au Capt. Poupe | Impossible en jeu : il se tient devant la porte ; vérifié |
| « Fichier de sauvegarde effacé » après reprise | La page copiait la sauvegarde pendant que le jeu l'écrivait | Copie seulement quand la mémoire n'a pas bougé depuis 75 images (`sauvegarde.js`) |
| Carte 2D visible à l'entrée en combat | Le jeu dessine sa transition sur sa propre carte | Transition 3D propre (`assaut` dans `principal.js`) tant que `transition` est vrai |
| Route 121, est | Le marcheur d'essai ne trouve pas de chemin en (41,10) | À éclaircir (jumelles sur le passage ou altitude) |
| **La page ne s'ouvrait pas chez l'utilisateur** | Causes trouvées par essai de 17 environnements : WebAssembly interdit, images intégrées interdites, `DecompressionStream` absent, base de données muette, aperçu sans programme ; toutes finissaient en page vide ou en faux message « WebGL 2 » | Réparé (D44) ; l'appareil exact reste inconnu : la page affiche désormais la vraie cause et un détail à copier |
| Impossible à contourner | Aperçu de fichiers qui n'exécute rien (iPhone, messageries) ; WebGL 2 absent | Message clair et lien vers la page en ligne |
| Sol absent dans Firefox « anti-pistage renforcé », Tor, LibreWolf | Sept vecteurs entre sommets et pixels au plus | Sol ramené à sept vecteurs ; ne pas en ajouter |
| Recherche du jeu dans le fichier choisi | Le programme contient lui-même la marque cherchée : « fichier incomplet » | La marque doit être suivie de « H4sI » |
| Reprise d'une vraie partie écrasée | L'écran-titre gardait lui aussi une reprise ; « Revenir à l'écran-titre » l'effaçait en silence | Rien n'est gardé avant d'être dans le monde ; toute reprise remplacée devient une copie datée (`parties.js`) |
| Pluie et fumée dans les maisons | Particules du dehors encore vivantes au changement de lieu | Vidées à chaque seuil (`particules.js`) |
| Vitesse sur une vraie carte graphique | Jamais mesurée : ce conteneur n'a qu'un rendu logiciel (3 à 10 images/s) | Qualité réglée toute seule ; sur un appareil lent le jeu garde sa vitesse, des images sautent |
| Décors sans modèle | Lampe `lanterne:colonne` (Zone de Combat Ouest) ; cratère d'Autéquia ; lave et câbles de Vermilava ; aires d'Algatia ; quai de Mérouville ; piliers d'Éternara ; mares de Cimetronelle ; portes de grotte noires | À faire à l'étape 5 |
| Grand Pont coupé au milieu | Le monde ne se referme pas exactement : Poivressel, posé par la route du nord, passait par-dessus | D53, contrôlé sur 360 positions |
| Lueur du lac et faisceau du phare | Un mélange additif de Three.js multiplie par l'alpha : une matière additive doit écrire alpha 1 (rendu actuel) ou porter `premultipliedAlpha: true` | Rendu HD-2D rétabli, lueur vérifiée |
| « Bad memory Load8 » pendant le combat d'Octave | Mélangeur de sons d'origine (`SoundMainRAM_Unk2`), sans effet | Sans gravité |
| `lockall` fige un habitant en plein pas | Il reste entre deux cases | `gSelectedObjectEvent` puis `lock` |
| États d'essai après une compilation | Les adresses changent, les états deviennent faux sans prévenir | Les refaire après chaque compilation |
| Visionneuse de contrôle claude.ai | Ne fournit plus WebGL depuis le 30/12/2026 | La page en ligne est essayée dans un cadre isolé local (`essais/choisir.cjs`) |

- **Personnages du récit à redessiner** (Véra, Lavis, Fusain, Copiste, Sanguine…) : silhouettes trop étroites et trop pâles à côté des personnages d'origine, dos sans détail. Outil : `outils/art/personnages.py` ; viser une tête de 12 pixels, des épaules plus larges, des yeux de deux pixels et un contour presque noir.
