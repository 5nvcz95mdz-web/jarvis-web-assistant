# Dépendances, licences et modèles

| Élément | Version | Licence | Rôle |
|---|---|---|---|
| @wllama/wllama et -compat | 4.1.0 | MIT | IA locale |
| pdfjs-dist | 4.10.38 | Apache-2.0 | PDF |
| tesseract.js et -core | 7.0.0 | Apache-2.0 | OCR |
| @tesseract.js-data/fra | 1.0.0 | MIT | OCR français |
| onnxruntime-web | 1.31.1 | MIT | moteur du lecteur d'écriture, de la voix et de l'écoute |
| PP-OCRv5 latin mobile (PaddleOCR), poids réduits à 8 bits | `source/vendor/ecriture` | Apache-2.0 | lecture de l'écriture |
| Supertonic 3 (Supertone), 8 bits | `voix/voix-*.bin`, 123 Mo, facultatif | modèle : Open RAIL-M ; code : MIT | voix naturelle |
| Kroko ASR, français (Banafo) | `voix/oreille-*.bin`, 54 Mo, facultatif | CC BY-SA selon la page de l'auteur | écoute, dictée, transcription |
| ts-fsrs | 5.4.2 | MIT | répétition espacée |
| mespeak (eSpeak) | 2.0.2 | GPL | voix intégrée |
| mp4-muxer | 5.2.2 | MIT | fichier vidéo |
| fflate | 0.8.4 | MIT | Word, PowerPoint et sauvegardes |
| TipTap (ProseMirror) | 3.35.3 | MIT | page au clavier |
| perfect-freehand | 1.2.3 | MIT | forme des traits selon la pression |
| pdf-lib | 1.17.1 | MIT | export en PDF |
| temml | 0.14.1 | MIT | formules |
| Atkinson Hyperlegible Next | 6.0.0 | OFL-1.1 | police du texte, très lisible |
| Radio Canada Big | 6.0.1 | OFL-1.1 | police des titres |
| esbuild, playwright, axe-core | voir package.json | MIT, Apache-2.0, MPL-2.0 | construction et tests seulement |

Deux corrections sont appliquées à la construction (`build/build.mjs`) : l'ouvrier de wllama est rendu compatible avec un fichier local, et un défaut de tesseract.js sur les langues fournies en mémoire est corrigé.

**Tailles** : `LearningOS.html` 19,8 Mo ; version web 19 Mo, dont 1,6 Mo de captures pour l'aide. Dossier `voix/` : 177 Mo, téléchargés seulement si l'élève le demande.

**Licence de la voix.** Open RAIL-M autorise la distribution, avec des usages interdits repris dans `voix/LICENCE-MODELE.txt` : par exemple imiter quelqu'un sans son accord, ou faire passer un son fabriqué pour un enregistrement humain. **Licence de l'écoute.** La page de l'auteur annonce CC BY-SA sans en donner la version : c'est une incertitude, pas un avis juridique.

**Modèles** (non inclus, téléchargés depuis Hugging Face par l'élève) : Qwen3.5 0.8B (0,53 Go), Qwen3.5 2B (1,3 Go), Gemma 4 E2B (3,1 Go), tous Apache 2.0. Phi-4-mini (MIT), Ministral 3 3B (Apache 2.0) et Llama 3.2 3B (licence communautaire) ont été comparés sur leurs fiches : plus lourds, sans gain établi en français dans les sources lues. Seul Qwen3 0.6B a réellement été lancé ici ; ses réponses contenaient des maladresses et des erreurs.

**Minimum** : navigateur de 2023 ou plus récent (Chrome 111, Safari 16.4), 2 Go de mémoire sans IA.

## Limites par plateforme
| | Fichier unique | Version web | IA | Vidéo MP4 | Testé |
|---|---|---|---|---|---|
| Chromium sur Linux | oui | oui | oui | oui | **oui** |
| Windows, macOS, Linux (Chrome, Edge) | oui | oui | oui | attendu | non |
| macOS (Safari) | attendu | attendu | version compatible, web seulement | selon version | non |
| Firefox | attendu | attendu | attendu | selon version | non |
| iPhone, iPad | non depuis Fichiers | attendu, iOS 16.4 | petit modèle, mémoire limitée | selon version | non |
| Android (Chrome) | selon l'app de fichiers | attendu | petit modèle | attendu | non |

L'écriture de la page de démonstration (`build/encre.json`, images de l'aide) est tracée avec les polices Hershey, du domaine public.
