# Base de recherche

Chaque piste étudiée, son intérêt et la décision. Consultation : 28 décembre 2026, sauf mention. Détails dans [LEARNING_SCIENCE](LEARNING_SCIENCE.md), [TECHNOLOGY_REVIEW](TECHNOLOGY_REVIEW.md), [COMPETITOR_ANALYSIS](COMPETITOR_ANALYSIS.md) et [SKILL_DISCOVERY](SKILL_DISCOVERY.md).

| Piste | Source | Problème résolu | Intérêt | Difficulté | Limites | Décision |
|---|---|---|---|---|---|---|
| Lecture de l’écriture attachée avec PP-OCRv5 latin | [modèle](https://huggingface.co/monkt/paddleocr-onnx), essai ici | écriture attachée mal lue | très fort | moyenne | plus faible sur de vraies mains | **Fait en 4.1** |
| Transcription en français avec Kroko | [modèle](https://huggingface.co/Banafo/Kroko-ASR), essai ici | aucun texte à partir d’un cours enregistré | très fort | élevée | 71 Mo, vocabulaire spécialisé non mesuré | **À faire** |
| Le prof demande un essai avant la solution | [Bastani, 2025](https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html), [Liu, 2026](https://edworkingpapers.com/sites/default/files/ai26-1598.pdf) | une IA qui répond à la place de l’élève peut nuire | fort | faible | trop de questions décourage | **Fait en 4.0** |
| Deviner avant de lire | [St. Hilaire, 2023](https://doi.org/10.3758/s13423-023-02353-8) | lecture passive au début | moyen | faible | n’aide que ce qui est demandé | **Fait en 4.0** |
| Exemple d’abord pour une notion nouvelle et complexe | [Chen, 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6099118) | interroger trop tôt surcharge le débutant | fort | faible | la complexité est estimée | **Fait en 4.0** |
| Expériences à manipuler | [Chernikova, 2020](https://epub.ub.uni-muenchen.de/84298/1/0034654320933544.pdf) | phénomènes difficiles à voir dans un texte | moyen | moyenne | peu de sujets couverts au début | **Fait en 4.0**, quelques modèles exacts |
| Chronologie à remettre en ordre | rappel actif, [LEARNING_SCIENCE.md](LEARNING_SCIENCE.md) | dates apprises isolément | moyen | faible | pas d’étude trouvée sur ce format précis | **Fait en 4.0** |
| Ponts entre matières | comparaison de cas, même document | une notion apprise deux fois sans lien | moyen | faible | rapprochements parfois superficiels | **Fait en 4.0**, proposés, jamais imposés |
| Aide au fil de l’usage plutôt qu’un long tutoriel | [Apple](https://developer.apple.com/design/human-interface-guidelines/onboarding.md) | premier lancement confus | fort | moyenne | demande de vraies captures à jour | **Fait en 4.0** |
| Emploi du temps | [MyStudyLife](https://apps.apple.com/us/app/-/id910639339) | agenda sans les cours de la semaine | moyen | moyenne |  | **Fait en 4.0** |
| Import d’un agenda .ics | format iCalendar | ressaisir ses dates | moyen | faible | événements répétés à limiter | **Fait en 4.0** |
| Style iOS 26 | [Apple, WWDC25](https://developer.apple.com/videos/play/wwdc2025/356/), [Learn UI Design](https://learnui.design/blog/ios-design-guidelines-templates.html) | habillage jugé dépassé | fort, demandé | élevée | imitation du verre, le vrai n’est pas offert au web | **Fait en 5.0** |
| Verre avec déformation des bords (filtre SVG) | [défaut WebKit 301108](https://bugs.webkit.org/show_bug.cgi?id=301108) | ressembler encore plus à iOS | faible | moyenne | sans effet dans Safari, coûteux ailleurs | Écarté |
| Transitions du navigateur | [Safari 26](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/) | changements d’écran brusques | faible à moyen | faible | sans effet sur un vieux navigateur | **À faire** |
| Réécriture en React | [TECHNOLOGY_REVIEW.md](TECHNOLOGY_REVIEW.md) |  | faible | très élevée | risque de régression | Écarté |
| SQLite dans OPFS | [étude](https://smashingmagazine.com/2026/05/architecture-local-first-web-development/) |  | faible | élevée | défauts dans Safari 18 | Écarté |
| Synchronisation automatique | même étude | passer d’un appareil à l’autre | fort | élevée | serveur, donc coût et confidentialité | En attente d’une décision |
| Client MCP dans l’application | [MCP](https://modelcontextprotocol.io/) |  | faible | élevée | comptes et envoi de données | Écarté |
| handwriting-reader | [dépôt](https://github.com/Smaail0/handwriting-reader) |  |  |  | données réservées à la recherche non commerciale | Écarté |
| Séries de jours, points, classements | [LEARNING_SCIENCE.md](LEARNING_SCIENCE.md), motivation |  | faible | faible | culpabilise | Écarté |

## Ne pas refaire
Pour ne pas répéter les mêmes recherches : les licences et tailles des modèles, le choix du cadriciel, le stockage et la synchronisation sont tranchés ci-dessus. Les rouvrir seulement si Safari change, ou après un essai sur un vrai iPad.

## Reste à chercher
* Taux d'erreur réel de la transcription avec du vocabulaire de santé.
* Lecture de l'écriture sur de vraies pages d'élèves.
* Notation des tests de concordance de script avec un vrai panel d'experts.
