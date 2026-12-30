# Consignes de reprise

Cette branche contient, dans `pokemon-genesis/`, le projet **Pokémon Genesis ∞**, indépendant du reste du dépôt.

À chaque reprise de session sur ce projet, lire avant toute action, dans cet ordre :
1. `pokemon-genesis/PROJECT_STATE.md` : état actuel et prochaine étape précise
2. `pokemon-genesis/TODO.md` : priorités
3. `pokemon-genesis/DESIGN_DECISIONS.md` et `pokemon-genesis/KNOWN_ISSUES.md` : décisions à respecter, pistes déjà rejetées
4. `pokemon-genesis/narration/ARCHITECTURE.md`, puis `BIBLE.md` du même dossier avant d'écrire la moindre scène
5. `pokemon-genesis/TECHNICAL_ARCHITECTURE.md` : au besoin

Règles permanentes :
- **Un seul projet officiel : la version HD hybride 2D/3D** (page 3D `pokemon-genesis/moteur3d/` qui exécute notre jeu comme noyau). Ne plus développer ni livrer de version 2D, ne jamais créer de version parallèle, ne plus demander de choisir.
- Ordre actuel : **l'histoire d'abord** (« Le Vœu d'oubli », D47), acte par acte, chaque acte jouable et essayé avant le suivant ; environnements, animation, équilibrage, interface et son avancent au service de l'acte en cours (`TODO.md`).
- **Images et interfaces en pixel art, dans le style de Pokémon** (accueil, menus, Carnet, police, photos et images du récit). **Le monde 3D, lui, garde tous ses effets HD-2D** : flou de profondeur, halo, rayons, reflets, matières en relief. Ne plus jamais les retirer (D56, précision de l'utilisateur du 30/12/2026).
- Ne jamais trahir les règles du vœu (partie 3 de la bible) ; textes nouveaux originaux, sans genre imposé au joueur.
- Tout est en **français** : jeu, documentation, rapports, messages à l'utilisateur. L'anglais ne subsiste que dans le code.
- Ne pas refaire une tâche terminée ni revenir sur une décision sans raison technique.
- Après chaque étape importante : mettre à jour les fichiers de mémoire (dont `TEST_REPORT.md` et `ASSET_CATALOG.md`) puis `pokemon-genesis/outils/sauver.sh <dossier de travail> "message"`.
- Le dépôt est public : jamais de ROM, de ROM compilée, de texte extrait de la ROM ni de ressources d'origine.
- Développement autonome : ne pas demander de validation pour les décisions mineures ; ne jamais déclarer fait ce qui n'est pas vérifié en jeu.
