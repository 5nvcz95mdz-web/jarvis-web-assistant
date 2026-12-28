---
name: los-accessibilite
description: Accessibilité de Learning OS, pour des élèves dyslexiques, malvoyants, au clavier, avec un lecteur d'écran ou gênés par les animations. À utiliser pour toute revue d'accessibilité, un choix de couleur ou de taille, un nouveau champ, un composant tactile, une fenêtre ou un glisser-déposer, et avant de déclarer un écran terminé.
---

# Utilisable par tous les élèves

Niveau visé : WCAG 2.1 AA. Un contrôle automatique trouve moins de la moitié des problèmes : il ne suffit jamais.

## Contrôle en deux temps
**Automatique** : `node tests/e2e/ecrans.mjs axe-clair axe-sombre clavier-seul zoom-200 iphone petit-telephone`.

**À la main, sur l'écran modifié** :
1. Tab du début à la fin : ordre logique, repère toujours visible, rien de piégé.
2. Échap ferme, et le repère revient sur le bouton d'ouverture.
3. Chaque glisser-déposer et chaque geste a un équivalent par bouton.
4. Couleur retirée, l'information reste : un mot, une forme ou une icône la porte aussi.
5. Texte agrandi à 200 % : rien de coupé, pas de défilement horizontal.
6. Une mise à jour sans changement d'écran est annoncée (`aria-live="polite"`).

## Seuils
| Élément | Minimum |
|---|---|
| Texte | contraste 4,5 ; 3 à partir de 24 px, ou 19 px en gras |
| Bord d'un champ, icône utile, repère de focus | contraste 3 |
| Cible au doigt | 44 points, zone invisible comprise |
| Texte saisi | 16 px, sinon l'iPhone zoome |

## Pièges déjà rencontrés
* Une petite zone sur un schéma a la taille du mot qu'elle couvre : accepter un doigt posé à côté plutôt que d'agrandir la zone.
* Redessiner l'écran fait perdre le repère : `render(true)` puis remettre le focus.
* `aria-label` sur un `div` sans rôle ne sert à rien.
* Le mode sombre inverse les contrastes des pastilles : contrôler les deux.

## Réglages offerts à l'élève
Texte plus grand, lettres plus espacées, thème, lecture à voix haute, animations réduites selon l'appareil. Tout nouvel écran doit fonctionner avec les deux premiers activés.

## Honnêteté
Écrire « aucune violation automatique », jamais « accessible ». Aucun essai avec VoiceOver n'a encore été fait.
