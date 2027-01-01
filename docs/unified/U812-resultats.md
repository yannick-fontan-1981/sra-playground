# U812b · Contraintes multiples et coût d'une lecture concurrente

[Protocole](U812-protocole.md) · [Source gelée](https://github.com/yannick-fontan-1981/sra-playground/tree/e0e092a5bfe4f4139bf637f35c92c7e634be8fc4) · [Preuves](evidence/U812b-native.json.gz) · [SERI](distillation/SERI.md) · [SS07](distillation/SS07.md#u812) · [Vérificateur](../../scripts/unified/expression-verdict.mjs)

**Le modèle seul retrouve SERI et perd le dernier niveau de SS07.** A+B passe de 13 à 13 jeux et de 97 à 102 niveaux. Les 38 autres parcours sont identiques au témoin K8. Gains et pertes sur des diagnostics déjà ouverts. Aucun jeu inédit évalué, aucune promotion.

| Départs | Parties | Crédits | Gestes | Ouvertures interprétées | Avec commande |
|---|---:|---:|---:|---:|---:|
| A | 4/10 | 44/80 | 2 436 | 10 | 10 |
| B | 9/30 | 58/190 | 1 084 | 10 | 9 |
| Tous | 13/40 | 102/270 | 3 520 | 20 | 19 |

## Ce qui a modifié le choix

Sur SERI, trois décisions ont lieu avec deux lectures présentes, contact et expression. Si la première empêche la seconde, l'ouverture reste bloquée. 24 décisions mobilisent la restriction de liaisons de l'atlas, dix demandent plusieurs réductions successives. Toutes concordent avec H après comparaison par l'examinateur, y compris le retour. 18 substitutions vérifiées sur image et six crédits annoncés. Une option qui tranche les indéterminations par ordre ne change donc rien. Les 24 cas ont déjà un singleton avec la méthode complète.

Le croisement est décisif au geste 6 et la hiérarchie des contraintes au geste 10. La suppression de la combinaison binaire de masques n'a aucun effet sur ces parties. Enlever la couleur regroupe plusieurs suppressions, dont l'identité et le détail des couches. Ne pas interpréter cette intervention comme une preuve du rôle d'une couleur précise. La valeur des primitives de perception et de calcul programmées reste incluse. Le calcul direct outillé à l'identique, et la permutation, reproduisent les parcours et décisions des 40 départs. Aucune contribution propre du catalogue démontrée.

TR87 a un terme à compléter, sans moyen d'édition pour le modèle. Les six coïncidences rencontrées en lecture continue sur le parcours historique de SB26 n'entraînent aucune proposition de ce type en décision. Les détecteurs travaillent à l'ouverture et sur retour de leur geste.

## Interférence

Au huitième niveau de SS07, la première mesure demande 107 740 transitions au lieu de 104 148. Aucune hypothèse d'expression n'est publiée. Après 566 gestes et retours identiques, la capacité restante ne permet plus de finir le calcul au geste 567. Le compteur après tentative est à 44 contre 3 278. Même perte sans droit d'émettre. Le gain brut de six crédits masque cette interférence. Il faut préserver la concurrence des lectures tout en reconnaissant économiquement les conditions nécessaires à leur emploi.

## Comparaisons

640 départs, 56 127 gestes rejoués. Trajectoires identiques à K9 mesurées sur 40. CPU du pilote en secondes, p95 de la somme des trois phases d'une décision en ms. Les mesures de temps sont indicatives en exécution concurrente. Les transitions facturées incluent perceptions et vérifications.

| Condition | SERI | Gestes SERI | Jeux | Crédits | Gestes | Identiques | Développements | Transitions | CPU | p95 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 6 | 24 | 13 | 102 | 3520 | 40 | 387199 | 9685709 | 56,58 | 12,792 |
| prior | 0 | 0 | 13 | 97 | 3497 | 38 | 390142 | 8971348 | 56,16 | 12,423 |
| watch | 0 | 0 | 12 | 96 | 3496 | 39 | 387188 | 9448072 | 55,03 | 12,424 |
| existing | 0 | 0 | 13 | 97 | 3497 | 38 | 390142 | 9049921 | 56,30 | 12,655 |
| ungated | 6 | 24 | 13 | 102 | 3520 | 40 | 387199 | 9697997 | 55,97 | 12,306 |
| whole | 0 | 2 | 12 | 96 | 3498 | 39 | 387188 | 9456015 | 55,73 | 12,519 |
| one | 1 | 5 | 12 | 97 | 3501 | 39 | 387188 | 9486207 | 56,83 | 12,91 |
| flat | 2 | 9 | 12 | 98 | 3505 | 39 | 387188 | 9539116 | 55,74 | 12,677 |
| geometry | 6 | 24 | 13 | 102 | 3520 | 40 | 387199 | 9682617 | 57,09 | 12,951 |
| nopaint | 0 | 0 | 12 | 96 | 3496 | 39 | 387188 | 9447704 | 57,02 | 13,104 |
| nocount | 0 | 2 | 12 | 96 | 3498 | 39 | 387188 | 9457896 | 54,78 | 12,165 |
| noangle | 0 | 3 | 12 | 96 | 3499 | 39 | 387188 | 9464068 | 55,78 | 12,188 |
| nopair | 6 | 24 | 13 | 102 | 3520 | 40 | 387199 | 9670133 | 56,78 | 12,27 |
| first | 6 | 24 | 13 | 102 | 3520 | 40 | 387199 | 9685709 | 59,14 | 13,232 |
| direct | 6 | 24 | 13 | 102 | 3520 | 40 | 387199 | 9685709 | 57,72 | 12,395 |
| permuted | 6 | 24 | 13 | 102 | 3520 | 40 | 387199 | 9685709 | 59,57 | 13,23 |

Sur le bras principal, 17 premiers crédits, zéro undo et zéro reset, 29 branches au maximum, quatre coupures de calcul contre trois au témoin. 16 formes d'atlas citées sur l'ensemble. Le pic d'une décision atteint 1 428 ms. Le contrôle antérieur reproduit aussi les événements de K8. Les interventions n'ont pas de mémoire interpartie.

## Reproduction

Exécuter les parcours sur la source du protocole. Sur le dépôt des preuves, les contrôles suivants vérifient les reçus, les engagements et les données conservées.

```sh
node --test --test-concurrency=2 tests/unified/common-symbol-observations.test.mjs tests/unified/common-symbol-survey.test.mjs tests/unified/common-expression.test.mjs tests/unified/common-secondary.test.mjs tests/unified/common-activation.test.mjs tests/unified/common-expression-verdict.test.mjs
node --max-old-space-size=8192 scripts/unified/expression-verdict.mjs
node scripts/unified/distillation-register.mjs
```