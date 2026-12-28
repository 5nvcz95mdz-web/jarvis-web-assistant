# Système de design

Adopté dans la version 5, complété dans la version 7 (états, menu simple, petits écrans) : le style d'iOS 26, demandé pour toute l'application.

## Ce que l'on reprend d'iOS 26, et ce que l'on ne peut pas reprendre
Apple sépare l'écran en deux couches : le contenu, opaque et calme, et les commandes, en verre, qui flottent dessus. Tout le reste en découle.

Le verre d'Apple (« Liquid Glass ») est dessiné par le système et n'est pas offert aux applications web. Ici, il est imité avec ce que les navigateurs savent faire : flou de l'arrière-plan, couleurs ravivées, reflet fin sur le bord. La déformation de l'image au bord du verre est absente, car Safari ne sait pas l'appliquer à un arrière-plan. C'est donc un style proche d'iOS 26, pas le composant d'Apple.

**Sources** : [Apple, « Get to know the new design system », WWDC25](https://developer.apple.com/videos/play/wwdc2025/356/) pour les règles ; [Learn UI Design](https://learnui.design/blog/ios-design-guidelines-templates.html), saglitz.com et le dépôt applecn pour des mesures et des couleurs relevées par des tiers, à prendre comme des ordres de grandeur ; [défaut WebKit 301108](https://bugs.webkit.org/show_bug.cgi?id=301108) pour les limites de Safari.

## Règles
1. **Le verre est réservé aux commandes** : menu, barre d'onglets, outils du cahier, bouton retour, menus, fenêtres, petit titre au défilement. Jamais une fiche, une liste ou un texte à lire.
2. **Jamais de verre sur du verre.** Dans une barre en verre, l'élément choisi est une pastille pleine.
3. **Le contenu passe dessous.** La page défile derrière les barres et s'efface en douceur contre leur bord.
4. **Une couleur par espace**, pour l'action principale, l'icône et la lueur du haut de page. Aide, Progrès et Réglages sont gris, avec des boutons bleus.
5. **Un bouton principal par écran.** Les autres sont gris clair.
6. **Les formes s'emboîtent** : un objet dans un autre a un rayon plus petit, égal au grand moins la marge.
7. **On peut tout rendre opaque** : « Réduire la transparence » dans Réglages, Affichage. Le même réglage de l'appareil, et « Augmenter le contraste », sont suivis tout seuls quand le navigateur les transmet.

## Couleurs
| Jeton | Clair | Sombre | Rôle |
|---|---|---|---|
| `--page` | `#F2F2F7` | `#000000` | fond groupé |
| `--tint`, `--bg` | `#FFFFFF` | `#1C1C1E` | fiches, listes |
| `--well` | `#F2F2F7` | `#2C2C2E` | bloc dans une fiche |
| `--tint2` | `#767680` à 12 % | `#767680` à 28 % | boutons secondaires, fonds de choix |
| `--ink`, `--soft` | `#000000`, `#5E5E64` | `#FFFFFF`, `#A9A9B1` | texte, texte secondaire |
| `--line`, `--field` | `#3C3C43` à 17 %, `#8A8A8F` | `#545458` à 60 %, `#8E8E93` | filets, bords des champs |
| `--glass`, `--thick` | blanc à 72 %, 92 % | `#26262A` à 70 %, `#242428` à 94 % | verre des barres, verre des fenêtres |
| `--ok`, `--mid`, `--bad` | `#00702A`, `#8A4300`, `#C40D2C` | `#5FDC7C`, `#FFC46B`, `#FF8A91` | juste, à revoir, faux, toujours avec un mot |

| Espace | Pleine, porte du blanc | Texte, clair | Texte, sombre |
|---|---|---|---|
| Accueil | `#1E6EF4` | `#1862DC` | `#5CB8FF` |
| Cahiers | `#C55300` | `#B04A00` | `#FFA056` |
| Cours | `#008198` | `#007388` | `#3BDDEC` |
| Réviser | `#008932` | `#007A2D` | `#4AD968` |
| Prof | `#B02FC2` | `#A02AB1` | `#EA8DFF` |
| Agenda | `#E9152D` | `#CF1228` | `#FF8A91` |
| Concentration | `#564ADE` | `#564ADE` | `#A7AAFF` |
| Progrès, Aide, Réglages | `#6C6C70`, boutons `#1E6EF4` | `#5E5E64` | `#A9A9B1` |

Ce sont les variantes à fort contraste des couleurs d'iOS : le blanc y reste lisible (rapport de 4,5 au moins, contrôlé par axe-core). Les teintes vives d'iOS ne servent qu'aux petites tuiles des icônes. Dans le code : `--space`, `--acc` (texte), `--main` (bouton), `--vif` (tuile).

## Caractères
Sur un appareil Apple, l'application prend la police du système (San Francisco), sans la copier. Ailleurs : Radio Canada Big pour les titres, Atkinson Hyperlegible Next pour le texte. Avec « Lettres espacées », Atkinson partout.

Grand titre 34 px gras, titre 22, sous-titre 17, texte 16, note 14, petit titre des barres 17 demi-gras. Sur iPhone et iPad, la taille suit celle des réglages de l'appareil. Lignes de 68 caractères au plus.

## Formes, espaces, profondeur
* Rayons : 10 petite pièce, 14 champ, 26 fiche, 34 fenêtre et menu, capsule pour tout bouton.
* Marges : 4, 8, 12, 16, 20, 24, 32, 48 px. Cible de 44 px au doigt, 40 px à la souris.
* Barre d'onglets : capsule de 62 px, posée juste au-dessus du bord de l'écran, pastille qui glisse ; la recherche est un rond séparé, à droite.
* Menu de l'iPad et de l'ordinateur : panneau de verre détaché du bord, icônes en tuiles de couleur.
* Interrupteur de 63 sur 28 px, à droite de sa ligne.
* Ombre seulement sous ce qui flotte.

## Mouvement
Appuyer grossit ou enfonce légèrement ; la pastille des onglets glisse avec un petit rebond ; une fenêtre monte du bas au téléphone et s'ouvre au centre ailleurs ; le petit titre apparaît quand le grand sort de l'écran. Rien ne bouge seul. Tout s'arrête si l'appareil demande moins d'animations.

## Pièces
| Pièce | Règle |
|---|---|
| `.btn.main`, `.btn.sun` | action principale, capsule pleine, une par écran |
| `.btn`, `.link`, `.ib` | secondaire, discret, icône seule de 44 px avec un nom |
| `.seg`, `.subtabs` | choix exclusif, pastille blanche qui se déplace |
| `.chip` | filtre combinable |
| `.panel`, `.list`, `.rows` | fiche ou liste blanche, filets fins, jamais de verre |
| `.set`, `.switch` | ligne de réglage : nom à gauche, commande à droite |
| `.hero` | dégradé vertical de la couleur de l'espace, bouton blanc, un par écran |
| Fenêtre | verre épais, coins de 34 px, poignée au téléphone |
| `.isle` | îlot de verre du cahier : retour et titre, outils, pages |
| `.empty`, `.trouble`, `.wait`, `.tip` | pourquoi c'est vide, quoi faire, ce qui est en cours, une astuce |

Icônes : trait de 1,8 px, bouts ronds, grille de 24. Pas d'émoji.

## États
| État | Ce qui s'affiche |
|---|---|
| Au repos, survol, appui | couleur, léger éclaircissement, léger enfoncement |
| Clavier | anneau de 3 px autour de l'élément, ou du champ entier |
| Choisi | pastille pleine et texte en gras, jamais la couleur seule |
| Désactivé | pâle, avec la raison écrite à côté quand elle n'est pas évidente |
| En cours | ce qui se passe, en mots, et « Arrêter » si c'est long |
| Vide | pourquoi c'est vide, et une action |
| Réussite | dite une fois constatée, jamais avant |
| Avertissement, erreur | ce qui s'est passé, puis quoi faire ; jamais de code technique seul |
| Hors ligne | une ligne calme : ce qui continue, ce qui attend |
| Connexion d'une IA | un point de couleur et un mot : connecté, à vérifier, en pause, erreur, indisponible |

## Montrer peu, garder tout
* Le menu simple a neuf entrées au plus, le complet les ajoute. « Tous les outils » donne accès au reste.
* Au-delà de six choix du même genre, les suivants vont dans un volet qui dit combien il en contient (« Six autres façons de travailler ce cours »).
* Un réglage avancé est derrière un volet, avec sa valeur par défaut déjà bonne.
* Le titre et le bouton retour se coupent proprement ; à l'étroit, le bouton retour devient une flèche.

## Règles du code
Une classe n'a qu'un sens dans toute l'application : un test unitaire refuse deux définitions. Tout écran doit tenir à 320 px de large ; le test mesure la largeur de l'appareil, pas celle de la page, qui grandit quand elle déborde.

## Le cahier
La feuille occupe tout l'écran et passe sous les îlots. Outils en haut sur iPad et ordinateur, en bas au téléphone, sous le pouce. `--top` et `--low` disent au moteur de dessin où commence la zone libre, pour qu'aucun trait ne naisse sous une barre.

## Trois appareils
| | Moins de 700 px | iPad en portrait | iPad en paysage, ordinateur |
|---|---|---|---|
| Menu | onglets flottants en bas | panneau étroit, icônes et noms | panneau complet, recherche visible |
| Page | une colonne | une ou deux colonnes | deux ou trois colonnes |
| Cahier | outils en bas | outils en haut | outils en haut, pages à côté |

## À ne pas faire
Verre sur une fiche, texte long sur du verre, deux boutons principaux, couleur d'un espace dans un autre, étiquette en capitales, flèche dans un bouton, texte gris sur couleur, animation sans geste, copie d'une icône ou d'une police d'Apple.
