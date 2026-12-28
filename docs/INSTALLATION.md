# Installation

## Windows, macOS, Linux
1. Copie `LearningOS.html` sur l'ordinateur.
2. Double-clique dessus. Il s'ouvre dans le navigateur, même sans internet.
3. Garde le fichier au même endroit : certains navigateurs rattachent les données à son emplacement. Enregistre une sauvegarde dans Réglages avant de le déplacer.

Chrome, Edge ou un navigateur Chromium récent est conseillé : c'est le seul moteur testé.

## iPhone et iPad
L'aperçu de l'app Fichiers **n'exécute pas** les programmes : ouvrir `LearningOS.html` depuis Fichiers affiche seulement un message. Il faut la version `web/` :
1. Le dossier `web/` doit être posé une fois sur une adresse HTTPS. N'importe quel hébergement gratuit de fichiers convient. Il ne contient que le programme, jamais tes cours.
2. Ouvre cette adresse dans Safari, avec internet, et attends une dizaine de secondes.
3. Partager, puis « Sur l'écran d'accueil ». Ouvre ensuite l'app depuis son icône.
4. Vérifie en mode avion.

iOS 16.4 ou plus récent. Safari peut effacer les données d'un site peu utilisé : l'ajout à l'écran d'accueil réduit ce risque, une sauvegarde régulière l'élimine.

## Android
Même méthode avec Chrome : menu, « Installer l'application ».

## Servir la version web soi-même
Depuis le dossier `web/` : `npx serve` ou `python3 -m http.server`. Sur le même ordinateur, `http://localhost` suffit. Un téléphone exige HTTPS pour garder l'application hors ligne.

## Ajouter l'IA locale (facultatif)
1. Réglages, IA locale : ouvre la page du modèle conseillé, avec internet.
2. Télécharge le fichier `Q4_K_M.gguf`.
3. Choisis ce fichier dans Réglages. Il reste sur l'appareil et fonctionne ensuite sans internet.

| Profil | Modèle | Fichier | Mémoire environ | Appareil |
|---|---|---|---|---|
| Léger | Qwen3.5 0.8B | 0,53 Go | 1 Go | téléphone récent, petit ordinateur |
| Intermédiaire | Qwen3.5 2B | 1,3 Go | 2,1 Go | ordinateur avec 8 Go |
| Avancé | Gemma 4 E2B | 3,5 Go | 4,5 Go | ordinateur avec 16 Go |

Sur téléphone, Safari peut fermer la page si le modèle prend trop de mémoire. Sans IA, tout le reste fonctionne.
