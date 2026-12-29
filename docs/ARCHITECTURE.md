# Architecture

```
Fichier → document/ (lecture, OCR, analyse, provenance)
        → core/ (état, base locale, fusion, sauvegarde)
        → pedagogy/ (maîtrise, 10 compétences, sélecteur, correction)
        → planning/ (FSRS, planning, pauses)
        → learning/ (cartes, examens, exercices, schémas à légender, annales, fiches, podcasts, vidéo)
voice/    : voix naturelle, écoute, téléchargement repris, texte à dire (nombres, sigles)
notebook/ : encre, pages, papiers, PDF, éditeur, lecture de l'écriture, son
organize/ : tâches, dates en français, emploi du temps, calendriers .ics, minuteur
ai/       : prof et ses neuf rôles, leçon guidée, recherche dans les sources ;
            registre des services, adaptateurs, clés, choix de l'IA
i18n/     : table des traductions et moteur, qui travaille sur la page dessinée
ui/       : écrans, moteur d'animations, fond vivant, un registre de vues et d'actions, visites guidées, guides et leurs images
pwa/      : hors ligne, inventaire, mise à jour
```

**Règle centrale : la pédagogie ne dépend pas de l'IA.** Choisir la méthode, noter, programmer et mesurer sont des calculs vérifiables. L'IA reformule, donne des analogies, et son texte est toujours étiqueté « à vérifier ».

## Choix importants

| Question | Choix | Pourquoi | Écarté |
|---|---|---|---|
| Forme | Web, un fichier unique et une version installable | Un seul code pour tous les appareils, sans magasin d'applications ni compte développeur payant | Natif : un projet par système, publication payante sur iPhone. Electron : lourd, pas de téléphone |
| Moteur d'IA | wllama (llama.cpp en WebAssembly) | Seul essai réussi depuis un fichier local hors ligne ; format GGUF très répandu ; marche sans carte graphique | WebLLM et MLC : exigent WebGPU. Transformers.js et ONNX : plusieurs fichiers par modèle. MLX : Apple seulement |
| Répétition | FSRS-6 | Prévoit mieux l'oubli que SM-2 pour 99,6 % des utilisateurs du comparatif public. Limite : SM-2 n'a pas été conçu pour donner des probabilités | SM-2 |
| Texte imprimé en image | Tesseract, français | Local, libre, 2 Mo | Services en ligne |
| Écriture à la main | PP-OCRv5 latin, dans ONNX Runtime Web, un seul fil | Six à sept fois moins d'erreurs que Tesseract sur l'écriture attachée, 5,7 Mo. Un seul fil : pas besoin d'en-têtes de serveur particuliers | PP-OCRv6 : plus lourd sans gain ; lecteurs à licence non commerciale |
| Voix | Supertonic 3, facultatif ; sinon voix de l'appareil, sinon eSpeak | Naturelle, libre de distribution, sans internet. Les navigateurs ne permettent pas d'enregistrer la voix du système : un fichier exporté utilise la voix naturelle ou eSpeak | Voix en ligne : payantes, et le texte du cours partirait |
| Écoute | Kroko, facultatif | Transcrit pendant qu'on parle, sans internet | Whisper : plus lourd, par blocs de 30 secondes. Reconnaissance du navigateur : souvent en ligne |
| Vidéo | Dessin image par image et WebCodecs | Aucun serveur, 92 s de vidéo en moins de 10 s sur la machine de test | FFmpeg WASM : 30 Mo |
| Encre | Deux calques de dessin, tracés vectoriels | Net à tout zoom, une page de 4 000 traits s'affiche en 57 ms avec un processeur ralenti 4 fois | SVG : trop lent avec des milliers de traits |
| Page au clavier | TipTap | Clavier d'iPad, collage et historique éprouvés | Éditeur maison |
| Interface | Modules JavaScript sans cadriciel | 0,6 Mo, peu de dépendances à surveiller | React |

## Écrans et aide
* Une vue par écran (`views`) et une action par bouton (`actions`). Un test unitaire refuse un bouton sans action ou un lien sans écran.
* L'IA : [ce qu'elle fait](AI_CAPABILITIES.md), [les services](AI_PROVIDERS.md), [le choix](AI_ROUTER.md). Tout passe par `ai/providers.js`, seule porte vers un modèle.
* Le menu simple et le menu complet viennent de la même liste (`ui/app.js`) : seul l'affichage change, jamais les données.
* Les visites guidées observent des faits (nombre de cours, de réponses, signaux) et ne simulent rien : [ONBOARDING.md](ONBOARDING.md).
* Une classe de style et une action n'ont qu'une définition : deux tests unitaires le vérifient, après une collision qui avait abîmé la page d'un cours.
* Les rôles du prof (`ai/roles.js`) sont des règles : ce que chacun dit, demande et refuse de dire. Ils marchent sans IA ; avec une IA, chacun a sa consigne.
* Les images de l'aide (`ui/guides.json`) sont prises par `build/captures.mjs` dans la vraie application, avec des données inventées. Les icônes viennent de `build/icones.mjs`.
* Un message d'erreur passe par `core/errors.js`, qui remplace tout texte technique par la cause et la solution.

## Assistants, langues, partage
* **Préparer un contrôle** (`learning/prepare.js`) enchaîne sept assistants : chacun lit un dossier commun, y ajoute son résultat, ce qu'il a trouvé et ce dont il doute. Ce sont des calculs, pas des IA. On en remplace un sans toucher aux autres.
* **Carte des connaissances** (`learning/brain.js`) : un lien vient d'une phrase du cours, un état vient des réponses. Rien n'est supposé.
* **Langues** : une table par texte plutôt qu'une clé par endroit du code. Le français reste lisible dans le code, et un texte non traduit s'affiche en français au lieu d'une clé.
* **Partage** (`core/share.js`) : un fichier de texte, relu champ par champ à l'arrivée. L'analyse est refaite sur l'appareil qui reçoit.
* **Corbeille des cours** (`core/bin.js`) : le cours, ses cartes et ses réponses sont rangés ensemble, et reviennent ensemble.

## Données
* **État** : profil, cours, cartes, cahiers (sommaire), tâches, heures de cours et un journal de réponses `{notion, dimension, réussite, confiance, indices, durée, méthode, erreur, délai}`. Tout état de maîtrise est recalculé depuis ce journal. Cinq dimensions sont suivies séparément ; une notion n'est « maîtrisée » que si elle a été réussie un autre jour.
* **Pages** : une entrée par page de cahier, écrite avec son texte cherchable dans la même transaction. Un trait n'oblige donc jamais à réécrire tout le cahier.
* **Fichiers** : PDF, images, sons, modèle d'IA.

**Démarrage.** Aucun écran n'est dessiné avant que les écritures laissées en attente soient relues (`booted` dans `ui/app.js`). Sans cette règle, une page de cahier dessinée trop tôt gardait une ancienne version, puis effaçait le dernier trait.

**Voix et écoute.** Les fichiers sont coupés en morceaux vérifiés par empreinte, gardés dans la base locale et exclus des sauvegardes. Voix et écoute tournent chacune dans leur propre fil, fermé après quelques minutes sans usage. À l'oral, un seul micro reste ouvert pendant toute la conversation.

**Ne rien perdre.** Écriture dans le quart de seconde, une seconde au plus tard si on écrit sans pause. À la fermeture, dépôt immédiat dans localStorage, car une transaction IndexedDB en cours est annulée quand la page meurt. Le son est rangé par morceaux de quatre secondes.

**Conflits.** Chaque écriture vérifie qu'elle part de la dernière version ; sinon les deux états sont fusionnés. Chaque page porte un compteur par appareil : si deux versions ont divergé, les deux sont gardées. Une suppression laisse une trace, pour ne pas revenir par une vieille sauvegarde.

**Garder une création.** `notebook/from-dom.js` transforme ce qui est à l'écran en page de cahier modifiable, dans un cahier lié au cours. C'est une copie : le cours n'est pas touché.

**Sans internet.** Niveaux, contrôle et réparation : [OFFLINE_ARCHITECTURE.md](OFFLINE_ARCHITECTURE.md).

**Synchronisation.** Ces règles sont celles dont un serveur aurait besoin ; il manque seulement le transport. Aujourd'hui c'est le fichier de sauvegarde.

## Limites connues
* L'analyse suit des règles de langue française. Un texte sans phrases de définition donne peu de notions.
* La correction des réponses libres compare des idées clés : elle ne comprend pas vraiment une formulation très originale.
* Les images d'un document ne sont pas interprétées, seul leur texte l'est.
