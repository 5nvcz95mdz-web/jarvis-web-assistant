# Journal de développement

## 29/12/2026
- **Audit** : archive et ROM contrôlées ; même programme que la décompilation publique (15 246 / 15 744 fonctions identiques).
- **Compilation** : original recompilé à l'octet près ; moteur `expansion` compilé (27,1 Mo).
- **Banc d'essai** : `banc/runner.c`, `banc/emu.py` ; ROM française et moteur démarrent.
- **Localisation** : `align_fr.py`, `gen3text.py`, `fr_dict.py` (99,4 % des textes) ; `typo_fr.py` (15/15) ; `l10n/messages_combat.fr.txt` (658 messages, variables contrôlées).
- **Continuité** : fichiers de mémoire, `amorcer.sh`, `sauver.sh`, `controle_publication.py`.
- **Version française compilée** : textes, 121 images et 11 glyphes (« N. », guillemets…) repris de la ROM fournie (`fr_inject.py`, `graphismes_fr.py`, `images_vers_png.py`), icônes Fée et Stellaire composées dans le même style, boutons de combat redessinés (`boutons_combat.py`).
- **Réglages** (`reglages.py`) : Pokémon visibles, suiveurs, temps accéléré, rencontres selon l'heure, Navidex, noms des Dresseurs, CT réutilisables, Multi Exp commutable, plafond de niveau par badges (`src/caps.c`).
- **Banc** : `src/genesis_banc.c` + `banc/jeu.py` (téléporter, donner, combattre, régler l'heure).
- **Correction** : `GetSetPokedexFlag` lisait hors de la sauvegarde pour une ligne vide du Pokédex.
- **Hoenn ouvert** : barrages retirés (Rosyères, Clémenti-Ville, Routes 104, 110, 112, 119, Nénucrique…), histoire pilotée par `VAR_GENESIS_HISTOIRE`, Arènes dans n'importe quel ordre, Ligue à 8 badges + crise résolue, outils offerts par les Champions.
- **Départ** : arrivée devant la maison, chaussures, sauvetage, labo (Pokédex national, 10 Poké Balls, Carte), puis liberté.
- **Niveaux adaptatifs** : `src/genesis_monde.c` (sauvages, Dresseurs, Champions).
- **Banc** : `banc/campagne.py` joue les 14 épisodes de l'histoire puis la Ligue (14/14, 0 erreur mémoire) ; pile d'appels affichée pour chaque faute.
- **Corrections du moteur** : écran de surnom, coupure automatique des lignes, possessif anglais des talents.
- **Outils** : `rendu_carte.py` (cartes en image), `textes_genesis.py` (textes nouveaux).
- **Champions** : 24 équipes écrites par `outils/champions.py` (attaques contrôlées contre les listes du jeu), trois paliers par Champion ; Dresseurs d'arène toujours juste sous le Champion ; revanches aux niveaux 64 à 76 ; argent gagné selon le niveau réel.
- **Contrôles** : `banc/outils.py` (Surf, Coupe, Éclate-Roc, Force, Cascade, Plongée, Flash sans badge) et `banc/dresseurs.py` (équipes à 0, 2, 4, 7 et 8 badges) réussis.
- **29/12/2026 — Vallée Genesis, dessin** : moteur de dessin par code (`outils/art/` : pinceau, terrain, objets, bâtiments, géographie, chantier) ; composition de la vallée en trois cartes ; numérotation commune des tuiles entre cartes voisines (`Atlas`). Rien n'est encore dans le jeu.
- **29/12/2026 — Moteur 3D, villes de Hoenn** : jeu de construction original (matières chaume, tôle, rondins, bardeaux ; `chantier.js`), une cinquantaine de gabarits (`gabarits.js`, `monuments.js`, `frontiere.js`), table de 171 bâtiments sur 36 cartes (`outils/reperer_batiments.mjs`), conversion et construction de 72 cartes en 0,84 s sans erreur. Placement du monde par proximité réelle (D39) : le Grand Pont ne traverse plus Poivressel.
- **29/12/2026 — Moteur 3D, décors et relief de Hoenn** : barrières, murets, haies, clôtures, marchés, voiliers, fontaines, pitons, forêts serrées, palmeraies (`hoenn_decors.js`, `decorer.js`, `decors.js`) ; nouveau calcul des hauteurs (`relief.js`) : 1 à 17 ms par carte, terrasses justes à Atalanopolis, Éternara, Nénucrique et Algatia, marches posées toutes seules entre deux cartes de hauteurs différentes.
- **29/12/2026 — Moteur 3D, ponts** : viaduc de la Route 110 (rampes, piliers, passage dessous), ponts de planches des Routes 104, 114, 119 et 120, passerelles et échelles de Cimetronelle, radeaux et rondins de Pacifiville (`ponts.js`) ; pentes d'herbe entre cartes de hauteurs différentes ; lacs jamais plus hauts que leur rive. Regardé en image dans la page, pas encore parcouru à pied.
- **29/12/2026 — Vraie partie et première livraison** : essai de bout en bout dans la page (accueil, introduction, marche de Bourg-en-Vol à Clémenti-Ville et de Valaurore à la Route 109, combats, son, sauvegarde et reprise, tactile) par un marcheur automatique (`essais/parcours.cjs`) ; entrée en combat en 3D (éclats, caméra qui plonge, fondu) ; guide du désert posé Route 111, revanche de Voltère au 5e badge quel qu'il soit, scène du Pokédex national sautée ; compilation de distribution (`construire.py --livraison`). Campagne (14 épisodes), outils et équipes des Champions revérifiés : 0 faute.
- **29/12/2026 — 0.2.0, l'ouverture réparée** : 17 environnements reproduits (`essais/ouverture.cjs`), Firefox et le moteur de Safari ajoutés aux essais ; cinq causes de page vide supprimées (D44) ; accueil avec étapes et jauge, pannes expliquées et rattrapées, sauvegarde commune aux versions, export et import ; page en ligne privée sans le jeu ; vitesse du jeu gardée sur appareil lent. Version 2D abandonnée (D43).
