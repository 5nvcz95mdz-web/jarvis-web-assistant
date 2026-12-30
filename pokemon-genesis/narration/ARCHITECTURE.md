# Architecture de l'aventure et plan technique

Se lit avec `BIBLE.md` (le quoi) ; ici, le comment. Le projet reste unique : tout s'ajoute au jeu et à la page existants.

## 1. Principe

```
jeu (C + scripts)                              page 3D (JavaScript)
  VAR_GENESIS_HISTOIRE  14 épisodes d'Émeraude   lit drapeaux et variables → Carnet
  VAR_GENESIS_ACTE      acte du nouveau récit    lit « mise en scène »     → carton, vague, caméra
  drapeaux RECIT_*      scènes jouées, choix     dessine cerf-volant, lueur, dessins, points
  planificateur         scènes qui viennent      ne décide jamais de l'histoire
```
- **Le jeu décide, la page montre.** Une partie se termine correctement même si une mise en scène manque.
- **Deux fils séparés.** Les 14 épisodes d'Émeraude (D18) ne changent pas d'ordre ; le nouveau récit les commente et les relit.
- **Aucune scène ne dépend de l'ordre des Arènes.** On compte les insignes, on ne regarde jamais lesquels.
- **Aucune sauvegarde existante n'est cassée** : drapeaux et variables pris parmi les libres, structure de sauvegarde inchangée.

## 2. État du récit

| Nom | Place | Sens |
|---|---|---|
| `VAR_GENESIS_ACTE` | 0x40F8 | 0 prologue, 1 à 5 actes, 6 épilogue |
| `VAR_GENESIS_VAGUES` | 0x40F9 | nombre de vagues déjà vues (rattrape le nombre d'insignes) |
| `VAR_GENESIS_RIVAL_VALLEE` | 0x40FA | 0 jamais venu, sinon 1 + insignes du joueur quand le rival a vu la vallée |
| `VAR_GENESIS_VERA` | 0x40FB | rencontres avec Véra |
| `VAR_GENESIS_QUESTIONS` | 0x40FC | questions posées, 2 bits par rencontre |
| `VAR_GENESIS_CERFVOLANT` | 0x40FD | quête du cerf-volant |
| `VAR_GENESIS_ABSENTS` | 0x40FE | absents reconnus, 1 bit par personne (11) |
| `VAR_GENESIS_LAVIS` | 0x40FF | 0 inconnue, 1 rencontrée, 2 refus respecté, 3 rentrée chez elle |
| `FLAG_RECIT_*` | 0x264 à 0x2BB | scènes vues, inscriptions lues, choix |

**Planificateur** (`Genesis_SceneGenerale`, `src/genesis_recit.c`) : appelé quand le joueur est libre de ses mouvements, après les scènes propres à la carte. Il lance au plus une scène en attente : vague, appel, réaction du compagnon, carton d'acte. C'est lui qui fait venir les indices vers un joueur qui s'éloigne.

**Mise en scène** : file de huit demandes `gGenesis3DScenes` remplie par `Genesis_MettreEnScene` (scène + argument × 256 ; `serie` avance d'une unité). La page joue tout ce qui est arrivé depuis sa dernière image. Effets : 1 carton, 2 vague, 3 caméra, 4 bandes, 5 lueur, 6 ouvrir le Carnet, 7 nouvelle note, 8 image (1 nappe, 2 photo).

## 3. Lieux et scènes

| Scène | Carte | Déclencheur | Donne |
|---|---|---|---|
| P1 Rencontre de Véra | Bourg-en-Vol | sortie du laboratoire avec le Pokédex | Carnet, une question |
| I-1 Arrivée | vallée, n'importe quelle carte | première entrée | carton de l'acte I |
| I-2 La nappe | Valaurore, place | Doyenne | liste des absents |
| I-3 Le cerf-volant | Crêtes d'Éole, sommet | Orée, puis Cornèbre | un prénom à retenir |
| I-4 Trois assiettes | moulin | après I-3 | berceuse, nuit du lac, soin |
| I-5 Le rival | Valaurore | lendemain de I-4 | sac de Seko |
| I-6 L'écriture des doigts | Valaurore, maison 2 | libre | alphabet dans le Carnet |
| Vague | partout | insigne gagné, sortie de l'Arène | couleur, textes, compagnon |
| I-9 L'appel | dehors | première vague après I-5 | carton de l'acte II |
| II | Centres Pokémon, Poivressel, Myokara, Site Météore, Pacifiville, Institut Météo | insignes 2, 4, 6 ; lieux | questions, tablettes, cahier de Norman |
| III | Mont Mémoria à Atalanopolis | épisodes 8 à 14 | orbes, fête, choix du rival |
| III → IV | dehors | 8 insignes **et** épisodes terminés | la marée |
| IV | Atalanopolis, vallée, tombeaux, Route Victoire, Ligue, Panthéon | dans cet ordre, tombeaux libres | le nom |
| V | vallée | « Orée » sur la pierre | combat de la berceuse, table |

## 4. Systèmes à construire

| Système | Dans le jeu | Dans la page |
|---|---|---|
| **Carnet** | entrée du menu Start, drapeau `FLAG_GENESIS_CARNET` | `carnet.js` : à faire, archives (première version / version d'aujourd'hui), gens, absents, berceuse, points ; touche C |
| **Vagues** | textes selon le nombre d'insignes, compagnon | bande sépia dans l'étalonnage, son |
| **Cartons et caméra** | mise en scène | titres sur papier, vues enregistrées |
| **Personnages nouveaux** | feuilles de sprites dessinées par code (`outils/art/personnages.py`), aucune image d'origine | lus comme les autres |
| **Musique** | berceuse originale écrite par code en MIDI, compilée par le jeu | rien à faire |
| **Écran de nom** | nouveaux modèles : question de Véra, pierre, étiquette (sans accents ni casse) | rien à faire |
| **Panthéon** | choix, réponses de la pierre, fins | pierre et points en 3D |
| **Combat de la berceuse** | combat double à durée fixe, une ligne par tour | arène de la vallée (D45) |
| **Dessins de Queulorior** | drapeau lu si vu | décalques originaux au sol et sur les murs |
| **Inscriptions en points** | police braille du moteur | points en relief sur le parapet, les pierres, la queue du cerf-volant |
| **Trace d'une partie à l'autre** | octet écrit par la page avant le démarrage | `parties.js` : nom du Dresseur d'une partie finie |

**Dresseurs nouveaux** : 22 numéros libres (13 jamais employés, 9 de réserve) sans toucher à la sauvegarde. Un numéro par personnage nommé, plusieurs équipes selon le nombre d'insignes, comme pour les Champions.

## 5. Tranches

Chaque tranche se joue de bout en bout et passe tous les essais avant la suivante.
1. **Socle** : état du récit, planificateur, mise en scène, Carnet, vagues.
2. **Prologue et acte I** : personnages, scènes, cerf-volant, rencontres sauvages et Dresseurs de la vallée.
3. **Acte II** ✔ (`data/scripts/genesis_acte2.inc`, `outils/acte2.py`, essais `banc/recit2.py`) : Véra, Copistes, Lavis, tablettes, absents ; grottes en 3D nécessaires (Granite, Site Météore).
4. **Acte III** : relecture des épisodes 8 à 14, fête, marée.
5. **Acte IV** : tombeaux, Route Victoire, Ligue, pierre et fins.
6. **Acte V et épilogue.**

## 6. Tableau de validation

États : Non commencé · En développement · Implémenté, non testé · **Testé et fonctionnel** · Bloqué · À améliorer. Tenu à jour dans `TEST_REPORT.md`, partie « Validation ».
