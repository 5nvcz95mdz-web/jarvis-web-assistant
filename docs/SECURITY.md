# Sécurité

Ce fichier dit comment l'application se protège. Ce qu'elle fait des données est dans PRIVACY.md. Aucun audit indépendant n'a eu lieu.

## Clés d'accès aux IA
* **Aucune clé dans le code ni dans Git.** Il n'y a pas de clé commune : l'élève, ou un adulte pour lui, apporte la sienne.
* **Par défaut, une clé vit seulement en mémoire.** Fermer la page l'oublie. Elle n'est écrite nulle part (testé : ni base, ni localStorage, ni sauvegarde).
* **Garder la clé** est un choix. Elle est alors chiffrée (AES-GCM 256) avec un code d'au moins 8 signes, dérivé par PBKDF2 en 310 000 tours. Le code n'est pas gardé : perdu, il faut redonner la clé.
* **Le stockage du navigateur n'est pas un coffre-fort.** Une fois ouverte, la clé est en mémoire : une extension du navigateur ou une personne qui tient l'appareil déverrouillé pourrait l'atteindre. L'écran le dit, et conseille un plafond chez le fournisseur. Le mieux est aussi d'utiliser une clé créée seulement pour Learning OS.
* **Révoquer** : « Déconnecter » efface la clé, le réglage et les choix qui en dépendent. Le lien vers la page du fournisseur permet de l'y supprimer, ce que l'application ne peut pas faire.
* Jamais de mot de passe de compte.

## Isolation
* **Page normale** : une règle du navigateur (CSP) interdit toute connexion vers un autre site. Sept façons d'envoyer ont été essayées, toutes bloquées.
* **Page des IA** (`connecte.html`) : la seule qui peut joindre un serveur. Elle s'ouvre sur un geste. Elle n'accepte que `https`, ou l'ordinateur lui-même. Pas de cookie, pas d'adresse de provenance, pas de redirection suivie.
* Chaque service ne reçoit que sa propre clé. Une adresse Google est refusée, même saisie à la main, à cause de ses conditions d'âge.
* La règle CSP de cette page permet `https` en général, car l'élève peut saisir une adresse : c'est plus large que la page normale.

## Contenu
* **Contenu importé** : tout texte est échappé avant affichage. Le lecteur PDF tourne avec `isEvalSupported: false`.
* **CSP** : `default-src 'none'`. Le fichier unique autorise ses propres scripts intégrés (`'unsafe-inline'`), car un fichier local ne peut pas faire autrement. L'échappement est donc la première protection.
* **Réponse d'une IA** : affichée comme du texte, jamais exécutée. Le modèle ne reçoit que des extraits du cours et ne peut déclencher aucune action. Un document piégé peut fausser une réponse, pas lire ni envoyer des données.
* **Texte collé** : l'éditeur ne garde que les éléments prévus ; scripts, cadres et liens `javascript:` sont retirés (testé).

* **Cours reçu d'un camarade** : fichier de 6 Mo au plus, relu champ par champ. Un champ inconnu est ignoré, les types et les tailles sont bornés, les caractères invisibles qui inversent un texte sont retirés, et l'analyse est refaite sur l'appareil. Rien n'entre sans l'accord de l'élève (testé).
* **Cours ou cahier envoyé** : construit à partir d'un état vide où l'on ajoute ce qui doit partir. Une donnée nouvelle dans l'application ne peut donc pas y entrer par oubli (testé).

## Dépenses
Limite par jour, budget par mois, interrupteur général (testés avec un service imité). **Ce ne sont pas des garanties** : le calcul part de prix relevés et de quantités parfois estimées, et la même clé peut servir ailleurs. Seul le plafond du fournisseur protège vraiment.

## Fichiers
* Voix, écoute : chaque morceau est comparé à son empreinte SHA-256 ; un morceau abîmé est redemandé.
* Sauvegarde : AES-GCM 256, clé dérivée du mot de passe. Mot de passe perdu, sauvegarde perdue. Les clés d'accès n'y entrent jamais.
* 150 Mo au maximum par fichier.
