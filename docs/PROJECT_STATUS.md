# État du projet

Mis à jour le 28 décembre 2026. Ce fichier dit ce qui est vrai maintenant. L'historique est dans CHANGELOG.md, les défauts dans KNOWN_ISSUES.md, la suite dans NEXT_TASKS.md.

## Où en est-on

**Version 6.0.0.** 115 modules. Les tests décrits dans TEST_REPORT.md réussissent. **Aucun essai sur un appareil réel, aucun élève.**

| Domaine | Statut | Reste à faire |
|---|---|---|
| Leçon guidée | testée | relire vingt leçons sur de vrais cours |
| Learning Studio, discussion avec les sources | testée | essais avec des élèves |
| Voix naturelle, podcasts | testée hors ligne, sur ordinateur | vitesse sur un vrai iPhone et un vrai iPad |
| Oral, dictée, transcription | testée avec des voix de synthèse | vraies voix, salle de classe, cours d'une heure |
| Mots douteux après lecture ou écoute | testée | tous les mots faux ne sont pas repérés |
| Limite et suivi de dépense d'une IA en ligne | testée avec un faux service | aucun service branché : décision de la propriétaire |
| Cahiers au stylet | testée (stylet simulé) | essai avec un vrai Apple Pencil |
| Cahiers au clavier | testée (clavier à l'écran simulé) | essai sur iPad |
| PDF : import, annotation, export | testée | |
| Lecture de l'écriture, cahiers et photos | testée (écriture attachée simulée, photos fabriquées, deux vraies pages anglaises) | vraies pages d'élèves, vrai iPad |
| Cours enregistré | testée (micro simulé, 10 s) | long enregistrement sur iPad |
| Prof sans IA, avec cours, photo, PDF ou page | testée | |
| IA locale, IA d'un serveur choisi | testée (Qwen3 0.6B, faux serveur) | modèles conseillés |
| Mémorisation, séances, examens, exercices | testée | essais avec des élèves |
| Schémas à légender | testée (image nette, photo inclinée, PDF) | légendes manuscrites ou très petites : à placer à la main |
| Annales, QCM, dossiers progressifs | testée (sujets fabriqués pour l'essai) | essai avec de vraies annales |
| Prof à neuf rôles, sans IA | testée | essais avec des élèves |
| Réviser ces notes (cartes, fiche, résumé, cours depuis un cahier) | testée au clavier et au stylet simulé | dépend de la lecture de l'écriture |
| Emploi du temps, semaines A et B, import .ics | testée (calendriers fabriqués pour l'essai) | vrai export d'un site scolaire |
| Frises, formules, deviner avant de lire | testée | essais avec des élèves |
| Premier lancement, aide illustrée, vérification de l'appareil | testée | regarder un débutant s'en servir |
| Style iOS 26 : barres en verre, clair et sombre, transparence réduite | testée (Chromium) | voir le flou et la fluidité dans Safari, sur un vrai iPhone et un vrai iPad |
| Agenda, minuteur, accueil, recherche | testée | rappels application fermée : impossible sans serveur |
| Hors ligne, mise à jour, sauvegarde, fusion | testée | |
| Synchronisation automatique | non commencée | demande un serveur |
| Accessibilité | testée automatiquement, clavier compris | essai avec VoiceOver |

## Cycles d'amélioration

| Cycle | Trois faiblesses choisies | Résultat |
|---|---|---|
| 0 | Perte de données à deux fenêtres ; pas de cahier ; pas d'organisation | corrigé, écrit, testé |
| 1 | Boutons et plantages jamais cherchés au hasard ; pas de lien entre la voix du professeur et les notes ; passage de page et zoom peu fluides | 2 plantages corrigés, enregistrement lié à l'écriture, page tirée. En route, 4 pertes de données trouvées et corrigées |
| 2 | Barre d'outils cachée par le clavier à l'écran ; son non relié au texte tapé ; écrans bavards quand ils sont vides | corrigés, plus « Annuler » éteint sur les pages au clavier. Fonctions absentes de Safari retirées une à une : l'app marche |
| 3 | Rien pour l'anatomie ni pour les annales, base des études de santé ; on ne sait pas si l'app est prête sans wifi ; le formulaire de l'agenda n'avait aucun test | schémas à légender, annales et dossiers progressifs, état hors ligne affiché. Les clics au hasard ont trouvé quatre défauts, dont deux graves (tâche effacée, prof muet) : corrigés, chacun avec son test, et une règle ajoutée : aucun objet rangé sous un mauvais identifiant |
| 4 | Design jugé dépassé et trop d'entrées au même niveau ; un débutant ne savait pas par où commencer ; le prof répondait toujours de la même façon | refonte de tous les écrans, premier lancement et aide illustrée, six rôles. Relire chaque écran en images a trouvé ce que les tests ne voyaient pas : un choix illisible en sombre, un bouton étiré, un samedi manquant |
| 5 | Style demandé : iOS 26 ; barres opaques qui mangeaient la page du cahier ; textes gris trop pâles dans l'agenda du mois | tout l'habillage refait, feuille du cahier en plein écran sous des îlots, contrastes contrôlés écran par écran |
| 6 | Le prof répondait sans enseigner ; voix robotique ; aucun endroit où tout créer depuis un cours | leçon guidée et neuf rôles, voix naturelle et oral sans internet, Learning Studio. En route, une perte de trait présente depuis la 3.0 trouvée et corrigée |

## Audit de la version 1.0.0 (avant Learning OS 3.0)

**Architecture.** 35 modules JavaScript sans cadriciel (240 Ko), construits par esbuild en un fichier unique et une version web installable. Données dans IndexedDB : un seul objet `state` et un magasin de fichiers. La pédagogie ne dépend pas de l'IA. Séparation claire entre documents, pédagogie, planning, exercices et écrans.

**Ce qui marchait et qui est conservé.** Lecture de PDF, scans, photos, Word et texte ; analyse avec provenance ; dix méthodes et leur sélecteur ; cartes FSRS-6 ; séances ; examens ; exercices ; lecture au CP ; prof appuyé sur le cours ; IA locale ; audio ; vidéo ; planning ; progrès ; sauvegarde chiffrée ; hors ligne.

| Priorité | Problème constaté | Preuve |
|---|---|---|
| 1 | **Deux onglets ouverts : perte de données.** Le dernier qui enregistre efface le travail de l'autre | reproduit : trois cours ajoutés dans deux onglets, deux gardés |
| 1 | Une écriture refusée (stockage plein) n'est signalée qu'au démarrage | lecture de `core/db.js` |
| 1 | Aucun cahier, aucune prise de notes, aucun usage du stylet | absent |
| 1 | Aucune gestion des devoirs, des dates ni du temps de concentration | absent |
| 2 | L'iPad reçoit l'écran d'ordinateur, sans mise en page propre ni réglage du stylet | capture en 1180 × 820 |
| 2 | Tout l'état est recopié à chaque réponse : 26 ms de copie et 48 ms d'écriture pour 20 000 réponses. Acceptable pour les cours, impossible pour des tracés | mesuré |
| 2 | Le prof ne connaît qu'un fournisseur d'IA, appelé directement | `ai/teacher.js` |
| 2 | Pas de recherche globale : il faut savoir où chercher | navigation |
| 2 | Aucune annonce de mise à jour de l'application installée | `pwa/sw.js` |
| 3 | Navigation à onze entrées de même niveau | `ui/app.js` |
| 3 | Lignes de code très denses, difficiles à relire | dette technique |
| 3 | Pas de test de composants ni de fermeture brutale | `tests/` |

**Risques.** Effacement du stockage par Safari si l'app n'est pas ajoutée à l'écran d'accueil ; aucun essai sur un vrai iPad ou iPhone ; dépendance à des bibliothèques d'OCR et d'IA lourdes.

**Principe de la refonte.** Aucune réécriture de la pédagogie. Une couche de cahiers séparée, enregistrée page par page. Les données existantes sont migrées, jamais recréées.
