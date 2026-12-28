# Registre des Skills

Un Skill est une fiche de consignes que Claude lit au moment où il travaille sur un sujet précis. Ces fiches servent à développer Learning OS. Elles ne sont pas utilisées par l'application elle-même, dont les méthodes de révision sont dans `source/src/pedagogy/skills.js`.

Elles sont dans `.claude/skills/`. Dernière revue : 28 décembre 2026.

## Les dix Skills

| Skill | Fonction | Compétences demandées qu'il couvre | Dépend de | État |
|---|---|---|---|---|
| `los-recherche` | Chercher, essayer, décider, inscrire la source | 1 Research Intelligence | `docs/RESEARCH_DATABASE.md` | utilisé pour les cinq rapports de recherche |
| `los-pedagogie` | Choisir et construire une activité fondée sur des preuves | 2 Advanced Pedagogy, 3 Learning Science | `docs/LEARNING_SCIENCE.md` | écrit |
| `los-interface` | Dessiner et coder les écrans, écrire les textes | 4 Educational UX Designer, 5 Premium Frontend | `docs/DESIGN_SYSTEM.md`, Skill officiel `frontend-design` | écrit |
| `los-accessibilite` | Rendre chaque écran utilisable par tous | 11 Accessibility | `los-tests` | écrit |
| `los-cahier` | Encre, stylet, pages, PDF, son lié | 6 Digital Notebook Engineer | `los-hors-ligne` pour l'enregistrement | écrit |
| `los-ia` | Prof, fournisseurs, modèles dans l'appareil | 7 AI Architecture | `los-recherche` pour les licences | écrit |
| `los-hors-ligne` | Stockage, sauvegarde, installation, mise à jour | 8 Offline Engineering | `los-tests` | écrit |
| `los-tests` | Choisir et lancer les tests, dire la vérité | 9 QA and Testing | un script : `scripts/choisir.mjs` | script essayé |
| `los-priorites` | Trier les idées, conduire un cycle | 10 Product Strategy | `docs/NEXT_TASKS.md`, `docs/KNOWN_ISSUES.md` | écrit |
| `los-auditeur` | Créer, contrôler et fusionner les Skills | 12 Skill Creator and Auditor | un script : `scripts/verifier.mjs` | script essayé |

## Pourquoi dix et pas douze
La pédagogie et les sciences de l'apprentissage donnaient deux fiches presque identiques : l'une disait quoi faire, l'autre pourquoi. Le dessin des écrans et leur code aussi, puisqu'ici une seule personne fait les deux. Deux fiches qui se répètent finissent par se contredire.

## Contrôles faits
| Contrôle | Résultat |
|---|---|
| Format, longueurs, liens, chemins, registre (`verifier.mjs`) | 10 sur 10 |
| Essais de déclenchement, par comparaison de mots entre 18 demandes et les descriptions | première passe : 14 sur 18. Trois descriptions complétées, voir plus bas |
| Déclenchement par Claude dans une session séparée | **non fait** : le programme `claude` n'a pas d'accès au modèle dans cet environnement |

La comparaison de mots est un essai grossier. Elle montre qu'une description contient les mots d'une vraie demande, pas que Claude choisira la bonne fiche à chaque fois.

## Faiblesses trouvées et corrigées
* `los-pedagogie` ne parlait pas d'une correction trop pauvre : ajouté.
* `los-interface` ne disait pas qu'elle sert aussi à réécrire un message : ajouté.
* `los-priorites` ne contenait pas « améliorer en premier » : ajouté.

## Skills extérieurs
Aucun Skill téléchargé n'est installé dans le projet. Ceux qui ont été lus, avec leur licence et ce qui en a été retenu, sont dans [SKILL_DISCOVERY.md](SKILL_DISCOVERY.md).
