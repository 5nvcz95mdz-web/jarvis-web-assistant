# Historique

## 8.0.1, 29 décembre 2026
**Corrigé**
* Sur téléphone, le petit chemin dessiné dans l'encart « Séance du jour » passait sur le titre et sur une phrase. Même défaut sur iPad dans « Préparer un contrôle », en arabe. Le texte passe maintenant à côté, et un test le vérifie sur quatre tailles d'écran, en français et en arabe.
* « Préparer un contrôle » : ce que disent les assistants et le résumé du plan étaient restés en français dans les autres langues.
* Rapport de tests : un chiffre publié avec la 8.0.0 (travail du processeur au repos) ne venait d'aucune mesure. Il est remplacé par une vraie mesure.
* Test « changer d'écran » : il lisait parfois la page avant qu'elle ait changé. L'application n'était pas en cause.

## 8.0.0, 29 décembre 2026
**Un nouveau visage, « Aube », et quatre langues.** Les cours, cahiers, cartes et réponses des versions précédentes sont gardés.

**Nouveau**
* **Identité visuelle** : blanc cassé, lavande et indigo, nuit indigo en sombre, une seule couleur d'action, couvertures de cours dessinées selon la matière, illustrations. Tous les écrans recomposés, vidéo animée comprise.
* **Fond vivant** qui répond au doigt et à la souris, à l'arrêt dès qu'on ne touche plus. Réglable : vivant, fixe ou uni.
* **Un seul moteur d'animations** : changements d'écran, carte qui se retourne, correction qui s'ouvre, traits qui se dessinent.
* **Carte de tes connaissances** : toutes les notions, leurs liens, les ponts entre deux cours, et la raison de chaque état. Une seule bonne réponse ne suffit jamais à conclure.
* **Préparer un contrôle** : sept assistants se passent le travail, disent ce qu'ils ont trouvé et ce dont ils doutent, puis donnent un plan jour par jour.
* **Français, anglais, espagnol, arabe** (de droite à gauche), sans internet. L'interface change, pas les cours.
* **Tes créations** : l'historique du Studio, pour rouvrir, refaire, renommer, supprimer et annuler.
* **Cours supprimés** : récupérables en entier pendant 30 jours.
* **Le calcul, pas à pas** : une formule se construit une opération à la fois.
* **Envoyer un cours à un camarade** : un fichier sans résultats, sans notes et sans information personnelle repérée ([étude](COMMUNITY_STUDY.md)).

**Corrigé**
* « Envoyer le cahier modifiable » joignait aussi les réglages, le niveau et les notions marquées de l'élève.
* « Nom : … » en tête d'une copie devenait une notion à apprendre.
* Dans une formule, π collé à une lettre (« 2πr ») était pris pour une valeur à régler, et le résultat était faux.
* Pendant une conversation à voix haute, un appui sur le grand bouton pouvait tomber à côté.
* Un passage ouvert depuis une réponse s'affichait parfois au mauvais endroit.
* À chaque changement d'écran, toute la page était recalculée à chaque image pour changer de teinte.

## 7.0.0, 28 décembre 2026
**Plus simple à prendre en main, et on sait toujours qui répond.** Les cours, cahiers, cartes et conversations des versions précédentes sont gardés.

**Nouveau**
* **Menu simple** pour commencer, menu complet quand on veut. « Tous les outils » réunit le reste.
* **Accueil** allégé : une seule action principale, puis ce qui est à revoir.
* **Dix visites guidées** sur les vrais écrans. Une étape n'est faite que si l'application l'a constaté. Pause, reprise, retour, « Ça coince ».
* **Connexions IA** : Ollama, LM Studio, Claude, OpenAI, OpenRouter ou un autre service, avec sa propre clé. Pour chacun : où il tourne, son prix, l'âge, ce qu'il sait faire, et s'il a été vérifié. Aucune n'est nécessaire.
* **Qui répond à quoi** : la plus privée et la moins chère des IA prêtes, avec la raison. Aucun changement de service sans un geste.
* **Budget** par mois, limite par jour, historique, et un interrupteur qui coupe les IA payantes.
* **Clés** oubliées à la fermeture, ou gardées chiffrées avec un code.
* **Sans internet** : contrôle de chaque fichier, page et image, avec réparation.
* **Prof réglable** : difficulté, longueur, forme, façon de corriger. Un **entraîneur** donne un exercice à la fois et suit le niveau.
* **Ce que l'application a retenu de toi** : tout se lit, se corrige et s'efface.
* **Garder et modifier** : une synthèse, une fiche, un glossaire ou une réponse devient une page de cahier.

**Corrigé**
* Écrans qui débordaient sur les petits iPhone (320 et 375 px), et bouton retour trop long avec un grand titre.
* Un mot mal écrit ou mal entendu (« chlorophyle ») désigne la bonne notion, et demander une autre leçon change vraiment de leçon.
* La clé d'une IA pouvait rester lisible dans le stockage du navigateur.
* Aide et page d'un cours allégées de moitié et d'un tiers.

## 6.0.0, 28 décembre 2026
**L'application enseigne, parle et écoute.** Tout marche sans internet et sans rien payer. La voix et l'écoute s'installent une seule fois, si l'élève le veut.

**Nouveau**
* **Leçon guidée** : le prof situe l'élève, vérifie les bases, explique par morceaux, fait redire, comprend l'erreur, explique autrement, exerce, puis dit quand revoir.
* **Trois rôles de plus**, neuf en tout : le Vulgarisateur traque les mots compliqués, l'Expert exige la précision, le Débatteur défend des idées fausses à démonter.
* **Learning Studio** : douze choses à créer depuis un cours, au même endroit.
* **Discuter avec ses sources** : un numéro après chaque phrase ouvre le passage exact. Ce qui n'est pas dans les documents est dit. On choisit les documents à utiliser.
* **Voix naturelle** : dix voix (Supertonic 3), 123 Mo, vitesse réglable.
* **Podcasts** : dialogue, récit, interrogation ou révision express, de 3 à 15 minutes, avec des silences pour répondre. Écoute dès les premières phrases, fichier à emporter.
* **Oral avec le prof** : conversation en plein écran. Il parle, écoute, répond, et s'arrête quand on touche l'écran. On peut toujours écrire.
* **Dictée et transcription** (Kroko, 54 Mo) : un enregistrement devient un cours écrit.
* **Mots douteux** : après une transcription ou une page manuscrite, les mots peu sûrs sont montrés avec une proposition tirée du cours. Rien n'est corrigé tout seul. Chaque passage d'un cours peut être modifié.
* **Parcours** : pour chaque étape, quoi, quand, pourquoi, avec quelle méthode et combien de temps.
* **IA extérieure** (facultative) : limite de réponses par jour et suivi de la dépense. Une réponse qui contredit le cours est écartée.

**Corrigé**
* **Un trait de stylet pouvait être perdu** si l'application était fermée brutalement, puis rouverte et masquée pendant son démarrage. Présent depuis les premières versions du cahier. 280 fermetures brutales d'essai sans perte après correction.
* Le bouton « Arrêter » d'un téléchargement ne répondait pas toujours.
* Un podcast pouvait dépasser la durée demandée.
* Un fichier audio n'est plus refusé comme cours.
* La dictée s'arrête quand on quitte l'écran ou l'application : le micro ne reste plus ouvert.

## 5.0.0, 28 décembre 2026
**Toute l'application passe au style d'iOS 26.** Barres et menus en verre qui flottent, contenu calme dessous, grands titres, boutons en capsule, listes groupées. Règles et sources dans DESIGN_SYSTEM.md.

* **Téléphone** : barre d'onglets flottante dont la pastille glisse, recherche dans un rond à part, fenêtres qui montent du bas.
* **iPad et ordinateur** : menu en verre détaché du bord, une couleur par espace.
* **Cahier** : la feuille prend tout l'écran, les outils flottent en îlots. Au téléphone, annuler, pages et outils sont sous le pouce.
* **Lisibilité** : réglage « Réduire la transparence », et les réglages de contraste et de taille de texte de l'appareil sont suivis. Nouvelle réponse dans l'aide : « Je lis mal les barres transparentes ».
* **Agenda du mois** : les jours des autres mois et les tâches faites sont plus lisibles, et un lecteur d'écran annonce le nom des tâches.
* Nouvelle icône, 36 nouvelles images dans l'aide. L'écriture d'école de la date est retirée.
* Aucune donnée ne change : cours, cahiers et réglages restent en place.

## 4.1.0, 28 décembre 2026
**L'écriture attachée se lit.** Un deuxième lecteur, fait pour les lignes d'écriture (PP-OCRv5, alphabet latin), est maintenant dans l'application. Rien n'est envoyé, et il marche sans internet.

* **Cahiers** : chaque trait est rangé dans sa ligne, même si la main monte ou descend ; les soulignements, cadres et dessins sont laissés de côté. Sur 28 pages d'essai : 3,0 % de lettres fausses. L'ancien lecteur en laissait 22,4 % sur les 16 premières.
* **Photos et scans** : l'encre est séparée du papier, des carreaux et des ombres. L'ancien lecteur passe d'abord, le nouveau prend la suite s'il doute, et le plus sûr des deux est gardé.
* Après l'ajout d'une photo manuscrite, l'application le dit et invite à relire.
* Poids : la version web passe de 13,4 à 19,1 Mo, le fichier unique de 11,4 à 19 Mo. Première lecture en 2 secondes, puis moins d'une par page.

## 4.0.0, 28 décembre 2026
**Refonte de tous les écrans.** L'application est maintenant un classeur à intercalaires : sept espaces, une couleur chacun, la même place partout. Menu en bas sur téléphone, intercalaires sur iPad et ordinateur, thème sombre en tableau noir. Règles dans DESIGN_SYSTEM.md.

**Nouveau**
* Premier lancement en deux questions, puis un point de départ : premier cahier, premier cours ou visite.
* **Aide et guides** : 19 guides pas à pas avec de vraies captures de l'application (iPad et téléphone), neuf pannes expliquées, et « Vérifier que tout va bien » qui contrôle l'appareil.
* **Le prof a six rôles** : professeur, tuteur, examinateur, coach de mémorisation, correcteur, créateur d'exercices. Chacun agit autrement et garde sa conversation. Le tuteur ne donne jamais la réponse d'emblée ; l'examinateur note à la fin.
* **Réviser ces notes** : un cahier devient des cartes, des exercices, une fiche, un résumé, des titres de page ou un cours. Les pages d'origine ne changent jamais, et ce qui est fabriqué est rangé à part.
* **Emploi du temps** à la semaine, semaines A et B, import d'un calendrier d'école (.ics).
* **Frises** à remettre en ordre, **formules** à manipuler avec des curseurs, **deviner avant de lire**, exemple d'abord pour une notion nouvelle et complexe, ponts entre matières.
* Recherche unique : cahiers, cours, cartes, devoirs, réglages et guides.
* Réglages en six pages, IA gratuite en trois étapes avec téléchargement direct.

**Corrigé**
* Certains messages d'erreur utiles étaient remplacés par une phrase générale, et un échec du modèle d'IA montrait un texte technique.
* Un cahier ne prenait pas toute la largeur de l'écran.
* Une adresse d'écran inconnue ouvrait l'accueil sans indiquer où l'on est.
* Les deux-points et points d'interrogation ne passent plus seuls à la ligne.

## 3.2.1, 28 décembre 2026
**Corrigé** : un fichier refusé affichait son nom avec un message technique en anglais (« Invalid PDF structure »), puis « Analyser le cours » demandait d'ajouter un fichier. Constaté avec deux « PDF » téléchargés depuis un site scolaire, qui contenaient en réalité la page d'erreur du site.
* Chaque fichier montre un état : lu, en cours de lecture, ou pas lu avec la raison et ce qu'il faut faire. « Analyser le cours » ramène au fichier refusé.
* Le contenu décide du type, plus le nom : un document Word nommé « .pdf » ou un PDF sans extension sont lus. Une page d'erreur enregistrée à la place d'un cours est reconnue et citée.
* Nouveaux formats : LibreOffice (.odt, .odp), .rtf, page web enregistrée. Les anciens textes Windows gardent leurs accents.
* Une page de PDF qui n'est qu'une illustration ne fait plus douter de tout le texte ; une page qui ne se lit pas ne fait plus perdre les autres.
* Même clarté pour les PDF importés dans un cahier, un schéma, une annale ou le prof.

## 3.2.0, 28 décembre 2026
**Nouveau**
* Schémas à légender : une image, une photo, une page de PDF ou de cahier devient un schéma à trous. Les légendes imprimées sont repérées et cachées ; on montre l'endroit ou on écrit le nom, et chaque légende revient au bon moment.
* Annales et QCM : un sujet collé, en PDF ou en photo devient une épreuve notée. Les corrigés écrits dans le sujet sont lus. Une réponse absente est demandée, jamais inventée.
* Dossiers progressifs : les questions s'ouvrent une par une, sans retour en arrière. « Refaire mes erreurs » après chaque épreuve.
* Questions « où est… ? » sur un schéma dans les examens.
* L'application explique comment l'installer sur l'appareil utilisé, et affiche « Prête sans wifi » seulement quand sa copie est vraiment là.

Défauts trouvés et corrigés :
* **dans l'agenda, une tâche créée par le formulaire (« Ajouter ce jour ») effaçait la précédente créée de la même façon, et ne pouvait être ni cochée ni supprimée** (3.0 et 3.1). La dernière tâche ainsi rangée est réparée à l'ouverture ; celles déjà effacées ne peuvent pas être retrouvées. La phrase rapide n'était pas touchée ;
* **le prof pouvait ne plus répondre jusqu'au redémarrage** si on quittait son écran juste après avoir demandé de l'aide sur une notion ;
* une réponse lente du prof arrivait dans la mauvaise conversation si on changeait de cours entre-temps, et un message envoyé pendant ce temps était perdu ;
* quitter un cahier pendant qu'une image était lue ailleurs bloquait la fenêtre de lecture pour toujours. Un lecteur qui ne répond plus est maintenant arrêté au bout de 90 secondes, avec un message ;
* quitter un cahier pendant la préparation d'un schéma faisait une erreur ;
* un guillemet pouvait se retrouver seul au bord d'une ligne.

## 3.1.0, 28 décembre 2026
**Nouveau** : un paragraphe tapé pendant un enregistrement est relié au son, comme un trait ; un clic dessus pendant la réécoute ramène à ce moment du cours.

**Amélioré** : jours de repos regroupés dans les révisions prévues, méthodes jamais mesurées repliées dans Progrès, raccourci ⌘ K affiché sur Mac et iPad, la touche Entrée envoie le message au prof sur tous les appareils.

Défauts trouvés et corrigés :
* sur iPhone et iPad, le clavier à l'écran cachait la barre d'outils et la ligne en cours (reproduit en simulation) ;
* le zoom d'une page était perdu quand le clavier s'ouvrait ;
* « Annuler » et « Rétablir » restaient éteints sur les pages au clavier.

## 3.0.0, 28 décembre 2026
**Nouveau** : cahiers au stylet et au clavier, PDF annotés, lecture de l'écriture, cours enregistré lié aux notes, agenda, minuteur, accueil personnalisable, recherche partout, prof à partir d'une photo, d'un PDF ou d'une page, choix de l'IA, mise à jour annoncée.

**Amélioré** : nouveau dessin clair et sombre, mises en page propres à l'iPad, au téléphone et à l'ordinateur, sauvegarde complète en un fichier, navigation regroupée.

**Données** : les cours, cartes et résultats de la version 1 sont repris au premier lancement, et une copie intacte de l'ancien format est gardée.

Défauts trouvés et corrigés :
* deux fenêtres ouvertes effaçaient le travail l'une de l'autre ;
* fermer juste après une action perdait cette action, une fois sur deux avec un long cours ;
* une page supprimée, ou jetée puis fusionnée, revenait ou se dédoublait ;
* une page mise à la corbeille perdait ses images au nettoyage, et la sauvegarde oubliait la corbeille et les images des cartes ;
* une image apportée par une sauvegarde restait « absente » jusqu'au redémarrage ;
* ouvrir deux fois la même sauvegarde créait des doubles ;
* « Lire mon écriture » échouait toujours ;
* une fenêtre ouverte juste après un message d'attente se fermait seule ;
* une lettre grecque rendait un paragraphe introuvable dans le PDF exporté ;
* une matière précédée d'une apostrophe (« d'anatomie ») n'était pas reconnue ;
* les erreurs de stockage étaient tues, ou montrées en anglais ;
* un toucher sur la barre d'outils pendant la fermeture d'une page faisait une erreur.

## 1.0.0, 28 décembre 2026
Première version : import et analyse, dix compétences, sélecteur, FSRS-6, séances, examens, exercices, prof, IA locale, audio, vidéo, planning, progrès, sauvegarde, version installable.
