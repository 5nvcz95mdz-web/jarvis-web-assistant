# Fournisseurs d'IA

L'application est complète sans aucun d'eux. Écran : **Connexions IA**. Informations relues sur les pages officielles le 28 décembre 2026 ; code dans `source/src/ai/catalog.js` et `adapters.js`.

| Service | Où il tourne | Coût | Âge | Ce qui a été vérifié |
|---|---|---|---|---|
| Professeur intégré | l'appareil | gratuit | tous | testé |
| Petite IA sur l'appareil | l'appareil | gratuit | tous | un modèle essayé (Qwen3 0.6B), avant la 7.0 |
| Ollama, LM Studio | l'ordinateur de l'élève | gratuit | tous | service imité |
| Claude (Anthropic) | internet | à l'usage | compte ouvert par un adulte, mineurs acceptés avec des protections | service imité ; le vrai service accepte les demandes venant d'une page web, vérifié sans clé |
| OpenAI | internet | à l'usage | compte ouvert par un adulte, réservé ici aux 13 ans et plus | service imité |
| OpenRouter | internet | gratuit limité, ou à l'usage | 18 ans et plus | service imité |
| Autre service au format OpenAI | selon l'adresse | selon le service | selon le service | service imité |
| Google Gemini | | | | **exclu** : ses conditions interdisent une application que des moins de 18 ans peuvent ouvrir |

**Aucune vraie réponse d'une IA en ligne n'a été demandée** : il faudrait un compte, une clé et une dépense. L'écran le dit sous chaque service.

Mistral n'a pas de ligne à lui : son interface est réservée aux clients professionnels.

## Ce que l'élève voit
Pour chaque service : où il tourne, s'il coûte, l'âge, ce qu'il sait faire, et un état parmi : non configuré, clé à redonner, à vérifier, connecté, en pause, limite atteinte, hors ligne, erreur, indisponible. **« Connecté » exige une preuve obtenue depuis l'ouverture de la page** : la clé acceptée, ou une vraie réponse.

Connecter un service se fait en étapes : lire ce qui sera envoyé et à qui, donner la clé, la vérifier (sans rien payer), choisir le modèle avec son prix, accepter. Jamais de mot de passe de compte. Un abonnement ChatGPT Plus ou Claude Pro n'est pas une clé, et c'est écrit.

## Dépenses
* 30 réponses par jour et 2 dollars par mois au départ, réglables. Au-delà, rien ne part et le prof intégré répond.
* Un interrupteur coupe toutes les IA payantes d'un geste.
* Le coût vient du service quand il le donne, sinon d'un calcul avec les prix relevés. **C'est une estimation : la facture du service fait foi.** Une réponse sans prix connu est comptée à part.
* L'application ne peut pas garantir la dépense : seul le plafond réglé chez le fournisseur le fait. Le lien y mène.

## Clés
Voir SECURITY.md. En bref : en mémoire seulement, oubliée à la fermeture ; ou gardée chiffrée avec un code choisi par l'élève.

## Ajouter un service
1. Format OpenAI : une ligne dans `PROVIDERS`. Autre format : un adaptateur avec `check`, `list`, `models`, `request`, `read`, `problem`.
2. Renseigner l'âge, les règles, la page des prix et ce qui a été vérifié. Sans source, une capacité reste « inconnue ».
3. Imiter le service d'après sa documentation dans `tests/e2e/connexions.mjs` : clé refusée, crédit épuisé, trop de demandes, coupure au milieu, réponse vide.
4. Le premier essai réel demande l'accord de la propriétaire du projet.
