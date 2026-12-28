# Confidentialité

* Pas de compte, de publicité, de mesure d'audience, de police ou de script chargés d'ailleurs.
* Cours, réponses, discussions et modèle d'IA sont dans le stockage du navigateur (IndexedDB), sur l'appareil.
* Une règle de sécurité inscrite dans la page (CSP) interdit au navigateur d'envoyer ou de charger quoi que ce soit ailleurs.
* La dictée ne démarre que si le navigateur la traite localement. Seules les voix marquées « locales » sont proposées.
* Effacer toutes les données : Réglages, en bas. Sauvegarde : fichier JSON, chiffré si tu donnes un mot de passe (AES-GCM).

## Ce qui a été vérifié ici, le 28 décembre 2026
| Vérification | Résultat |
|---|---|
| Requêtes sortantes pendant 16 scénarios de test | aucune |
| Envois forcés (fetch, XHR, WebSocket, image, beacon) vers un serveur témoin | 5 sur 5 bloqués, le serveur n'a rien reçu |
| Contenu lisible dans une sauvegarde chiffrée | aucun |
| Reste après « Tout effacer » | aucun contenu de cours |
| Dépendances (`npm audit`) | 0 vulnérabilité connue |

## Ce qui n'est pas garanti
* Ce n'est pas un audit indépendant. Il a été fait dans Chromium, par l'auteur du code.
* Les données locales ne sont **pas chiffrées** sur l'appareil : quelqu'un qui utilise ta session peut les lire. Protège l'appareil par un code.
* Une extension du navigateur peut lire les pages. Le système peut inclure ces données dans ses propres sauvegardes.
* Ouvrir un lien vers une étude ou un modèle utilise internet, et le site visité voit ta visite.
* Si `web/` est hébergé, l'hébergeur voit les téléchargements du programme, jamais les cours.
