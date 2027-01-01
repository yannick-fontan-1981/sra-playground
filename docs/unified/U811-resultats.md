# U811b · Une lacune visible peut suggérer le mauvais travail

[Gel](https://github.com/yannick-fontan-1981/sra-playground/tree/2519a0a5fc26402723dec6825050ad0dc695f667) · [Protocole](U811-protocole.md) · [Lecture passive](evidence/U811b-survey.json.gz) · [Vérificateur](../../scripts/unified/symbol-observations-verdict.mjs)

Les 40 parcours de H sont rejoués sur les 7 078 commandes de U722b. Les trois commandes d'hôte sont exclues de la mesure des décisions ordinaires. Deux départs portent un besoin dès leur ouverture. Les trois propriétés de l'hypothèse, l'existence d'une lacune, sa signification et le moyen de la résoudre, doivent être validées séparément. H reste l'auteur de toutes les commandes et de tous les crédits de cette étude.

| Série | Commandes ordinaires | Géométrie retenue | Besoins | Dès l'ouverture | Coupures |
|---|---:|---:|---:|---:|---:|
| A | 4 165 | 0 | 0 | 0 | 430 |
| B | 2 910 | 213 | 184 | 2 | 95 |
| Ensemble | 7 075 | 213 | 184 | 2 | 525 |

Sur SERI les 24 observations comportent une case à compléter. Sur TR87 la position du foyer de modification conduit à 103 questions sur la conséquence puis à 51 sur les exemples eux-mêmes. Les deux familles ont servi au développement et ces répétitions ne sont pas 178 découvertes indépendantes. Les calculs gardent les mêmes résultats après exclusion des fonctions historiques d'élection de la réponse.

Sur SB26, 35 géométries retenues et six besoins non anticipés aux gestes 42 à 47 du quatrième niveau. Des cadres alignés présentent un trou et deux objets isolés peuvent sembler offrir des possibilités de remplissage. Leurs supports sont dispersés et les cadres de la ligne ont tous une couleur distincte. Le seul emplacement vide ne tranche pas entre une référence à compléter et une opération de déplacement en cours. K8 termine déjà ce départ. Tester la concurrence avec une autre interprétation et l'effet du retrait d'un critère de cohérence des supports avant de conclure à l'utilité d'une restriction.

## Coût et limites

Compte passif séparé. La lecture depuis les pixels et le passage dans l'arbre ont consommé au total 12,77 s, médiane 1,52 ms, p95 3,40 ms, maximum 13,43 ms. 26 931 907 unités de lecture débitées. Les plafonds par niveau interrompent 525 lectures sur neuf départs. Les 6 337 autres observations sans lecture positive n'ont pas de disposition retenue. Ne pas assimiler une interruption à une preuve d'absence. Le coût de ce balayage complet rend souhaitable le partage des supports déjà extraits dans le pilote et la relecture du contexte pertinent lors d'une modification.

Après génération, produire l'archive absente avec `node scripts/unified/symbol-observations-verdict.mjs docs/unified/evidence/U811b-survey.json.gz ../u-lab/U811-passive`. Cinq tests, dont le rejet d'un compte de calcul falsifié après recalcul de l'empreinte.

```sh
node --test --test-concurrency=1 tests/unified/common-symbol-observations.test.mjs tests/unified/common-symbol-survey.test.mjs
node scripts/unified/symbol-observations-verdict.mjs
```

Le passage à la décision devra mesurer séparément l'inférence d'une valeur, l'apprentissage de l'effet d'une commande, le coût des moyens possibles et la vérification de l'issue. Aucun changement du pilote par défaut et aucune mesure sur le jury.