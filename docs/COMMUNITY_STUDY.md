# Travailler à plusieurs : étude et choix

Décembre 2026. La mission demandait d'étudier une dimension collective et ludique, avec des protections pour les mineurs, sans faire de Learning OS un réseau social. Ce document dit ce qui a été retenu, ce qui a été écarté, et pourquoi.

## Ce que l'on sait

| Question | Résultat | Source |
|---|---|---|
| Apprendre à plusieurs aide-t-il ? | Oui, un peu : effet moyen de 0,40 sur 71 études et 7 105 enfants de 4 à 18 ans. L'effet est net quand on leur demande de se mettre d'accord (0,61), faible sinon (0,17) | [Tenenbaum et coll., 2019](https://kclpure.kcl.ac.uk/ws/files/118571156/How_Effective_is_Peer_TENENBAUM_Publishedonline19October2019_GREEN_AAM.pdf) |
| Badges, classements, points ? | Ce sont les mécanismes le plus souvent associés à des effets négatifs dans 87 articles : aucun effet, résultats plus faibles, perte de motivation, triche | [revue de 2023](https://arxiv.org/pdf/2305.08346) |
| Que recommande l'Europe pour les mineurs ? | Comptes privés par défaut, pas d'ajout à un groupe sans accord, blocage possible, et séries de jours, accusés de lecture, lecture automatique et notifications coupés par défaut. Les petites entreprises en sont dispensées | [lignes directrices, article 28 du règlement sur les services numériques](https://digital-strategy.ec.europa.eu/en/library/commission-publishes-guidelines-protection-minors) |
| Et le consentement ? | En France, avant 15 ans, l'accord d'un parent s'ajoute à celui de l'enfant pour un service fondé sur le consentement | [CNIL](https://cnil.fr/fr/node/319) |

## Ce qui est fait dans la version 8
**Envoyer un cours à un camarade**, par un fichier que l'élève envoie lui-même.

| Protection demandée | Réponse |
|---|---|
| Confidentialité par défaut | Rien ne part seul. Il n'y a ni compte, ni profil, ni liste d'amis, ni serveur |
| Informations personnelles | Seuls partent le titre, la matière, la classe visée et le texte. Jamais les réponses, les notes, l'agenda, les cahiers, la date d'un contrôle ni le nom du fichier d'origine. Un nom d'en-tête, un téléphone ou une adresse e-mail trouvés dans le texte sont montrés et cachés, sauf si l'élève décide autrement |
| Contrôle du partage | Avant l'envoi, l'élève voit ce qui part et ce qui reste. À l'arrivée, le camarade voit le contenu et accepte ou refuse |
| Limitation des interactions risquées | Aucun message, aucun commentaire, aucune photo de profil. Un inconnu ne peut pas joindre un élève par l'application |
| Contenu reçu | Relu champ par champ, tailles bornées, aucun code possible, analyse refaite sur l'appareil. L'application rappelle que le texte vient de quelqu'un d'autre |
| Voix des autres | Un cahier qui contient un cours enregistré part sans le son, sauf choix contraire, avec un rappel : demander aux personnes que l'on entend |

**Défaut trouvé pendant cette étude, et corrigé.** Jusqu'à la 7.0, « Envoyer le cahier modifiable » joignait aussi les réglages de l'élève, son niveau, ses matières et les notions qu'il avait marquées. Un cahier envoyé n'emporte plus que lui-même (`partage.mjs`, scénario `cahier-envoye-seul`).

**Limite.** La recherche d'informations personnelles suit des règles simples : elle voit « Nom : … », un numéro, une adresse e-mail. Elle ne voit pas un prénom au milieu d'une phrase. L'application le dit et demande de relire.

## Modération et signalement
Ils n'ont pas d'objet tant qu'aucun contenu ne passe par un service à nous : il n'y a rien à modérer, et personne à qui signaler. Le jour où un espace commun existerait, ils deviendraient obligatoires **avant** l'ouverture, avec des personnes pour y répondre. C'est la raison principale de ne pas l'ouvrir aujourd'hui.

## Écarté
| Idée | Raison |
|---|---|
| Classement entre élèves, badges, points | effets négatifs les plus souvent rapportés ; culpabilise ceux qui ont le plus besoin d'aide |
| Séries de jours | déconseillées pour les mineurs, et contraires à la règle « jamais culpabiliser » |
| Bibliothèque publique de cours | droits d'auteur des professeurs et des manuels, modération, erreurs qui circulent |
| Messagerie, groupes en ligne | risque pour les mineurs, serveur, modération humaine |

## Piste suivante
Réviser à deux **sur le même appareil** : l'un interroge, l'autre répond, puis ils se mettent d'accord sur la correction avant de la voir. C'est la condition où l'effet mesuré est le plus fort, et elle ne demande ni compte ni réseau.
