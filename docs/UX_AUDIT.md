# Audit de l'expérience

Fait le 28 décembre 2026 sur la version 6.0, corrigé dans la 7.0. **Méthode** : chaque écran regardé en images, éléments visibles et mots comptés, cinq parcours refaits du début à la fin par un robot qui ne touche que ce qui est visible. **Limite : aucune personne observée.** Ce sont les constats de l'auteur du code. Aucun chiffre ci-dessous n'est un résultat de test utilisateur.

## Les cinq plus grands problèmes de la 6.0
1. **L'accueil proposait plusieurs premiers pas** à égalité : un débutant devait choisir sans savoir.
2. **Pas de tutoriel** : des guides à lire, rien qui accompagne un vrai geste.
3. **L'IA extérieure était cachée** derrière un formulaire technique unique, sans dire qui reçoit quoi ni combien cela coûte.
4. **Trop de destinations** aux noms peu clairs, neuf rôles de prof montrés d'un coup, aucun mode simple.
5. **Rien ne prouvait que tout était prêt sans internet**, et ce que l'application retenait de l'élève ne se voyait pas.

## État par domaine

| Domaine | État réel en 6.0 | Problème | Priorité | Solution en 7.0 |
|---|---|---|---|---|
| Navigation | fonctionnelle et testée | douze entrées sur iPad, noms flous | P0 | menu simple (neuf entrées) ou complet, page « Tous les outils » |
| Design | fonctionnelle, jamais vu dans Safari | débordements sur iPhone de 320 et 375 px, invisibles pour l'ancien test | P0 | écrans et test corrigés ; Safari reste à voir |
| Premiers pas | partielle | rien ne guide un geste | P0 | dix visites qui constatent les gestes (ONBOARDING.md) |
| Professeur | fonctionnelle et testée | mêmes réponses pour tous, mémoire invisible | P1 | réglages, entraîneur, mémoire à lire et corriger |
| Learning Studio | fonctionnelle, insuffisamment intégrée | les créations ne se modifiaient pas | P3 | « Garder et modifier » dans un cahier |
| Plusieurs IA | interface présente, un seul service à la fois | pas de choix, pas d'explication, clé peu protégée | P1 | centre de connexions, choix expliqué, clés chiffrées ou oubliées |
| Hors ligne | fonctionnelle et testée | état dispersé, aucune preuve | P2 | contrôle fichier par fichier, réparation |
| Stockage | fonctionnelle et testée | un fichier manquant passait inaperçu | P2 | inventaire qui nomme ce qui manque |
| Sécurité | fonctionnelle et testée | la clé d'une IA pouvait rester en clair | P1 | en mémoire, ou chiffrée avec un code |
| iPad | fonctionnelle, jamais essayée sur l'appareil | aucun essai réel | P0 | bloqué ici : il faut un iPad |

## Avant et après

| Écran, sur téléphone | Éléments à toucher | Mots | Hauteur en écrans |
|---|---|---|---|
| Accueil sans cours | 15 → 6 | 116 → 82 | 1,9 → 1 |
| Accueil avec un cours | 19 → 17 | | 2,2 → 1,6 |
| Page d'un cours | 25 → 20 | 129 → 88 | 2,3 → 1,8 |
| Prof | 26 → 20 | 207 → 129 | |
| Aide | 34 → 14 | 293 → 120 | 3,4 → 1,6 |
| Tous les outils | 7 → 12 | | regroupe désormais tout |

## Les cinq parcours

| Parcours | Réussi par le robot | Appuis | Où vont les appuis |
|---|---|---|---|
| A. Débutant : ouvrir, visite, cahier, cours, première question | oui | 17, et 7 mots | présentation 1, visite 3, cahier et matière 5, import 5, question 2 |
| B. Apprendre : analyse, fiche, quiz, cartes, révision, progrès | oui | 36 | quiz 17, révision 7, carte 5 |
| C. Plusieurs IA : ouvrir, clé, modèle, accord, usage, panne, déconnexion | oui, services imités | 18 | clé et essai 5, déconnexion 5 |
| D. Sans internet : préparer, couper, fermer, rouvrir, réviser, écrire, revenir | oui, réseau coupé dans le navigateur | 15 | 5 à chaque étape |
| E. Tablette : portrait, paysage, clavier, fenêtre étroite, reprise | oui, iPad simulé | 9 | |

| Mesure demandée | État |
|---|---|
| Nombre d'étapes, réussite, erreurs techniques | mesurés ci-dessus : 0 erreur |
| Temps | un robot met 6 secondes pour A et 11 pour B : **cela ne dit rien du temps d'un élève** |
| Actions incomprises, retours en arrière, besoin d'aide | **non mesurés** : il faut une personne |

## Points de friction qui restent
1. Un quiz demande 17 appuis du lancement au résultat : choisir, dire sa certitude, passer à la suite. La certitude sert à repérer les fausses certitudes ; à revoir si les élèves la sautent.
2. Créer une carte à la main demande cinq appuis.
3. Relier une IA demande un compte extérieur et une clé : l'application explique, mais ne peut pas le faire à la place de l'élève.
4. Passer d'un appareil à l'autre se fait par un fichier.
5. La page d'un cours reste la plus chargée du menu simple.

## Comment observer un vrai débutant
Un élève, son propre téléphone, vingt minutes, sans l'aider. Demander : « Ajoute ton cours d'histoire et prépare-toi pour un contrôle. » Noter chaque hésitation de plus de cinq secondes, chaque retour en arrière, chaque question posée. Trois élèves suffisent pour voir l'essentiel.

## Accessibilité
0 violation automatique WCAG 2.1 A et AA (axe-core) en clair et en sombre, tout au clavier, zoom 200 %, téléphone de 320 px. À l'oral, tout ce qui est dit est aussi écrit. **Reste à faire** : un essai avec VoiceOver.
