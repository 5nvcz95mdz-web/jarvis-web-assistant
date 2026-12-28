---
name: los-pedagogie
description: Conception pédagogique et sciences de la mémoire pour Learning OS. À utiliser dès qu'on crée ou modifie une activité, une carte, un exercice, une correction trop pauvre (« faux », « bravo »), un examen, un planning de révision, le choix de la méthode, ou un message qui parle à l'élève de ses progrès. Couvre rappel actif, espacement, alternance, exemples résolus, charge cognitive et métacognition.
---

# Faire apprendre, pas seulement occuper

Preuves et chiffres : `docs/LEARNING_SCIENCE.md`. Code : `source/src/pedagogy/` (compétences, choix, maîtrise, correction), `planning/` (FSRS), `learning/` (activités).

## Choisir l'activité
| Situation | Commencer par | Éviter |
|---|---|---|
| Notion nouvelle et complexe | exemple résolu ou explication courte | interroger tout de suite : cela surcharge le débutant |
| Notion nouvelle et simple | deviner, puis lire | relire plusieurs fois |
| Vue hier, réponse hésitante | rappel sans aide, puis indices un par un | montrer la réponse d'emblée |
| Bien connue | espacer, mélanger avec des notions proches | refaire dix fois le même type |
| Erreur faite en étant sûr de soi | expliquer l'erreur, reposer la question le jour même | un simple « faux » |
| Procédure ou calcul | exemple, puis à compléter, puis seul | une carte question-réponse |
| Phénomène avec des variables | prévoir, manipuler, expliquer | simulation sans question |

## Règles qui ne se négocient pas
1. **Une réussite immédiate ne prouve rien.** La maîtrise demande une réussite un autre jour. Ne jamais écrire « maîtrisé » après une seule séance.
2. **L'élève essaie avant de voir.** Vaut aussi pour le prof : une IA qui donne la réponse améliore l'exercice et fait baisser l'examen.
3. **Une correction dit trois choses** : ce qui était attendu, ce qui manque, d'où vient l'erreur. Puis elle montre le passage du cours.
4. **La tolérance aux fautes ne confond jamais des contraires** : hypo et hyper, afférent et efférent. Voir `near()` dans `core/text.js`.
5. **Aucun style d'apprentissage.** Ne pas étiqueter un élève « visuel ».
6. **Aucune culpabilité** : pas de série de jours, pas de points, pas de classement.
7. **L'aide diminue** avec la réussite, et revient si l'élève échoue.
8. Ce qui est inventé par l'application ou l'IA est distingué du cours.

## Ajouter une activité
* La relier à une compétence existante dans `pedagogy/skills.js`. En créer une nouvelle seulement si aucune ne mesure la même chose.
* Dire ce qu'elle mesure : reconnaissance, rappel, compréhension, application ou transfert.
* Enregistrer la réponse avec `store.record` : réussite, confiance, indices, durée.
* Écrire la consigne en une phrase qui commence par un verbe.
* Ajouter la source dans `REFS`, puis lancer `node build/docs.mjs`.

Selon l'âge et la matière : [references/publics.md](references/publics.md).

## Réussi quand
On peut répondre à : que doit retrouver l'élève, comment sait-on qu'il a réussi, que se passe-t-il s'il échoue, quand cela revient-il ?
