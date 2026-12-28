---
name: los-auditeur
description: Création et contrôle des Skills du projet Learning OS. À utiliser pour ajouter, modifier, fusionner ou supprimer un Skill dans .claude/skills, quand un Skill ne se déclenche pas ou se déclenche à tort, quand deux Skills se contredisent, et à la fin d'un gros chantier pour y inscrire ce qui a été appris.
---

# Garder peu de Skills, et de bons

## Faut-il un nouveau Skill ?
Oui si trois conditions sont réunies : la situation revient, le savoir n'est pas évident en lisant le code, et aucun Skill existant ne couvre le sujet. Sinon, ajouter une ligne au bon endroit. Un fait qui ne sert qu'une fois va dans la documentation.

## Écrire
* Nom en `los-…`, une spécialité, un dossier.
* **Description** : ce que ça fait, puis quand s'en servir, avec les mots d'une vraie demande et les fichiers concernés. C'est elle qui décide du déclenchement.
* Corps : consignes à l'impératif, avec la raison. Un tableau vaut mieux que trois paragraphes. Exemples tirés du projet. Une partie « Réussi quand » ou « Vérifier ».
* Moins de 120 lignes. Le détail va dans `references/`, ce qui se répète à l'identique dans `scripts/`.

## Contrôler
1. `node .claude/skills/los-auditeur/scripts/verifier.mjs` : format, longueurs, liens et chemins cités, chevauchement des descriptions, présence dans le registre.
2. **Déclenchement** : pour chaque Skill, deux demandes qui doivent l'appeler et une proche qui ne doit pas. Elles sont dans `evals/declenchement.json`.
3. **Résultat** : faire une vraie tâche avec, et noter ce que le Skill a changé. Un Skill qui ne change rien est à supprimer.
4. **Contradictions** : une règle n'est écrite qu'à un endroit ; les autres y renvoient.

## Après
Mettre à jour `docs/SKILL_REGISTRY.md` : fonction, état, dépendances, dernière preuve d'utilité.
