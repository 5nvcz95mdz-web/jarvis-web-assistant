# Base de recherche

Chaque piste étudiée, son intérêt et la décision. Consultation : 28 décembre 2026, sauf mention. Détails dans [LEARNING_SCIENCE](LEARNING_SCIENCE.md), [TECHNOLOGY_REVIEW](TECHNOLOGY_REVIEW.md), [COMPETITOR_ANALYSIS](COMPETITOR_ANALYSIS.md) et [SKILL_DISCOVERY](SKILL_DISCOVERY.md).

| Piste | Source | Problème résolu | Intérêt | Difficulté | Limites | Décision |
|---|---|---|---|---|---|---|
| Lecture de l’écriture attachée avec PP-OCRv5 latin | [modèle](https://huggingface.co/monkt/paddleocr-onnx), essai ici | écriture attachée mal lue | très fort | moyenne | plus faible sur de vraies mains | **Fait en 4.1** |
| Transcription en français avec Kroko | [modèle](https://huggingface.co/Banafo/Kroko-ASR), essai ici | aucun texte à partir d’un cours enregistré | très fort | élevée | 54 Mo, noms propres et mots savants mal entendus | **Fait en 6.0** |
| Voix naturelle avec Supertonic 3 | [modèle](https://huggingface.co/Supertone/supertonic-3), essai ici | voix robotique | très fort, demandé | élevée | 123 Mo, vitesse inconnue sur téléphone | **Fait en 6.0** |
| Leçon menée par le prof, étape par étape | [VanLehn, 2011](https://eric.ed.gov/?id=EJ946764), [synthèse de 2025](https://arxiv.org/pdf/2511.04997) | le prof répondait sans enseigner | très fort | élevée | effets très différents selon les synthèses | **Fait en 6.0** |
| Montrer une idée fausse, puis la corriger | [synthèse, 33 études](https://pmc.ncbi.nlm.nih.gov/articles/PMC8784251) | fausses certitudes | fort | moyenne | il faut que la correction suive aussitôt | **Fait en 6.0**, Débatteur et podcasts |
| Écouter un dialogue plutôt qu’un exposé | [Chi et coll.](https://education.asu.edu/sites/g/files/litvpz656/files/lcl/why_students_learn_more_from_dialogue.pdf) | audio monotone | fort | moyenne | étudié sur des vidéos, pas des podcasts | **Fait en 6.0** |
| Réponses avec renvoi à chaque phrase | [NotebookLM](https://www.notebooktools.com/blog/notebooklm-updates) | confiance aveugle dans une réponse | très fort | moyenne | contrôle fondé sur les mots | **Fait en 6.0** |
| Mots douteux montrés, jamais corrigés seuls | essai ici | erreurs de lecture ou d’écoute invisibles | fort | moyenne | tous les mots faux ne sont pas repérés | **Fait en 6.0** |
| Interrompre le prof à la voix | essai ici | conversation plus naturelle | moyen | élevée | le micro entend aussi la voix du prof | Écarté pour l’instant : on touche l’écran |
| Gemini comme moteur en ligne | [conditions](https://ai.google.dev/gemini-api/terms) | réponses au-delà du cours | | | interdit aux moins de 18 ans | Écarté |
| Claude ou GPT comme moteur en ligne | [AI_MODEL_COMPARISON.md](AI_MODEL_COMPARISON.md) | réponses au-delà du cours | fort | moyenne | dépense, compte, envoi d’extraits | En attente d’une décision |
| Vidéo fabriquée par une IA | [prix](https://ai.google.dev/gemini-api/docs/pricing) | | faible | | payante partout | Écarté |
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
Pour ne pas répéter les mêmes recherches : les voix et les logiciels d'écoute français (AI_MODEL_COMPARISON.md), les licences et tailles des modèles, le choix du cadriciel, le stockage et la synchronisation sont tranchés ci-dessus. Les rouvrir seulement si Safari change, ou après un essai sur un vrai iPad.

## Reste à chercher
* Taux d'erreur réel de la transcription : vraies voix d'élèves, salle de classe, vocabulaire de santé.
* Vitesse de la voix naturelle sur un vrai iPhone et un vrai iPad.
* Lecture de l'écriture sur de vraies pages d'élèves.
* Notation des tests de concordance de script avec un vrai panel d'experts.
