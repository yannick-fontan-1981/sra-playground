# RS-05E · Sensibilité au générateur

Après le premier bilan, le script e429fd56a a été enregistré avant de lancer le contrôle supplémentaire. Le moteur et les jeux restent ceux de 5cd6f8ff2. La branche de preuve ne modifie aucun fichier du site.

## Pourquoi ce test

Les deux jeux placent délibérément une solution compatible avec les deux côtés. Sur les 320 essais de chaque jeu, l’arbitrage ne sacrifie jamais de progrès attendu au premier geste. Il peut encore choisir entre informations différentes à progrès égal. Sur La Réserve, il choisit d’informer 252 fois et renonce à une information disponible 68 fois. Les deux colonnes d'une même paire ont le même départ. Ces 68 cas représentent donc 34 plateaux distincts.

## Méthode complémentaire

Garder les valeurs initiales, les charges, les couleurs, les tailles, le rendu et les transitions. Remplacer les huit cartes par des tirages sans solution imposée. Chaque colonne de chaque carte indique une ou deux impulsions, avec répétition possible. Les méthodes voient exclusivement la même grille publique et utilisent le même retour et le même estimateur. Aucune relance, aucune exclusion. Le programme utilise les fonctions du jeu en mémoire, en dehors des campagnes natives. En contrôle, les 640 essais d’origine reproduisent exactement les 2 560 résultats signés des quatre politiques.

Un calcul séparé essaie tous les sous-ensembles de cartes à budget admissible pour chaque câblage réel. Leur ordre n’influe pas sur le résultat des cycles de couleur. Cette borne supérieure suppose le côté connu dès le départ et n’est jamais communiquée aux méthodes.

| Tirages libres | Essais | Résolubles si côté connu | Arbitrage | Fixe recalculé | Direct | Exploration prioritaire |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Les Relais | 320 | 154 | 151 | 140 | 110 | 111 |
| La Réserve | 320 | 168 | 165 | 155 | 114 | 117 |

Sur La Réserve, l’arbitrage gagne dix essais face au plan fixe, sans perte. Il résout les deux côtés de 43 paires contre 33. Face à l’exploration prioritaire, il gagne 49 essais et en perd un. Sur Les Relais, il gagne 11 essais face au plan fixe sans perte et perd aussi une fois contre l’exploration prioritaire. Le critère donne un poids égal aux deux côtés. En l’absence d’une solution commune, un choix peut perdre sur un côté et gagner sur l’autre.

Sur La Réserve, 12 essais commencent par moins de progrès attendu que le choix direct. Dans six d’entre eux, soit trois plateaux, le choix direct est muet et l’arbitrage demande un test informatif. Cela donne quatre victoires supplémentaires sans perte sur ces six essais. Sur Les Relais, 40 essais sacrifient du progrès immédiat, aucun ne vérifie ce dernier critère strict. La fréquence de ce cas est donc faible.

Exemple de La Réserve, difficulté 2, tirage 21 compté depuis zéro, côté gauche. La carte 1 promet deux unités dans les deux mondes et n’apprend rien. La carte 5 promet en moyenne 1,5 unité et distingue les deux mondes. Après retour, la carte 7 suffit pour terminer. Le plan fixe choisit aussi la carte 5 dans cet exemple. Ce cas explique le gain sur la méthode directe. Le gain sur le plan fixe se mesure séparément.

## Rejouer

Avec Node 24 et les dépendances installées, exécuter la commande suivante depuis la racine.

```powershell
node docs/diagnostics/sic-raisonnement-symbolique/rs05e/hors-distribution.mjs
```

Dans [les mesures](hors-distribution.json), chaque paire donne difficulté, indice, puis réponse gauche et droite. Chaque réponse donne la possibilité physique puis la longueur signée de chaque partie dans l’ordre policies. Un signe négatif indique un échec. Le champ progress somme les progrès des modèles encore possibles. Ce test complémentaire mesure la robustesse au changement de distribution des commandes dans la même famille de jeux. Il ne porte pas sur des jeux indépendants.
