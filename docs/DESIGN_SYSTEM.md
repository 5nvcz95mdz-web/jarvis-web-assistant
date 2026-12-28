# Système de design

Version 4, adoptée le 28 décembre 2026. Remplace entièrement l'habillage violet, rose et jaune des versions 1 à 3.

## Ce que l'examen des anciens écrans a montré
Captures des 31 écrans, en quatre tailles et deux thèmes.

| Défaut constaté | Conséquence | Réponse |
|---|---|---|
| 13 entrées de menu au même niveau, le prof caché sous « Plus » au téléphone | On ne sait pas où aller | 7 espaces, chacun avec sa couleur, et 3 entrées discrètes |
| Page d'un cours : 5 boutons, 6 onglets et 3 pastilles avant la première ligne | 14 choix avant de lire | une action principale, le reste rangé |
| L'accueil est soigné, les pages Cartes, Examens, Exercices et Progrès sont des listes nues | Deux applications dans une | mêmes blocs partout |
| Réglages en une seule longue page, avec « Q4_K_M » et des noms de licences | Fait peur | rubriques séparées, mots simples, détails repliés |
| Écrans vides qui disent « pas encore commencé » | Cul-de-sac | chaque vide propose une action et un guide |
| Aucune aide, aucune heure visible, aucun guide de départ | Il faut deviner | centre d'aide, horloge, premier lancement guidé |
| Fond lilas, cartes blanches arrondies toutes pareilles | Ressemble à beaucoup d'autres applications | le classeur, décrit ci-dessous |

## L'idée : un classeur à intercalaires
Un élève français range ses cours dans un classeur. Les intercalaires de couleur dépassent sur le côté : on trouve une matière sans lire. L'application fait pareil.

* Le menu est une rangée d'intercalaires, sur un fond vert tableau.
* L'intercalaire ouvert se prolonge derrière la feuille blanche : on voit toujours où l'on est.
* La couleur d'un espace sert à son action principale et à rien d'autre.
* La date du jour est écrite en cursive d'écolier, comme en haut d'une page. C'est le seul endroit où cette écriture apparaît, avec l'écran d'accueil du premier jour.
* En thème sombre, la feuille devient un tableau vert.

Tout le reste est calme : feuille blanche, texte vert très foncé, peu de traits, aucune ombre sauf sur ce qui flotte vraiment.

## Couleurs
| Jeton | Clair | Sombre | Rôle |
|---|---|---|---|
| `--board` | `#17463C` | `#0C211C` | fond du menu, vert tableau |
| `--sheet` | `#FFFFFF` | `#143029` | la feuille |
| `--tint`, `--tint2` | `#EFF5F2`, `#E0EBE6` | `#1C3D35`, `#295146` | blocs, boutons secondaires |
| `--line`, `--field` | `#D3E0DB`, `#74908A` | `#2F584D`, `#6F9A8D` | filets, bords des champs |
| `--ink`, `--soft` | `#12332D`, `#4D6A63` | `#EDF5F1`, `#A9C5BB` | texte, texte secondaire |
| `--main` | `#12332D` | `#F3F7F0` | bouton principal |
| `--acc` | `#1F54C9` | `#A9C4FF` | bleu stylo : lien, sélection, repère de focus |

| Espace | Couleur | Contient |
|---|---|---|
| Aujourd'hui | `#FFD84D` | tableau de bord |
| Cahiers | `#8ECBF3` | cahiers et pages |
| Cours | `#A6DD8F` | bibliothèque, fiches, notions |
| Réviser | `#FFAB8A` | séance, cartes, schémas, examens, exercices, écoute, vidéo |
| Prof | `#C9B8F7` | conversations |
| Agenda | `#F6B3CD` | tâches, semaine, mois, révisions prévues |
| Concentration | `#7FDCD0` | minuteur, horloge, temps passé |
| Progrès, Aide, Réglages | `#CFE0D9` | espaces discrets |

Le texte posé sur une couleur d'espace est toujours `#12332D` : contraste de 7 au moins. États : juste `#0F6E4F`, à revoir `#7D4B00`, faux `#B3243D`, toujours accompagnés d'un mot.

## Caractères
| Usage | Police | Réglage |
|---|---|---|
| Titres, chiffres de l'horloge | Radio Canada Big, 700 | créée pour un service public francophone, très lisible en grand |
| Tout le reste | Atkinson Hyperlegible Next | dessinée pour les lecteurs malvoyants |
| Date du jour | Playwrite France Traditionnelle | remplacée par Atkinson si l'élève a choisi « lettres espacées » |

Tailles : 0,82 ; 0,92 ; 1 ; 1,15 ; 1,35 ; 1,75 ; 2,2 rem. Lignes de 68 caractères au plus.

## Espaces, rayons, ombres
* Espaces : 4, 8, 12, 16, 24, 32, 48 px.
* Rayons : 8 pour une petite pièce, 12 pour ce qui se touche, 18 pour un bloc, 26 pour la feuille. Un objet plus grand a un rayon plus grand.
* Ombre : menus, fenêtres, horloge flottante et couverture des cahiers. Jamais sur un bloc de page.

## Mouvement
| Geste | Durée | Ce qui bouge |
|---|---|---|
| Appuyer | 120 ms | le bouton s'enfonce de 3 % |
| Ouvrir un menu, une fenêtre | 180 ms | apparaît depuis son bouton, ou du bas au téléphone |
| Changer d'espace | 260 ms | l'intercalaire change de couleur, la page glisse de 12 px dans le sens du menu |
| Réussir | 400 ms, une fois | la coche se dessine |

Rien ne bouge seul. Tout s'arrête si l'appareil demande moins d'animations.

## Pièces
| Pièce | Règle |
|---|---|
| Bouton principal `.btn.main`, `.btn.sun` | un seul par écran ; dit ce qui va se passer |
| Bouton secondaire `.btn` | fond teinté, sans bord |
| Lien discret `.link` | pour ce qui est rare |
| Icône seule `.ib` | 44 px, toujours un nom |
| Choix exclusif `.seg` | 2 à 5 options courtes |
| Filtre `.chip` | combinable, encre pleine quand il est actif |
| Bloc `.panel` | fond teinté, jamais dans un autre bloc |
| Bloc fort `.hero` | couleur de l'espace, un par écran |
| Liste `.list`, `.rows` | filets fins, toute la ligne se touche |
| Astuce `.tip` | une phrase au premier passage, un lien vers le guide, un bouton « Compris » |
| Fenêtre | tranche de couleur en haut ; vient du bas au téléphone |
| Attente `.wait` | des lignes qui s'écrivent, avec ce qui est en cours |
| Vide `.empty` | pourquoi c'est vide, le bouton pour remplir, le guide |
| Problème `.trouble` | ce qui se passe, ce qui est sauf, quoi faire, ce qui dépend d'ailleurs |

Icônes : trait de 1,8 px, bouts ronds, grille de 24. Pas d'émoji.

## Trois appareils
| | Téléphone, moins de 700 px | iPad en portrait, 700 à 1099 px | iPad en paysage, ordinateur |
|---|---|---|---|
| Menu | cinq onglets en bas | intercalaires étroits, icône et nom | intercalaires complets, recherche visible |
| Page | une colonne, action principale en premier | une ou deux colonnes | deux ou trois colonnes |
| Cahier | plein écran, outils en bas | plein écran, outils en haut | plein écran, panneau de pages à côté |
| Souris | sans objet | sans objet | cibles de 40 px, raccourcis, survol |

## À ne pas faire
Dégradé décoratif, étiquette en capitales, point médian entre deux informations, flèche dans un bouton, bloc dans un bloc, émoji, texte gris sur couleur, animation au défilement, couleur d'un espace dans un autre.
