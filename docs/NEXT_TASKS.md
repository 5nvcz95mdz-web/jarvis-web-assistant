# Prochaines tâches

À lire en premier à chaque reprise, avec PROJECT_STATUS.md, KNOWN_ISSUES.md et TECHNICAL_NOTES.md.

1. **Retour du vrai iPhone et du vrai iPad** : installation, Apple Pencil, micro, et surtout la voix naturelle et l'écoute : durée d'installation, attente avant le premier mot, chaleur, mémoire. Tout défaut signalé passe devant le reste.
2. **Aspect et fluidité de la version 8 sur l'appareil** : fond vivant sous le doigt, verre, changements d'écran, iPad dans les deux sens. Réglages, Affichage permet de réduire chaque effet.
3. **Observer trois débutants**, sans les aider : la méthode est à la fin de UX_AUDIT.md. À regarder surtout : la première visite, le quiz, et le passage du menu simple au menu complet.
4. **Faire relire l'anglais, l'espagnol et l'arabe**. Une ligne par texte dans `source/src/i18n/textes.tsv`. Restent en français : descriptions des méthodes, références, guides, visites, éditeur de cahier, textes des podcasts.
5. **Écoute sur de vraies voix** : un élève, une salle, un cours de 50 minutes, du vocabulaire de santé. Mesurer les mots faux et les mots faux non signalés. Code : `source/src/voice/ear.worker.js`, `source/src/document/suspect.js`.
6. **Écriture sur de vraies pages d'élèves** (avec leur accord, jamais dans le dépôt).
7. **Leçon guidée** : relire vingt leçons sur de vrais cours de niveaux différents, et corriger les tournures maladroites. Code : `source/src/ai/lesson.js`.
8. **Premier essai réel d'une IA en ligne** : seulement si la propriétaire du projet le décide, car il faut un compte, une clé et une petite dépense. Vérifier d'abord la connexion, puis comparer deux modèles sur les mêmes questions. Code : `source/src/ai/adapters.js`.
9. **Ollama et LM Studio sur un vrai ordinateur** : gratuit, mais jamais essayé avec le vrai logiciel.
10. **Réviser à deux** sur le même appareil (COMMUNITY_STUDY.md).
11. TCS pour la médecine, et lecture d'annales sur de vrais sujets.

Règles : la racine de la branche `learning-os` est l'application publiée, `source/` est le code, `voix/` contient la voix et l'écoute. Ne jamais toucher à la branche `main`. **Demander l'accord de la propriétaire du projet avant une dépense, un compte, une clé ou une suppression.** Elle a permis la mise en ligne des versions de Learning OS à la même adresse. Construire avec `npm run build`, puis copier `dist/web/*` et `dist/LearningOS.html` à la racine. Après un changement d'écran : `npm run build && node build/captures.mjs && npm run build` refait les images de l'aide.
