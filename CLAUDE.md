# Consignes de reprise

Cette branche contient, dans `pokemon-genesis/`, le projet **Pokémon Genesis ∞**, indépendant du reste du dépôt.

À chaque reprise de session sur ce projet, lire avant toute action, dans cet ordre :
1. `pokemon-genesis/PROJECT_STATE.md` : état actuel et prochaine étape précise
2. `pokemon-genesis/TODO.md` : priorités
3. `pokemon-genesis/DESIGN_DECISIONS.md` et `pokemon-genesis/KNOWN_ISSUES.md` : décisions à respecter, pistes déjà rejetées
4. `pokemon-genesis/TECHNICAL_ARCHITECTURE.md` : au besoin

Règles permanentes :
- Tout est en **français** : jeu, documentation, rapports, messages à l'utilisateur. L'anglais ne subsiste que dans le code.
- Ne pas refaire une tâche terminée ni revenir sur une décision sans raison technique.
- Après chaque étape importante : mettre à jour les fichiers de mémoire puis `pokemon-genesis/outils/sauver.sh <dossier de travail> "message"`.
- Le dépôt est public : jamais de ROM, de ROM compilée, de texte extrait de la ROM ni de ressources d'origine.
- Développement autonome : ne pas demander de validation pour les décisions mineures ; ne jamais déclarer fait ce qui n'est pas vérifié en jeu.
