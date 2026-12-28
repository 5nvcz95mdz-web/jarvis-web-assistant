# Étude des technologies

Consultée le 28 décembre 2026. « Essayé ici » veut dire lancé dans cet environnement, avec un résultat mesuré. Le reste vient de la documentation citée.

## Les deux découvertes qui changent le plus l'application

### 1. Lire l'écriture attachée
**Problème** : le lecteur actuel (Tesseract) est fait pour l'imprimé.
**Essai ici** : 45 phrases françaises rendues avec neuf écritures attachées, dont l'écriture d'école.

| Lecteur | Taille | Licence | Erreurs de caractères |
|---|---|---|---|
| Tesseract, français (avant la 4.1) | 2 Mo | Apache 2.0 | 18,5 % |
| [PP-OCRv5 latin mobile](https://huggingface.co/monkt/paddleocr-onnx) | 7,9 Mo | Apache 2.0 | **1,8 %** |
| [PP-OCRv6 small](https://paddleocr.dev/models) | 21 Mo | Apache 2.0 | 1,8 % |
| PP-OCRv6 tiny | 4,5 Mo | Apache 2.0 | 3,5 % |
| [handwriting-reader](https://github.com/Smaail0/handwriting-reader), français | 1,4 Mo | **recherche non commerciale** | non essayé |

**Limite de l'essai** : ce sont des polices, plus régulières qu'une vraie main. L'éditeur du modèle annonce des résultats bien plus faibles sur de vraies écritures anglaises et chinoises.
**Décision** : adopter PP-OCRv5 latin pour l'écriture, garder Tesseract pour l'imprimé. handwriting-reader est écarté à cause de sa licence. **Difficulté** : moyenne, il faut un moteur de plus (ONNX Runtime Web, licence MIT).

**Mesuré dans l'application (4.1)**, sur un processeur de serveur sous Linux, un seul cœur, dans Chromium :

| Essai | Avant | Après |
|---|---|---|
| 16 pages de cahier tracées trait par trait (cursive et script, lignes penchées) | 22,4 % | 2,9 % au premier réglage |
| 12 pages de plus, mots tracés d'un seul geste (28 pages en tout) | non mesuré | 3,0 % |
| 28 photos fabriquées : carreaux, ombre, page penchée, flou, bruit | texte inutilisable | 4,5 % |
| Une vraie page manuscrite de 11 lignes, en anglais | 45,7 % | 10,5 % |

Poids ajouté : 5,7 Mo (moteur 3,8 ; modèle 1,8 après réduction des poids à 8 bits, sans perte mesurée). Première lecture : 1,8 s, puis 0,3 à 1 s par page. Mémoire : 130 Mo de plus pendant la lecture, rendus au plus tard 90 secondes après la dernière.
**Ce qui a compté** : ranger les traits par ligne avant de lire, redresser chaque ligne, et la retracer d'une plume fine (de 8,2 à 2,9 % d'erreurs avec le même modèle).

### 2. Transcrire un cours enregistré, sans internet
**Problème** : aucune transcription.
**Essai ici** : deux phrases réelles en français, puis les mêmes avec du bruit et de l'écho ajoutés, sur un seul cœur.

| Modèle | Taille | Licence | Résultat |
|---|---|---|---|
| [Kroko, français](https://huggingface.co/Banafo/Kroko-ASR), dans [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) | 71 Mo | CC-BY-SA selon la page de l'auteur | une phrase parfaite dans tous les cas, l'autre fausse sur un mot rare ; ponctuation ; 7 à 10 fois plus vite que la parole |
| NVIDIA FastConformer, dix langues | 132 Mo | conditions NGC | plus d'erreurs, ponctuation irrégulière |
| [Whisper](https://github.com/tanpreetjolly/browser-whisper) tiny à small | 120 à 586 Mo | MIT | non essayé : plus lourd, traite par blocs de 30 secondes |

**Limite** : deux phrases ne mesurent pas un taux d'erreur. Aucun essai avec du vocabulaire médical ni une vraie salle.
**Décision** : adopter Kroko, en téléchargement facultatif depuis l'application, avec le nom de l'auteur et la licence. **Difficulté** : élevée.

**Mesuré dans l'application (6.0)**, dans Chromium sous Linux, sans internet, avec des voix de synthèse :

| Essai | Résultat |
|---|---|
| 38 phrases transcrites | 1,9 % de mots faux (12,1 % avec NeMo CTC) |
| Enregistrement de 90 secondes | transcrit en 11 s ; quatre mots signalés comme douteux, deux avec la bonne proposition |
| Question posée à l'oral | réponse du prof environ 1,5 s après la fin de la phrase |
| Taille après découpe et compression | 54 Mo |

### 3. Une voix naturelle, sans internet
**Problème** : la voix intégrée (eSpeak) est robotique, et le navigateur ne donne pas les meilleures voix de l'appareil.
**Choix** : Supertonic 3, comparé à Piper et Kokoro dans [AI_MODEL_COMPARISON.md](AI_MODEL_COMPARISON.md).

| Mesure | Résultat |
|---|---|
| Podcast de 3 min 34 | fabriqué en 2 min 35 sur 4 cœurs, fichier de 1,2 Mo |
| Première phrase entendue | 0,5 s après le bouton, une fois la voix chargée |
| Niveau sonore du podcast | -23,1 LUFS |

**Limite** : un téléphone est plus lent que cette machine. La phrase suivante est préparée pendant que la précédente est lue ; si l'appareil ne suit pas, un silence s'entend.

## Comparaisons

| Sujet | Possibilités | Décision et raison |
|---|---|---|
| **Structure de l'interface** | React et TypeScript ; modules sans cadriciel (actuel) | Garder l'actuel. Réécrire 77 modules testés n'apporterait rien de visible à l'élève et ferait risquer des régressions. La refonte porte sur le système de design et les écrans |
| **Données locales** | IndexedDB (actuel) ; [SQLite dans OPFS](https://smashingmagazine.com/2026/05/architecture-local-first-web-development/) | Garder IndexedDB : 400 Ko de moins, et OPFS a connu des échecs silencieux dans Safari 18 |
| **Synchronisation** | Yjs, Automerge, PowerSync ; fichier de sauvegarde fusionné (actuel) | Garder. Toutes demandent un serveur ou un compte. Les règles de fusion sont prêtes |
| **IA dans le navigateur** | [WebLLM](https://pinggy.io/blog/run_llm_in_browser_webgpu/) (carte graphique obligatoire) ; wllama (actuel) ; IA intégrée à Chrome (ordinateur seulement) | Garder wllama, le seul qui marche depuis un simple fichier. Safari 26 apporte WebGPU sur iPad : à réévaluer avec un vrai appareil |
| **Installation sur iPad** | Site ajouté à l'écran d'accueil ; App Store | Garder. Depuis [iOS et iPadOS 26](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/), tout site ajouté s'ouvre comme une application. L'App Store demande un compte payant |
| **Stylet sur iPad** | Événements de pointeur (actuel) | Garder. [Safari 26.5](https://webkit.org/blog/17938/webkit-features-for-safari-26-5/) corrige le défilement pendant l'écriture et des connexions IndexedDB cassées. Le double toucher du Pencil reste inaccessible au web |
| **Transitions entre écrans** | API View Transitions du navigateur ; bibliothèque d'animation | API du navigateur, avec repli sans animation. Aucun poids |
| **Menus et bulles** | Positionnement par ancres (Safari 26) ; calcul actuel | Garder le calcul : les iPad sous iPadOS 18 seraient exclus |
| **Écriture convertie en direct** | [Griffonnage d'iPadOS](https://support.apple.com/guide/ipad/aside/ipad355ab2a7/ipados) | À signaler dans l'aide : il marche dans les champs de texte et reconnaît le français |

## Connecteurs et MCP
[MCP](https://modelcontextprotocol.io/) relie des assistants comme Claude à des services. Une application qui vit dans l'appareil n'a pas de serveur : elle ne peut pas être un serveur MCP, et devenir un client MCP demanderait des comptes et l'envoi des cours.

| Connecteur | Existe | Autorisations | Utilité pour l'élève | Décision |
|---|---|---|---|---|
| Google Drive, iCloud, OneDrive | oui | compte et clé de développeur pour un accès direct | sauvegarde | Passer par la feuille de partage et l'app Fichiers : même résultat, aucun compte dans l'application |
| Agenda (Google, Apple) | oui, format iCalendar | aucune avec un fichier | dates et rappels | Export déjà fait ; **ajouter l'import** d'un fichier .ics |
| Serveur d'IA choisi (Ollama, LM Studio, compatible OpenAI) | oui | clé de l'élève | prof plus fort | Déjà fait, dans une page à part |
| Recherche web | oui | envoie les questions à un tiers | faible en révision | Écarté : contraire au fonctionnement privé |

**Aucun compte personnel n'a été connecté.**
