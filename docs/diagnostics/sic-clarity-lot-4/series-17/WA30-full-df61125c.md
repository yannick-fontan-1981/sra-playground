# WA30 — situer la pièce, la prévision et la reprise

**3,9/5 sur les 613 gestes des neuf niveaux.** Le [rejeu de df61125c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48560920199) part de L1 et reproduit la trace, les effets, les préfixes et les budgets de F. Le [reçu](receipt.json) fixe les niveaux et les contrôles du parcours. Les [1 839 comparaisons](WA30-full-df61125c.json.gz) associent chaque phrase à sa ligne, ses faits, son texte hérité et son jugement.

| Champ | Blanc proposé | Orange maintenu |
|---|---:|---:|
| Why | 517 | 96 |
| Check | 592 | 21 |
| Observed | 6 | 607 |
| Ensemble | 1 115 | 724 |

Aucun changement du registre. Les six Observed proposés sont les tests du repère manqué en A27–28, A86–87, A548–549. Les deux extrémités du mouvement y sont distinguées du repère non couvert. Les Why et Check correspondants restent orange. Les autres retours perdent très souvent le nom du porteur, la pièce, l’orientation ou ce que la réception a changé pour la suite. La preuve d’un niveau gagné ne suffit pas à restituer le dernier dépôt.

## Parcours relu dans l’ordre

Les coordonnées ci-dessous sont données en **ligne, colonne**, à partir de 1. Un fait natif `[x,y]` donne la colonne puis la ligne à partir de zéro.

| Niveau et repères | Ce que le lecteur doit pouvoir suivre |
|---|---|
| L1 A1–6 puis A7–26 | Identifier le porteur vert par son bord blanc, la pièce devant lui et la réception. À A3 la prise reste un essai. À A4 un déplacement solidaire doit garder le même décalage. L’arrivée sur une réception ne prouve pas encore le repos après détachement. |
| L2 A27–28, A31–33, A70–82 | Le repère transféré d’un autre niveau échoue. Le bord noir observé à A31 explique la correction de A32. Après dix gestes d’autres familles, A81 reprend un modèle qui suppose une pièce tenue à quatre cases du porteur. Réserve ci-dessous. |
| L3 A86–95, A124–132, A139, A154, A161 | Suivre la bande partagée. À A88, la pièce va vers (6, 9), et la reprise serait possible depuis (6, 10). A132 conserve la position et la direction pendant que l’autre porteur agit. La limite de six tours sans changement est distincte du temps total écoulé. |
| L4 A162–174 puis A198–209 | La réponse au retrait d’A173 ne confirme pas le repos en (12, 7). La prise et le passage à l’autre porteur sont deux essais distincts. |
| L5 A210–222, A297–310 puis A322 | Laisser le passage libre, vérifier l’autre mouvement, reprendre la livraison directe. Le passage donne un lieu de dépôt, mais aucune position de prise de l’autre porteur n’est sélectionnée par ce calcul. |
| L6 A323–328, A338, A360–362 | Deux observations font apparaître une disparition et une apparition. Elles ne prouvent ni l’identité de la pièce ni le rôle du porteur. Ne proposer le contact qu’une fois ce dernier devant le porteur contrôlé. |
| L7 A379–381, A387, A394–403, A412 | L’autre porteur est à une case du contact. La première attente échoue. La seconde est la dernière autorisée. À A403, l’exemple de transport vient de A387 et concerne une autre pièce. |
| L8 A429, A451–452, A461–462, A467–468, A487, A512–516, A520–523 | Un contact attendu dans deux tours se vérifie par l’approche. Un contact dû maintenant se vérifie sur la case même. Après un écart, confronter cible et retour. La prochaine destination peut changer. Un pas peut éloigner du point de prise. |
| L9 A548–550, A557–559, A569–570, A595–596, A609–613 | Relier le contrôle demandé à l’écart précis qui change le trajet. Distinguer la pièce suivie lors de A610 des observations immédiates de A611 et A612. |

## Même action, héritage et composition

**A380, Why et Check proposés, Observed orange.** L’héritage dit « SIC can wait once more from the same position. » Le premier composé se terminait par « 2 waiting turns are at most 2 allowed turns. » La nouvelle lecture situe l’attente.

> The other carrier at row 9, column 14 is 1 cell from the contact at row 8, column 14. This turn is the last turn of 2 waiting turns. The controlled carrier stays at row 8, column 13 to check whether the other carrier reaches the contact at row 8, column 14.

`rendezvous.turn=2`, `limit=2`, `carrier=[13,8]`, `contact=[13,7]`. A379 montre le porteur encore en place. Le retour A380 explique le geste de contact A381. Tester un premier tour et un dernier tour, en conservant la même géométrie.

**A403, Why proposé.** L’héritage commence par « An earlier move showed an attached part following the controlled piece. » Le composé précédent disait « The held cargo followed the carrier. » La nouvelle phrase dit « The earlier observation showed that a held piece followed the controlled carrier. » Le champ `ownTransport` est lié à la référence de retour de A387. Les 28 réemplois au début d’une décision de déplacement ont été résolus par identité des références. Le texte ne doit pas prêter cette mesure à la nouvelle prise de A402.

**A452, Why proposé.** L’héritage indique où finit la route. La révision renseigne désormais le changement de position qui l’a motivée.

> The earlier route expected the other carrier at row 14, column 11. The return of action 451 showed the other carrier at row 12, column 11.

La première case contient le fond, la seconde l’encre 15. Le contrôle s’appuie sur `revision.expected`, `actual` et la référence de A451. Il ne déduit pas l’écart du déplacement effectué après cette décision.

**A558, Check proposé.** « Parts tracked for this route should match their projected positions and borders. » devient, pour les deux sites réellement surveillés,

> Check whether no piece occupies the site at row 4, column 13. Check whether the piece at row 8, column 13 has a dark gray border.

La prévision décrit une absence de pièce en (4, 13). Le retour montre une pièce à bord noir, avec les encres 5 au bord et 9 au centre. Le second bord, en (8, 13), est bien 4. La nouvelle raison de A559 distingue ces deux conditions. Le Check de A558 est utile précisément parce qu’il peut être contredit. Le retour composé ne suffit pas à nommer cette différence.

**A570, Why proposé.** La phrase précédente évoquait un placement contredit. Les deux valeurs de bord valent 4. Le motif enregistré est un test de repos non confirmé, situé par `revisionDetail.site=[12,3]`.

> The return of action 569 did not confirm that the piece at row 4, column 13 returned to its resting appearance.

## Limites qui maintiennent l’orange

- Les 16 Why des autres familles restent à intégrer. Les 74 Why de déplacement du passage L5 perdent l’indication du côté. `planPassage` choisit une entrée. À la différence de la bande mesurée et des secteurs, il ne sélectionne pas de cellule de réception extérieure. Une adresse reconstruite par symétrie serait injustifiée. Tester un passage à deux débouchés.
- A81. L’héritage présente la pièce comme prête au relâchement. Le nouveau texte précise « The attachment of the piece with the black border at row 10, column 5 remains unconfirmed. » Le Check distingue position et repos. Le Why laisse ouverte la raison de la réutilisation du modèle après A71–80. Vérifier la persistance du rôle à la frontière des familles avant toute affirmation d’une prise.
- A487. Les trois options courantes pour la même pièce coûtent 24, 27 et 28 commandes. La raison du retrait de l’ancienne destination manque. A521 et A523. La distance au point de prise passe de 4 à 5, et le tronçon prévu compte six gestes. Aucune cause d’obstacle n’est retenue. Les trois Why restent orange.
- A612–613. Les comptes et le témoin datent du début du trajet. Sur les 507 contrôles de bord avant action, ces deux seuls cas ne retrouvent plus ce bord au lieu antérieur. Conserver Why et Check orange jusqu’à disponibilité d’une mesure actualisée. À A215–217, le Check énumère huit réceptions et dilue l’observation principale. Les 16 autres Check refusés viennent des familles communes.

## Vérifications et note

| Passage | Différences de texte par rapport au précédent, Why / Check / Observed |
|---|---:|
| [d34b1d49](../series-07/WA30-native-review-d34b1d49.md) | Ancienne portée de 70 gestes |
| [39bb2c62](../series-14/README.md) | 193 / 0 / 0 |
| [e09ef02a](../series-15/README.md) | 178 / 39 / 0 |
| [df61125c](README.md) | 14 / 122 / 0 |

Identité vérifiée des commandes, familles, critères, textes hérités et états publics avant et après sur ces quatre passages. Pour chaque reçu, 613 lignes et leurs empreintes, 1 226 états publics et 612 jonctions ont été contrôlés. Les 70 triplets historiques sont identiques au reçu d34b1d49 avant comparaison. Les 24 décisions qui changent sur cette portée sont listées dans la matrice. La lecture regroupe les formulations récurrentes avec comparaison des variantes et examen détaillé des ruptures. Il ne s’agit pas d’une inspection visuelle manuelle de toutes les images intermédiaires.

Les 597 positions et orientations du porteur correspondent aux pixels de départ. Les 511 poses annoncées se retrouvent dans au moins une trame de retour. Les 195 décalages prévus sont conservés, les 252 continuations référencent le retour précédent. Sur 121 attentes localisées, quatre écarts observés sur ces cases conduisent à des réfutations, A36, A512, A515 et A558. Relire ensuite A37, A513, A516 et A559. L’ancienne archive d34b1d49 a également été téléchargée et son empreinte SHA-256 recalculée, `a82348d9882740c4ed0e4a63ae874450e7ee3f39dd1fde248bb1ddaab603c82a`.

[Barème](../../sic-choice-rationale-109/explainability-rubric.md). Clarté 3,5, fidélité 4, continuité 3,5, preuves 3,5 et couverture 4,8 (114/118, manquent A71, A74, A77 et A78). La moyenne arrondie vaut 3,9/5. L’ancienne note de 4,0/5 couvrait 70 actions. Le changement de périmètre empêche d’en déduire une baisse de qualité à portée égale.

Prochaine action commune — opposer le Check A558 au retour public puis à la révision A559. Répéter avec A512→513, où l’écart porte sur le bord et non sur la présence.
