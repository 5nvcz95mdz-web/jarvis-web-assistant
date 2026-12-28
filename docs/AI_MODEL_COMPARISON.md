# Comparaison des modèles d'IA

Relevé du 28 décembre 2026. Les prix changent : les vérifier avant toute décision. « Essayé ici » veut dire lancé sur notre machine de test ; le reste vient des pages citées. Prix en dollars, par million de jetons (un jeton est un petit morceau de mot).

## Ce qui est retenu

| Besoin | Choix | Prix | Sans internet |
|---|---|---|---|
| Enseigner, corriger, planifier | Les règles écrites dans l'application, appuyées sur le cours | gratuit | oui |
| Mieux dire une explication | IA locale facultative, vérifiée phrase par phrase | gratuit | oui |
| Parler | Supertonic 3 | gratuit | oui, après un téléchargement de 123 Mo |
| Écouter, transcrire | Kroko, français | gratuit | oui, après un téléchargement de 54 Mo |
| Lire l'imprimé, lire l'écriture | Tesseract et PP-OCRv5 latin | gratuit | oui |
| IA en ligne | au choix de l'élève, avec sa propre clé (AI_PROVIDERS.md). Aucune n'est fournie ni essayée pour de vrai | selon le service | non |

## Texte et raisonnement

| Modèle | Entrée, sortie | Élèves mineurs | Avis |
|---|---|---|---|
| Qwen3 0.6B, local (**essayé ici**) | gratuit | oui | Maladresses et erreurs : seulement pour reformuler, sous contrôle |
| Qwen3.5 0.8B et 2B, Gemma 4 E2B, locaux | gratuit | oui | Conseillés d'après leurs fiches, 0,5 à 3,1 Go. Pas essayés ici |
| [Claude Haiku 5.5](https://platform.claude.com/docs/en/about-claude/pricing) | 0,10 et 0,50 | [oui, avec des protections](https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors) | Premier choix si une IA en ligne est acceptée un jour |
| [Claude Sonnet 5.6](https://platform.claude.com/docs/en/about-claude/pricing) | 2 et 10 | idem | Pour les questions difficiles |
| [Claude Opus 5.6, Fable 5.2](https://platform.claude.com/docs/en/about-claude/pricing) | 4 et 20 ; 8 et 40 | idem | Trop chers pour un usage quotidien d'élève |
| [GPT-6 Luna](https://developers.openai.com/api/docs/pricing) | 0,10 et 0,50 | [avec des précautions](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance) | Solution de secours |
| [GPT-6.1 Terra et GPT-6.2 Sol](https://developers.openai.com/api/docs/pricing) | 1 et 5 ; 2 et 10 | idem | Intermédiaire, et pour les questions difficiles |
| [Gemini 3.5 Flash](https://ai.google.dev/gemini-api/docs/pricing) | 1,50 et 9 | [**interdit**](https://ai.google.dev/gemini-api/terms) | Écarté : ses conditions réservent l'interface aux 18 ans et plus et excluent les applications destinées aux mineurs |

**Ordre de grandeur** : dix questions par jour, 2 000 jetons lus et 400 écrits par question, coûteraient environ 0,12 $ par mois et par élève avec Haiku 5.5, et 2,40 $ avec Sonnet 5.6. Aucune de ces offres n'est gratuite pour une application.

**Biais à connaître.** Ce comparatif a été écrit par Claude, un modèle d'Anthropic, qui place ici un modèle d'Anthropic en premier. Aucun essai comparatif de qualité n'a été fait : le classement repose sur le prix et sur les règles pour les mineurs. À prix égal, GPT-6 Luna doit être essayé sur les mêmes questions avant de choisir.

## Voix

Essai : phrases françaises lues par chaque voix, puis transcrites par un même logiciel. Moins il se trompe, plus la voix est intelligible. Cela ne mesure pas le naturel, jugé à l'oreille et sur la courbe de la voix.

| Voix | Sans internet | Licence ou prix | Décision |
|---|---|---|---|
| [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) (**essayé ici**) | oui | Open RAIL-M, distribution permise avec ses conditions | **Retenue** : dix voix, français correct, 123 Mo |
| Piper, voix siwis (**essayé ici**) | oui | gratuite | Écartée : 10,7 % de mots mal compris |
| Piper, voix tom, upmc et miro | oui | licences trop contraignantes ou floues | Écartées |
| Kokoro | oui | gratuite | Écartée : une seule voix française |
| Voix de l'appareil | oui | gratuite | Gardée en secours. Le navigateur ne donne pas accès aux [meilleures voix](https://mer.vin/2026/11/chrome-built-in-neural-tts-free-browser-text-to-speech/) |
| eSpeak | oui | GPL | Dernier recours : robotique |
| [Gemini, voix et Live](https://ai.google.dev/gemini-api/docs/pricing) | non | payant à l'usage | Écarté : 18 ans et plus |
| [OpenAI Realtime 2.1](https://lumichats.com/blog/openai-api-pricing-december-2026) | non | 32 et 64 $ par million de jetons audio | Écarté : trop cher au quotidien |
| [ElevenLabs](https://felloai.com/elevenlabs-pricing/) | non | environ 10 minutes gratuites par mois, sans usage commercial | Écarté : trop limité |

## Écoute et transcription

Essai : 38 phrases françaises de synthèse, sans bruit, transcrites sur un seul cœur.

| Modèle | Mots faux | Licence | Décision |
|---|---|---|---|
| [Kroko, français](https://huggingface.co/Banafo/Kroko-ASR) (**essayé ici**) | 1,9 % | CC BY-SA selon la page de l'auteur | **Retenu** : écoute en continu, ponctuation, 54 Mo |
| NVIDIA NeMo CTC (**essayé ici**) | 12,1 % | conditions NGC | Écarté |
| [LinTO, FastConformer](https://huggingface.co/linagora/linto_stt_fr_fastconformer) | 8,96 % sur Common Voice, annoncé par l'auteur | CC BY 4.0 | Piste de remplacement, plus lourd. Son chiffre n'est pas comparable aux nôtres |
| Whisper tiny à small | non essayé | MIT | Écarté : 120 à 586 Mo, traite par blocs de 30 secondes |
| [Transcription OpenAI](https://lumichats.com/blog/openai-api-pricing-december-2026) | | 0,003 à 0,006 $ la minute | Écartée : la voix de l'élève partirait chez un tiers |

**Limite** : des voix de synthèse sont plus nettes qu'un élève ou une salle de classe. Le vrai taux d'erreur sera plus élevé.

## Image et vidéo

| Besoin | Décision |
|---|---|
| Comprendre une photo de cours | Lecture du texte dans l'appareil. Comprendre un schéma demande une IA qui voit : possible seulement avec un serveur choisi par l'élève |
| Fabriquer une vidéo avec une IA | Écarté : payant partout, de [0,05 à 0,60 $ la seconde](https://ai.google.dev/gemini-api/docs/pricing) chez Google. L'application fabrique une **vidéo animée** dessinée par elle-même, et la présente sous ce nom |

## Avant de fournir une IA en ligne à tous
Aujourd'hui, chacun apporte sa clé. Une clé commune demanderait :
1. L'accord de la propriétaire du projet : c'est une dépense et un compte chez un tiers.
2. Un petit serveur qui garde la clé : une clé placée dans l'application serait visible par tous.
3. Un plafond de dépense chez le fournisseur, en plus de la limite par jour de l'application.
4. Les protections demandées pour les mineurs, et une page qui dit ce qui est envoyé.
5. Un essai sur 100 questions de vrais cours, avec les mêmes questions pour chaque modèle.
