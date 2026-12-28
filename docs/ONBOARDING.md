# Premiers pas et aide

## Au premier lancement
1. **Présentation** : la classe de l'élève, puis « On commence ensemble ? » : suivre la visite, ajouter un cours, ou regarder seul. La classe est le seul choix nécessaire.
2. **Visite « L'essentiel »**, sept étapes : ajouter un cours, lire la fiche, vérifier d'où vient une phrase, questionner le prof, répondre de mémoire, retrouver sa journée.
3. **Accueil** : une seule action principale tant qu'il n'y a pas de cours.

Un nouvel élève commence avec le **menu simple**. Une personne qui utilisait déjà l'application garde le menu complet. Le changement se fait dans le menu, sans toucher aux données (testé).

## Les dix visites
L'essentiel ; matières et documents ; les cahiers ; le Studio ; cartes et quiz ; écouter ; agenda ; sans internet ; les IA ; garder tes données. De une à quatre minutes chacune, dans Aide.

## Comment une étape fonctionne
* Elle montre **le vrai bouton du vrai écran**, entouré, avec une consigne d'une ligne. La page reste utilisable.
* Elle suit l'élève : s'il est ailleurs, elle indique d'abord comment revenir. « M'y emmener » le fait à sa place.
* **Elle n'est « faite » que si l'application l'a constaté** : un cours de plus dans la base, une réponse reçue, une carte notée, un fichier de sauvegarde créé. Elle doit l'avoir vu *devenir* vrai.
* Déjà fait avant ? Elle le dit et laisse continuer. Passée ? Elle est marquée « passée », jamais « faite ».
* « Ça coince » donne une autre explication. Elle s'ouvre seule après 45 secondes.
* Pause, reprise un autre jour à la même étape, retour, recommencer : l'avancement est enregistré.

| Action attendue | Preuve utilisée |
|---|---|
| Ajouter un cours | le nombre de cours a augmenté |
| Questionner le prof | une réponse est arrivée |
| Répondre de mémoire | une réponse est entrée dans le journal |
| Vérifier une phrase | le passage du document est ouvert |
| Préparer l'absence d'internet | le contrôle des fichiers est allé au bout |
| Garder ses données | un fichier de sauvegarde a été produit |

Une visite ne peut pas constater ce qui se passe hors de l'application : que le wifi est vraiment coupé, ou que la sauvegarde a été rangée ailleurs. Elle le demande sans le cocher.

## Centre d'aide
Les visites, les guides illustrés rangés par groupe, les problèmes courants avec leur solution, et la vérification de l'appareil. Les images viennent de la vraie application, avec des données inventées (`build/captures.mjs`).

## Ajouter une étape
Dans `source/src/ui/tours.js` : le titre, l'explication, les repères du plus loin au plus près (`hops`), et surtout `done`, qui compare les faits avant et après. Puis un scénario dans `tests/e2e/visite.mjs` qui fait vraiment les gestes.
