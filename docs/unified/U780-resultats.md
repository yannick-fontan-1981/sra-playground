# U780b · Une loi locale réutilisée au niveau suivant

[Gel d123175aa](https://github.com/yannick-fontan-1981/sra-playground/tree/d123175aa42759c9efa2233845efa6b0d78d6f49) · [Protocole](U780-protocole.md) · [Archive de 520 exécutions](evidence/U780b-native.json.gz) · [SS05](distillation/SS05.md) · [SS07](distillation/SS07.md)

K isolé obtient 8/40 et 68/270. Quatre crédits supplémentaires sur SS05 face à U779, aucune perte, aucune nouvelle réussite complète. A atteint 22/80, B conserve 46/190. Les 19 283 gestes des treize conditions ont été vérifiés en rejeu. Les quarante témoins retrouvent U779. Pas de modification de H, du relais, de U447z ou du jury. Aucune ouverture indépendante.

| Départ | U779 | Mémoire seule | Dépense seule | Ensemble | Interaction |
|---|---:|---:|---:|---:|---:|
| SS04 | 2 | 2 | 2 | 2 | 0 |
| SS05 | 2 | 6 | 2 | 6 | 0 |
| SS07 | 4 | 4 | 4 | 4 | 0 |
| A+B | 64 | 68 | 64 | 68 | 0 |

## Du geste à la loi réutilisée

Sur SS05, le périmètre d'action du participant est vérifié aux gestes 1 et 31. À partir du geste 86, les deux épisodes antérieurs appuient la même liaison. Au geste 88, K remonte au lieu de partir à droite. Les deux choix satisfont leur prévision immédiate. Le maintien de la liaison produit six crédits. L'oubli et le retrait du seul droit d'utilisation ramènent chacun K à deux crédits. Une seconde preuve requise conserve les six. Les autres essais montrent pourquoi il faut distinguer les interventions. Viser directement les buts rapporte les six niveaux ici mais aucun sur SS07. Toujours privilégier l'enquête coûte les six sur SS05.

Sur sept départs, 23 observations donnent une liaison locale à une loi distinguée des autres effets envisagés. Cinq départs donnent 106 occasions de réutilisation après crédit, dont 101 suivies d'un geste. Sur SS04, deux gestes économisés sans amélioration du score. Sur SS07, inverser les deux liaisons ramène quatre crédits à un. L'estimation renforcée change une commande au geste 215, sans crédit supplémentaire. Elle évite de compter un même porteur pour deux destinations. La mesure suivante révèle une porte sous la charge et modifie la distribution des ressources. Dans le bras à mémoire seule au geste 218, un refus contredit une poussée présumée. Le modèle suspend la seule association démentie. Rien ne prouve que la loi soit fausse dans tous ses autres contextes.

## Vérification et coût

Les projections locales ont été engagées 774 fois. 747 sont confirmées, 11 contredites dont six avec une autre issue envisagée, 16 crédits sans image. Le programme direct à calculs égaux et la permutation des fournisseurs conservent les décisions. Il n'y a pas de preuve de supériorité de la représentation sur ce calcul direct. Les temps dépendent de la machine et de la concurrence. Le pic d'une décision reste supérieur à une seconde. Les coûts de lecture, recherche et révision figurent dans l'archive.

| Départ | Niv. | Gestes | Occasions | Recherches | Développements | Transitions | Suites reprises | Confirmés | Démentis | Non mesurés | Autre issue prévue | Arrêt |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| SS02 | 2 | 51 | 52 | 3 | 67353 | 270100 | 49 | 49 | 0 | 2 | 0 | development-budget |
| SS03 | 0 | 16 | 17 | 2 | 59880 | 244395 | 15 | 15 | 1 | 0 | 1 | surface-budget |
| SS04 | 2 | 88 | 89 | 3 | 70348 | 290941 | 86 | 86 | 0 | 2 | 0 | development-budget |
| SS05 | 6 | 281 | 282 | 8 | 11192 | 61746 | 275 | 275 | 0 | 6 | 0 | abstention |
| SS06 | 0 | 0 | 1 | 1 | 47059 | 282401 | 0 | 0 | 0 | 0 | 0 | surface-budget |
| SS07 | 4 | 216 | 217 | 9 | 56296 | 343909 | 210 | 210 | 2 | 4 | 0 | surface-budget |
| SS08 | 1 | 55 | 56 | 3 | 41959 | 214975 | 52 | 53 | 1 | 1 | 1 | surface-budget |
| SS09 | 1 | 58 | 59 | 4 | 49561 | 347491 | 56 | 56 | 1 | 1 | 1 | surface-budget |
| SS10 | 0 | 5 | 6 | 8 | 25037 | 170792 | 1 | 1 | 4 | 0 | 1 | search-budget |
| SS18 | 0 | 4 | 5 | 3 | 44112 | 265706 | 2 | 2 | 2 | 0 | 2 | surface-budget |

| Bras | Niv. A | Niv. B | Jeux | Niv. | Gestes | Départs actifs | Max branches | Recherches | Développements | Arêtes débitées | CPU ms | Médiane ms | p95 ms | Max ms | Processus Kio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 22 | 46 | 8 | 68 | 1626 | 17 | 29 | 145 | 498592 | 6812100 | 36720 | 6.096 | 12.571 | 1504.063 | 1036248 |
| prior | 18 | 46 | 8 | 64 | 1444 | 17 | 29 | 145 | 510905 | 6553697 | 35139 | 5.385 | 12.679 | 1278.871 | 968900 |
| memory | 22 | 46 | 8 | 68 | 1628 | 17 | 29 | 144 | 499526 | 6812100 | 38987 | 6.283 | 12.589 | 1505.443 | 975364 |
| expense | 18 | 46 | 8 | 64 | 1446 | 17 | 29 | 147 | 508776 | 6553697 | 37404 | 6.078 | 13.518 | 1668.072 | 956516 |
| direct | 22 | 46 | 8 | 68 | 1626 | 17 | 29 | 145 | 498592 | 6812100 | 38126 | 5.938 | 12.654 | 1322.597 | 1036248 |
| permuted | 22 | 46 | 8 | 68 | 1626 | 17 | 29 | 145 | 498592 | 6812100 | 37925 | 6.58 | 12.743 | 1730.416 | 1025936 |
| first | 16 | 35 | 6 | 51 | 1166 | 17 | 29 | 129 | 526576 | 6020521 | 33123 | 5.94 | 12.663 | 1605.719 | 977020 |
| withheld | 18 | 46 | 8 | 64 | 1446 | 17 | 29 | 147 | 508712 | 6558830 | 36467 | 5.827 | 12.82 | 1463.76 | 969092 |
| double | 22 | 46 | 8 | 68 | 1628 | 17 | 29 | 150 | 510024 | 6966867 | 38878 | 6.062 | 12.802 | 1381.244 | 1036248 |
| rotate | 19 | 46 | 8 | 65 | 1456 | 17 | 29 | 140 | 449391 | 6065379 | 33718 | 5.606 | 12.51 | 1500.031 | 1036248 |
| forget | 18 | 46 | 8 | 64 | 1446 | 17 | 29 | 147 | 508722 | 6557836 | 34746 | 5.626 | 12.707 | 1409.621 | 977020 |
| target | 18 | 46 | 8 | 64 | 1405 | 15 | 29 | 128 | 502305 | 6235455 | 34436 | 5.802 | 11.882 | 1477.531 | 970864 |
| plain | 16 | 46 | 8 | 62 | 1340 | 17 | 29 | 140 | 500937 | 6071313 | 34187 | 5.497 | 12.829 | 1554.383 | 1036248 |

La suite examinera la répartition de projets entre porteurs de régions distinctes avec vérification des engagements sur l'état commun. Les connaissances ne franchissent pas la frontière d'une partie.

```sh
node --max-old-space-size=5300 scripts/unified/capability-projects-verdict.mjs
node --test tests/unified/common-capability-verdict.test.mjs
node scripts/unified/distillation-register.mjs
```