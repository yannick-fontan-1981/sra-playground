# U772 · Un seul effet visible peut conserver plusieurs causes

[Écart de décision U771](U771-resultats.md) · [Source FT09](distillation/FT09.md) · [Contrat](GSA-unification-modelisation-raisonnement-decision.md) · [Contrôles](../../scripts/unified/projection-trials.mjs)

**Hypothèse de révision.** Étant donnés un contexte observé, un geste et plusieurs lois possibles, regrouper les lois par résultat observable avant la commande. Un retour n’autorise à retirer que les lois dont la projection mesurable diffère de ce retour. Les causes qui donnent la même observation restent disponibles dans les contextes où elles se distingueront. Compter une prévision par résultat et conserver l’identité des explications compatibles. Ne jamais multiplier la confiance en comptant comme indépendants les effets identiques.

Le [premier consommateur](../../src/gsa/knowledge/common/conditional-field.mjs) compare les effets sur des supports liés. Une action locale et une action à la fois locale et distante coïncident lorsque la relation n’a pas de destinataire. Si la valeur peut évoluer dans deux directions, la mesure du sens reste possible. Une autre géométrie de marque conserve son propre état. Le contrôle supplémentaire silent inclut l’effet vide d’une action uniquement distante quand il n’y a pas de destinataire. L’absence de mesure demeure distincte d’une absence d’effet mesurée. La version antérieure reste intégralement disponible.

## Ce que la comparaison peut établir

Le pilote ne reçoit aucune indication de la cause correcte. L’examinateur seul compare les effectifs visibles, les hypothèses encore possibles et les décisions. Les données A+B sont exposées, les mises au point de FT09 comprises. Avant la campagne, le contrôle du projet court a retrouvé les six crédits lorsque les deux explications sont conservées. Confirmer l’attribution sur le gel et vérifier les 39 autres parcours.

| Bras | Interprétation |
|---|---|
| prior, early | Révision U771a avec classement complet ou programme court |
| model, first | Conservation du groupe des causes avec classement complet ou programme court |
| ranked, drop | Même calcul et mêmes mesures, mais seul le représentant de chaque groupe peut influencer la suite |
| unlinked, neutral | Le classement est payé puis écarté, avec conservation ou suppression du reste du groupe |
| silent, silentfirst, silentdrop | La possibilité distante sans effet local est aussi mesurable, classement, premier projet puis retrait de la conservation |
| direct, permuted | Calcul direct et permutation avec duplication de preuves |
| relative | La seule relation au témoin, avec premier projet court |

Les quatre issues drop, ranked, first et model mesurent l’interaction entre la conservation et le classement. Comparer les décisions et les dépenses avant le premier retour utile, puis l’effet de la réduction de l’ensemble des causes sur le projet suivant. La prédiction est une compensation possible. L’avantage mesuré de la préférence informative peut disparaître lorsque les deux causes indiscernables sont conservées.

La portée reste celle du mécanisme éprouvé. Les six niveaux de FT09 ne deviennent pas six mondes indépendants. La suite exigera des mondes C dont l’apparence initiale permet plusieurs explications, une preuve utile à un autre mécanisme et une abstention légitime si les effets ne sont jamais séparables. Aucun test ni apprentissage sur le jury. Les deux pilotes ordinaires et les budgets sont conservés.

```sh
node --test tests/unified/common-projection-support.test.mjs tests/unified/common-relative-samples.test.mjs tests/unified/common-constraint-composition.test.mjs
node scripts/unified/projection-trials.mjs ../u-lab/U772-matrix model,prior,direct,permuted,first,early,drop,ranked,unlinked,neutral,silent,silentfirst,silentdrop,relative 4
```
