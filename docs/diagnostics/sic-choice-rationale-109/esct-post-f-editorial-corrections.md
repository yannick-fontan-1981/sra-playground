# ESCT après F — corrections de formulation à partir des faits retenus

## Portée exacte

Source native relue : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. Source de recomposition : `988826986ad637fb7bc049a3399812bd3e87d281` ; producteur propre d’empreinte `9937f433752562b8013b39d7976b6da35d80e3128171565c3a69f49b7e2486b7`.

La comparaison réutilise les **101 décisions de route** conservées dans le reçu natif local F. **37 actions** changent : 31 Why, 7 Check et 3 Observed. Les faits de décision sont vérifiés inchangés par le script. Il ne s’agit pas d’un rejeu : ni la victoire ni les couleurs ni la note ne sont transférées à la source modifiée. La note native F reste 3,3/5.

## Changements génériques

- Une avance temporelle est exprimée comme une avance de cinq tours au passage, et non comme une action qui se déroule pendant cinq tours.
- L’observation d’une marque demande si elle est visible. Elle ne présuppose plus sa visibilité précédente.
- L’attente de réouverture dépend de l’état préalable : le passage doit s’ouvrir quand il était fermé ; « remains open » est réservé au cas où il était déjà ouvert.
- La préparation distingue le maintien requis par le plan du maintien effectivement confirmé. Une intervention masquée par la pièce conserve son statut non confirmé.
- La reprise du passage nomme son ouverture observée avant d’approcher pour libérer la pièce. L’accompagnement exprime une distance vers la destination, plutôt que la distance « de » l’objet.

## Avant/après ancrés

### Niveau 3, action 40, reason

**Composé F :** The model predicts that the brown rival enters the passage at row 5, column 9 before the green marked piece at row 2, column 4 over 5 turns. The magenta cursor can reach the passage at row 5, column 9 within 7 moves. The magenta cursor approaches the square at row 5, column 9 to check whether Space may close the square at row 5, column 9 to block the entry of the brown rival.

**Recomposé après F :** The model predicts that the brown rival leads the green marked piece at row 2, column 4 by 5 turns at the passage at row 5, column 9. The magenta cursor can reach the passage at row 5, column 9 within 7 moves. The magenta cursor approaches the square at row 5, column 9 to check whether Space may close the square at row 5, column 9 to block the entry of the brown rival.

### Niveau 4, action 69, expectation

**Composé F :** Check whether the yellow rival stays at the square at row 5, column 9. Check whether the next mark of the yellow rival remains visible. Check whether the green marked piece at row 5, column 11 reaches row 5, column 10.

**Recomposé après F :** Check whether the yellow rival stays at the square at row 5, column 9. Check whether the next mark of the yellow rival is visible. Check whether the green marked piece at row 5, column 11 reaches row 5, column 10.

### Niveau 5, action 81, result

**Composé F :** The magenta cursor at row 3, column 5 stayed in place. The green marked piece at row 3, column 5 stayed in place. The rivals did not enter the square at row 3, column 5. The hold of the green marked piece remains unclear. The small mark of the green marked piece points to row 3, column 6.

**Recomposé après F :** The magenta cursor at row 3, column 5 stayed in place. The green marked piece at row 3, column 5 stayed in place. The rivals did not enter the square at row 3, column 5. The green marked piece covers the square at row 3, column 5, so the hold of the green marked piece remains unconfirmed. The small mark of the green marked piece points to row 3, column 6.

### Niveau 5, action 82, reason

**Composé F :** The green marked piece at row 3, column 5 remains held. The selected route at the passage at row 4, column 5 avoids the visited squares and the visible rivals and the marks of the rivals. The selected route minimizes the length among 1 compared route.

**Recomposé après F :** The plan keeps the green marked piece at row 3, column 5 in place during the preparation of the new route. The hold of the green marked piece at row 3, column 5 remains unconfirmed. The selected route at the passage at row 4, column 5 avoids the visited squares and the visible rivals and the marks of the rivals. The selected route minimizes the length among 1 compared route.

### Niveau 5, action 82, expectation

**Composé F :** Check whether the magenta cursor reaches row 4, column 5. Check whether the gray wall at row 3, column 5 remains closed. Check whether the green marked piece at row 3, column 5 stays in place.

**Recomposé après F :** Check whether the magenta cursor reaches row 4, column 5. The plan requires that the gray inferred wall at row 3, column 5 remains closed. Check whether the green marked piece at row 3, column 5 stays in place.

### Niveau 5, action 84, reason

**Composé F :** The green marked piece at row 3, column 5 remains held beside the new passage. The magenta cursor must reach the square at row 3, column 5 to release the green marked piece at row 3, column 5.

**Recomposé après F :** The new passage at row 4, column 5 is open beside the green marked piece at row 3, column 5. The magenta cursor must reach the square at row 3, column 5 to release the green marked piece at row 3, column 5.

### Niveau 6, action 114, expectation

**Composé F :** Check whether the brown rival stays at the square at row 8, column 9. Check whether the next mark of the brown rival does not remain visible. Check whether the green marked piece at row 6, column 8 reaches row 7, column 8.

**Recomposé après F :** Check whether the brown rival stays at the square at row 8, column 9. Check whether the next mark of the brown rival is visible. Check whether the green marked piece at row 6, column 8 reaches row 7, column 8.

### Niveau 6, action 115, expectation

**Composé F :** Check whether the passage at row 8, column 9 remains open. Check whether the brown rival does not remain visible. Check whether the green marked piece at row 7, column 8 reaches row 8, column 8.

**Recomposé après F :** Check whether the passage at row 8, column 9 opens. Check whether the brown rival is not visible. Check whether the green marked piece at row 7, column 8 reaches row 8, column 8.

## Vérification et limites

Les 26 tests ciblés passent : 4 contre-épreuves éditoriales ancrées aux faits natifs F ; 5 tests de clarté ; 11 tests de continuité native ; 6 tests de transfert. Les scénarios de transfert modifient forme, palette, position et commandes, avec ambiguïtés et contradictions. Les nouvelles contre-épreuves couvrent une marque absente, deux autres cibles/couleurs, un passage déjà ouvert et un maintien couvert non confirmé.

Le contrôle global `npm run test:sic-continuity` et un rejeu ciblé propre restent nécessaires avant toute nouvelle qualification de production. Ces résultats ciblés ne sont pas le verdict global du gel F et ne modifient aucun de ses reçus.

Restent à améliorer : 17 attentes composées absentes (A1–16 et A118), retours génériques au premier niveau et à A118, répétitions et longueurs de certains Why, repères visuels et question « quelle preuve nouvelle confirme le maintien ? ». La seule correction de grammaire ne suffit pas à admettre ces champs en blanc.

## Reproduire la comparaison

```bash
node scripts/compare-sic-route-editorial-wording.mjs docs/diagnostics/sic-choice-rationale-109/esct-f-editorial-source-proof.json.gz /tmp/esct-wording.json
node --test tests/sic-observed-route-editorial-corrections.test.ts tests/sic-observed-route-clarity.test.ts tests/sic-observed-route-continuity.test.ts tests/sic-observed-route-transfer.test.ts
```

[Comparaison complète et références natives](esct-post-f-wording-comparison.json.gz).
