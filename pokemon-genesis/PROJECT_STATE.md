# État du projet

**Mise à jour :** 29/12/2026 · **Phase :** 1 terminée, localisation en cours, puis Phase 2 (monde ouvert)

## Prochaine étape précise
Écrire `outils/fr_inject.py` et `outils/construire.py` (injection des textes français dans une copie de compilation), traduire les 288 textes de scripts et les textes C propres au moteur, compiler, vérifier en jeu. Ensuite : options du moteur, puis Phase 2.

## Reprise
- Conteneur vivant : dossier de travail `G=/tmp/claude-0/s/968150303267/scratchpad/genesis`.
- Conteneur neuf : attacher en lecture `rh-hideout/pokeemerald-expansion`, `pret/pokeemerald`, `pret/agbcc`, puis `outils/amorcer.sh <ZIP de la ROM> <G>` (la ROM doit être redonnée par l'utilisateur si `/root/.claude/uploads` est vide).
- Compiler : `python3 outils/construire.py $G` · Tester : scripts `banc/t_*.py` · Point de contrôle : `outils/sauver.sh $G "message"`.

## Avancement
| Système | État |
|---|---|
| Audit de la ROM, sauvegarde, compilation reproductible | terminé, vérifié |
| Banc d'essai sans écran (jeu réel, captures, mémoire) | terminé |
| Textes officiels récupérés de la ROM | terminé : 13 707 / 13 792 (99,4 %) |
| Typographie moderne (accents, casse) | terminée : 15 cas de test sur 15 |
| Messages de combat du moteur traduits à la main | terminé : 658 / 658 |
| Injection du français et compilation | **en cours** |
| Monde ouvert, visuels, animations, équilibrage, interface, quêtes | à faire |

Rien n'est encore jouable en version Genesis : seule la compilation du moteur d'origine a été vérifiée.
