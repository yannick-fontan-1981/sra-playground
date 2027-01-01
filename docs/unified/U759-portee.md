# U759b · Préserver une possibilité sans la confondre avec une observation

[Décision K](GSA-unification-modelisation-raisonnement-decision.md), [filiation F6](GSA-filiation-specialisation-apprentissage-continu.md). Gel `378f7a54e15bfab69e230d2dacf888e5dc738bea`. Le lecteur commun seul finit désormais **6 des 40 départs ouverts et 38 des 270 niveaux**. CAVA, déjà exposé et résolu par H, passe de quatre à six crédits. Les 39 autres trajectoires restent identiques à U757. Aucune mesure nouvelle du jury.

## Pourquoi deux corrections locales suffisent

**Portée d'une perte.** Quand le mobile quitte un lieu autrefois proposé, une offre manquante peut concerner ce seul lieu. [La règle expérimentale](../../src/gsa/knowledge/common/availability.mjs) conserve l'interdiction du lien manquant. Elle ne l'étend au reste de la classe par apparence que si d'autres preuves l'autorisent. Au niveau 5 de CAVA, le contact 12 a été observé au geste 53. Après l'avoir quitté au 54, l'absence de retour ne suffit plus à fermer le site 9. Le modèle construit la suite 10, 4, 13, 21, 29, 21, 13, 9, 17, 26. Au 55 il vise (27, 21). Le témoin sans restriction locale, après les mêmes 54 commandes et retours, ne propose rien. Le site 9 sera atteint au 62, le niveau au 64.

**Durée d'une preuve.** Les positions 25 et 32 portent la même marque. Au 77, le modèle vise 25 et prévoit les deux arrivées. Le mouvement constaté aboutit à 32 et masque la marque. [Le souvenir](../../src/gsa/knowledge/common/distributed-contact.mjs) garde la marque pour simuler la suite sous l'occupant. Il expire au départ. Il ne peut ni autoriser une arrivée immédiate sous l'occupant ni certifier le sens inverse. Le besoin porte sur les sites 13 et 2. Le modèle forme, avant le geste 78, le projet suivant.

| Commandes locales | 27 | 32 | 21 | 18 | 12 | 1 | 7 | 13 | 2 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Positions projetées | 27 | 25 | 21 | 18 | 12 | 1 | 7 | 13 | 2 |

Après (27, 49), l'agent revérifie la marque sur les pixels découverts. Le clic (41, 56) au geste 79 confirme 32 → 25. L'intervention au 81 confirme le changement d'accès prévu. Le crédit arrive au 86. Le témoin sans hypothèse sous l'occupant a reçu exactement les mêmes treize retours depuis le début de ce niveau. Sa recherche s'arrête sans projet. Les images, commandes et retours comparables sont contrôlés dans les [tests](../../tests/unified/common-scope-verdict.test.mjs).

Ce sont des règles de portée codées par nous. GSA acquiert les sites, les relations directionnelles et les changements d'accès pendant le parcours. Les numéros locaux du rapport sont attribués par la lecture des pixels et ne servent jamais à reconnaître un jeu. Aucune transmission inter-jeux.

## Comparaison appariée

Les dix départs A donnent tous 0/80 avec ce lecteur. Les niveaux et commandes ci-dessous sont donc entièrement ceux des 30 départs B sur 190 niveaux. Quatorze configurations, 560 épisodes natifs et 6 309 commandes contrôlées en rejeu.

| Ressources | CAVA | Gestes CAVA | Jeux A+B | Niveaux A+B | Gestes A+B |
|---|---:|---:|---:|---:|---:|
| U757 rejoué | 4 | 56 | 5 | 36 | 453 |
| Perte locale | 5 | 79 | 5 | 37 | 476 |
| Marque sous l'occupant | 4 | 54 | 5 | 36 | 451 |
| Ensemble | 6 | 86 | 6 | 38 | 483 |
| Sans propagation collective, marque conservée | 6 | 86 | 6 | 38 | 483 |
| Même retrait et sans inférence d'accès | 2 | 29 | 5 | 34 | 426 |
| Un seul sens | 3 | 45 | 5 | 35 | 442 |
| Sans décomposition visuelle | 2 | 35 | 5 | 34 | 432 |
| Lecture tardive | 6 | 88 | 6 | 38 | 485 |
| Direct, catalogue plat ou permutation, chacun | 6 | 86 | 6 | 38 | 483 |
| Premier projet admissible | 1 | 11 | 4 | 27 | 313 |
| Oubli | 2 | 19 | 5 | 34 | 416 |

Les crédits de CAVA arrivent après 7, 19, 36, 49, 64 et 86 commandes cumulées. L'interaction vaut +1 sur les niveaux franchis, 6 − 5 − 4 + 4. Le cinquième ouvre l'accès au sixième. Ce calcul ne prouve donc aucune synergie nécessaire sur une même décision. **Renoncer simplement à propager les pertes reproduit exactement les quarante trajectoires.** La correction de portée est utile si on maintient la généralisation de classe. Sa supériorité sur l'abandon de cette généralisation reste à éprouver. Le premier projet admissible n'est pas ce témoin simple. Il retire aussi la comparaison des projets. KD reproduit toutes les décisions et preuves à l'exception des appels de catalogue. Les dix-neuf doubles projections de position comprennent cinq déplacements distants mesurés. Les six occasions ZIPP confirment toutes l'arrivée au point visé.

## Coûts et vérification

K a ouvert 517 occasions, formulé 749 besoins et 1 721 projets, choisi 483 gestes dont 319 face à plusieurs commandes, et repris 200 suites validées. Sur les 34 abstentions initiales, 33 sans opérateur ancré et une sans différence actionnable. Huit formes de l'atlas mobilisées. Maximum 29 branches sur 32. Dix limitations de largeur, aucune rupture du plafond. 4 788 développements, 55 recherches, 850 789 opérations au compteur d'arêtes. Le total de 157 contrôles de graphe provient des 377 essais dotés de ce compteur sur 459, les affectations n'en publient pas. Les 445 retours visuels sont mesurables. Les 38 crédits restent des fins sans nouvelle image du même niveau.

Durée médiane, p95 et maximum sur les 517 décisions avec perception, en ms. K 3,88 / 9,15 / 59,63. Direct 4,02 / 9,72 / 19,10. Sans propagation 3,95 / 9,46 / 21,67. CPU de campagne incluant le banc 37,01 / 30,63 / 31,00 s respectivement. Pic cumulé d'un processus de campagne K 752 900 Kio. Quatre travailleurs, coûts de démarrage hétérogènes, aucune conclusion de vitesse. [L'archive](evidence/U759b-native.json.gz) donne A, B, A+B, mesures détaillées par étape, premières divergences et contre-témoins.

```
node --test --test-concurrency=3 tests/unified/common-*.test.mjs
node scripts/unified/scope-trials.mjs ../u-lab/U759-native model,base,local,cover,simple,bare,single,illustration,late,direct,flat,permuted,first,nohistory 4
node scripts/unified/scope-verdict.mjs ../u-lab/U759-scored.json.gz ../u-lab/U759-native
node scripts/unified/scope-verdict.mjs
node scripts/unified/destination-verdict.mjs
node --test --test-concurrency=2 tests/unified/common-scope-verdict.test.mjs tests/unified/common-hypothesis-scope.test.mjs tests/unified/common-address-proof.test.mjs tests/unified/common-distributed-contact.test.mjs
```

Node 24.22.1 sur une copie propre du gel pour les parcours. 166 tests communs au gel, puis 11 contrôles ciblés. Le [vérificateur](../../scripts/unified/scope-verdict.mjs) sans argument repart des traces publiées. Le [relais F](../../scripts/unified/scope-relay.mjs) est préenregistré pour les deux versions à 86 gestes, sans transmission de souvenirs au secours. Contrôle séparé de la prise de risque lors d'un retour conjecturé sur les lois déjà exposées de U758. Aucun changement du défaut.
