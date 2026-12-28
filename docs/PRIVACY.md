# Confidentialité

* Pas de compte, de publicité, de mesure d'audience, de police ou de script chargés d'ailleurs.
* Cahiers, cours, sons enregistrés, réponses, discussions et modèle d'IA sont dans le stockage du navigateur (IndexedDB), sur l'appareil. À la fermeture, ce qui n'est pas encore écrit est déposé dans localStorage, puis retiré au démarrage suivant.
* Une règle de sécurité inscrite dans la page (CSP) interdit au navigateur d'envoyer ou de charger quoi que ce soit ailleurs.
* **Exception voulue** : la page « mode connecté » peut joindre le serveur d'IA que tu choisis. Avec un service en ligne, tes questions et des passages de cours partent chez lui. La page normale n’envoie rien, même si un serveur y est réglé.
* La dictée ne démarre que si le navigateur la traite localement. Seules les voix marquées « locales » sont proposées.
* Le micro ne s'allume que si tu lances un enregistrement. Le son reste sur l'appareil et peut être laissé hors de la sauvegarde.
* Effacer toutes les données : Réglages, en bas. Sauvegarde : fichier `.zip`, ou fichier chiffré (AES-GCM) si tu donnes un mot de passe.

## Ce qui a été vérifié ici, le 28 décembre 2026
| Vérification | Résultat |
|---|---|
| Requêtes sortantes pendant 65 scénarios et plus de 7 000 clics au hasard | aucune |
| Envois forcés (fetch, XHR, WebSocket, image, balise, cadre, formulaire) vers un serveur témoin | 7 sur 7 bloqués, le serveur n'a rien reçu |
| Serveur réglé, puis retour à la page normale ; clé dans la sauvegarde | rien n’est envoyé ; la clé n’y est pas |
| Reste après « Tout effacer » | aucun contenu de cours |
| Dépendances (`npm audit`) | 0 vulnérabilité connue |

## Ce qui n'est pas garanti
* Ce n'est pas un audit indépendant. Il a été fait dans Chromium, par l'auteur du code.
* Les données locales ne sont **pas chiffrées** sur l'appareil : quelqu'un qui utilise ta session peut les lire. Protège l'appareil par un code.
* Une extension du navigateur peut lire les pages. Le système peut inclure ces données dans ses propres sauvegardes.
* Ouvrir un lien vers une étude ou un modèle utilise internet, et le site visité voit ta visite.
* Si `web/` est hébergé, l'hébergeur voit les téléchargements du programme, jamais les cours.
