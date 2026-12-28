# Ce que l'IA fait, et comment elle est contrôlée

**Règle : l'application est complète sans IA.** Enseigner, noter, programmer et citer le cours sont des règles vérifiables. Une IA, quand il y en a une, ne fait que mieux dire, et ce qu'elle ajoute au cours est signalé. Les services : AI_PROVIDERS.md. Le choix entre eux : AI_ROUTER.md.

```
Question de l'élève
  → rôle du prof (ai/roles.js, lesson.js, style.js) : décide quoi faire
  → recherche dans le cours (ai/sources.js)          : trouve les passages
  → qui répond ? (ai/router.js)
       une IA → elle rédige à partir des passages → contrôle phrase par phrase
                contredit le cours → réponse écartée, la règle répond, et c'est dit
                phrase sans appui  → affichée à part, « pas dans ton cours »
       aucune, en panne ou limite atteinte → la règle répond avec les phrases du cours
```

## Qui sait faire quoi

| Besoin | Sans IA | Avec une IA |
|---|---|---|
| Répondre sur le cours | phrases du cours, avec leur passage | réponse rédigée, contrôlée |
| Répondre hors du cours | « ton cours n'en parle pas » | possible, signalé comme tel |
| Analogie, reformulation | tournures écrites d'avance | oui |
| Corriger une réponse libre | compare les idées clés | peut comprendre une formulation originale |
| Cartes, quiz, examen, fiche | oui | cartes proposées, à relire avant d'être gardées |
| Lire le texte d'une photo | oui | |
| Comprendre un schéma | non | seulement une IA qui déclare lire les images |
| Parler, écouter, transcrire | oui, sur l'appareil | |

## D'où vient une capacité
Du service lui-même quand il la déclare (Ollama, LM Studio, OpenRouter, Claude), sinon d'une page officielle datée. **Jamais du nom d'un modèle.** Sans source, l'écran affiche « inconnu » et l'application fait comme si l'IA ne savait pas.

## Les autres services

| Service | Fichier | Solution de secours |
|---|---|---|
| Voix | `learning/voice.js`, `voice/natural.js` | voix naturelle, puis voix de l'appareil, puis eSpeak |
| Écoute | `voice/ear.js` | répondre en écrivant ou en touchant un choix |
| Lecture d'images | `document/photo.js`, `document/hand.js` | relire et corriger le texte à la main |
| Vidéo animée | `learning/video.js` | l'épisode audio |

## Contrôle des réponses
Une phrase est « appuyée » si presque tous ses mots importants, **tous ses nombres** et ses négations se retrouvent dans un même passage du cours. Une phrase qui dit l'inverse du cours, ou change une valeur, fait écarter la réponse entière. Ce contrôle compare des mots : il peut signaler à tort une bonne reformulation, et laisser passer une erreur subtile.

Un modèle ne reçoit que les passages utiles, jamais tout le cours, et ne peut déclencher aucune action dans l'application.

## Réglages du prof
Difficulté, rythme, longueur, forme des réponses, nombre d'exercices, façon de corriger, et une phrase libre pour une IA. Ils changent aussi les réponses du prof intégré (testé). Les neuf rôles sont dans `ai/roles.js` ; l'**entraîneur d'exercices** donne un énoncé, attend un essai, corrige, puis adapte la difficulté.

## Ce qui n'existe pas
* Aucun service en ligne essayé pour de vrai, seulement des services imités.
* Pas de comparaison mesurée de la qualité des IA.
* Un service pour tous les élèves, avec une clé commune, demanderait un serveur et une dépense : décision de la propriétaire.
