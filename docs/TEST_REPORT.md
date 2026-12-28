# Rapport de tests, version 6.0.0

Exécutés le 28 décembre 2026 sous Linux, 4 cœurs, sans carte graphique, dans Chromium (Playwright). Sauf mention, le navigateur est mis hors ligne **avant** l'ouverture.

**Moteurs** (`npm test`) : 110 réussis sur 110. **Application** (`npm run test:e2e`) : 111 scénarios réussis sur 111, plus des parcours de clics au hasard. Un scénario de plus, l'IA locale, n'a pas été relancé sur la 6.0 : son modèle n'est pas sur la machine de test. Un scénario seul : `node tests/e2e/cahiers.mjs stylet`.

| Fichier | Ce qui est vérifié | Résultats notables |
|---|---|---|
| `cahiers` (12) | pression, gomme au dos du stylet, paume ignorée, pincement, formes, caches, lasso, texte, image, deux fenêtres, navigateur tué, 300 pages, téléphone, page tirée, gomme pour surligneur | 12 traits sur 12 retrouvés, navigateur tué 0,4 s après le dernier. Page de 4 000 traits affichée en 57 ms, processeur ralenti 4 fois |
| `documents` (11) | éditeur, texte collé dangereux, PDF importé, annoté et exporté, accents et formules dans le PDF, lecture de capitales et d'une page en écriture attachée, photo d'une page manuscrite sur carreaux ajoutée à un cours, carte depuis un dessin, prof sur une page, photo | PDF relu avec un autre logiciel (poppler). Capitales tracées au stylet lues à 95 % |
| `son` (7) | cours enregistré, son décodé et comparé à la durée, réécoute, pages qui suivent, navigateur arrêté, deux fenêtres, sauvegarde, micro absent | 8 s gardées sur 9,3 s après un arrêt brutal. **Micro simulé** |
| `application` (20) | hors ligne, reprise des données de la version 1, sauvegardes, deux versions d'une page, effacement, mise à jour, mode connecté, limite et suivi de dépense d'un service en ligne (faux service), serveur éteint, réseau, installation et état hors ligne, agenda, formulaire de l'agenda, réponse lente du prof et changement de cours, minuteur, recherche, stockage plein, fermeture immédiate, corbeille | 0 perte sur 120 fermetures dans l'instant qui suit un trait et une tâche. Stockage plein **simulé** |
| `fichiers` (4) | page d'erreur d'un site enregistrée comme PDF, neuf refus en français, dix sortes de documents lus sans les fonctions récentes que Safari n'a pas (page et tâches de fond), PDF avec des pages en image | |
| `nouveautes` (10) | premier lancement jusqu'au premier trait, neuf rôles du prof et leurs conversations, « Réviser ces notes » sans toucher aux pages, calendrier .ics importé deux fois, semaines A et B, heure de cours, frise, deviner, réglages, tous les guides avec leurs images et leurs boutons, style iOS 26 (verre sur les barres, opaque sur demande, repère des onglets, feuille sous les outils) | 10 sur 10 |
| `ecrans` (13) | 53 écrans en six tailles sans débordement, règles WCAG 2.1 A et AA (axe-core) en clair et en sombre, clavier seul, zoom 200 %, clavier à l'écran simulé, fonctions récentes retirées comme dans un Safari plus ancien | 0 violation automatique. Cela ne remplace pas un essai avec un lecteur d'écran |
| `schemas` (8) | légendes repérées, montrer, nommer, dessiner les zones, doigt à côté d'une petite zone, séance, sauvegarde, page de PDF, lecteur d'images partagé | 8 légendes sur 8 sur l'image nette, la photo inclinée et le PDF, tous fabriqués pour l'essai |
| `annales` (5) | sujet collé, PDF, photo, réponses absentes, épreuve notée, dossier progressif verrouillé, schéma à pointer | 3 questions sur 3 lues depuis le PDF et la photo, corrigé en fin de sujet compris |
| `studio` (5) | les douze créations ouvrent toutes un écran réel ; discuter, avec un renvoi par phrase et un refus d'inventer ; choisir ses sources ; mots à vérifier ; leçon guidée du début à la fin | question hors cours : aucune citation, et c'est dit |
| `voix` (6) | podcast sans rien installer ; installation coupée, morceau abîmé redemandé ; podcast avec la voix naturelle ; oral complet ; dictée, et micro éteint en quittant l'écran ou l'application ; cours enregistré devenu cours écrit | hors ligne après l'installation. **La voix de « l'élève » est une voix de synthèse** jouée dans un micro simulé |
| `cours` (11) | documents, séance, erreurs, veille d'examen, examen, prof, reprise, vidéo, IA locale, primaire, appareil faible | Vidéo de 92 s en 8 s. Qwen3 0.6B : réponse en 30 à 40 s. 76 000 caractères analysés en 1,6 s, processeur ralenti 6 fois |
| `hasard` | clics au hasard sur tous les écrans, graine fixe ; aucun objet rangé sous un mauvais identifiant | 7 700 actions sur la 4.0, 2 200 sur la 4.1, 2 183 sur la 5.0 et 4 559 sur la 6.0, 230 commandes différentes, sans erreur ; six défauts trouvés depuis la 3.0, tous corrigés |
| `boutons` (unitaire) | chaque bouton écrit dans le code mène à une action, chaque lien à un écran | aucun bouton sans effet |

**Lecture de l'écriture** : mesures dans TECHNOLOGY_REVIEW.md. Le rangement des traits en lignes a été vérifié sur 720 pages fabriquées (cinq pentes, trois tailles, trois interlignes, moitié en mots d'un seul geste) : 717 pages sans aucun trait mal rangé, 3 traits faux sur 119 450.

**Écoute** : 38 phrases de synthèse, 1,9 % de mots faux. Un enregistrement de 90 secondes : quatre mots signalés, deux avec la bonne proposition. Erreurs vues : « tomates » pour « stomates », « chlorophée » pour « chlorophylle », un nom propre.

**Fermetures brutales** : 280 fermetures pendant qu'on écrit au stylet, aucun trait perdu. Avant la correction de la 6.0, un trait se perdait dans environ une série de 40 sur trois, quand la machine était chargée.

**Mise à jour réelle** : la 3.2.1 publiée est installée, un cours, un cahier, une tâche et une conversation y sont créés, puis la 4.0 est servie à la même adresse. Tout est retrouvé, et l'application marche ensuite réseau coupé. Même essai de la 4.1 vers la 5.0, puis de la 5.0 publiée vers la 6.0 : cours, cartes, tâche, conversation et trait retrouvés.

**Relecture en images, version 6.0** : Studio, podcast, discussion, oral, voix et texte à vérifier, sur téléphone et iPad.

**Relecture en images, version 5.0** : chaque écran regardé sur téléphone, iPad (deux sens) et ordinateur, en clair et en sombre, plus un petit téléphone de 320 px avec les barres opaques, et le texte agrandi et espacé.

## Pas testé
* **Aucun appareil réel** : iPad, iPhone, Android, Windows, macOS. L'Apple Pencil est remplacé par un stylet simulé qui passe par le vrai chemin d'entrée de Chromium. « Hors ligne » veut dire réseau coupé dans le navigateur, pas le mode avion.
* **Safari et Firefox** : leurs moteurs n'ont pas pu être téléchargés ici. L'aspect et la fluidité du verre dans Safari restent donc à voir.
* Vraies pages d'élèves (les pages d'essai sont tracées avec des polices, donc plus régulières qu'une main), vraies photos, vraies annales, voix du système, PowerPoint, vrai manque de place, longue réunion enregistrée (le plus long essai dure 10 secondes).
* **La voix et l'écoute sur un téléphone** : vitesse, chaleur et mémoire inconnues. Une vraie voix humaine, une salle bruyante, un cours d'une heure.
* Un vrai service d'IA en ligne : seulement un faux serveur. Les modèles conseillés (Qwen3.5, Gemma 4) : seulement Qwen3 0.6B.
* L'effet sur l'apprentissage : aucun élève n'a participé.

`LOS_MODEL=/chemin/modele.gguf node tests/e2e/cours.mjs ia` relance le test de l'IA ; sans cette variable, il est ignoré.
