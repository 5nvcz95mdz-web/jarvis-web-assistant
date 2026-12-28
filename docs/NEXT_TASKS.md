# Prochaines tâches

À lire en premier à chaque reprise, avec PROJECT_STATUS.md et KNOWN_ISSUES.md.

1. **Retour du vrai iPhone et du vrai iPad** : installation, Apple Pencil, micro, et surtout la voix naturelle et l'écoute : durée d'installation, attente avant le premier mot, chaleur, mémoire. Tout défaut signalé passe devant le reste.
2. **Faire essayer l'application par un débutant**, sans l'aider, et noter chaque hésitation. C'est ce qui manque le plus (UX_AUDIT.md).
3. **Écoute sur de vraies voix** : un élève, une salle, un cours de 50 minutes, du vocabulaire de santé. Mesurer les mots faux et les mots faux non signalés. Code : `source/src/voice/ear.worker.js`, `source/src/document/suspect.js`.
4. **Écriture sur de vraies pages d'élèves** (avec leur accord, jamais dans le dépôt).
5. **Leçon guidée** : relire vingt leçons sur de vrais cours de niveaux différents, et corriger les tournures maladroites. Code : `source/src/ai/lesson.js`.
6. **IA en ligne** : seulement si la propriétaire du projet le décide. Étapes dans AI_MODEL_COMPARISON.md.
7. TCS pour la médecine, et lecture d'annales sur de vrais sujets.

Règles : la racine de la branche `learning-os` est l'application publiée, `source/` est le code, `voix/` contient la voix et l'écoute. Ne jamais toucher à la branche `main`. **Demander l'accord de la propriétaire du projet avant une publication importante, une dépense, un compte ou une clé.** Construire avec `npm run build`, puis copier `dist/web/*` et `dist/LearningOS.html` à la racine. Après un changement d'écran : `npm run build && node build/captures.mjs && npm run build` refait les images de l'aide.
