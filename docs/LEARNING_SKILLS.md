# Learning Skills

Fichier généré par `node build/docs.mjs` à partir de `src/pedagogy/skills.js`. Statut des dix compétences : implémentées et testées par `tests/unit`. Aucune n’est validée auprès de vrais élèves.

## Comment une compétence est choisie

Pour chaque notion, le sélecteur (`src/pedagogy/selector.js`) note les dix compétences : nature de la notion, solidité des études, dimension la plus faible, erreurs récentes, fatigue, date d’examen, âge, et résultats passés de cet élève avec cette compétence. Il mesure la réussite au moins un jour après, jamais celle du moment. Avec peu de mesures, la recherche domine ; avec davantage, les résultats de l’élève prennent le dessus. Une erreur répétée fait changer de méthode. La raison du choix est affichée.

## 01. Mémorisation

* **Identifiant** : `memorisation`
* **Objectif** : Retrouver une information sans aide, longtemps après.
* **Méthodes** : Active recall, Répétition espacée, Cartes, Questions progressives, Récupération sans indice
* **Activation** : Notion déjà comprise au moins une fois, ou faits, dates, vocabulaire.
* **Prérequis** : Avoir vu l’explication
* **Paramètres** : retention = 0.9, nouvellesParJour = selon le niveau
* **Indicateur de réussite** : Réussite au rappel au moins un jour après
* **Limites** : Retenir n’est pas comprendre. Chez les jeunes enfants, il faut assez d’indices pour réussir.
* **Se combine avec** : comprehension, metacognition, organisation
* **Activités** : Cartes de rappel, Page blanche
* **Adaptation** : faits 1, vocabulaire 1, concepts 0.6, procédures 0.35
* **Confiance dans les études** : 1 sur 1 (jugement prudent de conception, pas une taille d’effet)
* **Sources** : [Donoghue et Hattie, 2021. A Meta-Analysis of Ten Learning Techniques. Frontiers in Education.](https://doi.org/10.3389/feduc.2021.581216) ; [Yang, Luo, Vadillo, Yu et Shanks, 2021. Testing (quizzing) boosts classroom learning. Psychological Bulletin, 147(4).](https://scholars.hkbu.edu.hk/en/publications/testing-quizzing-boosts-classroom-learning-a-systematic-and-meta-/) ; [Cepeda et coll., 2008. Spacing effects in learning: a temporal ridgeline of optimal retention. Psychological Science.](https://pubmed.ncbi.nlm.nih.gov/19076480/) ; [Karpicke et coll., 2016. Retrieval-Based Learning in Elementary School Children. Frontiers in Psychology.](https://doi.org/10.3389/fpsyg.2016.00350)

## 02. Compréhension

* **Identifiant** : `comprehension`
* **Objectif** : Dire avec ses mots, relier et donner un exemple.
* **Méthodes** : Technique de Feynman, Pourquoi et comment, Analogies, Exemples concrets, Reformulation
* **Activation** : Notion nouvelle ou explication jugée faible.
* **Prérequis** : Texte source disponible
* **Paramètres** : longueur = 2 à 5 phrases
* **Indicateur de réussite** : Explication qui couvre les idées clés sans contresens
* **Limites** : La technique de Feynman n’a pas été testée sous ce nom : on s’appuie sur l’auto-explication.
* **Se combine avec** : memorisation, enseignement, visuel
* **Activités** : Explique avec tes mots, Pourquoi, comment
* **Adaptation** : concepts 1, procédures 0.6, faits 0.35, vocabulaire 0.1
* **Confiance dans les études** : 0.8 sur 1 (jugement prudent de conception, pas une taille d’effet)
* **Sources** : [Bisra et coll., 2018. Inducing Self-Explanation: a Meta-Analysis. Educational Psychology Review.](https://doi.org/10.1007/s10648-018-9434-x) ; [Alfieri, Nokes-Malach et Schunn, 2013. Learning Through Case Comparisons. Educational Psychologist, 48(2).](https://doi.org/10.1080/00461520.2013.775712) ; [Donoghue et Hattie, 2021. A Meta-Analysis of Ten Learning Techniques. Frontiers in Education.](https://doi.org/10.3389/feduc.2021.581216)

## 03. Examens

* **Identifiant** : `examens`
* **Objectif** : Réussir dans le format et le temps de l’épreuve.
* **Méthodes** : Simulation, QCM, Questions ouvertes, Chronomètre, Analyse des erreurs
* **Activation** : Examen proche ou notions déjà travaillées.
* **Prérequis** : Au moins quatre notions
* **Paramètres** : questions = selon le temps
* **Indicateur de réussite** : Score stable d’une simulation à l’autre
* **Limites** : Un QCM mesure surtout la reconnaissance : il faut garder des questions ouvertes.
* **Se combine avec** : memorisation, metacognition, pratique
* **Activités** : Mini-examen
* **Adaptation** : faits 0.7, concepts 0.7, procédures 0.7, vocabulaire 0.4
* **Confiance dans les études** : 0.85 sur 1 (jugement prudent de conception, pas une taille d’effet)
* **Sources** : [Yang, Luo, Vadillo, Yu et Shanks, 2021. Testing (quizzing) boosts classroom learning. Psychological Bulletin, 147(4).](https://scholars.hkbu.edu.hk/en/publications/testing-quizzing-boosts-classroom-learning-a-systematic-and-meta-/) ; [Rowland, 2014. The effect of testing versus restudy on retention. Psychological Bulletin, 140(6).](https://doi.org/10.1037/a0037559) ; [Student-directed retrieval practice is a predictor of medical licensing examination performance. PMC4673073.](https://pmc.ncbi.nlm.nih.gov/articles/PMC4673073/)

## 04. Raisonnement scientifique

* **Identifiant** : `raisonnement`
* **Objectif** : Enchaîner causes, preuves et conséquences.
* **Méthodes** : Chaînes de causes, Résolution de problèmes, Lecture de données, Comparaison de cas
* **Activation** : Notions reliées entre elles et base déjà acquise.
* **Prérequis** : Prérequis au moins en cours
* **Paramètres** : liens = 3
* **Indicateur de réussite** : Relations correctes entre notions
* **Limites** : Commencer par un problème aide surtout les plus grands ; chez les plus jeunes, expliquer d’abord.
* **Se combine avec** : visuel, pratique, comprehension
* **Activités** : Relie les notions, Pourquoi, comment
* **Adaptation** : concepts 0.85, procédures 0.75, faits 0.3, vocabulaire 0
* **Confiance dans les études** : 0.65 sur 1 (jugement prudent de conception, pas une taille d’effet)
* **Sources** : [Sinha et Kapur, 2021. When Problem Solving Followed by Instruction Works. Review of Educational Research.](https://doi.org/10.3102/00346543211019105) ; [Alfieri, Nokes-Malach et Schunn, 2013. Learning Through Case Comparisons. Educational Psychologist, 48(2).](https://doi.org/10.1080/00461520.2013.775712)

## 05. Langues

* **Identifiant** : `langues`
* **Objectif** : Comprendre et produire dans une autre langue.
* **Méthodes** : Vocabulaire espacé, Dictée, Écoute, Production de phrases
* **Activation** : Matière de langue ou vocabulaire.
* **Prérequis** : Liste de mots ou texte
* **Paramètres** : sens = dans les deux sens
* **Indicateur de réussite** : Traduction dans les deux sens au moins un jour après
* **Limites** : Les mots isolés ne suffisent pas : il faut aussi écouter, lire et parler.
* **Se combine avec** : memorisation, enseignement
* **Activités** : Cartes de rappel, Dictée
* **Adaptation** : vocabulaire 1, faits 0.1, concepts 0, procédures 0
* **Confiance dans les études** : 0.8 sur 1 (jugement prudent de conception, pas une taille d’effet)
* **Sources** : [Donoghue et Hattie, 2021. A Meta-Analysis of Ten Learning Techniques. Frontiers in Education.](https://doi.org/10.3389/feduc.2021.581216) ; [Cepeda et coll., 2008. Spacing effects in learning: a temporal ridgeline of optimal retention. Psychological Science.](https://pubmed.ncbi.nlm.nih.gov/19076480/)

## 06. Organisation

* **Identifiant** : `organisation`
* **Objectif** : Faire la bonne chose au bon moment, sans s’épuiser.
* **Méthodes** : Planification, Priorités, Séances adaptatives, Pauses, Révisions programmées
* **Activation** : Toujours active, renforcée avant un examen.
* **Prérequis** : Temps disponible connu
* **Paramètres** : pause = ajustée aux résultats
* **Indicateur de réussite** : Révisions faites à la date prévue
* **Limites** : Pomodoro n’est pas supérieur dans toutes les études : la durée reste modifiable.
* **Se combine avec** : memorisation, examens, metacognition
* **Activités** : agit sur le planning et les pauses
* **Adaptation** : faits 0.2, concepts 0.2, procédures 0.2, vocabulaire 0.2
* **Confiance dans les études** : 0.7 sur 1 (jugement prudent de conception, pas une taille d’effet)
* **Sources** : [Biwer et coll., 2023. Understanding effort regulation: Pomodoro breaks and self-regulated breaks. British Journal of Educational Psychology.](https://pubmed.ncbi.nlm.nih.gov/36859717/) ; [Self-Regulated, Pomodoro, and Flowtime Break-Taking Techniques Among Students, 2025. Behavioral Sciences.](https://pmc.ncbi.nlm.nih.gov/articles/PMC12292963/) ; [Albulescu et coll., 2022. Micro-breaks: systematic review and meta-analysis. PLoS ONE.](https://doi.org/10.1371/journal.pone.0272460) ; [Cepeda et coll., 2008. Spacing effects in learning: a temporal ridgeline of optimal retention. Psychological Science.](https://pubmed.ncbi.nlm.nih.gov/19076480/)

## 07. Apprentissage visuel

* **Identifiant** : `visuel`
* **Objectif** : Voir la structure d’un cours.
* **Méthodes** : Carte mentale, Schéma de relations, Texte et image ensemble
* **Activation** : Au moins trois notions reliées.
* **Prérequis** : Relations repérées dans le cours
* **Paramètres** : notions = 3 à 12
* **Indicateur de réussite** : Reconstruire la carte de mémoire
* **Limites** : Construire la carte aide plus que la regarder. Il n’existe pas d’élèves « visuels » à qui cela serait réservé.
* **Se combine avec** : comprehension, raisonnement
* **Activités** : Relie les notions, Page blanche
* **Adaptation** : concepts 0.75, faits 0.3, procédures 0.4, vocabulaire 0.1
* **Confiance dans les études** : 0.7 sur 1 (jugement prudent de conception, pas une taille d’effet)
* **Sources** : [Schroeder et coll., 2018. Studying and Constructing Concept Maps. Educational Psychology Review, 30.](https://doi.org/10.1007/s10648-017-9403-9) ; [Noetel et coll., 2022. Multimedia Design for Learning. Review of Educational Research, 92(3).](https://doi.org/10.3102/00346543211052329) ; [Learning Styles: Concepts and Evidence. Psychological Science in the Public Interest.](https://pubmed.ncbi.nlm.nih.gov/26162104/)

## 08. Apprentissage par la pratique

* **Identifiant** : `pratique`
* **Objectif** : Savoir faire, puis savoir choisir la méthode.
* **Méthodes** : Exemple résolu, Exemple à compléter, Exercices seuls, Mélange de types
* **Activation** : Procédure, calcul ou cas à résoudre.
* **Prérequis** : Avoir vu un exemple
* **Paramètres** : aide = retirée peu à peu
* **Indicateur de réussite** : Exercice nouveau réussi sans aide
* **Limites** : L’exemple résolu aide les débutants mais freine les plus avancés.
* **Se combine avec** : raisonnement, examens, metacognition
* **Activités** : Exercices guidés puis seuls
* **Adaptation** : procédures 1, concepts 0.35, faits 0.05, vocabulaire 0
* **Confiance dans les études** : 0.85 sur 1 (jugement prudent de conception, pas une taille d’effet)
* **Sources** : [Barbieri et coll., 2023. Worked Examples Effect on Mathematics Performance. Educational Psychology Review, 35(11).](https://doi.org/10.1007/s10648-023-09745-1) ; [Tetzlaff et coll., 2025. A meta-analysis of the expertise reversal effect. Learning and Instruction, 98.](https://doi.org/10.1016/j.learninstruc.2025.102142) ; [Rohrer et coll., 2020. A randomized controlled trial of interleaved mathematics practice.](https://www.gwern.net/doc/psychology/spaced-repetition/2019-rohrer.pdf)

## 09. Métacognition

* **Identifiant** : `metacognition`
* **Objectif** : Savoir ce que l’on sait vraiment.
* **Méthodes** : Estimation de confiance, Fausses certitudes, Bilan de séance
* **Activation** : Écart entre confiance et résultats, ou erreurs répétées.
* **Prérequis** : Quelques réponses déjà données
* **Paramètres** : confiance = 3 niveaux
* **Indicateur de réussite** : L’écart entre confiance et réussite diminue
* **Limites** : L’estimation est bruitée au début : elle demande plusieurs réponses.
* **Se combine avec** : memorisation, examens
* **Activités** : Cartes de rappel, Page blanche
* **Adaptation** : faits 0.4, concepts 0.45, procédures 0.4, vocabulaire 0.3
* **Confiance dans les études** : 0.7 sur 1 (jugement prudent de conception, pas une taille d’effet)
* **Sources** : [de Boer et coll., 2018. Long-term effects of metacognitive strategy instruction. Educational Research Review.](https://doi.org/10.1016/j.edurev.2018.03.002)

## 10. Enseignement interactif

* **Identifiant** : `enseignement`
* **Objectif** : Apprendre en dialoguant et en expliquant à quelqu’un.
* **Méthodes** : Questions socratiques, Explication à voix haute, Enseigner à autrui
* **Activation** : Notion en cours, à consolider.
* **Prérequis** : Première compréhension
* **Paramètres** : tours = 3 à 6
* **Indicateur de réussite** : Répond aux relances sans relire
* **Limites** : L’effet moyen de l’enseignement à autrui est modeste, surtout sans public réel.
* **Se combine avec** : comprehension, raisonnement
* **Activités** : Explique avec tes mots, Dialogue avec le prof
* **Adaptation** : concepts 0.8, procédures 0.5, faits 0.3, vocabulaire 0.2
* **Confiance dans les études** : 0.55 sur 1 (jugement prudent de conception, pas une taille d’effet)
* **Sources** : [Kobayashi, 2019. Learning by Preparing-to-Teach and Teaching. Japanese Psychological Research, 61.](https://doi.org/10.1111/jpr.12221) ; [Ribosa et Duran, 2022. Educational Research Review, 37, 100475.](https://doi.org/10.1016/j.edurev.2022.100475) ; [Kulik et Fletcher, 2016. Effectiveness of Intelligent Tutoring Systems. Review of Educational Research.](https://doi.org/10.3102/0034654315581420)
