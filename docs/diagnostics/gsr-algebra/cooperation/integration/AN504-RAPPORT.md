# AN493–504 · Quand une horloge aide-t-elle à décider ?

**Verdict.** Sur 137 jeux au niveau 1, le modèle choisit mieux quand prévoir une évolution invisible. Les conditions apprises apportent 50 prévisions exactes de plus à horloges sélectionnées identiques. Sur 53 objectifs expérimentaux nouveaux, la planification atteint 42 cibles contre 29 en agissant immédiatement. Les horloges précédentes en atteignent également 42. Aucune victoire supplémentaire dans le banc natif. Le joueur livré demeure inchangé.

[Protocole](AN493-PLAN.md) ouvert sur `cb0ed49`. Les 102 jeux de développement et 35 de réserve sont connus des campagnes précédentes. Chaque jeu peut fournir des essais locaux aux modèles temporels. Il s’agit d’une prévision sur des séquences inédites, avec calibration. Les passages et les changements d’image sont comptés séparément.

## AN493–498 · Rôles, transformations et abstention

* [Rejeu des 878 commandes AN474](AN493.json). Le [suivi de rôles](../../../../../src/gsa/effect-binding.mjs) reconnaît 137 réponses séparables, 132 déplacements solidaires, 50 réponses à suivi partiel, 23 dérives partagées et 5 indéterminées. S’y ajoutent 11 086 immobilités, 76 pertes avec une même empreinte géométrique de couleur différente et 754 autres pertes. La coïncidence de forme et de position ne prouve pas l’identité physique. Une réponse séparable n’identifie pas nécessairement l’acteur contrôlé.
* [Sélection AN498](AN498.json). Un arbre apprend hors famille à valider un déplacement de la nomination à froid AN486 face à l’immobilité. Il rejette tout, y compris les 2 puis 4 bonnes hypothèses sur 790 puis 778 propositions mesurables aux niveaux 1 et 5. Échec de couverture. Aucun raccordement au joueur.
* Un clic réussit le diagnostic si un pixel du voisinage 3×3 change alors qu’il reste intact sous chaque autre clic. Au N1, 23/424 clics dans 108 jeux ont cet effet. Choisir le meilleur score en partageant les égalités donne 7,67 succès espérés contre 5,92 au hasard. Au N5, 34/408 dans 103 jeux, 9 contre 8,5. Sur les 21 jeux de réserve testables du N5, 2,25 contre 2,25 au hasard et 2,67 en visant simplement un rôle. Ce critère ne couvre pas les effets distants du clic.

## AN499–501 · Invention de conditions

Le [sélecteur](../../../../../src/gsa/phase-gate.mjs) reprend les six traces AN487 de chaque jeu. Les deux répétitions ajustent les automates. Les quatre premières traces alimentent une table publique. Les deux dernières servent à examiner les désaccords sur des préfixes distincts. Le moteur énumère les conjonctions de zéro, une ou deux propriétés booléennes parmi 14, avec leurs négations, pour quatre compteurs. Chaque règle doit corriger plus d’erreurs qu’elle n’en crée sur chacune des deux traces et payer un point par condition. La table finale dispose des six traces. Les propriétés et les compteurs sont fournis. Le choix et la composition des conditions sont appris.

[Neuf horloges retenues](AN499.json), 128 replis sur la table. Six horloges sont retenues sans condition supplémentaire. Trois comportent des conditions explicites.

| Jeu | Règle reconstruite | Gain face à la même horloge sans condition |
|---|---|---:|
| DC22 | Consulter le compteur de gestes seulement si la même situation publique et la même commande ont déjà donné deux réponses binaires différentes. | +13 |
| SC25 | Même règle, apprise séparément. | +19 |
| WA30 | Utiliser la parité des occurrences de la commande si elle ne répète pas le geste précédent et si la prédiction de la boucle est identique à la phase suivante. | +18 |

Dans les deux premières règles, le temps continue de s’écouler quand la table décide. La condition porte sur la consultation du compteur.

[Règles figées](AN499.json) dans `22e3c7b` avant deux séries de 40 gestes par jeu. Le jugement binaire porte sur le changement de l’image finale, du menu, du niveau, de son compteur ou du statut. Les 10 792 actions donnent 9 290 préfixes distincts après exclusion des historiques AN487 et AN490 et des doublons. Les prévisions sont formées avant chaque réponse. Le sous-ensemble ambigu est défini après coup uniquement pour le décompte.

| [Test natif](AN501.json) | Table | AN489 avec repli actualisé | Sélection conditionnelle | Phase décalée |
|---|---:|---:|---:|---:|
| Ensemble, 9 290 | 9 083 | 9 117 | **9 213** | 8 961 |
| Ambigus, 351 | 182 | 305 | **308** | 102 |
| Après le geste 16, 6 432 | 6 282 | 6 293 | **6 358** | 6 206 |
| Réserve, 2 348 | 2 348 | 2 348 | 2 348 | 2 348 |

[Retirer les conditions](AN504.json) en conservant les neuf compteurs choisis donne 9 163 réponses exactes. Le gain de 130 face à la table se concentre sur les ambiguïtés (+126). Il reste une perte de 3 sur CD82. L’intervalle descriptif du gain par rééchantillonnage de familles est [0, 377]. Les 351 ambiguïtés appartiennent à 12 jeux de trois familles, toutes en développement. Le transfert de ces conditions à une famille nouvelle reste ouvert.

## AN502–504 · Planifier dans un état invisible

Le [planificateur](../../../../../src/gsa/phase-schedule.mjs) recherche une situation où un même geste a déjà laissé l’observation inchangée ou produit un seul autre état public. Cet autre état exact devient le but du test. Le moteur doit déclencher le geste une fois, immédiatement ou après un ou deux gestes de préparation qui doivent conserver l’observation. Il avance mentalement le compteur à chaque pas et interrompt la préparation si l’observation change. On remplace ensuite le geste final par l’autre geste au même instant pour vérifier sa contribution.

Le premier prototype reprenait une branche après avoir chargé l’autre dans le même interpréteur. Les résultats de ce prototype ont été écartés. Le banc corrigé reconstruit chaque origine séparément et vérifie son empreinte. Sur [64 essais exploratoires](AN502.json), le plan réussit 48 fois contre 29 immédiatement. Quatorze branches différées avaient déjà été observées. Un second test figé dans `e09b93c` exclut les débuts déjà utilisés par ces bancs.

| [Nouveaux historiques](AN504-new.json) dans 11 jeux de deux familles | Cibles atteintes sur 53 | Succès propres à la commande | Gestes après le départ préparé |
|---|---:|---:|---:|
| Immédiat | 29 | 13 | 53 |
| Ancienne horloge | 42 | 13 | 68 |
| Conditions apprises | 42 | 13 | 68 |
| Phase décalée | 20 | 10 | 55 |

Les 42 buts réalisables dans l’horizon testé ont été atteints. Une permutation uniforme des délais au sein de chaque jeu, conservant la même distribution des coûts prévus, donne 27,6 succès en espérance. Les 13 gains sur l’action immédiate sont tous reproductibles avec l’autre commande au même instant. Le bénéfice vient de la synchronisation. Aucune causalité exclusive du geste final n’est démontrée pour ces gains. Les objectifs sont définis par des états déjà observés et restent distincts des conditions officielles de victoire.

## Effet sur le jeu

[AN503](AN503.json) rejoue les 137 départs AN491 et compare les politiques avec huit gestes au maximum, sans SIC. L’attente consomme le budget. Si le premier geste n’appartient pas aux deux commandes calibrées, le banc extrapole seulement lorsque les deux partagent une loi de temps périodique. Les ouvertures changent dans cinq jeux, KATA et SC25 avec un geste calibré, CN04, G50T et M0R0 par extrapolation. Dans ces cinq cas, un seul pas de préparation est choisi. Le témoin, la planification conditionnelle et le déphasage franchissent les mêmes quatre premiers niveaux, COMB, GRAV, ONDE et REGN, en 1 074 gestes par politique au total. Aucun gain ni perte de niveau.

## Reprise

Depuis ce répertoire sous Node 24, sans option d’écriture, les commandes vérifient les reçus. Les rejouages retrouvent les compteurs et les 373 tests du répertoire passent.

```text
node an493.mjs
node an498.mjs
node an499.mjs
node an501.mjs
node an502.mjs
node an502.mjs --fresh
node an503.mjs
node an504.mjs
node --test --test-concurrency=2 "*.test.mjs"
```

> Reprendre feat/gsa-world-models après vérification des AGENTS.md et de la tête distante. Lire AN504-RAPPORT.md. AN505–507, isoler les effets contrôlables en soustrayant l’évolution commune aux gestes au même instant. AN508–510, découvrir les fenêtres où changer de geste modifie réellement un effet et viser aussi les effets distants des clics. AN511–513, transformer ces différences en préconditions de sous-buts liés au compteur officiel. AN514–516, comparer les plans à des délais permutés et à l’exploration simple sur les 137 jeux en comptant toutes les sondes. Chercher d’autres familles avec ambiguïtés. Sans code par jeu, décision SIC, fusion sur main ou déploiement.
