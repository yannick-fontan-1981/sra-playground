# AN97 à AN120 · Priorités, cohérences et autonomie

**140 niveaux gagnés sur 923 avec GSA autonome, contre 134 pour AN96c. Les six gains sont les six niveaux de HOLE. Aucune victoire antérieure perdue.** 44 jeux comportent une victoire et 15 sont terminés. Il reste 122 arrêts effectivement observés et 661 niveaux non atteints. Ces victoires sont nouvelles pour la variante autonome. Elles étaient accessibles à la référence historique mixte.

## Les cohérences imposent-elles réellement une question ?

**Oui pour l'examen systématique. Partiellement pour l'influence sur les choix.** L'opération P01 figure dans le catalogue. La politique qui lui donne priorité s'appuie aussi sur l'attention D06, les objectifs P02–P04, la valeur de l'information T01–T02, l'arbitrage P07 et la révision F02. Nous maintenons 443 capacités et suivons cette politique transversalement. Aucune nécessité d'ajouter une 444e opération n'a été démontrée.

| Mesure du contrôleur actif | Résultat |
|---|---:|
| Décisions ayant examiné les 28 règles avec P01 | 8 446 / 8 446 |
| Décisions avec au moins une attente déclenchée | 8 446 |
| Décisions qui garderaient une autre attente sans compter C01 | 8 190 |
| Décisions qui garderaient une attente sans compter C01, C05 et C20 | 6 529 |
| Décisions avec un geste relié à au moins une attente | 8 379 |
| Geste effectivement choisi compatible avec une attente | 3 498 |
| Décisions comportant plusieurs candidats admissibles dans cet arbitrage | 84 |
| Changements du geste initial, procédures incluses | 81 |
| Écarts avec la préférence neutre recalculée sur les mêmes observations | 5 |

Ces décomptes excluant des règles servent à apprécier la diversité des indices. Ils ne simulent pas de nouvelles parties privées de ces règles. C01 se déclenche systématiquement parce que la même couleur est observée sur plusieurs entités. Ce signal est peu discriminant. Une attente compatible avec un geste n'en est pas nécessairement la cause.

Sur les 137 jeux, les 28 règles se déclenchent au moins une fois, 26 trouvent un geste associé et 12 deviennent au moins une fois la question principale. C12, succession périodique, reste sans commande associée pour 139 occurrences. C25, relâchement d'un contrôle actif, reste sans commande associée pour 48 occurrences. Le système n'a pas toujours la possibilité de patienter ou de relâcher un contrôle. Il ne faut pas déduire de cet échec de liaison que ces actions sont impossibles dans les jeux.

## Effet sur les parties

| Variante | Crédits | Commandes | Jeux terminés |
|---|---:|---:|---:|
| AN96c rejoué | 134 | 8 387 | 14 |
| AN120c, priorité neutre | 140 | 8 453 | 15 |
| AN120c, priorité active | 140 | 8 446 | 15 |

**HOLE.** Le lecteur de scène de Logos, partagé avec SIC, fournit les exemples, les emplacements et les cibles. GSA construit une procédure de préparation puis d'application. C28 exprime le besoin d'obtenir d'abord ce qui manque. Sur 76 commandes, les tests de procédure relèvent 70 confirmations intermédiaires et six crédits. Seul L1 offre un face-à-face avec AN96c, les cinq autres gains suivent son déblocage. Le témoin neutre dispose de cette procédure et gagne lui aussi les six niveaux. La contribution individuelle du classement à ces six gains reste donc non établie.

**EVAS L2.** Première divergence au geste 15 depuis un préfixe commun. Le contrôleur privilégie une nouvelle cible de clic liée à C09. Il gagne en 70 gestes contre 77 pour la préférence neutre et pour AN96c. C'est une trajectoire alternative sur un niveau déjà gagné. Le classement apporte sept gestes d'économie et zéro victoire de plus. Une première variante complète avait perdu ce niveau. La correction a exigé un contact mesuré avec la forme avant de suivre son déplacement.

## Activation des capacités

| Statut prioritaire par identifiant | Nombre |
|---|---:|
| Calcul dans le chemin de décision | 35 |
| Prévision ou examen uniquement | 3 |
| Retour uniquement | 5 |
| Signature compatible sans appel | 55 |
| Sans appel ni compatibilité observée | 345 |

**43 sur 443** contre 16. Les 21 anciennes étiquettes sans invocation ont toutes donné lieu à un appel réel au moins une fois. Cela ne certifie pas chaque mention historique ni l'utilité causale de chaque appel. Les six autres nouveaux identifiants sont A05, D06, P01, P02, P07 et T01. Au total, 61 175 appels avant action et 21 984 après retour. L'instrumentation séparée des modules partagés voit 34 fonctions de 8 modules sur 57. Les contrats R04, P04, P08, Q04, R02, P02, S03 et P03 apparaissent chacun dans un seul jeu. Leur transfert à d'autres familles reste à démontrer.

Le contrôle des prévisions visuelles relève 3 067 réponses correctes sur 3 384 occasions non terminales. Il mesure le changement de l'image. Le succès précis de chaque attente sémantique, sa persistance par objet et l'invention de nouvelles formes de raisonnement restent partiels. Sur les 122 arrêts, 60 sont purement exploratoires, 25 reviennent à l'exploration et 37 présentent une réfutation.

## Vérification

| Campagne | Tâches de jeu | Temps mural | Pic | Secondes cumulées de tâches de jeu |
|---|---:|---:|---:|---:|
| [AN120, exclue après quatre échecs](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50804269360) | 72 | 311 s | 20 | 4 443 |
| [AN120b, 139 crédits](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50805047280) | 72 | 299 s | 20 | 4 585 |
| [AN120c, 140 crédits](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50805850811) | 72 | 299 s | 20 | 4 500 |

Chaque variante comporte 24 lots équilibrés, un travailleur par lot, parcours chronologique depuis L1. Les témoins sont recalculés sur le même SHA, avec contrôle des graines, budgets, groupes et empreintes. Le témoin AN96c a reproduit ses trajectoires archivées. Sur la période de la première à la dernière campagne, 14 min 24 s de temps mural, 20 lots de jeu simultanés au maximum et 13 528 secondes cumulées, en comptant aussi les tâches de la campagne écartée. Les campagnes se chevauchent en partie.

[Code mesuré](https://github.com/yannick-fontan-1981/sra-playground/commit/0cbc2ae5ab616bbf97c0fc794a78abbe886cf875). Les 75 tests, TypeScript et le contrôle de continuité sur 35 journaux historiques réussissent. Les contrôles locaux ont rejoué les 2 159 commandes des trois variantes sur HOLE, EVAS, THER, DIM2, REWI et WEAV. Ces contrôles portent sur le banc natif et ses crédits. Aucune décision SIC, aucune fusion sur main, aucun déploiement. Conclusions limitées au panel utilisé pour corriger le moteur.

[Journal des lots et commandes de reprise](AN120-LOTS.md) · [137 jeux](AN120c-games.csv) · [923 niveaux](AN120c-levels.csv) · [443 capacités](AN120c-capabilities.csv) · [28 cohérences](AN120c-coherences.csv) · [Attention par jeu](AN120c-attention.csv) · [Impact par contrat](AN120c-impact.json)

## Prochaine priorité

> Reprendre sur feat/gsa-world-models après AN120c. Lire AGENTS.md et AN120-LOTS.md, reproduire AN120c avec an96-verify.mjs. Partir des 60 arrêts purement exploratoires. Construire des expériences qui séparent deux modèles du but et des prédictions vérifiables pour chaque couple règle–objet. Distinguer C12 et C25 sans commande, les règles qui ne deviennent jamais prioritaires et les attentes réellement réfutées. Donner à la fréquence élevée de C01 un poids dépendant de sa valeur informative. Conserver AN120c comme témoin sur les 137 jeux, réserver des familles avant réglage, tester les retraits de capacité un par un. Aucun choix de SIC, aucune condition propre à un jeu ou à un niveau. Publier les diagnostics sur cette seule branche.
