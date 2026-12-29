# Défauts et limites connus

| Gravité | Défaut | Contournement |
|---|---|---|
| Haute | Jamais lancé par nous sur un vrai iPad ou iPhone : un problème propre à Safari peut exister | dire ce qui se passe, sauvegarder |
| Haute | La vitesse de la voix naturelle et de l'écoute n'a jamais été mesurée sur un vrai iPhone ou iPad. Sur un appareil lent, la voix peut attendre entre deux phrases | choisir la voix de l'appareil dans Réglages, Voix |
| Haute | Aucune IA en ligne, ni Ollama, ni LM Studio n'a été essayée pour de vrai : leurs réponses sont imitées d'après leur documentation | un message d'erreur en français dit quoi faire ; le professeur intégré répond toujours |
| Moyenne | Les traductions anglaise, espagnole et arabe ont été écrites par une IA et jamais relues par une personne dont c'est la langue | revenir au français dans Réglages, Affichage ; signaler la phrase |
| Moyenne | Le professeur, l'analyse des cours, l'agenda en phrases, la voix et l'écoute ne comprennent que le français, quelle que soit la langue choisie. Guides, visites et textes scientifiques restent en français | l'application le dit dans les réglages |
| Moyenne | Le fond vivant et les animations n'ont été vus que dans Chromium. Leur fluidité sur iPhone et iPad est inconnue | Réglages, Affichage ; l'application les coupe seule si l'image ralentit |
| Moyenne | L'écoute se trompe sur les noms propres, les mots rares et les mots savants (« stomates » entendu « tomates »). Elle n'a été essayée que sur des voix de synthèse, sans bruit | vérifier les mots signalés, corriger le passage, ou écrire sa réponse |
| Moyenne | Certains mots mal entendus ne sont pas signalés | relire le texte en entier avant d'en faire des cartes |
| Moyenne | Pendant que le prof parle, il ne s'arrête pas au son de la voix : il faut toucher l'écran | toucher le grand bouton |
| Moyenne | Un enregistrement de plus de 90 minutes est refusé. Le plus long essai de transcription dure 90 secondes | couper l'enregistrement en deux |
| Moyenne | Le prof sans IA ne répond qu'avec le cours, et ses tournures se répètent | ajouter un document, ou activer une IA |
| Moyenne | Un podcast reprend les phrases du cours : un cours mal rédigé donne un épisode maladroit | corriger le cours |
| Moyenne | Le contrôle des phrases d'une IA compare des mots : il peut signaler une bonne reformulation, ou manquer une erreur subtile | ouvrir le passage cité |
| Moyenne | Le verre est une imitation : Apple ne donne pas le sien aux applications web. Son aspect et sa fluidité dans Safari n'ont pas été vus par nous | Réglages, Affichage, « Réduire la transparence » |
| Moyenne | Les anciens fichiers Word et PowerPoint (.doc, .ppt), Pages, Keynote et Excel ne sont pas lus : l'application le dit | les enregistrer en PDF |
| Moyenne | L'écriture attachée est lue avec quelques erreurs : 3 % des lettres sur nos pages d'essai régulières, 10,5 % sur une vraie page anglaise écrite vite. Aucune vraie page d'élève français n'a été essayée | relire le texte trouvé, il est toujours modifiable |
| Moyenne | Les formules, tableaux et mots pivotés écrits à la main ne sont pas compris : seules les lignes de texte sont lues | les taper, ou garder la page en image |
| Moyenne | iPhone et iPad coupent le micro si l'app passe derrière une autre | l'enregistrement se met en pause et le dit |
| Moyenne | Aucun rappel application fermée : il faudrait un serveur | exporter vers l'agenda du téléphone |
| Moyenne | Pas de synchronisation automatique | sauvegarde ouverte sur l'autre appareil, fusionnée |
| Moyenne | Sur iPhone et iPad, un serveur d'IA installé sur l'ordinateur ne peut pas être joint | s'en servir depuis l'ordinateur |
| Moyenne | Le budget d'une IA est une estimation : il ignore ce qui est dépensé ailleurs avec la même clé | régler un plafond chez le service |
| Moyenne | Le choix automatique classe les IA selon l'endroit où elles tournent, pas selon leur qualité | imposer une IA pour une tâche dans « Qui répond à quoi » |
| Moyenne | Un petit modèle d'IA local fait des erreurs | sa réponse est étiquetée « à vérifier » |
| Moyenne | Une légende manuscrite, très petite ou pivotée n'est pas repérée sur un schéma | tracer la zone et écrire le nom à la main |
| Moyenne | Un sujet d'annales à la mise en page inhabituelle (deux colonnes, tableaux) peut être mal découpé | corriger le texte, l'épreuve se met à jour |
| Moyenne | Les données de Safari et celles de l'app installée sont séparées sur iPhone et iPad | sauvegarde enregistrée dans Safari, ouverte dans l'app |
| Faible | La version 8 démarre un peu moins vite que la 7 sur un processeur ralenti 4 fois : environ 0,56 s au lieu de 0,46 s | aucun geste nécessaire |
| Faible | La recherche d'informations personnelles avant l'envoi d'un cours ne voit pas un nom au milieu d'une phrase | relire avant d'envoyer |
| Faible | Le calcul pas à pas ne lit pas « mv » comme « m × v » : il croit à une seule grandeur | écrire le signe × dans le cours |
| Faible | Les cartes écrites par l'élève ne partent pas avec un cours envoyé | |
| Faible | Dans le PDF exporté, une formule est une image, donc introuvable par la recherche. Sur Safari, si l'image est refusée, elle est écrite en LaTeX | exporter depuis un ordinateur |
| Faible | L'icône d'une application déjà installée peut rester l'ancienne | la supprimer puis la réinstaller change l'icône mais efface ses données : sauvegarder d'abord, ou garder l'ancienne icône |
| Faible | Le double toucher de l'Apple Pencil n'est pas transmis aux applications web | changer d'outil dans la barre |
| Faible | Sur un processeur ralenti 4 fois, un blocage de 50 à 75 ms suit un trait sur une page de 4 000 traits | ajouter une page |
| Moyenne | Les captures de l'aide sont prises dans Chromium sous Linux, avec des données inventées : un détail peut différer sur l'appareil | suivre le texte de l'étape |
| Faible | Le calendrier d'école est importé une fois : un cours déplacé plus tard ne se met pas à jour seul | importer de nouveau, rien n'est mis en double |
| Faible | Une création gardée dans un cahier est une copie : la modifier ne change pas le cours, et l'inverse non plus | corriger le passage dans le cours, puis garder de nouveau |
| Faible | Une visite guidée ne peut pas savoir si le wifi est vraiment coupé | elle le demande sans le cocher |
| Faible | Changer de cours pendant une conversation avec le prof ouvre celle de ce cours, pour le rôle en cours | la conversation précédente est gardée |
