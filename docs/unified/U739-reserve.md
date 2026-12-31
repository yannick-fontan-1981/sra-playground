# U739 · La mémoire de renouvellement confrontée au coût d'une enquête

[Mandat P4 et P6](GSA-unification-modelisation-raisonnement-decision.md) · [Code 3b6d2b84d](https://github.com/yannick-fontan-1981/sra-playground/commit/3b6d2b84dd2d652553b94a2169586536f86544cc) · [Essais, décisions et limites](evidence/U739b-reserve.json.gz)

## D'où vient l'hypothèse ?

Les trois observations de [U690a](evidence/U690a-induction.json.gz) sur SS07 relient la quantité immédiatement disponible à une réserve isolée et au nombre d'appuis déjà installés. Deux fois, une utilisation libère une unité reliée. En l'absence de ce lien, elle consomme la dernière unité disponible. La règle inférée exige que le moyen soit déjà disponible avant son emploi. Elle ne peut jamais faire payer le geste présent par son produit futur.

L'examinateur sélectionne la source déjà travaillée, sépare les rôles et transmet uniquement le type de relation, ses conditions, son domaine et les nombres de contrastes. Le modèle ne choisit donc pas encore la source en mémoire ouverte. Un décalage cyclique du témoin de liaison fait inférer une règle différente au même calcul. Le contrôle direct retrouve chacune des deux inductions.

La cible a des quantités libres, des emplacements vides et des quantités enfermées. Le modèle reprend le capteur d'inventaire, l'arithmétique du stock et la construction conditionnelle de U737. Le lecteur historique de réserve et sa règle de protection ne sont pas chargés dans le graphe de décision. Les rôles de quantité, les hypothèses de refus liées à l'aspect et la possibilité de remplir une place par deux appels à la même commande sont programmés. La relation de renouvellement ajoutée par la mémoire apparaît lorsqu'une correspondance visible est disponible. Chaque prévision est contrôlée lors du retour. Les données de l'examinateur ne sont pas accessibles au modèle.

## Résultat de développement

Les 36 conditions de U736 plus les 12 contre-exemples déjà ouverts de U690e sont représentés une seule fois, sans transformation. Ces 48 épisodes correspondent à quatre distributions initiales, trois soldes et quatre lois possibles. Individuellement 35 sont réalisables, 32 au maximum sous une décision identique à historique public identique.

| Condition | 36 premiers | 12 oppositions | Total | Gestes |
|---|---:|---:|---:|---:|
| Mémoire induite | 17 | 5 | 22 | 196 |
| Direct équivalent et permutation, chacun | 17 | 5 | 22 | 196 |
| Sans mémoire | 9 | 5 | 14 | 166 |
| Relations mélangées | 15 | 4 | 19 | 188 |
| Six hypothèses avec et sans mémoire, chacun | 9 | 1 | 10 | 67 |
| Premier plan calculé et retrait du droit, chacun | 18 | 3 | 21 | 205 |
| Sans préparation partielle | 12 | 0 | 12 | 93 |
| Sans le calcul de consommation | 0 | 0 | 0 | 0 |
| Repère simple de U690e | 28 | 4 | 32 | — |
| Protection du lecteur de U690e | 28 | 4 | 32 | — |

Sur les 48, la mémoire réelle change 33 parcours face à l'oubli, avec **9 gains et 1 perte**. Le cas perdu concerne une réserve finie. L'ajout d'une hypothèse fait atteindre la limite de largeur avant que le modèle ne choisisse. Face au souvenir mélangé, 8 gains et 5 pertes. Face à la règle simple antérieure, 3 gains et 13 pertes. Les témoins U690e proviennent de leur archive déjà contrôlée et n'ont pas le même budget interne. Le premier plan du tableau est un contrôle à calcul commun. Les calculs directs avec les mêmes entrées donnent les mêmes prévisions contrôlées et les mêmes gestes que le modèle explicite.

Avec trois places et une unité, l'essai de la première place liée peut la remplir sans épuiser le stock. Le même clic peut aussi consommer la dernière unité ou être refusé. Dans le cas d'un refus et d'une marge suffisante, le modèle suspend le souvenir, conserve les trois obligations et termine en sept gestes grâce à la préparation partielle. Avec cinq gestes il ne peut plus terminer après le refus. Une autre décision initiale était préférable sous cette loi. Sous l'interdiction opposée, elle expose à son tour à un échec.

33 retraits de l'analogie après démenti, dont 12 suivis d'un succès. Cela n'attribue pas ces 12 succès au retrait. 13 refus. Les 174 retours non terminaux sont compatibles avec au moins un des effets prévus. Cette couverture inclut les prévisions concurrentes. Les 22 crédits sans image sont classés non mesurables.

Sur les 13 échecs encore physiquement réalisables, cinq épuisent les huit recherches du niveau en recalculant une suite après chaque geste, quatre saturent la largeur avant d'émettre et quatre ne disposent plus d'une continuation finançable. Les 24 coupures du mode à six hypothèses expliquent une partie de sa contre-performance. Une exploration plus large coûte ici des décisions. Le retrait du calcul de consommation provoque une abstention du constructeur. La dépendance est technique dans cette condition.

## Coûts et suite

221 consultations, 516 projets et 145 occasions de comparer des gestes différents. Pour le modèle, 32 branches au maximum, 15 128 développements, 216 recherches, 505 784 arêtes ou validations et 79 sondes cumulées. Temps interne avec retour, 4,52 ms en médiane, 14,77 au p95 et 29,61 au maximum. 1,86 s CPU, 1,42 s écoulées, 381 824 Kio au pic processus. Exécution séquentielle, mesures sensibles à la chauffe.

Le contrôle suivant devra conserver les calculs encore valides, regrouper les effets identiques avant de créer des branches, puis éprouver une politique d'engagement qui tient compte des refus. Les budgets restent fixes. Toute différence doit être rapportée face à la règle simple.

Node 24.22.1, 79 tests. 528 essais et 1 579 gestes rejoués. Utiliser un répertoire de sortie neuf pour le gel, puis le vérificateur à la révision des preuves.

```sh
node --test --test-concurrency=2 tests/unified/common-*.test.mjs
node scripts/unified/endowment-study.mjs ../u-lab/U739a-c model,direct,permuted,cold,mixed,full,fullmemory,first,unlinked,isolated,withdrawn
node scripts/unified/endowment-verdict.mjs ../u-lab/U739-control.json.gz ../u-lab/U739a-c
node scripts/unified/endowment-verdict.mjs
```

Il s'agit d'une étude de développement. Aucun crédit indépendant, aucun changement du pilote et aucune donnée réservée.
