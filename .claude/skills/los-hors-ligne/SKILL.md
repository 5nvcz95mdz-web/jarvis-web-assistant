---
name: los-hors-ligne
description: Fonctionnement sans internet, installation, stockage, sauvegarde, fusion et mise à jour de Learning OS. À utiliser quand on touche core/db.js, core/store.js, core/backup.js, pwa/sw.js, build.mjs, quand on ajoute une donnée à enregistrer, et pour tout signalement de donnée perdue, de version ancienne, d'app qui ne s'ouvre pas en avion ou de fusion entre deux appareils.
---

# Sans internet, et sans rien perdre

## Ajouter une donnée à l'état : la liste complète
Oublier une étape fait perdre des données sans bruit.
1. valeur vide dans `blank()` ;
2. reprise des anciennes données dans `migrate()` ;
3. fusion de deux versions dans `mergeState()`, avec `updatedAt` ;
4. trace de suppression dans `gone`, et la boucle qui l'applique ;
5. suppression avec le cours dans `removeCourse()` ;
6. sauvegarde partielle, cas `only`, dans `core/backup.js` ;
7. si elle garde un fichier, le ménage (`sweep`) doit le connaître ;
8. un test qui sauvegarde, efface, restaure et compare.

Un objet est toujours rangé sous son propre identifiant. `{ ...o }` avec `o.id` absent écrase l'identifiant neuf : le mettre **après**.

## Fermer sans perdre
Une écriture IndexedDB en cours est annulée quand la page meurt. `db.urgent` dépose l'essentiel dans localStorage, relu au démarrage. Ne pas ajouter d'attente entre un geste et son enregistrement.

## Copie de l'application
* `pwa/sw.js` garde tous les fichiers listés à la construction. Un gros fichier facultatif ne doit pas y entrer : il bloquerait l'installation.
* « Prête sans wifi » s'affiche seulement si la copie est vraiment complète.
* Une nouvelle version attend que l'élève accepte, après avoir tout enregistré.
* Le fichier unique `LearningOS.html` s'ouvre depuis un disque : pas de module externe, pas de `fetch`.

## iPhone et iPad
L'app de l'écran d'accueil a **ses propres données**, séparées de Safari. Il faut l'ouvrir une fois avec le wifi depuis son icône, et passer les données par une sauvegarde.

## Vérifier
`application.mjs hors-ligne installation mise-a-jour sauvegarde deux-fenetres stockage-plein fermeture-immediate fermeture-gros-cours`, plus un parcours au hasard. Dire « réseau coupé dans le navigateur », pas « mode avion ».
