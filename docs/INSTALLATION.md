# Installation

## Windows, macOS, Linux
1. Copie `LearningOS.html` sur l'ordinateur.
2. Double-clique dessus. Il s'ouvre dans le navigateur, même sans internet.
3. Garde le fichier au même endroit : certains navigateurs rattachent les données à son emplacement. Enregistre une sauvegarde dans Réglages avant de le déplacer.

Chrome, Edge ou un navigateur Chromium récent est conseillé : c'est le seul moteur testé.

## iPhone et iPad
1. Avec internet, ouvre <https://5nvcz95mdz-web.github.io/jarvis-web-assistant/> dans Safari.
2. Partager, puis « Sur l'écran d'accueil ».
3. Ouvre l'app **depuis son icône**, encore une fois avec internet, et attends qu'elle affiche « Prête sans wifi ». C'est à ce moment qu'elle se copie sur l'appareil.
4. Coupe le wifi et les données, rouvre l'icône : elle marche.

iOS 16.4 ou plus récent. Safari et l'app installée ont chacun leurs données : pour emporter ce que tu as fait dans Safari, enregistre une sauvegarde et ouvre-la dans l'app. L'aperçu de l'app Fichiers n'exécute pas les programmes : `LearningOS.html` ne sert donc qu'à l'ordinateur. Safari peut effacer les données d'un site peu utilisé : l'ajout à l'écran d'accueil réduit ce risque, une sauvegarde régulière l'élimine.

**Mise à jour** : quand une nouvelle version est prête, un bandeau le dit. Tes données restent.

## Android
Même méthode avec Chrome : menu, « Installer l'application ».

## Servir la version web soi-même
Depuis le dossier `web/` : `npx serve` ou `python3 -m http.server`. Sur le même ordinateur, `http://localhost` suffit. Un téléphone exige HTTPS pour garder l'application hors ligne.

## Ajouter la voix naturelle et l'écoute (facultatif)
1. Avec le wifi, ouvre Réglages, « Voix ».
2. Touche « Installer la voix » (123 Mo), puis « Installer l'écoute » (54 Mo). Tu peux arrêter : le téléchargement reprendra où il en était.
3. C'est tout. Elles marchent ensuite sans internet, et peuvent être retirées au même endroit.

Avec le fichier unique `LearningOS.html`, l'application demande un fichier à la place : `voix-naturelle.losvoix` ou `oreille.losvoix`.

## Ajouter l'IA locale (facultatif)
1. Réglages, « Intelligence artificielle » : touche « Télécharger » à côté du modèle « conseillé ici ».
2. Attends la fin du téléchargement. Il se fait une seule fois, avec internet.
3. Au même endroit, touche « Choisir le fichier ». Il reste sur l'appareil et fonctionne ensuite sans internet.

| Profil | Modèle | Fichier | Mémoire environ | Appareil |
|---|---|---|---|---|
| Léger | Qwen3.5 0.8B | 0,53 Go | 1 Go | téléphone récent, petit ordinateur |
| Intermédiaire | Qwen3.5 2B | 1,3 Go | 2,1 Go | ordinateur avec 8 Go |
| Avancé | Gemma 4 E2B | 3,1 Go | 4,5 Go | ordinateur avec 16 Go |

Sur téléphone, Safari peut fermer la page si le modèle prend trop de mémoire. Sans IA, tout le reste fonctionne.
