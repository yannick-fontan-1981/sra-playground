# AC9c · Quand le modèle trouve une combinaison qu’il n’avait pas envisagée

**Sur dix départs de développement, le lecteur autonome obtient 30 niveaux sur 80 en 1 429 gestes.** Le proposant habituel en obtient 29 en 1 352 gestes. La version précédente du lecteur en obtenait 26. Les trois méthodes terminent les mêmes deux jeux. L’avance d’un niveau sur le proposant habituel est entièrement sur SS09. Il n’y a ni nouvelle admission ni gain indépendant.

Le témoin de calcul direct auquel on donne les mêmes méthodes retrouve les **1 429 décisions**, avec les mêmes hypothèses et révisions. L’atlas a permis de construire et de tester un raisonnement. Les observations disponibles ne démontrent pas qu’il faille interroger un atlas pour l’exécuter. **Maintien en expérimentation isolée.**

[Politique gelée](https://github.com/yannick-fontan-1981/sra-playground/tree/91f400a250f00204866f843f81dcdc8cbda2605d) · [Protocole et reproduction](AC9c-protocole.md) · [Deux diagnostics](AC9c-diagnostics.json.gz) · [Huit autres départs](AC9c-transfer.json.gz) · [Temps alternés](AC9c-temps.json).

## Du modèle à une décision nouvelle

**SS08, geste 26.** Le modèle construit deux participants et suppose un but d’occupation. Des emplacements deviennent accessibles si l’on rétablit un appui. Il reste cinq hypothèses de mouvement pour chacun des deux participants. Les essayer au même rang représente les cinq possibilités de chaque côté. Le modèle compare la table des essais prévus au produit de ses deux projections et trouve **vingt couples absents sur vingt-cinq**. Aucune commande n’a été dépensée pour ce constat. Les couples manquants étaient ignorés, leur impossibilité n’a pas été établie.

L’attribution de deux mécanismes différents fait apparaître un trajet de 34 gestes. Le modèle sélectionne l’autre participant. En retirant la recherche d’une attribution distincte, il essaie la direction 1 pour séparer les hypothèses. Le premier parcours finit le deuxième niveau. Le second s’arrête sans le terminer. L’écart final de trois niveaux inclut les suites devenues accessibles.

**SS08, geste 102.** Le même calcul des fonctions acquiert un autre usage. Il y a deux conditions. Une seule a des destinataires connus. Le modèle recherche une attribution qui permette d’activer l’autre. Il engage une enquête de dix gestes, puis le niveau est terminé en 56 gestes au total. Retirer uniquement cet emploi de l’attribution pour l’enquête laisse les 101 premiers gestes identiques et arrête la progression à trois niveaux. Le témoin habituel atteint également quatre niveaux, avec mémoire entre niveaux.

**SS06, première occasion.** L’ajout d’une hypothèse peut coûter trop cher. Sans réserve pour l’enquête, la recherche ne laisse qu’une transition, le modèle s’abstient et obtient zéro. Garder une part du budget rend possible une expérience de quatre gestes. Le premier niveau est terminé. La réserve protège ici d’une régression introduite par l’élargissement du raisonnement.

### Faut-il refaire le plan après chaque découverte ?

Sur SS09, le premier retour révèle un lien vers un passage. Le modèle demande quelles conclusions doivent être reconstruites. Il retrouve deux méthodes liées. La première compare les prémisses dont chaque preuve dépend. La seconde vérifie si une voie de justification subsiste. Les 46 projections restantes concordent encore. Les lois supposées, le risque, l’échéance et le but sont vérifiés dans la nouvelle représentation. Le modèle continue en direction 1. Le retrait de l’une ou l’autre méthode le fait repartir en direction 2.

Le premier niveau se termine au geste 59 après d’autres révisions. Le témoin qui abandonne sur toute découverte ne finit pas le niveau. **Le témoin qui attend le premier désaccord immédiat réussit avec les mêmes gestes que le modèle complet.** Il économise 46 projections ici et 12 sur SS05. Le contrôle du suffixe ne s’est jamais trouvé obligé de refuser une continuation sur ces départs. Le refus d’une continuation dont la preuve est effectivement détruite est vérifié [sur des cas construits](../../../tests/knowledge/atlas/commitments.test.mjs). La nécessité du contrôle en jeu reste ouverte.

## Résultats des 21 variantes

Chaque ligne part de l’ouverture. Un nombre de gestes moindre peut simplement provenir d’un arrêt prématuré. Les résultats ci-dessous proviennent de **27 645 commandes rejouées** au total. Les désignations de jeux et les indices de gestes, comptés à partir de un dans ce rapport, sont réservés à l’examinateur.

| Départ | AC9c, niveaux / gestes | AC9b | Habituel | Habituel sans mémoire | Lois figées | Premier écart avec l’habituel |
|---|---:|---:|---:|---:|---:|---:|
| SS04 | 8 / 401 | 8 / 401 | 8 / 397 | 5 / 221 | 2 | 35 |
| SS05 | 8 / 379 | 8 / 379 | 8 / 379 | 1 / 29 | 6 | aucun |
| DIM6 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 | aucun |
| SS03 | 7 / 350 | 7 / 350 | 7 / 346 | 7 / 351 | 6 | 332 |
| SS06 | 1 / 35 | 1 / 33 | 1 / 33 | 1 / 36 | 0 | 34 |
| SS07 | 0 / 0 | 0 / 3 | 0 / 0 | 0 / 0 | 0 | aucun |
| SS08 | 4 / 159 | 1 / 27 | 4 / 155 | 1 / 25 | 2 | 67 |
| SS09 | 1 / 60 | 0 / 1 | 0 / 1 | 0 / 1 | 1 | 2 |
| SS10 | 0 / 3 | 0 / 2 | 0 / 0 | 0 / 0 | 0 | 1 |
| SS18 | 1 / 42 | 1 / 41 | 1 / 41 | 1 / 41 | 0 | 3 |
| **Ensemble** | **30 / 1 429** | **26 / 1 237** | **29 / 1 352** | **16 / 704** | **17** | **7 parcours** |

Sur les huit départs au-delà des deux diagnostics initiaux, AC9c obtient 14/64, le témoin habituel 13/64 et AC9b 10/64. Ces huit départs ont servi à identifier les deux problèmes corrigés ici. Leur statut reste celui de diagnostics.

| Variante | Niveaux | Gestes | Trajectoires modifiées par rapport à AC9c |
|---|---:|---:|---:|
| Calcul direct intégrant les mêmes idées | 30 | 1 429 | 0 |
| Nouvelle instance à chaque crédit | 30 | 1 429 | 0 |
| Dynamique d’ouverture figée | 17 | 818 | 8 |
| Abandon du trajet sur découverte | 29 | 1 373 | 1 |
| Attente d’une prévision immédiate démentie | 30 | 1 429 | 0 |
| Autorisation d’une autre preuve finale | 30 | 1 429 | 0 |
| Retrait de la portée des appuis ou de la survie des preuves, chacun séparément | 29 | 1 372 | 1 |
| Essais alignés seuls, retrait des couples manquants ou retrait de l’attribution, chacun séparément | 27 | 1 290 | 6 |
| Attribution pour le trajet complet seulement | 29 | 1 371 | 1 |
| Absence de réserve de recherche | 29 | 1 387 | 5 |
| Enquête autorisée après épuisement de la capacité de planifier | 30 | 1 434 | 3 |
| Répéter les contrôles d’accès ou les mesures identiques, séparément | 30 | 1 429 | 0 |

Les retraits se chevauchent. Le retrait d’une seule loi peut interrompre l’accès à plusieurs niveaux. Les variantes de même score peuvent suivre des raisonnements différents.

## Les connaissances effectivement mobilisées

**16 des 900 formes** ont une réponse calculée dans les preuves associées aux commandes réellement choisies ou à leur révision. Les occasions sans geste et les méthodes qui n’ont fourni aucune réponse sont exclues. Une occurrence n’établit pas un effet causal.

| Famille | Réponses calculées sur les gestes choisis |
|---|---|
| Monde, 4 formes | Occupation 2 881, accès 594, cavité 3, centre de symétrie 1 |
| Raisonnement, 8 formes | Réfutation 455, couverture 23, produit des possibilités 9, attribution distincte 9, portée de révision 2, masque 1, rôles compatibles 1, contraposition 1 |
| Mobilisation, 4 formes | Financement 1 429, priorité de mesure 4, survie des preuves 2, pire groupe restant 1 |

Les 1 437 occasions comprennent 1 429 décisions et huit abstentions finales. La scène de DIM6 est restée illisible. Sur SS03, SS09 et SS10 la recherche a atteint une limite. Sur SS06, SS07, SS08 et SS18 aucune proposition soutenue n’a été produite avec les moyens restants. Ces arrêts ne démontrent pas l’impossibilité du but.

Le modèle a réduit 51 fois les lois encore admissibles, écartant 149 hypothèses locales. Il a trouvé 11 nouveaux liens. Parmi les retours sans crédit, 1 336 prévisions uniques se confirment et neuf sont démenties. Les autres comportent plusieurs possibilités. Les 30 crédits ont été anticipés. Dans le bras où le proposant habituel décide, ses 1 352 commandes et ses preuves sont inchangées. Le modèle qui observe apprend lui aussi, avec 46 réductions des lois dont six sur des commandes différentes de sa propre proposition ou en l’absence de proposition.

## Temps, branches et décision de livraison

Les 1 173 reprises d’une preuve locale d’accès font passer le nombre de branches de consultation, retours et dernières abstentions inclus, de 7 775 à 5 446. Le retrait de cette économie conserve les gestes, les prévisions et les conclusions. Le maximum observé est de 13 branches pour une limite de 32. La recherche consomme au total 434 869 développements sur 131 recherches dont 18 approches de conditions, avec 2 884 111 transitions comptées par le débit conservateur du protocole. Une seule sonde de mouvement dédiée consomme 20 tests.

| 95ᵉ percentile en ms | Consultation seule | Hors capteurs et recherche | Hors capteurs, recherche incluse | Total |
|---|---:|---:|---:|---:|
| Modèle, 2 diagnostics | 0,49 | 2,06 | 2,36 | 11,97 |
| Modèle, 8 autres | 0,53 | 2,28 | 3,99 | 28,55 |
| Modèle, première série sur 10 départs | 0,42 | 1,74 | 1,97 | 15,49 |
| Direct, première série sur 10 départs | 0,25 | 1,50 | 1,73 | 15,05 |
| Modèle, ordre équilibré sur 10 départs | 0,53 | 2,20 | 2,50 | 19,38 |
| Direct, ordre équilibré sur 10 départs | 0,33 | 1,88 | 2,17 | 18,91 |

L’essai alterné comprend 2 874 occasions par méthode et 5 716 gestes rejoués en plus du tableau précédent. Le modèle dépasse 2 ms hors capteurs et recherche à 74 occasions contre 35 pour le direct. Sa première occasion prend 13,23 ms hors ces postes. La recherche à elle seule atteint 1 445 ms au pire. Le tas JavaScript avec trace, mesuré après collecte, varie de 21,6 à 27,9 Mo sur les deux méthodes. Ce n’est pas une estimation de leur pic mémoire.

Le vérificateur a relevé une asymétrie dans la première série. Les quatre passages par départ étaient alternés mais le direct passait en premier sur neuf départs. La [répétition avec cinq départs en premier par méthode](AC9c-alternance.json) conserve les mêmes empreintes et ajoute 5 716 gestes rejoués. Cette fois, 253 occasions dépassent la cible contre 107 pour le direct. Le premier calcul du modèle prend 17,73 ms hors capteurs et recherche. La différence de temps entre séries ne peut pas être attribuée au seul changement d’ordre sur une machine partagée.

**La cible de 2 ms au 95ᵉ percentile est dépassée dans la répétition équilibrée et les deux séries de retraits.** Les deux séries de temps et les retraits représentent 39 077 gestes rejoués. Le contrôle conserve le même hôte public, le même budget de gestes et les mêmes plafonds de recherche. L’activation et toute qualification indépendante relèvent de HID.

## Utiliser le module dans l’hôte isolé

```js
import {createLearner} from './src/gsa/knowledge/atlas/learner.mjs'
import {policy} from './scripts/knowledge/atlas/evolution.mjs'
const factory = () => createLearner(policy)
```

L’examinateur peut choisir `{...policy, direct:true}` pour le témoin, `{...policy, diverse:false, bindInquiry:false}` pour les seuls essais alignés, `{...policy, revalidate:false, keepUntilConflict:true}` pour la continuation simple et `{...policy, fixedDynamics:true}` pour les lois figées. Le lecteur ne reçoit que l’image, le menu, le budget, puis la commande et le retour publics. Les noms, ouvertures et suites comparées restent chez l’examinateur. La [vérification des rapports](../../../scripts/knowledge/atlas/verify-evolution.mjs) complète les commandes de reproduction.
