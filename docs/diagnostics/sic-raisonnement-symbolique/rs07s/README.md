# RS-07S · Distinguer les suites de phases concurrentes

[Calcul](../../../../src/sic/phase-continuation.ts) · [Tests](../../../../tests/sic-phase-continuation.test.ts) · [EVAS](results.json) · [Comparaison](compare.json)

Une même apparence peut précéder des changements distincts. Le calcul conserve les possibilités concurrentes, puis allonge le contexte jusqu’à distinguer leurs suites observées. Sur une piste continue à intervalle constant, une suite compatible permet une projection. Seuls deux témoins de la même succession entre phases distinctes ouvrent C12. Les prévisions produites ne servent jamais de témoins. Une observation contradictoire intégrée à la piste peut provoquer une abstention ou un changement de contexte.

Sur EVAS, relecture des 65 décisions ayant déjà une trace temporelle. 51 abstentions avant la sélection d’un cycle. Sur les 14 trajets chronométrés, mêmes phases, mêmes cycles complets et 544 images exactes. Aucune ouverture de C12 pour la transition immédiate aux 14 départs. Le calcul est en comparaison, sans modification de la sélection active.

## Pourquoi conserver la mesure du cycle entier

Les 8 166 motifs binaires non constants de longueur 2 à 12 sont prolongés de neuf observations, autant que la confirmation utilisée par le lecteur d’exposition. Les deux méthodes reçoivent le même préfixe. On compare ensuite les trois longueurs de motif suivantes à la suite génératrice.

- 7 938 cycles identiques, dont deux erreurs communes. Un préfixe fini peut aussi être compatible avec une période plus courte que la période réelle.
- 222 abstentions du contexte et six autres désaccords. Sur les six, le contexte diverge de la suite génératrice et le cycle entier la retrouve.
- Huit erreurs au total pour le contexte contre deux pour le cycle direct. La parité sur EVAS seul aurait caché ces différences.

Décision de conserver une vérification de la périodicité sur toute l’histoire. Le contexte reste utile pour expliquer les apparences ambiguës. Il n’obtient aucune priorité sur le cycle. Les tests couvrent les références manquantes, une contradiction suivie d’un nouvel apprentissage, des symboles renommés et le besoin de deux observations indépendantes.

```powershell
$dir='docs/diagnostics/sic-raisonnement-symbolique/rs07s'
node "$dir/verify.mjs" .sic-iv08/k-release/sic-lot-1-review/campaign-2/EVAS-source-proof.json.gz
node "$dir/compare.mjs"
node --test tests/sic-phase-continuation.test.ts
```
