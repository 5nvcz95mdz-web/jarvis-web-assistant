# Sécurité

* **Contenu importé** : tout texte est échappé avant affichage ; un document ne peut pas exécuter de code. Le lecteur PDF tourne avec `isEvalSupported: false`.
* **CSP** : `default-src 'none'`. Le fichier unique autorise ses propres scripts intégrés (`'unsafe-inline'`), car un fichier local ne peut pas faire autrement. L'échappement est donc la première protection.
* **IA** : le modèle ne reçoit que des extraits du cours et ne peut déclencher aucune action. Un document malveillant peut fausser une réponse, pas lire ni envoyer des données.
* **Sauvegarde** : AES-GCM 256, clé dérivée du mot de passe par PBKDF2. Mot de passe perdu, sauvegarde perdue.
* **Fichiers** : 150 Mo au maximum.
* **Modèles** : télécharge-les seulement depuis les pages indiquées.
