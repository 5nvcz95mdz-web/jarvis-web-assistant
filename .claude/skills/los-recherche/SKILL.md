---
name: los-recherche
description: Recherche documentée pour Learning OS. À utiliser avant d'adopter une bibliothèque, un modèle d'IA, une méthode pédagogique ou une idée vue chez un concurrent, et dès qu'on demande « quelle est la meilleure façon de… », « existe-t-il un outil pour… », « que disent les études ». Produit une décision avec source, date et limites.
---

# Rechercher avant de décider

Une recherche se termine par une décision, pas par une liste. Le lecteur est une personne qui n'est pas développeuse : elle doit comprendre pourquoi on adopte ou on écarte.

## Avant de chercher
Lire `docs/RESEARCH_DATABASE.md`. La partie « Ne pas refaire » dit ce qui est tranché. Rouvrir un sujet seulement si quelque chose a changé, et dire quoi.

## Démarche
1. **Écrire le problème de l'élève en une phrase.** « Son écriture attachée est mal lue », pas « ajouter un OCR ».
2. **Chercher la source première** : dépôt, documentation, article. Un blog sert à la trouver, pas à la remplacer. Un chiffre lu dans un résumé est signalé comme tel.
3. **Chercher ce qui contredit.** Pour toute méthode ou tout outil prometteur, une recherche doit viser ses échecs.
4. **Vérifier ce qui élimine** avant de comparer le reste :
   * licence du code **et** des données ou des poids du modèle : l'application est publique, en GPL-3.0. « Recherche seulement » ou « non commercial » élimine ;
   * marche sans internet et sans compte ;
   * Safari 16.4 ou plus récent ;
   * poids : au-delà de 15 Mo, téléchargement facultatif.
5. **Essayer pour de vrai** quand c'est possible, sur le même lot que la solution actuelle, et noter le chiffre. Un essai de dix minutes vaut mieux que cinq comparatifs.
6. **Décider** et inscrire une ligne dans `docs/RESEARCH_DATABASE.md`.

## Format d'une ligne
Piste, source avec lien, problème résolu, intérêt, difficulté, limites, décision. La date de consultation est en tête du fichier.

## Exemple
Deux lecteurs d'écriture française pèsent moins de 8 Mo. Le premier a été entraîné sur des données réservées à la recherche : écarté, même s'il est cinq fois plus léger. Le second est en Apache 2.0 et fait 1,8 % d'erreurs contre 18,5 % pour l'actuel sur 45 phrases : adopté, avec la limite « polices, pas de vraies mains ».

## Réussi quand
* chaque affirmation a une source ouverte pendant la recherche, ou la mention « non lu » ;
* la décision dit ce qu'on perd ;
* un essai est décrit assez précisément pour être refait.
