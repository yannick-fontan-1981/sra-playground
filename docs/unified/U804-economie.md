# U804 · Éviter de refaire une preuve après confirmation

[Premier choix U803](U803-anticipation.md) · [Épreuve](../../scripts/unified/continuity-economy.mjs) · [Reçus](evidence/U804-economy.json.gz)

Sur les cas C exposés, **les 13 687 gestes, leurs retours et les prévisions des opérations mesurées restent identiques**. 378 bases régulières et 74 inversions réussies, chacune sous les deux présentations. Aucune nouvelle réussite. Avec les deux économies, 141 828 développements de moins (28,2 %) et 490 333 arêtes de moins (9,2 %). Le gain de temps cumulé dans les appels au lecteur sur cette série est d'environ 5,5 %.

## Deux raisons de ne plus chercher

1. **La couverture est atteinte.** Si un premier chemin convient à toutes les restrictions, aucune anticipation ne peut mieux couvrir les explications déclarées. La recherche s’arrête dès ce chemin, en respectant le départage par longueur. S'il faut explorer les possibilités pour savoir lesquelles sont physiquement réalisables, un seul trajet couvrant toutes les réalisables suffit pour arrêter avant la propagation inverse. Une loi inconnue peut toujours démentir l'accord. La correction sur observation reste disponible.
2. **Le refus prévu est constaté.** Pour réutiliser la suite, le moteur vérifie le contact réel et l’absence d’autre changement, le délai, le coût et le droit du reset éventuel. Il recalcule chaque transition et paie chaque arête. Le profil de l'opération finale doit correspondre à la prévision et ne pas reproduire un échec déjà enregistré. Une invalidation rouvre la recherche dans le solde. Le reset éventuel est vérifié dès son retour.

| Variante sur 1 536 vues | Recherches | Développements | Arêtes | Suites vérifiées et réutilisées | Temps des appels cumulé en ms | p95 par vue en ms | CPU usage en ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| Calcul complet | 3 314 | 502 805 | 5 302 104 | 0 | 2 849 | 4,88 | 4 705 |
| Réemploi | 3 098 | 489 119 | 5 084 394 | 110 | 2 843 | 4,75 | 4 687 |
| Arrêt anticipé | 2 364 | 363 611 | 4 855 113 | 0 | 2 708 | 4,50 | 4 484 |
| Les deux | 2 304 | 360 977 | 4 811 771 | 30 | 2 692 | 4,58 | 4 516 |
| Les deux, propriétés recalculées directement | 2 304 | 360 977 | 4 811 771 | 30 | 2 508 | 4,45 | 4 296 |

L'arrêt anticipé rencontre 164 accords avant exploration complète et 788 après établissement du domaine réalisable. Il évite aussi de calculer 80 des 110 suites qui auraient été réutilisées. L'interaction des économies de développements vaut −11 052, il y a recouvrement. À lui seul le réemploi réduit le nombre de recherches mais très peu la durée totale. Le temps mesuré fluctue et provient d'un seul passage alterné, sans garantie de vitesse générale.

La version combinée atteint une médiane de 1,37 ms, un maximum de 11,99 ms et un pic mémoire de 107 580 Kio. Maximum de 22 branches. Les deux présentations irréalisables de `0/h.127` s'arrêtent toujours au plafond de huit recherches, avec un appel coupé dans chacune. Sans arrêt anticipé, le réemploi évite la coupure sur ces deux cas. Aucun droit de calcul supplémentaire n'est ouvert.

## Vérifications

33 tests, 20 processus, 68 435 commandes rejouées. Les tests comprennent les retours incompatibles avec l’identité initiale, un état périmé, une permission de reset absente et un solde de recherche insuffisant. Le prochain gel devra distinguer le bénéfice des plans conditionnels du simple accord immédiat sur une nouvelle structure, en présence de combinaisons de signes non vues ensemble.

```sh
node --test tests/unified/common-continuity-economy.test.mjs tests/unified/common-conditional-recourse.test.mjs tests/unified/common-continuation-options.test.mjs tests/unified/common-reopen-condition.test.mjs tests/unified/common-continuity-process.test.mjs tests/unified/common-service-interval.test.mjs tests/unified/common-service-network.test.mjs tests/unified/common-temporal-induction.test.mjs tests/unified/common-continuity-verdict.test.mjs
node scripts/unified/continuity-economy.mjs
```
