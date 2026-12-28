---
name: los-tests
description: Tests et vérifications de Learning OS. À utiliser avant de dire qu'une fonction marche, avant toute publication, après chaque correction de défaut, pour choisir quels tests relancer, et quand un test échoue ou devient instable. Contient un script qui choisit les tests selon les fichiers modifiés.
---

# Prouver que ça marche

## Choisir quoi lancer
Depuis `source/` : `node ../.claude/skills/los-tests/scripts/choisir.mjs`. Il lit les fichiers modifiés et propose les commandes, à lancer en parallèle (quatre au plus). `npm run build` d'abord : les tests ouvrent `dist/`, pas `src/`.

## Méthode
1. **Reproduire d'abord.** Un défaut corrigé sans test qui échouait avant n'est pas prouvé. Remettre l'ancien code un instant pour voir le test échouer.
2. **Chercher la cause.** Pas d'attente ajoutée pour faire taire une course : attendre l'élément ou l'état.
3. **Relancer seulement ce qui a échoué**, puis la batterie complète une fois avant de publier.
4. **Clics au hasard** : `LOS_GRAINE=n node tests/e2e/hasard.mjs`, au moins six graines après un changement d'écran. C'est ce qui a trouvé les défauts les plus graves. Nouveau type d'écran : l'ajouter dans `extras()` et dans la liste du parcours.
5. **Regarder.** Un test vert n'a pas d'yeux : une capture par écran modifié, en clair et en sombre.

## Un bon scénario
Il agit comme une personne (toucher, écrire), vérifie ce qu'elle voit **et** ce qui est enregistré, puis `assert.deepEqual(p.errs, [])`. Il tient en moins de dix secondes.

## Avant de publier
* moteurs : `npm test` ;
* toute la batterie, en trois lots parallèles ;
* six graines au hasard ;
* aucune donnée personnelle dans les fichiers suivis ;
* branche `learning-os`, jamais `main` ;
* `docs/TEST_REPORT.md` avec les vrais chiffres.

## Dire la vérité
Citer le navigateur et le système. Ce qui est simulé (stylet, micro, clavier à l'écran, stockage plein) est dit simulé. « Non testé » est une réponse acceptable ; « ça devrait marcher » ne l'est pas.
