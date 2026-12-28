# Skills, plugins et outils pour développer

Consulté le 28 décembre 2026.

## Comment marche un Skill
Un dossier avec un fichier `SKILL.md` : un nom, une description, des consignes. Seule la description est toujours lue ; le reste s'ouvre quand la demande y correspond. Sources : [documentation de Claude Code](https://code.claude.com/docs/en/skills), [standard Agent Skills](https://agentskills.io/).

Règles retenues : dossier `.claude/skills/<nom>/` ; description de 1 536 caractères au plus, qui dit surtout **quand** s'en servir ; moins de 500 lignes ; détails dans des fichiers à part ; scripts pour ce qui doit toujours être fait pareil.

## Dépôt officiel d'Anthropic
[anthropics/skills](https://github.com/anthropics/skills), version `719bc4d` du 22 décembre 2026, lu dans un dossier isolé. Consignes et liste des scripts examinées avant toute utilisation.

| Skill | Ce qu'il fait | Examen | Décision |
|---|---|---|---|
| skill-creator | Créer, tester et améliorer un Skill | 18 fichiers ; les scripts lancent d'autres sessions de Claude, donc consomment du temps | Méthode suivie, scripts non lancés en série |
| frontend-design | Éviter une interface banale | 2 fichiers, aucun script | **Utilisé** pour la refonte |
| webapp-testing | Piloter une page avec Playwright | scripts Python qui démarrent un serveur local | Écarté : le projet a déjà 85 scénarios Playwright, plus précis |
| mcp-builder | Écrire un serveur MCP | guide et exemples | Sans objet : pas de serveur |
| doc-coauthoring | Écrire un document à deux | 1 fichier, sans licence dans le dossier | Écarté : demande beaucoup d'allers-retours |
| pdf, docx, pptx, xlsx | Fichiers de bureau | déjà fournis dans l'environnement | Utiles pour les fichiers d'essai, pas dans l'application |

## Autres outils disponibles ici
* **Méthode** : chercher la cause avant de corriger, vérifier avant d'affirmer (collection « superpowers »). Principes repris dans nos Skills.
* **Design et accessibilité** : critique d'écran, revue WCAG, système de design. Points de contrôle repris.
* **Sous-agents** : utiles pour des recherches parallèles, mais chacun repart de zéro et coûte cher. Non utilisés.
* **Tests** : Playwright et axe-core, déjà en place. Safari et Firefox restent impossibles à lancer ici.

## Ce qui manquait
Aucun Skill existant ne connaît les règles propres à ce projet : ne jamais perdre une note, dire d'où vient une information, marcher sans réseau, écrire en français simple. C'est ce que contiennent les nôtres, décrits dans [SKILL_REGISTRY.md](SKILL_REGISTRY.md).
