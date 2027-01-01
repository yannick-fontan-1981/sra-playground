# U824b · Le découpage des matrices corrige l'arrêt logiciel

[Protocole](U824-protocole.md) · [Code](https://github.com/yannick-fontan-1981/sra-playground/tree/89f6180645539ed03f000d734afb925bdbd35312) · [Lecteur initial](U823-resultats.md) · [Rejeu et comparaison](evidence/U824b-paged.json.gz)

Les 184 exceptions de la première version sont absentes après correction. Toutes les commandes des épisodes qui n'avaient pas d'exception sont conservées. Pour les 184 autres, les commandes émises avant l'arrêt demeurent identiques. S'il y a une commande supplémentaire, elle intervient exactement au premier tour autrefois interrompu. Sur la base 0, loi inverse, le témoin sans distinction de type peut désormais émettre le geste 4. Il échoue ensuite sur une limite de calcul. Cette situation reste une perte de résolution pour le témoin.

| Condition | Exceptions avant / après, tous essais | Couples principaux avant / après | Bases robustes | Gestes après, tous essais | Branches max. |
|---|---:|---:|---:|---:|---:|
| Première possibilité | 20 / 0 | 105 / 108 | 18 | 6 232 | 11 |
| Fragments sans type | 126 / 0 | 45 / 48 | 9 | 2 090 | 13 |
| Hypothèses passives | 38 / 0 | 81 / 81 | 8 | 5 616 | 11 |
| Candidat | 0 / 0 | 123 / 123 | 21 | 6 790 | 11 |

Trois couples supplémentaires pour chacun des deux premiers témoins, aucune perte. Les autres conditions conservent toutes leurs décisions et tous leurs crédits. L'interaction reste de +17 couples. Les trois bras corrigés restent inférieurs au ciblage avec présélection par type. Le retrait complet du ciblage reste plus performant que le calcul passif, qui consomme du budget. Le direct conserve les mêmes décisions que le candidat.

Sur le témoin sans type, le calcul atteint 25 256 798 développements et 53 975 422 arêtes pour tous les épisodes. Le candidat reste à 10 596 086 développements et 59 094 938 arêtes. Les deux passages corrigés de 9 464 épisodes produisent 68 668 commandes chacun et les mêmes empreintes hors chronométrage. Comparaison sur la graine exposée d'U823. Aucun gain de résolution nouveau pour le lecteur principal, aucune activation.

```sh
node scripts/unified/correspondence-comparison.mjs recover
node scripts/unified/correspondence-comparison.mjs retest
node --test --test-concurrency=2 tests/unified/correspondence-comparison.test.mjs tests/unified/binding-pages.test.mjs tests/unified/isolated-rejection.test.mjs tests/unified/correspondence-reserve.test.mjs
```

Douze tests ciblés. Pour reconstruire une archive absente, ajouter les deux dossiers de la condition à sa commande de comparaison. La seconde lecture requiert l'archive initiale pour comparer les décisions à préfixe égal. Garder les conclusions séparées de la [campagne native U822](U822-resultats.md).