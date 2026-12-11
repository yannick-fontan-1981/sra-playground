# Deux séries de relecture du lot 4

Point de départ du lot `680e12b8`, [matrices de la passe 4](../pass-4/verify.py), [comparaisons historiques](../pass-4/examples.md). Les décisions ci-dessous concernent les candidats à relire au rejeu. Le bilan de la passe 5 fait foi pour les totaux définitifs et les couleurs. Aucun changement du registre.

## WA30 et GARE · distinguer le geste du transport

### WA30

La passe 4 laisse 93 Why, 18 Check et 194 Observed réservés. Sur 127 Why de plus de 500 caractères, 91 concernent la remise à un autre porteur et 30 la livraison complète. Les coûts de l’étape et ceux de la route restent distincts.

- A71–73 mesure la régularité du pas. A81 ne prouve pas que le porteur est libre après le changement de bordure. Garder la réserve sur le retour et revoir le texte hérité qui avance cette conclusion.
- A379–381 rapproche l’attente du contact du contrôle de position et d’orientation. La disparition au contact ne montre pas où le second porteur est allé. A403 reste conditionnel sur le mouvement de la charge, même quand le porteur en libère la case.
- A451–452 distingue l’orientation observée de la rencontre manquée. A487 compare 24, 27 et 28 commandes pour la même pièce. « The model found 3 complete routes. The selection minimizes the count of the commands. » devient « This route needs the fewest commands among 3 complete routes. » Les deux destinations et les deux coûts perdants restent visibles si le classement est complet. Chaque position d’arrivée reste une contrainte d’espace. Proposer ce Why si le rejeu confirme les trois routes.
- A512–513 et A557–559 opposent directement la bordure ou l’absence prévues au retour cité. La forme « The earlier route expected …, but the return of action … showed … » remplace le préambule répétitif sur la contradiction. Les tuples incomplets, identiques ou sans témoin ne permettent pas ce raccourci.
- A612–613 distingue le déplacement observé de la pièce, la position antérieure et les places restant à remplir lors de la première observation. A613 remplace le double emploi de « clearance of the delivery » par « to leave space for the other carrier ». Le geste prévu va de la ligne 9 à la ligne 10, colonne 9. L’hérité cite encore la ligne 8 de la préparation. Proposer le Why si la pose courante et son arrivée sont confirmées. Garder les réserves sur le Check et le retour terminal en l’absence d’une lecture complète de l’animation.

### GARE

La passe 4 laisse 18 Why, 17 Check et 16 Observed réservés. Les prévisions n’entrent pas dans le contrôle du geste courant. Les chiffres entre parenthèses sont des pixels en ordre x, y.

- A39–47. A39 situe la réception de (55, 14) à (55, 24). Le même compartiment est ensuite décalé jusqu’à (35, 24), en face de (35, 34). La nouvelle formulation dit « the same load » seulement si le mouvement suivant du même train laisse une correspondance unique. A44 et A46 préparent une réception à trois gestes. Ce délai ne suffit pas à prouver l’identité par la même règle.
- A52–54. L’ancien Why nommait deux bras puis « the load ». La nouvelle composition distingue les provenances (20, 24) et (35, 44). Les réceptions prévues sont (20, 34) et (35, 34). Le premier compartiment suivi se décale de 20 pixels, jusqu’à (40, 34). A53 précise « to bring the load at pixel (20, 34) to pixel (40, 34) ». A54 transfère la charge vers (40, 44). Proposer les Why A52–53 si le rejeu rétablit ces correspondances et le lien de continuation. Conserver la réserve du Check A53.
- Ces explications restent longues. Le lien exige la même rangée, le bon compartiment, le même train, la même empreinte et une réception non transitoire. Une deuxième charge de même forme ne suffit pas. Le [test de transfert](../../../../tests/sic-lot4-transit-pass5.test.ts) modifie le train, le contenu et la réexpédition pendant la même commande.

## SERI et GRIL · reconnaître et départager

### SERI

La passe 4 laisse 29 Why, 5 Check et 21 Observed réservés. Les 29 Why utilisent l’ordre des essais. Une égalité de résultats enregistrés ne dit rien de l’efficacité respective des gestes. A52 compare deux clics sans essai dans la configuration courante. « The test order ranks Click at pixel (27, 55) first » ajoute « to resolve the tie ». Le critère d’aire A26, A30 et A41–42 reste séparé.

Proposer les 24 clics où la question locale et le changement distant sont explicites et où les deux entrées sont effectivement à égalité. Garder A21–25 en réserve, les directions ne demandent pas encore quelle forme répond et Space ne situe pas la réponse. Aucun changement au contrôle ni à l’observation.

### GRIL

La passe 4 laisse 19 Why, 5 Check et 15 Observed réservés. A37 ne retire aucune carte. A47 exclut neuf possibilités réparties sur trois couleurs. À A74, la carte cyan choisie et la fin de niveau laissaient de côté les pixels du dessin. Le retour peut maintenant montrer deux repères du fragment visible dans la dernière vue avant la soumission. Il confronte les pixels publics mémorisés, le masque, l’échelle et la position. L’absence d’un de ces éléments interdit de conclure que le dessin correspond. Proposer Observed A74 seulement si les repères sont effectivement composés, sans attribuer à l’image suivante une marque de validation.

## Vérifications locales

110 tests réussis sur onze fichiers, dont quatre nouveaux contrôles. La vérification TypeScript ciblée des quatre producteurs ne signale aucune erreur. Les coûts, niveaux, commandes, couleurs et observations du rejeu complet sont consignés à l’échelle de la campagne.

## Décisions sur le gel c9ccd37c

- WA30. Les 276 Why et six Check modifiés sont comparés à la passe 4. Les longues justifications passent de 127 à 57. Le Why d’A487 conserve les trois coûts (24, 27 et 28), les destinations et le dégagement immédiat. Celui d’A613 situe le mouvement prévu de la ligne 9 à la ligne 10 en colonne 9. Les cinq places libres appartiennent à l’observation antérieure. Le retour d’A612 passe déjà de huit à neuf réceptions sur treize. À A613 la seule victoire ne démontre ni le trajet complet ni toutes les réceptions. Garder l’Observed hérité.
- SERI. Pour les 24 clics A27–28, A31–40 et A43–54 le texte situe deux essais non mesurés, nomme la forme, distingue réponse locale et effet distant et applique l’ordre d’examen. Les 24 Why sont proposés. Les cinq tests A21–25 ne localisent pas une forme et restent orange.
- GRIL A74. Proposer l’Observed qui désigne la cinquième carte cyan à partir de la gauche et les deux fragments restés visibles. Aucun fragment disparu n’est déduit de la progression.
