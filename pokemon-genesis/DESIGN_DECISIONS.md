# Décisions importantes

| N° | Décision | Raison |
|---|---|---|
| D1 | **Voie A : GBA natif**, recompilé depuis les sources publiques. | La ROM fournie est le même programme que la décompilation publique (15 246 fonctions identiques sur 15 744). Modification sûre, complète et testable, contrairement à l'édition binaire. |
| D2 | Moteur `pokeemerald-expansion` 1.18.0 (commit épinglé `11a7f551`). | Apporte Pokédex jusqu'à la Gén. 9, combat moderne, jour/nuit, Pokémon visibles et compagnons, déjà testés. |
| D3 | Voie B (refonte HD sur moteur moderne) documentée, jamais adoptée en silence. **Adoptée le 29/12/2026 à la demande de l'utilisateur, voir D31.** | Demande du cahier des charges. La GBA reste limitée à 240×160 ; le même code C pourra être compilé plus tard en natif, donc A ne ferme pas B. |
| D4 | Le français officiel vient de la ROM de l'utilisateur, injecté **au moment de compiler**. | Le dépôt public ne contient aucun texte extrait ; mes ajouts sont écrits directement en français. |
| D5 | `work/genesis` = sources modifiées ; `work/build` = copie francisée compilée. | Correctifs exportés propres, compilation incrémentale. |
| D6 | Casse et accents modernes (« Champion d'Arène », « Mérouville »), noms officiels actuels. | Français naturel demandé ; les capitales sans accents de 2005 sont abandonnées. |
| D7 | L'interface s'adresse au joueur au vouvoiement comme l'original ; les PNJ gardent leur registre. | Cohérence avec les textes officiels. |
| D8 | Monde ouvert par **barrières douces** (danger, relief, météo) et non par murs invisibles. | Cahier des charges : aucune route imposée, progression compréhensible. |
| D9 | Attitudes animées en combat seulement pendant l'attente du joueur. | Aucun conflit avec les animations d'attaque, combat jamais ralenti. |
| D10 | Aucun code envoyé au projet `pokeemerald-expansion`. | Il refuse les contributions assistées par IA. Crédits obligatoires conservés. |
| D11 | Meshy (3D) non utilisé. | Consomme les crédits de l'utilisateur, sans utilité pour du pixel art GBA. |
| D12 | Les sauvegardes de l'Émeraude d'origine ne sont pas compatibles. | Structure de sauvegarde étendue par le moteur ; à signaler à la livraison. |
| D13 | **Le fichier fourni fait foi pour le français** : textes, images et glyphes viennent de la ROM ; je ne modernise que les accents, la casse et les noms officiels changés depuis. | Demande directe de l'utilisateur ; plus de traduction manuelle de masse. |
| D14 | Temps du jeu propre à la partie : 24 h en 72 min de jeu. | Aube, nuit, horaires des PNJ et espèces nocturnes visibles à chaque séance, sans dépendre de l'horloge du support. |
| D15 | Plafond de niveau souple lié au **nombre** de badges (16, 21, 26, 31, 36, 41, 46, 51, 62) et léger bonus d'expérience aux Pokémon en retard. | Arènes dans n'importe quel ordre sans difficulté artificielle ni répétition. |
| D16 | Pokédex d'origine conservé ; la version « HGSS » du moteur attend des libellés français. | Aucun texte anglais visible. |
| D17 | **Capacités de terrain = outils** : posséder la CS suffit, un Pokémon compatible de l'équipe l'utilise sans l'apprendre et sans badge ; obéissance = plafond de niveau + 6 ; grottes éclairées si Flash est disponible. | Aucun badge ne doit fermer une route ; aucun emplacement d'attaque gaspillé. |
| D18 | **Histoire et exploration séparées** : une seule variable `VAR_GENESIS_HISTOIRE` (0 à 16) ; chaque épisode terminé prépare le suivant (`data/scripts/genesis.inc`). | Le joueur explore dans l'ordre qu'il veut sans jamais casser le scénario. |
| D19 | Chaque Champion offre la CS liée à son badge si le joueur ne l'a pas ; Surf dès Clémenti-Ville. | Les outils arrivent quel que soit l'ordre des Arènes. |
| D20 | Seul verrou du jeu : la Ligue, avec 8 badges (n'importe lesquels) **et** la crise climatique terminée. | Donne un but clair à l'histoire et aux Arènes. |
| D21 | Niveaux adaptés au **nombre** de badges : bornes par palier pour les sauvages et les Dresseurs, écart divisé par quatre au-delà (`src/genesis_monde.c`) ; trois équipes par Champion. | Une zone dangereuse le reste, une zone paisible aussi, sans jamais devenir injouable ou insignifiante. |
| D22 | Départ devant la maison (plus de camion ni de réveil à régler), rival de la Route 103 facultatif. | Liberté en moins de cinq minutes. |
| D23 | La **Vallée Genesis** remplit exactement le vide de 60 × 118 cases de la carte de Hoenn entre Bourg-en-Vol, Rosyères, Poivressel et la mer. | Les ouvertures existaient déjà à l'est de ces cartes ; aucune carte d'origine à déplacer, continuité géographique parfaite. |
| D24 | Tous les graphismes nouveaux sont **dessinés par code** (`outils/art/`) : un monde est peint au pixel puis converti en tuiles, métatuiles et cartes. | Style unique, publiable, régénérable en quelques secondes. |
| D25 | Métatuiles à **trois couches** (sol, objet, feuillage au-dessus du joueur) : 4ᵉ type de couche et tableau supplémentaire par jeu de tuiles. | Grands arbres et bâtiments superposés à n'importe quel sol sans multiplier les métatuiles des cartes d'origine. |
| D26 | Un **atlas** numérote ensemble les cartes voisines : une métatuile visible depuis plusieurs cartes porte le même numéro dans leurs jeux de tuiles. | Passage d'une carte à l'autre sans coupure ni carré abîmé. |
| D27 | Poivressel est relié par la carte **Grand Pont** (32 × 24 cases), sans coupure : tuiles communes et jeu de tuiles de Poivressel, donc lisible depuis les deux rives. | Le monde 3D doit être continu ; remplace l'ancien fondu. |
| D28 | Bourg-en-Vol, Route 101 et Rosyères sont redessinés avec le même moteur que la vallée, en gardant portes, panneaux et déclencheurs d'origine (seuls le Centre Pokémon et la maison 2 de Rosyères sont échangés). | L'aventure commence dans le nouveau style. |
| D29 | Les cartes d'origine voisines (Routes 102, 103, Clémenti-Ville, Poivressel) ne sont jamais publiées modifiées : seules les cases changées sont notées dans `genesis_retouches.json` et appliquées à la compilation. | Aucun contenu de la ROM dans le dépôt public. |
| D30 | Si le jeu de tuiles secondaire change au passage d'une carte à l'autre, toute la vue est retraduite (`RedessinerApresPassage`). | Marges d'atlas réduites, donc plus de détails par carte. |
| D31 | **Voie B adoptée : moteur 3D séparé** (`moteur3d/`, page web, Three.js + WebGL 2). La GBA ne peut pas afficher de vraie 3D : la ROM reste en 2D et reste jouable seule. | Exigence de l'utilisateur : monde ouvert en vraie 3D, style HD-2D. |
| D32 | Le moteur 3D **exécute le jeu existant comme noyau** (libmgba compilée en WebAssembly) et lit son état à chaque image grâce à `src/genesis_3d.c`. | Histoire, combats, dialogues français, sauvegardes et monde ouvert déjà faits servent tels quels ; les deux versions ne divergent pas. Rejeté : réécrire combats et scripts dans un nouveau moteur (des mois de travail, régressions certaines). |
| D33 | Les décors 3D sont mes propres modèles et textures, dessinés par code. Rien de la ROM n'est dans le moteur : sprites, textes et cartes sont lus à l'exécution dans le fichier de jeu ouvert par le joueur. | Dépôt public sans contenu d'origine. |
| D34 | Intérieurs en **maquette ouverte** : la couche basse des cartes donne sol et murs, la couche haute les meubles, dressés et extrudés selon leur silhouette au pixel. | 232 pièces converties d'un seul coup, à l'exécution, depuis le fichier du joueur ; rejeté : modéliser chaque pièce à la main. |
| D35 | Relief de Hoenn **retrouvé à l'exécution** par les numéros de tuiles : n rangées de face avant = n unités de haut (`src/hoenn_tuiles.js`, `src/relief.js`). | Un seul relevé suffit à presque toutes les cartes, car leurs falaises emploient les mêmes tuiles avec d'autres palettes. |
| D36 | Bâtiments redressés à l'exécution depuis le fichier (façade verticale, toit incliné) ; Centre et Boutique remplacés par mes propres modèles. | Chaque ville garde son identité sans qu'aucune image d'origine ne soit dans le dépôt. |
| D37 | Un niveau de relief = **1 unité** (au lieu de 2) ; les scènes dessinées comptent double. | Les falaises d'origine ont des hauteurs de 1 à 10 rangées. |
