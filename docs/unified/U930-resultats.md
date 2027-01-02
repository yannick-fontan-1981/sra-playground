# U930b · Un porteur compté en surplus peut déjà tenir un accès

[Prévision](U930-protocole.md) · [Gel U930a](https://github.com/yannick-fontan-1981/sra-playground/commit/b55d0b6611a93107387ffd42b86377b23bfdfc6f) · [600 épisodes, décisions et coûts](evidence/U930b-stock.json.gz) · [Vérificateur](../../scripts/unified/relational/stock-results.mjs) · [Analyse des rôles](../../scripts/unified/relational/stock-effects.mjs) · [U924b](U924-resultats.md) · [Suivi](U932-suivi.md)

**La prévision principale est en défaut.** Dans les 48 mondes construits à loi de dépôt ordinaire, le calcul de réservation de K+ conserve 40 réussites avec ou sans droit d’influer sur le classement. Il allonge cinq parcours de quatre gestes. En retirant la règle qui reporte le calcul en présence d’un surplus, le résultat passe de 40 à 42, sans perte. Ces deux succès concernent deux configurations voisines de la même famille. Le cas de loi contraire expose une lacune de révision. L’analyse de la cause des deux gains intervient après le test. Tout nouveau critère doit être éprouvé sur un autre tirage.

## Contrôle prospectif en C isolé

Le tirage à partir du SHA de U930a suit le gel des hypothèses et du code. Les douze jumeaux à loi contraire sont groupés avec leur apparence d’origine et rapportés séparément. La chambre, les 71 clauses et le barème sont ceux de K+ U924 pour live. Aucune démonstration, carte, méthode, mémoire ou indication de loi fournie en jeu. La mécanique, le rendu et les opérateurs disponibles délimitent une famille de conception connue. Les états internes de la scène servent uniquement à l’examinateur après émission. Aucune observation, compétence acquise ni commande n’est exportée vers les parties natives.

**11 478 commandes contrôlées**, aucune reprise technique. Les 600 processus ont été créés de nouveau. Chaque quittance est rapprochée du tirage, du paramétrage, de la preuve scellée avant réception et de la transition rejouée, y compris les abstentions facturées. Le second parcours à froid de live reproduit toutes les traces décisionnelles. Le maximum observé est de 18 branches pour un plafond de 32. Les 56 gestes constituent une limite par épisode. La durée concurrente de la série à deux travailleurs est de 402,3 secondes.

| Condition | Réussites /48 | Gestes | Développements | Transitions | Recherches | Appels au prix additionnel | CPU lecteur, s |
|---|---:|---:|---:|---:|---:|---:|---:|
| K+ live | 40 | 942 | 167 862 | 2 117 741 | 112 | 38 911 | 79,037 |
| Calcul sans autorité quiet | 40 | 922 | 168 039 | 2 099 481 | 112 | 39 810 | 79,379 |
| Pénurie seule risk | 40 | 922 | 167 998 | 2 099 265 | 112 | 39 758 | 78,755 |
| Proximité seule near | 40 | 942 | 168 037 | 2 118 633 | 112 | 39 103 | 78,723 |
| Surplus examiné sans autorité inspect | 40 | 942 | 129 544 | 2 135 227 | 112 | 119 463 | 75,127 |
| Report retiré eager | 42 | 968 | 92 674 | 1 689 625 | 108 | 42 817 | 74,987 |
| Évaluation antérieure muette older | 40 | 942 | 167 862 | 2 117 741 | 112 | 38 911 | 78,425 |
| Calcul direct | 40 | 942 | 167 862 | 2 117 741 | 112 | 38 911 | 79,878 |
| Cours vide | 40 | 922 | 182 215 | 2 054 684 | 112 | 0 | 77,977 |
| Nouvelle instance | 40 | 942 | 167 862 | 2 117 741 | 112 | 38 911 | 79,586 |

Le compteur de prix peut revoir un état. Il ne mesure pas un nombre de concepts ou de remplaçants. Le CPU est celui des processus lecteurs, sensible au lancement et à la concurrence. Les 2 117 741 transitions de live comprennent 1 893 409 jusqu’à la proposition et 224 332 ensuite, engagement et réception compris. 23 enquêtes, 111 sondes et 2 673 tests. Sur ce passage le p95 du calcul dans le lecteur par tour est de 121,9 ms et le pic du processus de 264 012 Kio. Les prix des essais abandonnés restent dans les totaux.

## Décomposer l’effet

- **Déviation.** Douze réussites sur douze pour toutes les conditions. Même constat quand la commande latérale est éloignée de l’axe nécessaire.
- **Deux ruptures de terrain.** Douze réussites sur douze. Dans cinq cas sans surplus, le retrait du prix passe de 38, 35, 36, 36 et 38 gestes à 34, 31, 32, 32 et 34. Le premier plan change au tour 1, le premier geste différent arrive entre 5 et 7. La proximité seule restitue les cinq détours. La pénurie seule restitue les commandes de quiet. Pour live contre quiet, la facture de recherche peut diverger dès le premier plan car un classement différent modifie les états développés. L’intervention coûte le même calcul sur les états communs. L’interaction live − risk − near + quiet donne zéro réussite et zéro geste, −134 développements et −676 transitions. Il n’y a aucun cas individuel d’interaction en réussite.
- **Deux destinataires avec maintien d’un accès.** La suppression du report en cas de surplus permet 6/12 contre 4/12 dans toutes les autres conditions. La simple consultation des positions supplémentaires sans autorité inspect change les dépenses sur 16 cas des 48, sans changement de commande ni de résultat. Elle ne suffit pas à lever l’obstacle. Aucune perte de réussite pour eager sur ces 48 cas, mais 26 gestes supplémentaires, dont 22 sur les deux cas enfin terminés. Les développements et transitions diminuent de 75 188 et 428 116. Ces économies sont concentrées dans les deux anciens épuisements, pas uniformes.

### Où apparaît la différence ?

Indices de tirage à partir de zéro, gestes à partir de un. Aux deux bifurcations le compte annonce **deux caisses, une lacune à combler, un surplus**. Une de ces caisses occupe déjà un déclencheur. Son statut de moyen libre mérite d’être contesté. Les deux projets sont calculés avec les mêmes commandes observées jusqu’à la première divergence.

| Entrée | Projet différent | Prix avec report retiré | Premier geste différent | Live | Eager |
|---|---:|---|---|---|---|
| 36 | 7 | 196 comparaisons de proximité, aucun déficit | 15, direction 2 remplacée par sélection en (22,13) | 22 commandes puis refus, zéro transition | 33 commandes, crédit |
| 41 | 6 | 199 comparaisons de proximité, aucun déficit | 14, direction 2 remplacée par sélection en (22,16) | 21 commandes puis refus, zéro transition | 32 commandes, crédit |

L’évaluation porte sur un besoin de positionnement, même sans pénurie arithmétique constatée. Sur le 36, l’occupant de la commande est une caisse avant le geste 7, puis un participant avant 19. Le site est vide avant 20, l’appui est apparu avant 22 et un participant occupe à nouveau la commande avant 26. Sur le 41, les mêmes événements sont observés aux gestes 6, 18, 19, 21 et 25. Le choix avec report laisse la caisse en place jusqu’à l’arrêt, sans appui réalisé. **Un maintien rigide aurait interdit la vacance intermédiaire des deux parcours gagnants.** La contribution propre de la proximité en présence de surplus demande encore un retrait ciblé. Le nombre de porteurs n’indique ni leur disponibilité ni la durée d’une obligation.

## Changement de loi et retour contradictoire

Sur les douze jumeaux où le dépôt absorbe la caisse sans créer d’appui, aucun crédit dans les dix bras. K+ exécute 206 commandes et s’abstient douze fois, pour 97 485 développements et 887 569 transitions. Sans report il en exécute 238, pour 43 238 développements et 570 381 transitions. Les 32 commandes de plus se concentrent sur les deux homologues des gains précédents. Aucune économie de gestes imputable à l’examen plus fréquent.

Dans neuf paires de live, les propositions sont identiques jusque sur l’opération qui distingue les deux lois. Une caisse disparaît, aucun support n’apparaît, chaque prévision vivante supposait son apparition. Les neuf mesures sont contredites. Dans chacune, le nombre de lois disponibles reste à un, sans révision déclarée à cet instant et sans poursuite immédiate du même projet. K effectue **110 autres gestes** après ces neuf démentis. Une nouvelle représentation de consommation reste à éprouver. Les trois autres paires ne révèlent aucune différence à live. Sans report, onze paires révèlent une différence.

La recherche indépendante plafonnée à 20 000 positions atteint une fin dans 23 mondes ordinaires et s’interrompt dans 25. Parmi les jumeaux, deux impossibilités sont certifiées et dix restent ouvertes sous ce plafond. Le rejeu d’une victoire donne bien sûr un témoin d’accessibilité même si la recherche séparée est coupée. Le dénominateur n’a jamais été filtré.

## Portée pour la distillation

**N1.** Conservation de l’enseignement U924 et épreuve d’une faiblesse en combinaison. **N2.** La proximité étend le coût de cinq parcours, son activation sans report ouvre deux succès possibles dans une autre configuration. Tester séparément un moyen déjà engagé, un site interchangeable et une obligation sans utilité. **N3.** Examiner le droit de payer une vérification lorsque le surcroît de capacité est déjà mobilisé pour une autre preuve. Aucun apprentissage durable ou transfert réflexif acquis ici. Le diagnostic inverse signale aussi un effet non représenté après dépôt. Ni activation native ni admissibilité supplémentaire pour R138.

~~~sh
node --test tests/unified/stock-scenes.test.mjs
node --max-old-space-size=3584 scripts/unified/relational/stock-effects.mjs
~~~

La seconde commande régénère le plan de tirage et les mesures depuis les quittances de [U930b](evidence/U930b-stock.json.gz). Elle ne rejoue aucun jeu natif.
