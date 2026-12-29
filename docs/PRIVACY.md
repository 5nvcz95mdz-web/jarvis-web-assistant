# Confidentialité

**À retenir** : tes cours, ta voix et tes réponses restent sur ton appareil. Cela a été testé, mais pas par un organisme indépendant.

* Pas de compte, de publicité, de mesure d'audience, de police ou de script chargés d'ailleurs.
* Cahiers, cours, sons enregistrés, réponses, discussions et modèle d'IA sont dans le stockage du navigateur (IndexedDB), sur l'appareil. À la fermeture, ce qui n'est pas encore écrit est déposé dans localStorage, puis retiré au démarrage suivant.
* Une règle de sécurité inscrite dans la page (CSP) interdit au navigateur d'envoyer ou de charger quoi que ce soit ailleurs.
* **Exception voulue** : si tu relies une IA, l'application s'ouvre sur une page à part qui peut la joindre. Avec un service en ligne, ta question et des passages de ton cours partent chez lui, et ses règles s'appliquent. L'application te dit avant à qui, et combien cela peut coûter. La page normale n'envoie rien, même si une IA y est réglée.
* **Clé d'une IA** : oubliée à la fermeture, sauf si tu demandes de la garder, chiffrée avec ton code (SECURITY.md).
* **Ce que l'application retient de toi** (niveau, réussites, erreurs, méthodes) se lit, se corrige et s'efface dans Progrès, « Ce que l'application a retenu de toi ».
* **Voix et écoute** : une fois installées, elles tournent dans l'appareil. Ce que tu dis à l'oral ou en dictant est transcrit puis oublié : le son n'est ni gardé ni envoyé. Les deux téléchargements viennent de l'adresse de l'application.
* Sans l'écoute installée, la dictée ne démarre que si le navigateur la traite localement. Seules les voix marquées « locales » sont proposées.
* Le micro ne s'allume que si tu lances un enregistrement, une dictée ou une conversation à l'oral. La dictée et l'oral s'arrêtent dès que tu quittes l'écran ou l'application (testé). Le son reste sur l'appareil et peut être laissé hors de la sauvegarde.
* **Envoyer un cours ou un cahier** : c'est un fichier que tu envoies toi-même. Un cours part avec son titre, sa matière, sa classe et son texte, rien d'autre. Un nom, un téléphone ou une adresse e-mail repérés te sont montrés et sont cachés. Un cahier part seul, sans le son sauf si tu le demandes. **Jusqu'à la 7.0, un cahier envoyé contenait aussi tes réglages, ton niveau et les notions que tu avais marquées** : c'est corrigé.
* Effacer toutes les données : Réglages, en bas. Sauvegarde : fichier `.zip`, ou fichier chiffré (AES-GCM) si tu donnes un mot de passe.

## Ce qui a été vérifié ici, le 28 décembre 2026
| Vérification | Résultat |
|---|---|
| Requêtes sortantes pendant tous les scénarios sans IA et plus de 24 000 clics au hasard depuis la 4.0 | aucune |
| Envois forcés (fetch, XHR, WebSocket, image, balise, cadre, formulaire) vers un serveur témoin | 7 sur 7 bloqués, le serveur n'a rien reçu |
| IA reliée, puis retour à la page normale | rien n’est envoyé |
| Clé cherchée dans la base, localStorage, sessionStorage et la sauvegarde | absente ; chiffrée si l'élève l'a demandé |
| Reste après « Tout effacer » | aucun contenu de cours |
| Dépendances (`npm audit`) | 0 vulnérabilité connue |

## Ce qui n'est pas garanti
* La recherche d'informations personnelles avant un envoi suit des règles simples : un prénom au milieu d'une phrase lui échappe. Relis avant d'envoyer.
* Ce n'est pas un audit indépendant. Il a été fait dans Chromium, par l'auteur du code.
* Les données locales ne sont **pas chiffrées** sur l'appareil : quelqu'un qui utilise ta session peut les lire. Protège l'appareil par un code.
* Une extension du navigateur peut lire les pages. Le système peut inclure ces données dans ses propres sauvegardes.
* Ouvrir un lien vers une étude ou un modèle utilise internet, et le site visité voit ta visite.
* Si `web/` est hébergé, l'hébergeur voit les téléchargements du programme, jamais les cours.
