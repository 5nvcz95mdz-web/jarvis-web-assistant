# Choix de l'IA

Code : `source/src/ai/router.js`. Il choisit et explique ; il n'appelle personne. C'est une règle écrite, pas une IA.

| Tâche | Force demandée | Capacité exigée |
|---|---|---|
| Questions au prof | 2 | |
| Questions sur les documents | 2 | |
| Corrections et raisonnement | 3 | |
| Explications reformulées | 1 | |
| Photos et schémas | 2 | lire les images |
| Cartes proposées | 2 | |

**Force** : appareil 1, ordinateur 2, internet 3. C'est une hypothèse tirée de l'endroit où l'IA tourne, pas une mesure de qualité. L'écran le dit.

## La règle automatique
1. Garder les IA prêtes, autorisées et capables (une capacité inconnue ne suffit pas).
2. Prendre **la plus privée, puis la moins chère**, parmi celles qui ont la force demandée : appareil, ordinateur, internet gratuit, internet payant.
3. Si aucune n'est assez forte, prendre la plus forte et prévenir : « relis sa réponse ».
4. Si aucune n'est prête, le professeur intégré répond. Il est toujours là.

L'élève peut imposer une IA pour chaque tâche. Le choix, sa raison, le lieu et le prix s'affichent dans « Qui répond à quoi ».

## Ce que le routeur ne fait jamais
* **Changer de fournisseur en silence.** Si une IA tombe, le professeur intégré répond et l'application propose les autres, avec leur lieu et leur coût. Rien ne part sans un geste.
* Relancer une demande payante tout seul.
* Déduire une capacité du nom d'un modèle.
* Dépasser la limite du jour ou le budget du mois.

Certains fournisseurs offrent un remplacement automatique de modèle de leur côté. Il n'est pas demandé : il changerait le modèle et le prix sans le dire.

## Vérifié
Ollama pour discuter et Claude pour corriger ; Ollama en panne, rien ne part ailleurs ; IA payantes coupées ; budget et limite atteints ; image refusée à une IA qui ne sait pas la lire. Services imités : `connexions.mjs`, `fournisseurs.test.mjs`.

## Pas encore
Un choix fondé sur la qualité mesurée. Il faudrait de vraies réponses sur de vrais cours (NEXT_TASKS.md).
