# Prochaines tâches

À lire en premier à chaque reprise, avec PROJECT_STATUS.md et KNOWN_ISSUES.md.

1. **Retour du vrai iPad et du vrai iPhone** : installation, premier lancement, Apple Pencil, paume, micro, export PDF, et le nouveau style : flou et fluidité des barres en verre, encoche, taille du texte. Tout défaut signalé passe devant le reste.
2. **Écriture, la suite** : essayer de vraies pages d'élèves (avec leur accord, jamais dans le dépôt), puis proposer une correction des mots douteux d'après le vocabulaire du cours, sans jamais changer un mot tout seul. Code : `source/src/document/hand.js` (lecteur et lignes), `photo.js` (photos), `source/src/notebook/recognize.js` (cahiers).
3. **Transcription d'un cours enregistré** avec Kroko, en téléchargement facultatif, auteur et licence affichés.
4. Faire essayer l'application par un débutant, sans l'aider, et noter chaque hésitation.
5. TCS pour la médecine, et lecture d'annales sur de vrais sujets.

Règles : la racine de la branche `learning-os` est l'application publiée, `source/` est le code. Ne jamais toucher à la branche `main`. Construire avec `npm run build`, puis copier `dist/web/*` et `dist/LearningOS.html` à la racine. Après un changement d'écran : `npm run build && node build/captures.mjs && npm run build` refait les images de l'aide.
