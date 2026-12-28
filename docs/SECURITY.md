# Sécurité

* **Contenu importé** : tout texte est échappé avant affichage ; un document ne peut pas exécuter de code. Le lecteur PDF tourne avec `isEvalSupported: false`.
* **CSP** : `default-src 'none'`. Le fichier unique autorise ses propres scripts intégrés (`'unsafe-inline'`), car un fichier local ne peut pas faire autrement. L'échappement est donc la première protection.
* **IA** : le modèle ne reçoit que des extraits du cours et ne peut déclencher aucune action. Un document malveillant peut fausser une réponse, pas lire ni envoyer des données.
* **Page à part pour une IA extérieure** : `connecte.html` est la seule page autorisée à joindre un serveur. Elle ne s'ouvre qu'après accord, dit vers quel hôte partent les questions, et la clé d'accès n'est jamais mise dans une sauvegarde.
* **Dépense** : 30 réponses par jour au plus par internet, réglable. Au-delà, rien ne part (testé).
* **Voix et écoute** : chaque morceau téléchargé est comparé à son empreinte SHA-256 ; un morceau abîmé est redemandé.
* **Texte collé** : l'éditeur ne garde que les éléments prévus ; scripts, cadres et liens `javascript:` sont retirés (testé).
* **Sauvegarde** : AES-GCM 256, clé dérivée du mot de passe par PBKDF2. Mot de passe perdu, sauvegarde perdue.
* **Fichiers** : 150 Mo au maximum.
* **Modèles** : télécharge-les seulement depuis les pages indiquées.
