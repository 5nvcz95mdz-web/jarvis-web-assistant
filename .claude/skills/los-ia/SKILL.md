---
name: los-ia
description: Architecture de l'intelligence artificielle de Learning OS, prof, profils, fournisseurs interchangeables, modèle dans l'appareil, lecture de documents, transcription. À utiliser pour toute consigne donnée à un modèle, tout nouveau modèle ou fournisseur, une réponse fausse ou trop directe du prof, un problème de mémoire ou de lenteur de l'IA, et le choix d'un modèle.
---

# Une IA utile, jamais indispensable

## Principes
1. **Sans IA, tout marche.** Choisir la méthode, noter, programmer et mesurer sont des calculs. L'IA reformule et donne des analogies.
2. **Chaque réponse porte son origine** : `cours`, `ia`, `absent`. Un texte d'IA affiche « à vérifier » et le nom du modèle. Ne jamais afficher un modèle comme actif s'il ne l'est pas.
3. **Le cours d'abord.** `ai/teacher.js` cherche dans le cours, puis donne ces passages au modèle. Si le cours n'en parle pas, le dire.
4. **Essai avant solution.** Pour un exercice, demander une tentative. Après deux essais, expliquer : des questions sans fin découragent.
5. **Rien ne sort de l'appareil** dans la page normale : la règle de sécurité du navigateur l'empêche. Un serveur choisi par l'élève vit dans `connecte.html`.

## Ajouter un fournisseur
Marche à suivre : `docs/AI_PROVIDERS.md`. Le registre est `ai/catalog.js`, un format de service est un adaptateur (`ai/adapters.js`), le choix est `ai/router.js`, et `ai/providers.js` est la seule porte. Une capacité vient d'une source datée, jamais du nom du modèle. Une clé n'entre jamais dans une sauvegarde ni dans l'état en clair (`ai/keys.js`). Prévoir : serveur éteint, clé refusée, réponse vide, arrêt au milieu. Dans tous ces cas, revenir à la réponse tirée du cours et le dire simplement.

## Ajouter un modèle dans l'appareil
* Licence des poids vérifiée (voir los-recherche).
* Jamais plus d'un gros modèle en mémoire : fermer l'un avant d'ouvrir l'autre. Un iPhone ferme la page sans prévenir.
* Un seul moteur partagé, avec file d'attente. Un écran qui se ferme ne coupe pas le travail d'un autre.
* Surveiller l'absence de réponse : un travailleur tué par manque de mémoire ne répond plus jamais.
* Téléchargement repris là où il s'est arrêté, taille annoncée avant, suppression possible.

## Voix et écoute
* Voix : `voice/natural.js` (Supertonic 3). Écoute : `voice/ear.js` (Kroko). Facultatives : chaque écran doit marcher sans elles.
* Le texte dit n'est pas le texte affiché : nombres, sigles et formules passent par `voice/dire.js`, avec un test par cas.
* Le micro s'éteint dès qu'on quitte l'écran ou l'application. Ce qui est dit pendant le démarrage est gardé.
* Un mot douteux est montré à l'élève, jamais corrigé seul (`document/suspect.js`).
* Essais réels : `LOS_VOIX=/dossier/voix node tests/e2e/voix.mjs`. Écouter ou transcrire le résultat, un test vert n'a pas d'oreilles.

## Service en ligne
L'élève peut relier le sien, avec sa clé. Aucun appel réel de notre part sans l'accord de la propriétaire : on imite le service dans `tests/e2e/connexions.mjs`. Ne jamais changer de service en silence, ni relancer seul une demande payante.

## Réponses qui arrivent tard
Une réponse appartient à la conversation où la question a été posée. Garder cette conversation en main avant tout `await`, et libérer le verrou dans un `finally`.

## Vérifier
`node tests/e2e/cours.mjs prof`, `documents.mjs prof-sur-page prof-corrige`, `application.mjs mode-connecte serveur-eteint prof-change-de-cours`, `connexions.mjs`, `prof.mjs`, `studio.mjs`. Avec un vrai petit modèle : `LOS_MODEL=/chemin/modele.gguf node tests/e2e/cours.mjs ia`, et **lire la réponse** : un test vert ne dit pas qu'elle est juste.
