// Les guides : une phrase d'introduction, des étapes courtes, de vraies captures de l'application (build/captures.mjs), et ce qu'on doit voir quand c'est réussi.
// { id, g: groupe, s: couleur, i: icône, t: titre, d: résumé, steps: [texte, image ?], ok, no: [[problème, réponse]], go: [libellé, écran] }
export const GROUPS = ['Démarrer', 'Écrire', 'Réviser', 'Le prof', 'S’organiser', 'Garder tes données'];
export const GUIDES = [
  { id: 'commencer', g: 0, s: 'jour', i: 'home', t: 'Faire le tour de l’application', d: 'Où se trouve quoi, en une minute', steps: [
    ['À gauche, ou en bas sur un téléphone, il y a l’essentiel : Accueil, Mes cours, Prof et Réviser. Le haut de la page prend la couleur de l’espace : tu sais toujours où tu es.', 'accueil'],
    ['Accueil te dit quoi faire maintenant. Un seul bouton coloré : ta prochaine étape.'],
    ['Les autres outils sont dans « Menu » sur un téléphone, et dans « Tous les outils » ailleurs. Tu peux y choisir un menu simple ou complet : rien n’est effacé quand tu changes.'],
    ['Tu ne trouves pas quelque chose ? Touche Rechercher (la loupe sur un téléphone) et écris un mot. Les cahiers, les cours, les devoirs et les réglages sont fouillés en même temps.', 'chercher'],
    ['Rien à enregistrer : chaque trait et chaque mot sont gardés tout seuls.']], ok: 'Tu peux passer d’un espace à l’autre et revenir à l’accueil d’un seul toucher.', go: ['Aller à l’accueil', 'accueil'] },
  { id: 'installer', g: 0, s: 'jour', i: 'share', t: 'Utiliser l’app sans wifi', d: 'La mettre sur l’écran d’accueil, une fois pour toutes', install: true, steps: [], ok: 'L’app affiche « Prête sans wifi ». Coupe le wifi et rouvre-la depuis son icône pour vérifier.', no: [['Je ne vois pas « Sur l’écran d’accueil »', 'Fais défiler le menu vers le bas. Sur iPhone et iPad, il faut utiliser Safari.'], ['L’app installée est vide', 'C’est normal : sur iPhone et iPad, elle a sa propre mémoire. Enregistre une sauvegarde dans Safari, puis ouvre-la dans l’app.'], ['Elle ne s’ouvre pas en avion', 'Ouvre-la une fois avec le wifi depuis son icône, et attends le message « Prête sans wifi ».']] },
  { id: 'appareil', g: 0, s: 'jour', i: 'copy', t: 'Continuer sur un autre appareil', d: 'Passer de l’iPad au téléphone', steps: [
    ['Sur le premier appareil, ouvre Réglages, puis Sauvegarde. Touche « Enregistrer une sauvegarde ».', 'sauvegarde'],
    ['Envoie le fichier vers l’autre appareil : AirDrop, clé USB, ou ton espace de fichiers habituel.'],
    ['Sur l’autre appareil, ouvre le même écran et touche « Ouvrir une sauvegarde ». Les nouveautés s’ajoutent, rien n’est effacé.']], ok: 'Tes cahiers apparaissent sur le second appareil.', no: [['Est-ce que ça se fait tout seul ?', 'Non. Une copie automatique demanderait de confier tes cours à un serveur. L’app ne le fait pas.']], go: ['Ouvrir Sauvegarde', 'reglages--sauvegarde'] },
  { id: 'cahier', g: 1, s: 'cahiers', i: 'notebook', t: 'Créer un cahier et écrire', d: 'Papier, couverture, pages', steps: [
    ['Dans Cahiers, touche « Nouveau cahier ». Donne un titre, choisis une couverture et un papier : grands carreaux, lignes, points ou page blanche.', 'nouveau'],
    ['Écris au stylet ou au doigt. Pour taper au clavier, choisis « Au clavier » en créant le cahier, ou ajoute une page au clavier avec le bouton « + ».', 'cahier'],
    ['Le bouton des pages, en haut à gauche, montre toutes les pages. Tire la dernière page vers le haut pour en ajouter une.']], ok: 'En haut du cahier, tu lis « enregistré ».', no: [['J’ai supprimé un cahier par erreur', 'Ouvre Cahiers, puis Corbeille. Il y reste 30 jours.']], go: ['Ouvrir Cahiers', 'cahiers'] },
  { id: 'pencil', g: 1, s: 'cahiers', i: 'stylo', t: 'Écrire avec l’Apple Pencil', d: 'Stylos, gomme, sélection, formes', steps: [
    ['Pose le stylet sur la page : il écrit tout de suite. À partir de là, le doigt sert à déplacer la page et la paume ne laisse pas de trace.', 'cahier'],
    ['Choisis un outil en haut, ou en bas sur un téléphone : stylo, plume, feutre, surligneur ou gomme. Touche une deuxième fois l’outil pour régler sa couleur et son épaisseur.'],
    ['Pour une forme bien droite, trace-la et garde le stylet posé un instant : le trait devient une ligne, un cercle ou un rectangle.'],
    ['Avec le lasso, entoure des mots pour les déplacer, changer leur couleur ou en faire une carte.']], ok: 'Ton trait suit la pointe et l’épaisseur change avec la pression.', no: [['Le doigt n’écrit plus', 'C’est voulu dès qu’un stylet est utilisé. Pour changer, touche « … » dans le cahier, puis « Écrire au doigt ou au stylet ».'], ['Le double appui sur le Pencil ne fait rien', 'Une app web n’y a pas accès sur iPad. Utilise les boutons en haut de la page.']], go: ['Ouvrir Cahiers', 'cahiers'] },
  { id: 'pdf', g: 1, s: 'cahiers', i: 'import', t: 'Importer un PDF et l’annoter', d: 'Écrire par-dessus un polycopié', steps: [
    ['Dans Cahiers, touche « PDF ou image » et choisis ton fichier. Chaque page du PDF devient une page du cahier.', 'cahiers'],
    ['Écris, surligne et pose des caches par-dessus. Le document d’origine n’est pas modifié.'],
    ['Pour le rendre ou l’imprimer, touche « … », puis « Exporter en PDF ».']], ok: 'Tu peux écrire sur la page du PDF.', no: [['« Protégé par un mot de passe »', 'Ouvre le PDF dans une autre app, enregistre-le sans mot de passe, puis réessaie.']], go: ['Ouvrir Cahiers', 'cahiers'] },
  { id: 'notes', g: 1, s: 'cahiers', i: 'cards', t: 'Changer tes notes en révisions', d: 'Fiche, cartes et exercices depuis un cahier', steps: [
    ['Ouvre le cahier et touche « Réviser ces notes ». L’app lit les pages, y compris ton écriture, sur ton appareil.', 'notes'],
    ['Relis le texte trouvé et corrige les mots mal lus : c’est lui qui sert à faire les questions.'],
    ['Choisis ce que tu veux : une fiche, des cartes ou des exercices. Ce qui vient de toi et ce qui est fabriqué sont toujours séparés.']], ok: 'Un cours apparaît dans Studio, relié à ton cahier.', no: [['Mon écriture est mal lue', 'Écris un peu plus grand, sur les lignes. Corrige le texte une fois : tes pages, elles, ne changent pas.']], go: ['Ouvrir Cahiers', 'cahiers'] },
  { id: 'son', g: 1, s: 'cahiers', i: 'mic', t: 'Enregistrer un cours', d: 'Réécouter à l’endroit exact d’une note', steps: [
    ['Dans un cahier, touche le micro, puis autorise-le. Écris pendant que le cours est enregistré.'],
    ['Touche le micro une seconde fois pour arrêter. Ensuite, touche un mot que tu as écrit : tu entends ce qui se disait à ce moment.'],
    ['Pour en faire un cours écrit : ouvre l’enregistrement, touche « … », puis « En faire un cours écrit ». L’app écoute et écrit, sans internet.'],
    ['Demande toujours l’accord de la personne qui parle.']], ok: 'Une barre d’écoute s’affiche en bas du cahier.', no: [['L’enregistrement s’est arrêté', 'Sur iPhone et iPad, il s’arrête quand tu passes à une autre app. Garde le cahier à l’écran.']], go: ['Ouvrir Cahiers', 'cahiers'] },
  { id: 'cours', g: 2, s: 'cours', i: 'book', t: 'Ajouter un cours', d: 'PDF, photo, texte ou enregistrement', steps: [
    ['Dans Studio, touche « Ajouter un cours ». Choisis un fichier, prends une photo nette, ou colle du texte.', 'ajouter'],
    ['Indique la date du contrôle si tu la connais : les révisions se calent dessus.'],
    ['Tu obtiens une fiche, un schéma, un glossaire et des cartes. Un lien ramène toujours au passage d’origine.', 'cours']], ok: 'La page du cours s’ouvre et annonce le nombre de notions trouvées.', no: [['« Aucun texte lisible »', 'La photo est floue ou trop sombre. Reprends-la bien à plat, avec de la lumière.'], ['Il manque des notions', 'L’app repère les phrases qui définissent quelque chose. Des notes très courtes donnent peu de questions : complète-les.']], go: ['Ajouter un cours', 'ajouter'] },
  { id: 'studio', g: 2, s: 'cours', i: 'texte', t: 'Tout créer à partir d’un cours', d: 'Synthèse, podcast, quiz, parcours', steps: [
    ['Ouvre un cours dans Studio. À gauche, tes documents. À droite, tout ce que l’app peut en faire.', 'studio'],
    ['Touche « Discuter avec ma source » et pose ta question. Un numéro suit chaque phrase : touche-le pour voir le passage d’origine.', 'discuter'],
    ['Ajoute d’autres documents au même cours. Décoche ceux que tu ne veux pas utiliser.'],
    ['« Parcours » te dit quoi revoir, quel jour, comment et pourquoi.']], ok: 'Chaque réponse montre d’où elle vient.', no: [['« Pas dans tes sources »', 'L’app préfère le dire plutôt que d’inventer. Ajoute un document sur ce sujet.']], go: ['Ouvrir Studio', 'cours'] },
  { id: 'podcast', g: 2, s: 'cours', i: 'ear', t: 'Écouter son cours en podcast', d: 'Un prof et un élève, ou en solo', steps: [
    ['Dans un cours, touche « Podcast ». Choisis le format et la durée visée, puis « Créer l’épisode ».', 'podcast'],
    ['Tu peux écouter le début pendant que la suite se fabrique. Il continue quand tu changes d’écran.'],
    ['Quand une question est posée, réponds à voix haute avant la suite : c’est ce qui fait retenir.']], ok: 'Le bouton « Enregistrer le fichier » apparaît.', no: [['La voix est robotique', 'Installe la voix naturelle dans Réglages, puis Voix.'], ['C’est plus court que prévu', 'L’app ne remplit pas pour remplir. Un cours court donne un épisode court.']], go: ['Ouvrir Podcasts', 'ecouter'] },
  { id: 'reviser', g: 2, s: 'reviser', i: 'play', t: 'Faire sa séance du jour', d: 'L’app choisit quoi, comment et quand', steps: [
    ['Touche « Commencer » sur l’accueil ou dans Réviser. La séance mélange ce que tu risques d’oublier et ce qui est nouveau.', 'reviser'],
    ['Réponds de mémoire, même si tu hésites. Chercher aide plus que relire.', 'seance'],
    ['Dis si tu étais sûr de toi. Une erreur dont on était sûr est reprise en priorité.'],
    ['Tu peux arrêter quand tu veux : la séance reprend où tu l’as laissée.']], ok: 'L’écran « Séance terminée » te dit ce qui est acquis et ce qui reviendra.', no: [['Pourquoi une question revient déjà ?', 'Parce qu’elle était difficile. Quand tu la réussis plusieurs jours de suite, elle s’espace.']], go: ['Ouvrir Réviser', 'reviser'] },
  { id: 'schemas', g: 2, s: 'reviser', i: 'image', t: 'Apprendre un schéma par cœur', d: 'Anatomie, géographie, sciences', steps: [
    ['Dans Réviser, ouvre « Schémas à légender », puis « Nouveau schéma ». Choisis une image : les mots imprimés sont repérés et cachés.', 'schemas'],
    ['Corrige les noms si besoin, et ajoute un point sur ce qui n’a pas de légende.'],
    ['Deux jeux : trouver l’endroit d’un nom, ou donner le nom d’un endroit.', 'schema']], ok: 'Chaque légende devient une carte qui revient au bon moment.', go: ['Ouvrir Schémas', 'schemas'] },
  { id: 'annales', g: 2, s: 'reviser', i: 'exam', t: 'S’entraîner sur des annales', d: 'QCM et dossiers progressifs', steps: [
    ['Dans Réviser, ouvre « Examens et annales », puis « Ajouter un sujet ». Colle le texte ou choisis un PDF.', 'examens'],
    ['Vérifie les bonnes réponses. Une question sans réponse connue n’est jamais posée.'],
    ['Lance l’épreuve : la correction arrive à la fin, question par question.']], ok: 'Tu vois ta note et chaque erreur expliquée.', go: ['Ouvrir Examens', 'examens'] },
  { id: 'prof', g: 3, s: 'prof', i: 'chat', t: 'Travailler avec le prof', d: 'Neuf façons de t’aider', steps: [
    ['Dans Prof, choisis ton cours, puis écris ta question. Tu peux aussi lui montrer une page de cahier avec l’appareil photo.', 'prof'],
    ['Pour une vraie leçon, touche « Fais-moi une leçon » : il te demande ce que tu sais, explique, vérifie, puis change d’explication si tu bloques.'],
    ['Pour t’entraîner, choisis « Entraîneur d’exercices » : un exercice à la fois, corrigé tout de suite, plus dur quand tu réussis. Il y a aussi un tuteur, un examinateur, un correcteur et d’autres.'],
    ['Touche « Régler le prof » pour choisir la difficulté, la longueur des réponses, et ce qui se passe quand tu te trompes.'],
    ['Sous chaque réponse, tu vois d’où elle vient : « ton cours », ou « IA, à vérifier ».']], ok: 'Le prof cite un passage de ton cours.', no: [['Il répond « pas dans ton cours »', 'Il préfère le dire plutôt que d’inventer. Ajoute un document sur ce sujet.'], ['Il croit que je ne sais pas une chose que je sais', 'Ouvre Progrès, puis « Ce que l’application a retenu de toi ». Touche « Corriger » à côté de la notion.']], go: ['Ouvrir le prof', 'prof'] },
  { id: 'oral', g: 3, s: 'prof', i: 'ear', t: 'Parler avec le prof à voix haute', d: 'Il parle, il écoute, il répond', steps: [
    ['Dans Réglages, ouvre Voix. Installe la voix naturelle, puis l’écoute. Fais-le une fois, avec le wifi.', 'voix'],
    ['Dans Prof, choisis ton cours et touche « Parler ». Le prof commence.', 'oral'],
    ['Réponds quand le bouton montre une coche. Il attend que tu aies fini. Touche le bouton pour couper le prof ou pour dire que tu as fini.'],
    ['Tu peux passer à l’écrit à tout moment avec le crayon. Tout reste dans la même conversation.']], ok: 'Tes mots s’écrivent à l’écran pendant que tu parles.', no: [['Il comprend mal un mot', 'Parle près de l’appareil, dans un endroit calme. Les noms propres et les termes rares sont les plus difficiles : écris-les.'], ['Où va ma voix ?', 'Nulle part. Elle est écoutée sur ton appareil, puis oubliée. Seul le texte reste.']], go: ['Ouvrir le prof', 'prof'] },
  { id: 'ia', g: 3, s: 'prof', i: 'bulb', t: 'Ajouter une IA gratuite', d: 'Facultatif : pour une vraie conversation', steps: [
    ['L’app marche sans IA. Avec elle, le prof reformule, donne d’autres exemples et discute. Il faut un appareil récent et 1 à 3 Go de place.'],
    ['Ouvre Connexions IA, puis « Petite IA sur l’appareil » et « Installer ». Touche « Télécharger » à côté du modèle marqué « conseillé ici ».', 'ia'],
    ['Attends la fin du téléchargement. Il se fait une seule fois, avec le wifi.'],
    ['Reviens sur le même écran et touche « Choisir le fichier ». Ensuite, plus besoin d’internet.']], ok: 'Tu lis « Active » à côté du nom du modèle.', no: [['L’app se ferme ou reste bloquée', 'Le modèle est trop gros pour l’appareil. Choisis « Léger ».'], ['C’est lent', 'Sur un téléphone, une réponse peut prendre une minute. Les réponses tirées de ton cours, elles, sont immédiates.']], go: ['Ouvrir le réglage', 'reglages--ia'] },
  { id: 'connecter', g: 3, s: 'range', i: 'plug', t: 'Relier une IA plus forte', d: 'Facultatif, et jamais nécessaire', steps: [
    ['L’app marche sans rien relier. Une IA plus forte rend la conversation plus libre, et peut coûter de l’argent.'],
    ['Ouvre Connexions IA. Les IA y sont rangées en trois groupes : sur cet appareil, sur ton ordinateur, par internet. Chaque fiche dit le prix, l’âge demandé et ce qui sort de l’appareil.', 'connexions'],
    ['Touche une IA et suis les étapes. Une IA par internet demande une clé : une personne adulte la crée sur le site du service. L’app ne te demande jamais le mot de passe d’un compte.'],
    ['Fixe une limite de dépense, puis touche « Faire un essai ». Tu peux mettre en pause ou déconnecter à tout moment.']], ok: 'Tu lis « Prête » à côté du nom de l’IA.', no: [['Mon abonnement ChatGPT ou Claude suffit ?', 'Non. Un abonnement sert dans l’application du service. Ici, il faut une clé, payée à part.'], ['Et sans wifi ?', 'Une IA par internet s’arrête. Le professeur intégré continue.'], ['Et Google Agenda, Notion ou Drive ?', 'Pas de liaison directe : il faudrait un compte et un serveur. Le calendrier s’échange par fichier, et tes documents s’ajoutent un par un.']], go: ['Ouvrir Connexions IA', 'connexions'] },
  { id: 'agenda', g: 4, s: 'agenda', i: 'plan', t: 'Noter devoirs et contrôles', d: 'Une phrase suffit', steps: [
    ['Dans Agenda, écris par exemple « contrôle de maths vendredi 10h ». La date, l’heure et la matière sont comprises.', 'agenda'],
    ['Dans Semaine, touche « + » sous un jour pour ajouter une heure de cours. Elle revient chaque semaine, ou une semaine sur deux.'],
    ['Ton école te donne un fichier de calendrier, qui finit par « .ics » ? Touche « … », puis « Importer un calendrier » : l’emploi du temps se remplit tout seul.'],
    ['Relie un contrôle à un cours : les révisions se règlent sur sa date.']], ok: 'La tâche apparaît à la bonne date.', no: [['Je ne reçois pas de rappel', 'Une app web fermée ne peut pas te prévenir sur iPhone et iPad. Touche « … », puis « Envoyer vers mon calendrier » pour avoir les alertes de l’appareil.']], go: ['Ouvrir l’agenda', 'agenda'] },
  { id: 'pomodoro', g: 4, s: 'focus', i: 'timer', t: 'Travailler avec un Pomodoro', d: 'Blocs de travail, pauses, horloge', steps: [
    ['Dans Concentration, touche « Commencer ». Après 25 minutes, une pause est proposée. Change les durées dans « Mes durées ».', 'concentration'],
    ['Quitte la page si tu veux : le minuteur te suit dans une petite pastille que tu peux déplacer.'],
    ['Pour garder l’heure visible partout, touche l’heure sur l’accueil, puis « Garder l’heure visible partout ».']], ok: 'Le temps passé s’ajoute à « Cette semaine ».', go: ['Ouvrir Concentration', 'concentration'] },
  { id: 'sauvegarder', g: 5, s: 'range', i: 'archive', t: 'Sauvegarder tes données', d: 'La seule protection si l’appareil est perdu', steps: [
    ['Ouvre Réglages, puis Sauvegarde. Un mot de passe est possible : le fichier devient illisible pour les autres.', 'sauvegarde'],
    ['Range le fichier ailleurs que sur cet appareil : une clé, un ordinateur, un espace en ligne à toi.'],
    ['Recommence de temps en temps. L’accueil te le rappelle au bout d’une semaine.']], ok: 'La date de la dernière sauvegarde s’affiche.', no: [['J’ai oublié le mot de passe', 'Personne ne peut l’ouvrir sans lui, même nous. Refais une sauvegarde depuis l’appareil d’origine.']], go: ['Ouvrir Sauvegarde', 'reglages--sauvegarde'] },
  { id: 'envoyer-cours', g: 5, s: 'range', i: 'share', t: 'Envoyer un cours à un camarade', d: 'Un fichier que tu envoies toi-même, sans compte', steps: [
    ['Ouvre le cours, touche « … », puis « Envoyer ce cours à un camarade ». Si le texte contient un nom, un téléphone ou une adresse e-mail, l’app te le montre et propose de le cacher.', 'cours'],
    ['Envoie le fichier comme tu veux : AirDrop, message, clé USB.'],
    ['Ton camarade ouvre « Ajouter un cours » et choisit le fichier. Il voit ce qu’il contient avant de l’accepter.', 'ajouter']], ok: 'Le cours apparaît chez lui, avec ses propres fiches et ses propres cartes.', no: [['Est-ce qu’il voit mes résultats ?', 'Non. Seuls partent le titre, la matière et le texte. Tes réponses, tes notes et ton agenda restent chez toi.'], ['Le cours reçu contient une erreur', 'C’est possible : il vient de quelqu’un d’autre. Compare-le avec ton cahier, puis corrige-le dans l’onglet Texte.']], go: ['Ouvrir Mes cours', 'cours'] },
  { id: 'exporter', g: 5, s: 'range', i: 'share', t: 'Exporter ou imprimer', d: 'PDF d’un cahier, fiche, calendrier', steps: [
    ['Un cahier : ouvre-le, touche « … », puis « Exporter en PDF ». Tu choisis d’imprimer ou non les lignes du papier.'],
    ['Une fiche : ouvre le cours, puis touche « Imprimer » sous la fiche. Le partage de l’appareil permet aussi d’en faire un PDF.'],
    ['L’agenda : touche « … », puis « Envoyer vers mon calendrier ».']], ok: 'Le fichier est proposé au partage ou rangé dans tes téléchargements.', go: ['Ouvrir Cahiers', 'cahiers'] },
];
// Problèmes courants : ce qui se passe, ce qui est sauf, quoi faire, ce qui dépend d'ailleurs.
export const TROUBLES = [
  { id: 'place', t: 'L’app dit qu’il n’y a plus de place', what: 'L’appareil, ou le navigateur, n’a plus d’espace pour écrire.', safe: 'Ce qui est déjà enregistré reste là.', act: ['Enregistre tout de suite une sauvegarde.', 'Vide la corbeille des cahiers et efface les enregistrements de cours inutiles.', 'Supprime une vidéo ou une app de l’appareil.'], ext: 'De la place libre sur l’appareil.' },
  { id: 'wifi', t: 'L’app ne s’ouvre pas sans wifi', what: 'Le programme n’a pas fini de se copier sur l’appareil.', safe: 'Tes cahiers sont toujours là.', act: ['Ouvre l’app une fois avec le wifi, depuis son icône.', 'Dans Menu, ouvre « Sans internet » et touche « Vérifier maintenant ».', 'Coupe le wifi et rouvre-la pour vérifier.'], ext: 'Une connexion, une seule fois.' },
  { id: 'vide', t: 'Mes cahiers ont disparu', what: 'Le plus souvent, tu es dans Safari alors que tes cahiers sont dans l’app de l’écran d’accueil, ou l’inverse. Ce sont deux mémoires séparées.', safe: 'Rien n’est effacé dans l’autre.', act: ['Ouvre l’app depuis l’autre endroit.', 'Regarde dans Cahiers, Archives et Corbeille.', 'Sinon, ouvre ta dernière sauvegarde.'], ext: 'Une sauvegarde, si l’historique du navigateur a été effacé.' },
  { id: 'micro', t: 'Le micro ne marche pas', what: 'L’appareil n’a pas donné l’autorisation, ou une autre app utilise le micro.', safe: 'Tes notes ne sont pas touchées.', act: ['Ferme les autres apps qui enregistrent ou appellent.', 'Sur iPhone et iPad : Réglages de l’appareil, Apps, Safari, Micro, puis « Demander » ou « Autoriser ».', 'Reviens dans le cahier et touche de nouveau le micro.'], ext: 'L’autorisation du micro, que toi seul peux donner.' },
  { id: 'lecture', t: 'Une photo ou mon écriture est mal lue', what: 'L’image est floue, penchée, sombre, ou les mots sont trop serrés.', safe: 'L’image d’origine est gardée.', act: ['Reprends la photo bien à plat, avec de la lumière.', 'Écris sur une ligne à la fois, sans flèches ni dessin par-dessus les mots.', 'Corrige le texte trouvé : c’est lui qui sert aux questions.', 'Pour les formules et les tableaux, vérifie chaque ligne.'], ext: '' },
  { id: 'ia', t: 'L’IA ne démarre pas', what: 'Le modèle est trop gros pour l’appareil, ou le fichier est incomplet.', safe: 'Le prof continue de répondre avec ton cours.', act: ['Ferme les autres apps, puis réessaie.', 'Choisis le modèle « Léger ».', 'Si le fichier fait moins de 400 Mo, le téléchargement a été coupé : recommence-le.'], ext: 'Une connexion pour télécharger le modèle.' },
  { id: 'lisible', t: 'Je lis mal les barres transparentes', what: 'Les barres laissent voir la page qui passe dessous, comme sur iOS 26.', safe: '', act: ['Ouvre Réglages, Affichage et voix.', 'Active « Réduire la transparence » : les barres deviennent opaques.', 'Tu peux aussi activer « Texte plus grand » au même endroit.'], ext: '' },
  { id: 'voix', t: 'La voix est robotique ou absente', what: 'La voix naturelle n’est pas encore installée : l’app utilise une voix plus simple.', safe: '', act: ['Dans l’app, ouvre Réglages, puis Voix.', 'Touche « Installer la voix » avec le wifi, et garde l’app ouverte jusqu’à la fin.', 'Écoute les dix voix et choisis la tienne.'], ext: 'Une connexion pour télécharger la voix.' },
  { id: 'lent', t: 'L’app est lente', what: 'L’IA ou la lecture d’un gros document occupe l’appareil.', safe: '', act: ['Attends la fin de la lecture en cours.', 'Arrête l’IA dans Réglages si tu ne t’en sers pas.', 'Partage un très gros cahier en deux.'], ext: '' },
  { id: 'version', t: 'Je ne vois pas une nouveauté', what: 'L’appareil garde l’ancienne version jusqu’à ce que tu acceptes la nouvelle.', safe: 'Tout est enregistré avant la mise à jour.', act: ['Ouvre l’app avec le wifi et attends une minute.', 'Touche « Nouvelle version prête » quand le bouton apparaît.', 'S’il n’apparaît pas, ferme l’app complètement et rouvre-la.'], ext: 'Une connexion.' },
];
