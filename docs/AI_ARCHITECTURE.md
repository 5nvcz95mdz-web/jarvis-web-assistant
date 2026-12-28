# Architecture de l'IA

**Règle : l'application est complète sans IA.** Enseigner, noter, programmer et citer le cours sont des règles vérifiables. Une IA, quand il y en a une, ne fait que mieux dire une explication, et ce qu'elle ajoute au cours est signalé.

```
Question de l'élève
  → rôle du prof (ai/roles.js, lesson.js, modes.js) : décide quoi faire
  → recherche dans le cours (ai/sources.js)         : trouve les passages
  → IA disponible ? (ai/providers.js)
       oui → elle rédige à partir des passages → contrôle phrase par phrase
                contredit le cours → réponse écartée, la règle répond, et c'est dit
                phrase sans appui  → affichée à part, « pas dans ton cours »
       non, en panne ou limite atteinte → la règle répond avec les phrases du cours
```

## Les services

| Service | Fichier | Solution de secours |
|---|---|---|
| Texte | `ai/providers.js` : IA de l'appareil (wllama), de l'ordinateur (Ollama, LM Studio), ou service compatible OpenAI | les règles, toujours là |
| Recherche dans les documents | `ai/sources.js`, `core/text.js` | aucune nécessaire : c'est du calcul |
| Voix | `learning/voice.js`, `voice/natural.js` | voix naturelle, puis voix de l'appareil, puis eSpeak |
| Écoute | `voice/ear.js` | répondre en écrivant ou en touchant un choix |
| Lecture d'images | `document/photo.js`, `document/hand.js` | relire et corriger le texte à la main |
| Vidéo animée | `learning/video.js` | l'épisode audio |

Chaque service tient derrière une petite interface (`current`, `ready`, `chat` pour le texte ; `here`, `speak`, `listen` pour la voix). Le reste de l'application ne sait pas quel modèle répond ; l'écran, lui, le dit toujours.

## Contrôle des réponses
Une phrase est « appuyée » si presque tous ses mots importants, **tous ses nombres** et ses négations se retrouvent dans un même passage du cours. Une phrase qui dit l'inverse du cours, ou change une valeur, fait écarter la réponse entière. Ce contrôle compare des mots : il peut signaler à tort une bonne reformulation, et laisser passer une erreur subtile.

## Limites d'utilisation et coûts
Ces règles ne concernent que les services par internet.

* 30 réponses par jour au départ, réglable de 1 à 500. Au-delà, rien ne part et le prof continue avec le cours.
* L'élève peut recopier les deux prix du service : l'application estime la dépense du mois. C'est une estimation, la facture du service fait foi.
* Une réponse est coupée à 900 jetons, et le modèle ne reçoit que les passages utiles, jamais tout le cours.
* Un plafond chez le fournisseur reste nécessaire : l'application ne peut pas l'imposer.

## Clés et données
* Aucune clé n'est écrite dans le code. Celle que l'élève saisit reste sur son appareil et n'entre pas dans une sauvegarde.
* La page normale ne peut joindre aucun serveur : une règle du navigateur (CSP) l'interdit. Seule `connecte.html`, ouverte exprès, le peut.
* Avant le premier envoi, l'application nomme l'adresse qui recevra les questions et attend l'accord.

## Ajouter un fournisseur
1. S'il parle le format OpenAI, une ligne dans `PRESETS` suffit.
2. Sinon, un adaptateur qui offre `chat(messages, { onText, max })` et renvoie du texte.
3. L'essayer avec `mode-connecte`, `limite-de-depense` et `serveur-eteint` dans `tests/e2e/application.mjs`.
4. Compléter AI_MODEL_COMPARISON.md : prix, règles pour les mineurs, résultat de l'essai.

## Ce qui n'existe pas
* Aucun service en ligne n'est branché ni essayé pour de vrai : seulement de faux serveurs de test.
* Pas de choix automatique entre plusieurs IA en ligne : il n'y en a qu'une à la fois.
* Un service pour tous les élèves, avec une clé commune, demanderait un serveur et une dépense : décision de la propriétaire.
