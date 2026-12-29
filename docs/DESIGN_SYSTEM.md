# Système de design : « Aube »

Identité adoptée dans la version 8. Elle garde les principes de verre d'iOS 26, demandés depuis la version 5, et leur donne un visage propre à Learning OS : la lumière du matin, des compositions claires, une seule couleur d'action.

## L'idée
Trois couches, du fond vers le doigt :
1. **Le fond**, signature de l'application : des halos lavande, violets, bleus, une orbite très fine, deux billes de verre. Il change de teinte selon l'endroit et répond au toucher.
2. **Le contenu**, opaque et calme : des cartes, des illustrations, du texte lisible.
3. **Les commandes**, en verre, qui flottent : menu, onglets, fenêtres, menus, retour.

Le verre d'Apple (« Liquid Glass ») n'est pas offert aux applications web. Ici, il est imité avec le flou, la saturation et un reflet fin sur le bord ; la déformation de l'image au bord est absente. C'est un style inspiré d'iOS 26, pas le composant d'Apple. Aucune icône, police ou image d'Apple, de Pinterest ou d'une autre marque n'est copiée.

**Sources** : [Apple, « Get to know the new design system », WWDC25](https://developer.apple.com/videos/play/wwdc2025/356/) pour les règles ; [défaut WebKit 301108](https://bugs.webkit.org/show_bug.cgi?id=301108) pour les limites de Safari.

## Règles
1. **Le verre est réservé aux commandes.** Jamais une fiche, une liste ou un texte à lire. Jamais de verre sur du verre.
2. **Une seule couleur d'action**, l'indigo. La couleur d'un espace teinte le fond, les pastilles et les illustrations, jamais un bouton principal.
3. **Un bouton principal par écran.**
4. **Composer, pas empiler** : une grande carte qui invite, puis des cartes plus petites de tailles différentes, avec de l'air. Pas de mur de tuiles identiques.
5. **Une illustration dit quelque chose** : la couverture d'un cours vient de sa matière, un écran vide montre ce qui viendra.
6. **Les formes s'emboîtent** : un objet dans un autre a un rayon plus petit.
7. **Tout effet se règle** : fond vivant, fixe ou uni ; animations réduites ; transparence réduite. Les mêmes réglages de l'appareil sont suivis tout seuls.

## Couleurs
Toutes sont des jetons, en tête de `ui/styles.css`.

| Jeton | Clair | Sombre | Rôle |
|---|---|---|---|
| `--page` | `#F5F4FB` | `#0E0D17` | blanc cassé lavande, nuit indigo |
| `--tint` | `#FFFFFF` | `#1B1A28` | cartes, listes |
| `--well` | `#F4F3FA` | `#272539` | bloc dans une carte |
| `--ink`, `--soft` | `#1C1B29`, `#5D5B72` | `#F3F2FB`, `#AEABC3` | anthracite, texte secondaire |
| `--marque` | `#5B50D6` | `#6257DD` | boutons principaux, sélection |
| `--marque-t` | `#5146C9` | `#B9B1FF` | liens et texte d'action |
| `--ok`, `--mid`, `--bad` | `#0B6B45`, `#7D4300`, `#B3243F` | `#74DCAE`, `#FFC883`, `#FF9FB0` | juste, à revoir, faux, toujours avec un mot |

| Espace | Teinte | Voisine, pour les dégradés |
|---|---|---|
| Accueil | `#5B50D6` | `#8FB4F2` |
| Cours | `#2B6CC4` | `#8FD6E8` |
| Prof | `#8748C9` | `#F0A6D6` |
| Réviser | `#127A80` | `#A5B8FF` |
| Cahiers | `#A05823` | `#E9A7C4` |
| Agenda | `#B93C63` | `#B9A4F5` |
| Concentration | `#3F59C9` | `#B3A1F7` |
| Aide, Réglages | `#67657C` | `#A9B6E6` |

État d'une notion : maîtrisée vert `#2FB48A`, en cours bleu `#5F8DF0`, à réactiver orange `#F0A04B`, fragile rose `#EA5D7E`, à découvrir gris. Toujours accompagné du mot ou d'une forme. Le contraste est contrôlé par axe-core sur tous les écrans, en clair et en sombre.

## Caractères
**Titres** : Radio Canada Big, partout, y compris sur les appareils Apple : c'est la voix de l'application. **Texte** : la police du système sur un appareil Apple, sinon Atkinson Hyperlegible Next, dessinée pour les personnes malvoyantes. Avec « Lettres espacées », Atkinson partout. En arabe, la police du système prend le relais.

Grand titre 34 px, titre 22, sous-titre 17, texte 16, note 14. Sur iPhone et iPad, la taille suit celle des réglages de l'appareil. Lignes de 68 caractères au plus.

## Formes, espaces, profondeur
* Rayons : 10 petite pièce, 16 champ, 26 carte, 34 grande carte et fenêtre, capsule pour tout bouton.
* Marges : 4, 8, 12, 16, 20, 24, 32, 48 px. Cible de 44 px au doigt.
* Ombre indigo, douce et large, sous ce qui flotte ; presque rien sous une carte ; aucune en sombre.

## Le fond vivant
`ui/fond.js`. Trois plans qui bougent à des vitesses différentes, un halo sous le doigt, une onde au toucher, une dérive au changement d'écran.

| Règle | Comment |
|---|---|
| Ne jamais gêner | il n'écoute que, ne retient aucun geste, reste derrière le contenu ; le stylet, la saisie et le dessin ne le réveillent pas |
| Discret | déplacement de 46 px au plus ; réduit de moitié pendant une séance |
| Économe | à l'arrêt dès que tout est posé ; immobile sur un appareil modeste, ou si l'image ralentit |
| Souris | il suit le pointeur de loin, puis se repose |
| Réglage | Réglages, Affichage : vivant, fixe, uni |

## Mouvement
Un seul moteur, `ui/motion.js`, nourri par les jetons `--m-…`.

| Jeton | Durée | Pour |
|---|---|---|
| `tap`, `quick` | 0,12 et 0,2 s | appui, départ |
| `move`, `page` | 0,36 et 0,48 s | arrivée, changement d'écran |
| `show`, `calm` | 0,72 et 1,5 s | tracé, onde |

Courbes `out`, `in`, `both` ; ressorts `soft` et `spring`, sans gros rebond. Règle : **un mouvement répond à un geste ou montre d'où vient quelque chose.** Rien ne tourne en permanence.

Animations qui enseignent : carte qui se retourne, correction qui s'ouvre, étapes et frise une à une, liens de la carte des connaissances qui se tracent, formule qui se calcule morceau par morceau, score d'examen qui se dessine. Avec « réduire les animations », tout s'affiche d'un coup et rien ne manque.

## Pièces
| Pièce | Règle |
|---|---|
| `.btn.main` | action principale, capsule indigo, une par écran |
| `.btn`, `.link`, `.ib` | secondaire, discret, icône seule de 44 px avec un nom |
| `.seg`, `.subtabs` | choix exclusif, pastille qui glisse |
| `.chip` | filtre combinable |
| `.hero` | grande carte à l'aurore de l'espace, une par écran |
| `.panel`, `.list`, `.rows` | carte ou liste opaque |
| `.set`, `.switch` | ligne de réglage |
| `.empty`, `.trouble`, `.wait`, `.tip` | pourquoi c'est vide, quoi faire, ce qui est en cours, une astuce |
| Couvertures, `ui/covers.js` ; illustrations, `ui/art.js` | dessinées en code, dans les couleurs de l'espace |

Icônes : trait de 1,8 px, bouts ronds, grille de 24. Pas d'émoji.

## De droite à gauche
En arabe, toute la page se retourne : menu à droite, flèches et mouvements inversés. Restent dans leur sens : les formules, les nombres, les schémas, l'écriture dans un cahier et le contenu d'un cours français.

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
Verre sur une fiche, texte long sur du verre, deux boutons principaux, bouton de la couleur d'un espace, néon, particules, fond qui bouge seul, étiquette en capitales, flèche dans un bouton, texte gris sur couleur, animation sans geste, copie d'une icône ou d'une police d'Apple.
