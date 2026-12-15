# RS-10M · Arriver ensemble avec un nombre variable de mobiles

[Protocole annoncé](PROTOCOLE.md) · [Avant](avant.json) · [Parcours](parcours.json) · [Retraits par décision](retraits.json) · [Traces](temoins.json.gz) · [Vérification](verify.mjs)

**SMLP passe de 59 gestes à 34 pour les six crédits en continu depuis L1.** Les 25 gestes économisés viennent du L2, qui passe de 28 à 3. Sur les cinq autres niveaux de la vue ordinaire, les images avant chaque geste et les commandes concordent avec [10G](../rs10g/README.md). Il s’agit d’une amélioration ciblée sur un jeu du catalogue. Aucun crédit supplémentaire et aucune nouvelle estimation sur les 110 autres jeux.

## Du premier contact au transfert

- Au L1 le premier lancement fournit des approches différentes. Le geste 2 ferme un passage observé. Les longueurs deviennent égales et le lancement du geste 3 obtient le crédit. **C11** permet de conserver le changement associé à l’intervention. **P08** généralise la relation entre le point commandé et le passage marqué. Le moteur conserve les deux apparences et la preuve de l’application créditée. Il abandonne l’adresse.
- Au L2, trois mobiles ont des trajets de 17, 21 et 37 pas vers un récepteur. L’ancien lecteur exigeait exactement deux mobiles pour ce type de trajet. Il avait cédé les 28 gestes à l’exploration générale. Le [lecteur](../../../../src/sic/shared-arrival.ts) demande maintenant si ces arrivées forment un but commun (**C14**), si elles ont des contributions distinctes et compatibles (**C07**) et si leur coïncidence mérite un essai (**C23**).
- **P11** exige une affectation globale des contributions puis une suite réalisable dans le budget, en gardant un geste pour lancer les mobiles. **P22** compare les dates de toutes les arrivées. Sur un réseau dépourvu d’horloge reconnue, les longueurs projettent des dates sous l’hypothèse de déplacements à même cadence. Elles ne mesurent pas les temps effectifs. Le [calcul commun](../../../../src/sic/inner-voice-joint-arrival.ts) ne reçoit ni identifiant du jeu ni position fixe.
- **C01** lie les marques actuelles à celle du passage fermé, **C24** retrace la fermeture et l’application. **C26** permet de tester une réouverture. L’effet inverse reste incertain jusqu’au premier changement [contrôlé](../../../../src/sic/arrival-passage.ts). L’emploi de la marque repose ici sur la même apparence, avec rotations et réflexions. On ne démontre pas l’équivalence de marques arbitrairement différentes.
- Gestes 4, 5 et 6 du parcours ordinaire. Le premier essai donne **17, 21, 17**. Le suivant donne **17, 17, 17** avec les mobiles à leurs positions initiales. La deuxième ouverture et le lancement forment une série de deux commandes, une seule clôture et un crédit. Une absence de changement, un second passage modifié ou un déplacement imprévu invalide le contrôle. Sur la vue miroir, le second réglage correspond à l’autre paire minimale, pour la même distance finale.

## Ce qui change la décision

| Parcours depuis L1 | Crédits | Gestes par niveau | Total | L6 compté |
|---|---:|---|---:|---:|
| Référence 10G | 6 | 3, 28, 6, 7, 6, 9 | 59 | voir [avant](avant.json) |
| Ordinaire | 6 | 3, 3, 6, 7, 6, 9 | 34 | 6,831 s |
| Miroir et palette décalée | 6 | 3, 3, 6, 7, 6, 9 | 34 | 6,742 s |
| Axes échangés et palette décalée | 6 | 3, 3, 6, 7, 6, 9 | 34 | 6,761 s |
| Rappel du passage coupé jusqu’au L2 | 2 | 3, 29 | 32 | hors essai |
| C14 retirée au transfert jusqu’au L2 | 2 | 3, 28 | 31 | hors essai |

Les deux retraits en partie concernent les deux niveaux sans horloge. Ils ont été exécutés sur le premier moteur `75e34d563`. La suite du travail a porté sur le calcul des réseaux temporisés. Les trois parcours complets sont issus de `151cfa1a6`. Le [collecteur](observer.mjs) expose les interventions. Les deux retraits changent la commande 4, un clic devient un lancement. Sans rappel, le moteur demande sa propre observation avant de céder la main. Avec C14 masquée au transfert, la famille s’abstient d’emblée.

Sur la dernière version, le [contrôle](verify.mjs) réévalue chaque proposition ordinaire en conservant les faits acquis et en retirant une seule présupposition à la fois. Une suspension rend la main au reste du moteur. Elle ne mesure pas le geste que ce dernier aurait finalement choisi.

| Retrait local | Décisions testées | Autre commande | Proposition suspendue | Même geste, autre stratégie | Inchangé |
|---|---:|---:|---:|---:|---:|
| C14 | 33 | 0 | 33 | 0 | 0 |
| C07 | 33 | 2 | 2 | 3 | 26 |
| C23 | 33 | 2 | 2 | 3 | 26 |
| C01, C24 ou C26, chacune sur les deux décisions de transfert | 2 chacune | 2 | 0 | 0 | 0 |

Les 31 ouvertures déjà visibles dans la référence se répartissent en une prise d’information et deux opérations du L1, puis 28 décisions sur les réseaux temporisés. Les deux décisions ajoutées au L2 produisent trois gestes. Pour chacune, C07, C23, C01, C24 ou C26 retirée séparément remplace le réglage par un lancement d’observation. On ne peut additionner ces effets. **Le gain de 25 gestes appartient au dispositif complet.** La supériorité sur toute règle possédant les mêmes connaissances n’est pas un préalable au remplacement d’une condition spécifique.

## Coût du raisonnement temporel

Le premier calcul des axes échangés s’est arrêté au plafond mural du L6 après 7 gestes du niveau, 5 crédits et 32 gestes cumulés. [La dernière ligne du relevé](parcours.json) conserve cet essai incomplet. Les contrôles de tickets concernent les sept autres parcours.

Pour **P22 et P24**, les [ordres de mouvement](../../../../src/sic/inner-voice-route-orders.ts) utilisent un graphe partagé pendant une seule décision. Chaque configuration reconstruit ses distances. Une lecture d’horloge peut être réemployée si l’adresse, la date tentée et les histoires possibles sont les mêmes. Le calcul conserve les 20 680 groupes d’arrivées au premier réglage du L6 ordinaire. Il passe de 11 487 à 7 consultations d’histoires. Les 24 interventions de cadence **C12** restent liées. Le temps compté du niveau passe de 31,264 à 6,831 s sur la vue ordinaire et de 31,047 à 6,742 s sur le miroir. Les douze empreintes de niveau restent identiques. Les mesures sont des observations ponctuelles sur cette machine, sous le plafond inchangé de 46 s.

## Reproduire et contester

- Depuis la racine, `node docs/diagnostics/sic-raisonnement-symbolique/rs10m/verify.mjs` contrôle 233 commandes, les sources et 35 retraits individuels de racines sur les cinq parcours terminés jusqu’au L6. Il compare aussi les commandes aux anciens tickets. La [parité](parite.mjs) contrôle 49 152 dates et 768 jugements, dont 24 accords sur des réseaux dirigés par les ordres de mouvement.
- [Contrat](../../../../scripts/sic-shared-arrival-continuity.mjs) exécuté par `npm run test:sic-continuity` en complément des 202 niveaux historiques. Il lit les tickets et réévalue le lecteur sur les observations archivées depuis L1 jusqu’au L2, sans nouvelle exécution du jeu. Il contrôle l’ordre, la confirmation du passage puis la réconciliation unique. Le contrôle des horaires ne modifie aucun seuil.
- [Contre-exemples](../../../../tests/sic-inner-voice-joint-arrival.test.ts) de deux à six contributions, commandes renommées, impasse, budget, identité ambiguë, attribution et rupture de série. Le test isolé de verbalisation utilise une paire d’images contrôlée. Les observations et les indices d’animation proviennent des tickets. La vidéo de chaque retour intermédiaire n’est pas archivée ici. La [composition des motifs](../../../../src/sic/choice-arrival-passage.ts) concerne les nouveaux choix de transfert. Elle ne mesure pas l’achèvement du Resolution Summary.
- Typage et 1 183 tests ciblés dans 210 fichiers réussis. Le dernier test de formulation ajouté ensuite passe avec les sept tests de la même suite.
