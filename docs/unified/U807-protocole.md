# U807a · Distinguer un effet secondaire d’une seconde décision

[Enquête de K](U806-resultats.md) · [Relais F9](U796-resultats.md) · [Conditions d’attribution](../../src/gsa/knowledge/common/steering.mjs) · [Exécution en aveugle sur les commandes de H](../../scripts/unified/steering-relay.mjs)

## Problème

En présence d'une conséquence incertaine, la règle F9 considérait qu'un participant accompagné d'un élément mobile secondaire posait un problème de coordination. Mais l'existence de plusieurs mouvements n'implique pas qu'il faille choisir entre plusieurs pilotes. Sur les premières propositions déjà examinées, SS04 et SS05 offrent une décision de direction unique malgré la présence d'une autre entité mobile. K reconstruit les huit niveaux sur ces deux admissions. Sur SS03, il prévoit dès le départ un chemin qui permet de progresser et ne termine pas la partie. Une reprise tardive peut donc coûter des niveaux, même en l'absence de concurrence. Il faut la mesurer dans le jeu.

## Expérience F10

Même K que U806b. Même recours H que U796. Aucun changement des permissions, de la perception, du plafond ou de la mémoire. Une seule lecture après la première proposition de K. L'absence de proposition laisse le recours habituel s'appliquer. La charge de prouver la reprise du plan reste à K à chaque observation suivante. À son premier abandon, H reçoit la situation courante avec le budget restant et son expérience initiale. Il conserve l'autorité jusqu'à la fin. L'essai ne lui transmet aucune connaissance de K. Les choix sont rejoués depuis l'observation initiale.

La restriction concerne une proposition qui expose un contraste daté et au moins un engagement au-delà de l'enquête. Une opération qui teste un contact peut être une fin en soi. Le registre de décision antérieur de U787 reste utilisé. La nouvelle description ne contient qu'une distinction supplémentaire sur la présence d'un seul participant à commander à l'état projeté. Le nombre de commandes, les identités, les places et les résultats de précédents essais ne guident pas ce choix. Un inventaire absent laisse la condition inconnue.

| Règle | Laisser à K la première proposition exposée et engageante |
|---|---|
| guarded | Jamais |
| joint | Un seul participant sans autre mobile secondaire et contraste immédiat, règle F9 appliquée à K7 |
| independent | Un seul participant sans autre mobile secondaire |
| near | Un seul participant et contraste immédiat |
| single | Un seul participant |
| late | Toujours |

Les quatre politiques du milieu croisent deux assouplissements de la règle F9. Mesurer les effets séparés et l'interaction single − near − independent + joint. Comparer chaque politique à F9 sur K6 et à H intact. Contrôler la décision même en cas d'accord de geste. Dès la cession initiale, exiger les mêmes commandes, questions et décisions que H. Si K agit, contrôler chaque empreinte du préfixe et les budgets avec la version isolée. Les preuves historiques ne sont accessibles qu'à l'examinateur après exécution.

Hypothèse risquée en développement. Une seule décision à prendre devrait rendre davantage de parties à K. La règle peut se tromper si les effets secondaires l'empêchent d'honorer son projet ou si le budget restant ne permet pas de reprise. Six politiques, 40 départs A+B. Ne pas cumuler les meilleurs résultats. Ne pas confondre changement d'auteur, gain sur le lecteur antérieur et gain indépendant. Aucune mise en service.

```sh
node --test tests/unified/common-steering.test.mjs tests/unified/common-initiative.test.mjs tests/unified/common-commitment-window.test.mjs
node scripts/unified/steering-relay.mjs ../u-lab/U807-matrix single,near,independent,joint,guarded,late 4
```