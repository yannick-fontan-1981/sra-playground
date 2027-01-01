# U781b · Préserver le résultat du premier porteur

[Gel 7513f2707](https://github.com/yannick-fontan-1981/sra-playground/tree/7513f27072f04185e6b6f3c9c6f47a4a3390cb43) · [Protocole](U781-protocole.md) · [520 exécutions](evidence/U781b-native.json.gz) · [SS07](distillation/SS07.md)

Sur les seuls départs A+B, K isolé termine 8/40 jeux et franchit 70/270 niveaux. Les deux crédits supplémentaires par rapport à U780 viennent de SS07. A atteint 24/80, B conserve 46/190. Aucune perte observée. Sur 21 086 gestes rejoués, le calcul direct à hypothèses égales et la permutation des fournisseurs reproduisent les décisions de K sur chacun des 40 départs. Aucune nouvelle réussite intégrale ou indépendante.

## Épreuve déterminante

Le geste 217 est une remontée. Auparavant, le budget ne permettait de produire aucun geste à ce moment. Le deuxième porteur n'a pas de charge locale. Il est pourtant capable d'atteindre la marque 273 en 15 gestes avec une autre opération. Le premier dispose des charges 146 et 147. La recherche ne doit plus compter la proximité de son partenaire comme s'il pouvait le remplacer. Elle estime le coût d'accès à 294, y compris celui d'une première transformation. Après 48 gestes supplémentaires, les soutiens 208 et 209 sont présents et les deux marques occupées. Les 62 premiers retours confirment la projection. Le dernier geste reçoit un crédit sans image. Le niveau suivant est franchi en 55 gestes.

| Intervention sur le cinquième niveau | Résultat de la projection | Niveaux sur huit |
|---|---|---:|
| Deux étapes, 1 289 puis 1 260 développements | 15 + 48 gestes validés ensemble | 6 |
| Servir la région la plus fournie en premier | Aucun trajet pour cette étape en 444 développements | 4 |
| Ignorer les provisions dans l'estimation | Seconde étape hors budget | 4 |
| Compter aussi le porteur déjà placé dans l'estimation | Seconde étape hors budget | 4 |
| Oublier la première réalisation | 15 + 45 gestes, positions 273 et 216. Le contrôle final refuse | 4 |
| Payer les deux étapes puis écarter leur résultat | Projet de 63 gestes disponible et inutilisé | 4 |

L'ordre inversé économise quatre gestes au deuxième niveau. Il n'existe donc pas d'ordre optimal démontré par cette expérience. L'obligation de conserver les deux présences est vérifiée aux jonctions entre étapes. Le maintien continu d'une condition intermédiaire reste à tester.

| A+B | Mémoire | Avec affectation distincte | Avec décomposition seule | Ensemble | Interaction |
|---|---:|---:|---:|---:|---:|
| Niveaux | 68 | 68 | 70 | 70 | 0 |
| Gestes | 1 628 | 1 626 | 1 744 | 1 744 | |

Le calcul de multiplicité de U780 change la façon de parvenir aux deux buts sans être nécessaire au gain. Sans ce calcul, K prévoit 17 puis 50 gestes. La seconde commande révèle une porte sous la charge et interrompt cette prévision. K reconstruit alors les mêmes 15 puis 48 gestes. L'expérience et le premier segment d'un projet ambitieux obtiennent ici la même information. Le retrait de la mémoire coûte six niveaux au total dont quatre sur SS05. Les seules décompositions tentées dans le bras complet concernent SS07. Le retour vers une autre situation native n'est donc pas démontré.

## Mesures

Les 892 premières conséquences des projets de mobilité se répartissent en 863 confirmations, 11 démentis et 18 crédits sans image. Six des démentis correspondent à une autre issue anticipée. La décision peut encore prendre plus d'une seconde. Les coûts CPU sont ceux d'une série concurrente.

| Départ | Niv. | Gestes | Occasions | Recherches | Développements | Transitions | Suites reprises | Confirmés | Démentis | Non mesurés | Autre issue prévue | Arrêt |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| SS02 | 2 | 51 | 52 | 3 | 67353 | 270100 | 49 | 49 | 0 | 2 | 0 | development-budget |
| SS03 | 0 | 16 | 17 | 2 | 59880 | 244395 | 15 | 15 | 1 | 0 | 1 | surface-budget |
| SS04 | 2 | 88 | 89 | 3 | 70348 | 290941 | 86 | 86 | 0 | 2 | 0 | development-budget |
| SS05 | 6 | 281 | 282 | 8 | 11192 | 61746 | 275 | 275 | 0 | 6 | 0 | abstention |
| SS06 | 0 | 0 | 1 | 1 | 47059 | 282401 | 0 | 0 | 0 | 0 | 0 | surface-budget |
| SS07 | 6 | 334 | 335 | 15 | 60692 | 364643 | 326 | 326 | 2 | 6 | 0 | surface-budget |
| SS08 | 1 | 55 | 56 | 3 | 41959 | 214975 | 52 | 53 | 1 | 1 | 1 | surface-budget |
| SS09 | 1 | 58 | 59 | 4 | 49561 | 347491 | 56 | 56 | 1 | 1 | 1 | surface-budget |
| SS10 | 0 | 5 | 6 | 8 | 25037 | 170792 | 1 | 1 | 4 | 0 | 1 | search-budget |
| SS18 | 0 | 4 | 5 | 3 | 44112 | 265706 | 2 | 2 | 2 | 0 | 2 | surface-budget |

| Bras | Niv. A | Niv. B | Jeux | Niv. | Gestes | Départs actifs | Max branches | Recherches | Développements | Arêtes débitées | CPU ms | Médiane ms | p95 ms | Max ms | Processus Kio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 24 | 46 | 8 | 70 | 1744 | 17 | 29 | 151 | 502988 | 7181203 | 40515 | 6.34 | 12.659 | 1526.171 | 989252 |
| prior | 22 | 46 | 8 | 68 | 1626 | 17 | 29 | 145 | 498592 | 6812100 | 37189 | 5.848 | 12.564 | 1484.955 | 898708 |
| recall | 22 | 46 | 8 | 68 | 1628 | 17 | 29 | 144 | 499526 | 6812100 | 39703 | 6.363 | 13.858 | 1426.425 | 924592 |
| memory | 24 | 46 | 8 | 70 | 1744 | 17 | 29 | 151 | 500747 | 7165651 | 40921 | 6.494 | 13.517 | 1607.04 | 994712 |
| expense | 18 | 46 | 8 | 64 | 1446 | 17 | 29 | 147 | 508776 | 6553697 | 37109 | 5.865 | 13.096 | 1606.914 | 989252 |
| direct | 24 | 46 | 8 | 70 | 1744 | 17 | 29 | 151 | 502988 | 7181203 | 39470 | 6.11 | 12.204 | 1368.745 | 962940 |
| permuted | 24 | 46 | 8 | 70 | 1744 | 17 | 29 | 151 | 502988 | 7181203 | 44018 | 6.854 | 14.67 | 1746.033 | 924592 |
| first | 18 | 35 | 6 | 53 | 1284 | 17 | 29 | 135 | 530969 | 6388664 | 37002 | 6.339 | 13.945 | 1596.034 | 994712 |
| inverted | 22 | 46 | 8 | 68 | 1622 | 17 | 29 | 148 | 494174 | 6791693 | 39747 | 6.066 | 13.275 | 1410.039 | 991888 |
| unfunded | 22 | 46 | 8 | 68 | 1626 | 17 | 29 | 149 | 499179 | 6821971 | 38482 | 6.059 | 12.333 | 1437.65 | 987560 |
| shared | 22 | 46 | 8 | 68 | 1626 | 17 | 29 | 149 | 499179 | 6821971 | 37593 | 6.084 | 12.825 | 1363.519 | 924592 |
| forget | 22 | 46 | 8 | 68 | 1626 | 17 | 29 | 149 | 497853 | 6821971 | 37715 | 6.107 | 13.412 | 1558.574 | 994712 |
| paid | 22 | 46 | 8 | 68 | 1626 | 17 | 29 | 149 | 497854 | 6821971 | 38581 | 6.249 | 12.595 | 1428.505 | 994712 |

341 tests communs avant gel. Deux tests supplémentaires contrôlent la correspondance des étapes, la perte du premier résultat et les retraits sur l'archive. La priorité suivante est de passer d'un engagement final à la découverte d'une fonction à maintenir pendant le trajet, y compris lorsque les agents doivent quitter les appuis.

```sh
node --max-old-space-size=5600 scripts/unified/regional-projects-verdict.mjs
node --test tests/unified/common-regional-verdict.test.mjs
node scripts/unified/distillation-register.mjs
```