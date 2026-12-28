# Sans internet

**Règle : tout ce qui sert à apprendre marche sans internet.** Internet ne sert qu'à recevoir l'application, ses mises à jour, la voix et l'écoute, et à joindre une IA en ligne si l'élève en a choisi une.

## Les trois niveaux

| Niveau | Contenu | Où c'est gardé | Taille |
|---|---|---|---|
| 1. L'application | écrans, professeur intégré, lecture de documents, lecture de l'écriture, voix eSpeak | cache du relais hors ligne (`pwa/sw.js`), 25 fichiers | 20 Mo |
| 2. Les options | voix naturelle, écoute, petite IA | base locale, par morceaux vérifiés | 123 Mo, 54 Mo, 0,5 à 3,1 Go |
| 3. Le travail de l'élève | cours, cahiers, cartes, sons, discussions | base locale (IndexedDB) | selon l'usage |

La version en un seul fichier (`LearningOS.html`) contient le niveau 1 et n'a rien à préparer.

## Le contrôle « Tout est prêt ? »
Écran **Sans internet**, code `core/ready.js`. Rien n'est supposé, chaque ligne vient d'une lecture.

| Ligne | Ce qui est fait | Réparation proposée |
|---|---|---|
| L'application | le relais compte ses fichiers un par un | retélécharger ceux qui manquent |
| L'enregistrement | un essai d'écriture, de relecture et d'effacement | dire si c'est une navigation privée |
| Cours et cahiers | chaque page et chaque fichier cité est cherché dans la base | nommer ce qui manque, ouvrir une sauvegarde |
| Voix, écoute | l'empreinte de chaque morceau est recalculée | réinstaller le morceau abîmé |
| Petite IA | présence de son fichier | |

Le contrôle marche aussi réseau coupé. L'écran dit ce qui s'arrête sans internet : les IA en ligne, l'installation des options, les mises à jour, les liens vers des sites.

## Mise à jour
Une nouvelle version se copie entièrement avant de remplacer l'ancienne, et attend l'accord de l'élève. Une copie incomplète ne remplace rien. L'état du réseau affiché vient du navigateur : il peut dire « en ligne » alors que le wifi ne mène nulle part.

## Passer d'un appareil à l'autre
Il n'y a **pas de synchronisation** : elle demanderait un serveur. La sauvegarde la remplace. Ouverte sur l'autre appareil, elle est **fusionnée** : rien n'est effacé, et deux versions d'une même page sont gardées toutes les deux. Les règles de fusion sont dans ARCHITECTURE.md, elles serviraient telles quelles à un futur serveur.

## Limites
* « Hors ligne » veut dire ici : réseau coupé dans Chromium. Le mode avion d'un vrai iPhone reste à essayer.
* Sur iPhone et iPad, l'application doit être ajoutée à l'écran d'accueil : Safari peut effacer les données d'un site peu visité. L'application installée a ses propres données, séparées de celles de Safari.
* Le système peut effacer des données si l'appareil est plein. L'application demande un stockage durable ; le navigateur reste libre de refuser.
