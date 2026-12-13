# RS-05E · Coût d'une expérience

Les Relais sert au développement. Les actions, effets et distributions de La Réserve sont figés dans ce même commit avant l'écriture du décideur. Le concepteur connaît les deux mécaniques. Seuls les tirages d'évaluation seront inconnus pendant le développement. Ne pas utiliser les observations de La Réserve pour régler le choix.

Les deux jeux originaux ont six niveaux et un langage visuel commun. Les commandes à usage unique montrent deux colonnes. Une colonne reste active pendant le niveau. Chaque carré applique une impulsion à la couleur correspondante. Un relais alterne entre éteint et allumé. Une cuve progresse par doses et se vide au débordement. Une charge est dépensée par commande. L'objectif est d'atteindre toutes les capacités simultanément.

## Préconditions et mécanisme

Reconnaître les cibles, le stock de charges et les commandes disponibles à partir de la grille publique. Choisir entre deux effets possibles, sans identifiant du jeu, réponse cachée, graine, niveau ou accès au générateur dans le décideur. Avant action, citer les résultats prévus par les deux modèles. Ne retirer un modèle que si son résultat est contredit par une observation lisible et attribuable. Conserver les hypothèses indiscernables. Après changement de niveau, le câblage est inconnu.

Comparer des méthodes recevant la même observation et les mêmes connaissances initiales, le même catalogue d'actions, les mêmes modèles de transition, la même mise à jour après chaque essai, la même profondeur disponible et les mêmes charges. Seul le classement des actions change.

- Direct immédiat, maximiser le progrès visible attendu.
- Exploration prioritaire, préférer un essai discriminant puis le progrès attendu.
- Plan fixe, meilleur programme d'actions sans bifurcation pendant la projection, recalculé après chaque observation réelle. Il peut utiliser tout le budget de recherche.
- Arbitrage, prévoir des suites différentes uniquement si le résultat observé permettra réellement de départager les modèles. Maximiser les mondes résolus, puis minimiser le nombre de gestes.

## Mesures

Comparer les six niveaux depuis L1 en SIC natif et des parties courtes appariées. Après gel du moteur, dériver les graines des 32 tirages par difficulté de L2 à L6 du SHA du commit moteur. Tester systématiquement les deux colonnes cachées de chaque tirage, soit 320 essais par jeu et méthode. Le laboratoire fournit la grille initiale puis les retours réels à chaque tour. Aucun retour hypothétique ne donne un crédit. Compter les échecs et les gains et pertes appariés, les gestes sur réussites communes et les choix informatifs. Aucune relance sélective. Rapporter séparément les parties natives et ce laboratoire de décision. Une différence de score sur les tirages ne garantit aucune supériorité universelle.

La Réserve teste le transfert d'une décision à des capacités, une disposition, une palette et une mécanique différentes, dans la même grammaire visuelle. Il s'agit d'un transfert contrôlé entre jeux conçus ensemble. Une évaluation indépendante à l'extérieur de cette famille restera nécessaire.
