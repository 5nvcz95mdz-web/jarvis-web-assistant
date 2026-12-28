# Prochaines tâches

À lire en premier à chaque reprise, avec PROJECT_STATUS.md et KNOWN_ISSUES.md.

1. **Retour du vrai iPad** : installation hors ligne, Apple Pencil, paume, micro, export PDF. Tout défaut signalé passe devant le reste.
2. Relier le son aux paragraphes tapés au clavier.
3. Transcription locale d'un enregistrement (Whisper en WebAssembly), après mesure sur un appareil réel.
4. Meilleure lecture de l'écriture attachée, si un modèle libre et léger en français existe.
5. Dossiers progressifs, TCS et zones à pointer pour la médecine.

Règles : la racine de la branche `learning-os` est l'application publiée, `source/` est le code. Ne jamais toucher à la branche `main`. Construire avec `npm run build`, copier `dist/web/*` et `dist/LearningOS.html` à la racine.
