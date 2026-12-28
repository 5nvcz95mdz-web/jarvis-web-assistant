# Voix naturelle et reconnaissance vocale de Learning OS

## La voix

Les fichiers `voix-*.bin` contiennent le modèle vocal **Supertonic 3** de Supertone Inc. (https://huggingface.co/Supertone/supertonic-3), dans sa version réduite à 8 bits préparée par le projet sherpa-onnx (archive `sherpa-onnx-supertonic-3-tts-int8-2026-05-11`). Les valeurs du modèle n'ont pas été changées : les fichiers ont seulement été découpés et compressés par `source/build/voix.mjs`.

- **Modèle** : licence BigScience Open RAIL-M du 18 août 2022, texte complet dans `LICENCE-MODELE.txt`. Elle interdit certains usages (annexe A), qui s'appliquent aussi à toute personne qui reprend ces fichiers. Par exemple : imiter une personne sans son accord, tromper ou harceler, faire passer un son fabriqué pour un enregistrement humain, donner un avis médical.
- **Code d'origine** : licence MIT, Copyright (c) 2025 Supertone Inc.
- **Code de lecture de Learning OS** (`source/src/voice/`) : réécrit pour cette application, licence GPL 3.

Un fichier audio fabriqué avec cette voix est une **voix de synthèse** : dis-le quand tu le partages.

## L'oreille

Les fichiers `oreille-*.bin` contiennent le modèle français **Kroko ASR** de Banafo (https://huggingface.co/Banafo/Kroko-ASR), licence CC BY-SA, détails dans `LICENCE-OREILLE.txt`. Le programme qui l'utilise (`source/src/voice/ear.worker.js`) a été écrit pour Learning OS.

Ces fichiers sont facultatifs. L'application les télécharge une seule fois, seulement si l'élève le demande.
