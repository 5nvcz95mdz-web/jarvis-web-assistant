# Architecture

```
Fichier → document/ (lecture, OCR, analyse, provenance)
        → core/store (données locales, IndexedDB)
        → pedagogy/ (maîtrise, 10 compétences, sélecteur, correction)
        → planning/ (FSRS, planning, pauses)
        → learning/ (cartes, examens, exercices, fiches, voix, schéma, vidéo)
        → ui/ (écrans)
ai/ : IA locale facultative, appelée seulement par le prof
privacy/ : compteur des requêtes
```

**Règle centrale : la pédagogie ne dépend pas de l'IA.** Choisir la méthode, noter, programmer et mesurer sont des calculs vérifiables. L'IA reformule, donne des analogies, et son texte est toujours étiqueté « à vérifier ».

## Choix importants

| Question | Choix | Pourquoi | Écarté |
|---|---|---|---|
| Forme | Web, un fichier unique et une version installable | Un seul code pour tous les appareils, sans magasin d'applications ni compte développeur payant | Natif : un projet par système, publication payante sur iPhone. Electron : lourd, pas de téléphone |
| Moteur d'IA | wllama (llama.cpp en WebAssembly) | Seul essai réussi depuis un fichier local hors ligne ; format GGUF très répandu ; marche sans carte graphique | WebLLM et MLC : exigent WebGPU. Transformers.js et ONNX : plusieurs fichiers par modèle. MLX : Apple seulement |
| Répétition | FSRS-6 | Prévoit mieux l'oubli que SM-2 pour 99,6 % des utilisateurs du comparatif public. Limite : SM-2 n'a pas été conçu pour donner des probabilités | SM-2 |
| OCR | Tesseract, français | Local, libre, 2 Mo | Services en ligne |
| Voix | Voix locales de l'appareil, sinon eSpeak | Les navigateurs ne permettent pas d'enregistrer la voix du système : les fichiers exportés utilisent donc eSpeak | Voix neuronales : dizaines de Mo, à étudier |
| Vidéo | Dessin image par image et WebCodecs | Aucun serveur, 92 s de vidéo en moins de 10 s sur la machine de test | FFmpeg WASM : 30 Mo |
| Interface | Modules JavaScript sans cadriciel | 0,4 Mo, peu de dépendances à surveiller | React |

## Données
Un profil, des cours (texte et analyse), des cartes, et un journal de réponses `{notion, dimension, réussite, confiance, indices, durée, méthode, erreur, délai}`. Tout état de maîtrise est recalculé depuis ce journal.

Cinq dimensions sont suivies séparément : reconnaissance, rappel, compréhension, application, raisonnement. Une notion n'est « maîtrisée » que si elle a été réussie un autre jour.

## Limites connues
* L'analyse suit des règles de langue française. Un texte sans phrases de définition donne peu de notions.
* La correction des réponses libres compare des idées clés : elle ne comprend pas vraiment une formulation très originale.
* Les images d'un document ne sont pas interprétées, seul leur texte l'est.
