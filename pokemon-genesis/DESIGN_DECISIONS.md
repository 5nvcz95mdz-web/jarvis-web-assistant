# Décisions importantes

| N° | Décision | Raison |
|---|---|---|
| D1 | **Voie A : GBA natif**, recompilé depuis les sources publiques. | La ROM fournie est le même programme que la décompilation publique (15 246 fonctions identiques sur 15 744). Modification sûre, complète et testable, contrairement à l'édition binaire. |
| D2 | Moteur `pokeemerald-expansion` 1.18.0 (commit épinglé `11a7f551`). | Apporte Pokédex jusqu'à la Gén. 9, combat moderne, jour/nuit, Pokémon visibles et compagnons, déjà testés. |
| D3 | Voie B (refonte HD sur moteur moderne) documentée, jamais adoptée en silence. | Demande du cahier des charges. La GBA reste limitée à 240×160 ; le même code C pourra être compilé plus tard en natif, donc A ne ferme pas B. |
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
