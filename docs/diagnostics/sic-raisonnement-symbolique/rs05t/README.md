# RS-05T · Un même critère pour sélectionner et aligner

Le [calcul commun](../../../../src/sic/preparation-order.ts) reçoit les conditions d’une opération et les préparations qui les rendent vraies. Il écarte les options dont la disponibilité est inconnue, compte chaque préparation distincte une fois et respecte l’ordre initial à coût égal. Deux préférences locales ont été retirées. Le lecteur de palette fournit la sélection observée et sa confirmation. Le lecteur de marques vérifie la couverture horizontale de chaque cible. Les programmes déclaratifs et les contrôles physiques demeurent en place.

Les [parcours actifs](active.json) sur `973c2e351` gardent 12 crédits, les mêmes effets, décisions, budgets, séries et empreintes. HOLE reprend S avec sa protection expérimentale. TEQU reprend la campagne P.

| Jeu | Gestes | Consultations | Préparation retenue | Choix autre que la première option |
|---|---:|---:|---:|---:|
| HOLE | 76 | 76 | 28 | 6 |
| TEQU | 93 | 3 | 1 | 0 |

Les trois consultations sur TEQU limitent la portée de la comparaison. Les [tests](../../../../tests/sic-preparation-order.test.ts) couvrent aussi les 2 046 combinaisons de disponibilité de une à dix opérations, des conditions inconnues et une préparation partagée. Le [comparateur](verify.mjs) prend les dossiers bruts de T, S puis du catalogue de P. La [suite U](../rs05u/PROTOCOLE.md) mesure le prix d’un changement entre deux étapes.
