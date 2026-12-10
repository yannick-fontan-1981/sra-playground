# SC25 — revue native e331b3a0

Source **e331b3a0f9923bc8ff1ec095373a72d1e0535d24**, run **48474765014**, artefact **16367124541**. Le reçu valide le parcours depuis L1 ; les textes sont jugés séparément.

## Portée et note 3.3/5

62 actions, 186 jugements ; séquences globales : 1, 2, 3, 4, 5, 6, 7, 8, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 34, 35, 36, 37, 38, 39, 40, 46, 47, 48, 49, 50, 60, 61, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 119, 120, 121, 122, 123, 136, 137, 138, 139, 140, 143, 144, 145, 146, 147, 150, 151, 152, 153.

Niveaux relus : [1, 2, 3, 4, 6]. Niveaux intégralement relus : [2]. Actions non relues : 91.

Les héritages des trois champs, Observed composé, la commande et le hash avant sont identiques à F sur toutes les actions du jeu. Le reçu confirme aussi traces, effets, préfixes et budgets identiques. Cette preuve de parcours ne vaut pas admission éditoriale.

| Champ | Éligible blanc après intégration | Héritage orange |
|---|---:|---:|
| Why | 28 | 34 |
| Check | 52 | 10 |
| Observed | 0 | 62 |

## Cinq axes — uniquement la portée ci-dessus

| Axe | Note | Justification |
|---|---:|---|
| clarity | 3/5 | Lieux de l’exemple, du panneau, de l’inset et de la barrière sont présents. Le lien de correspondance et quelques contrôles restent ambigus. |
| fidelity | 3/5 | Le tir est conditionnel et l’étape future d’alignement est séparée du geste immédiat. La hausse de jauge est encore demandée trop tôt ; cas préparés communs ouverts. |
| continuity | 2.5/5 | Le dernier clic, le tir puis le trajet sont mieux reliés. Les retours composés perdent toujours les transitions physiques et la limite du contact final. |
| evidence | 3.5/5 | Landmarks, données de préparation et openingRefs exacts ; neuf transitions inspectées. Portée de 62 actions, sans lecture du niveau5. |
| decisiveCoverage | 4.6/5 | Présence mécanique des trois champs uniquement aux moments décisifs inclus dans la portée relue. Ne vaut ni jugement qualitatif ni admission. |

## Actions à ouvrir et preuves

### Niveau 1, action globale 1

Why: éligible / Check: orange / Observed: orange.

**Why — hérité :** The panel has nine squares in an alternating pattern. SIC tests the first square in reading order among the four edge-center squares, at row 51, column 31, to see whether the panel demonstrates a pattern for preparing the moving piece.

**Composé :** The panel at pixel (31, 56) has 9 alternating squares. The square of the panel at pixel (31, 51) ranks first among the group of 4 squares at the centers of the edges of the panel at pixel (31, 56) with the order of the observation. Check whether the click at pixel (31, 51) shows the demonstration to prepare the moving piece at pixel (41, 21).

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check which input squares change during the return and whether they keep that appearance after the animation.

**Composé :** Identify the changed squares of the panel at pixel (31, 56) during the animation. Check whether the appearance of the squares remains unchanged after the animation.

Le contrôle cite les carrés changés pendant l’animation puis une apparence inchangée sans préciser que c’est celle des carrés ainsi surlignés ; le point de comparaison est ambigu.

**Observed — hérité :** The change in animation frame 2 was temporary. A patch of 9 connected pixels changed from one color to another between row 50, column 30 and row 52, column 32. The input panel changed at 4 squares during the demonstration. Those squares returned to their starting colors before the next command.

**Composé :** 9 pixels changed on frame 2.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The change in animation frame 2 was temporary. A patch of 9 connected pixels changed from one color to another between row 50, column 30 and row 52, column 32. The input panel changed at 4 squares during the demonstration. Those squares returned to their starting colors before the next command.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 1, action globale 2

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The demonstration highlighted the square at row 51, column 31. It is the first of 4 marked squares still showing their starting color.

**Composé :** The earlier demonstration marked the square of the panel at pixel (31, 51). The square of the panel at pixel (31, 51) ranks first among 4 unchanged squares with the order of the observation. SIC repeats the pattern to prepare the moving piece at pixel (41, 21) to reach the matching region at pixel (15, 20).

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check whether the selected square changes appearance before copying the next one.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 51) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 51, column 31 changed from white to green as expected. 1 of 4 indicated input squares now differ from their starting colors.

**Composé :** 9 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 51, column 31 changed from white to green as expected. 1 of 4 indicated input squares now differ from their starting colors.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 1, action globale 3

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The demonstration highlighted the square at row 56, column 26. It is the first of 3 marked squares still showing their starting color.

**Composé :** The earlier demonstration marked the square of the panel at pixel (26, 56). The square of the panel at pixel (26, 56) ranks first among 3 unchanged squares with the order of the observation. SIC repeats the pattern to prepare the moving piece at pixel (41, 21) to reach the matching region at pixel (15, 20).

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check whether the selected square changes appearance before copying the next one.

**Composé :** Check whether the appearance of the square of the panel at pixel (26, 56) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 56, column 26 changed from white to green as expected. 2 of 4 indicated input squares now differ from their starting colors.

**Composé :** 13 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 56, column 26 changed from white to green as expected. 2 of 4 indicated input squares now differ from their starting colors.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 1, action globale 4

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The demonstration highlighted the square at row 56, column 36. It is the first of 2 marked squares still showing their starting color.

**Composé :** The earlier demonstration marked the square of the panel at pixel (36, 56). The square of the panel at pixel (36, 56) ranks first among 2 unchanged squares with the order of the observation. SIC repeats the pattern to prepare the moving piece at pixel (41, 21) to reach the matching region at pixel (15, 20).

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check whether the selected square changes appearance before copying the next one.

**Composé :** Check whether the appearance of the square of the panel at pixel (36, 56) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 56, column 36 changed from white to green as expected. 3 of 4 indicated input squares now differ from their starting colors.

**Composé :** 9 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 56, column 36 changed from white to green as expected. 3 of 4 indicated input squares now differ from their starting colors.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 1, action globale 5

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The demonstration highlighted the square at row 61, column 31. This is the last square in that pattern that still shows its starting color.

**Composé :** The earlier demonstration marked the square of the panel at pixel (31, 61). The square of the panel at pixel (31, 61) is the last square of the pattern with the initial color. The click at pixel (31, 61) completes the pattern of 4 marks to prepare the moving piece at pixel (41, 21) to reach the matching region at pixel (15, 20).

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check for a change in the last square and in the moving piece after the full pattern has been entered.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 61) changes. Compare the footprint of the moving piece at pixel (41, 21) and the position of the moving piece at pixel (41, 21) after the complete pattern.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 61, column 31 changed from white to gray as expected. The piece’s footprint changed from 4 × 4 pixels to 2 × 2 pixels.

**Composé :** 58 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 61, column 31 changed from white to gray as expected. The piece’s footprint changed from 4 × 4 pixels to 2 × 2 pixels.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 1, action globale 6

Why: éligible / Check: orange / Observed: orange.

**Why — hérité :** The piece is prepared, and access depends on which direction it moves after this command.

**Composé :** The route of the matching region at pixel (15, 20) requires the measured direction. Check whether the selected command moves the moving piece at pixel (40, 20).

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Compare its new position with the matching region and record the displacement.

**Composé :** Identify the new position of the moving piece at pixel (40, 20).

Identifier seulement la nouvelle position omet de mesurer le déplacement et de le comparer à la région cible, contrôles utiles pour cette première commande.

**Observed — hérité :** The piece reached row 20, column 38 on the approach to the matching region.

**Composé :** A pattern moved from pixel (40, 20) to pixel (38, 20). The return supported the prediction after Left.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The piece reached row 20, column 38 on the approach to the matching region.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 1, action globale 7

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The piece is prepared. The measured movement gives the next step toward the matching region.

**Composé :** The earlier return supported the measured displacement. The moving piece at pixel (38, 20) approaches the matching region at pixel (15, 20) with the measured move. The projected move reduces the distance of the region at pixel (15, 20) from 23 pixels to 21 pixels.

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check the prepared piece at row 20, column 36. The route still has to reach the matching region.

**Composé :** Check whether the center of the moving piece at pixel (38, 20) reaches pixel (36, 20).

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The piece reached row 20, column 36 on the approach to the matching region.

**Composé :** A pattern moved from pixel (38, 20) to pixel (36, 20). The return supported the prediction after Left.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The piece reached row 20, column 36 on the approach to the matching region.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 1, action globale 8

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The piece is prepared. The measured movement gives the next step toward the matching region.

**Composé :** The earlier return supported the measured displacement. The moving piece at pixel (36, 20) approaches the matching region at pixel (15, 20) with the measured move. The projected move reduces the distance of the region at pixel (15, 20) from 21 pixels to 19 pixels.

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check the prepared piece at row 20, column 34. The route still has to reach the matching region.

**Composé :** Check whether the center of the moving piece at pixel (36, 20) reaches pixel (34, 20).

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The piece reached row 20, column 34 on the approach to the matching region.

**Composé :** A pattern moved from pixel (36, 20) to pixel (34, 20). The return supported the prediction after Left.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The piece reached row 20, column 34 on the approach to the matching region.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 1, action globale 16

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The piece is prepared. The measured movement gives the next step toward the matching region.

**Composé :** The earlier return supported the measured displacement. The moving piece at pixel (20, 20) approaches the matching region at pixel (15, 20) with the measured move. The projected move reduces the distance of the region at pixel (15, 20) from 5 pixels to 3 pixels.

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check the prepared piece at row 20, column 18. The route still has to reach the matching region.

**Composé :** Check whether the center of the moving piece at pixel (20, 20) reaches pixel (18, 20).

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The piece reached row 20, column 18 on the approach to the matching region.

**Composé :** A pattern moved from pixel (20, 20) to pixel (18, 20). The return supported the prediction after Left.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The piece reached row 20, column 18 on the approach to the matching region.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 1, action globale 17

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The measured movement projects the prepared piece onto the matching region. This command tests what contact does.

**Composé :** The earlier return supported the measured displacement. The moving piece at pixel (18, 20) approaches the matching region at pixel (15, 20) with the measured move. Check whether the contact at pixel (15, 20) opens the access.

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check the prepared piece at row 20, column 16 and whether contact grants access.

**Composé :** Check whether the center of the moving piece at pixel (18, 20) reaches pixel (16, 20). Check whether the contact opens the access.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The measured movement projected a landing at row 20, column 16, overlapping the marked region centred at row 20, column 15. This image shows 4 pixels changing inside the starting footprint. The projected footprint keeps its earlier appearance in this image. The final position remains unverified in the animation. The game recorded another completed level.

**Composé :** SIC completed level 1.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The measured movement projected a landing at row 20, column 16, overlapping the marked region centred at row 20, column 15. This image shows 4 pixels changing inside the starting footprint. The projected footprint keeps its earlier appearance in this image. The final position remains unverified in the animation. The game recorded another completed level. La progression ou le déplacement global ne prouve pas le contact ou la transformation du second objet ; l’incertitude explicite doit rester visible.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 2, action globale 18

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The visible sample marks the square at row 51, column 26. It is the first of 3 marked squares still showing their starting color.

**Composé :** The position of the square of the panel at pixel (26, 51) matches the position of the mark of the small example at pixel (13, 52). The square of the panel at pixel (26, 51) ranks first among 3 unchanged squares with the order of the observation. SIC repeats the pattern to prepare the moving piece at pixel (33, 37) to reach the matching region at pixel (33, 13).

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check whether the selected square changes appearance before copying the next one.

**Composé :** Check whether the appearance of the square of the panel at pixel (26, 51) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 51, column 26 changed from white to green as expected. 1 of 3 indicated input squares now differ from their starting colors.

**Composé :** 13 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 51, column 26 changed from white to green as expected. 1 of 3 indicated input squares now differ from their starting colors.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 2, action globale 19

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The visible sample marks the square at row 51, column 31. It is the first of 2 marked squares still showing their starting color.

**Composé :** The position of the square of the panel at pixel (31, 51) matches the position of the mark of the small example at pixel (16, 52). The square of the panel at pixel (31, 51) ranks first among 2 unchanged squares with the order of the observation. SIC repeats the pattern to prepare the moving piece at pixel (33, 37) to reach the matching region at pixel (33, 13).

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check whether the selected square changes appearance before copying the next one.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 51) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 51, column 31 changed from white to green as expected. 2 of 3 indicated input squares now differ from their starting colors.

**Composé :** 13 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 51, column 31 changed from white to green as expected. 2 of 3 indicated input squares now differ from their starting colors.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 2, action globale 20

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The visible sample marks the square at row 56, column 31. This is the last square in that pattern that still shows its starting color.

**Composé :** The position of the square of the panel at pixel (31, 56) matches the position of the mark of the small example at pixel (16, 55). The square of the panel at pixel (31, 56) is the last square of the pattern with the initial color. The click at pixel (31, 56) completes the pattern of 3 marks to prepare the moving piece at pixel (33, 37) to reach the matching region at pixel (33, 13).

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check for a change in the last square and in the moving piece after the full pattern has been entered.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 56) changes. Compare the footprint of the moving piece at pixel (33, 37) and the position of the moving piece at pixel (33, 37) after the complete pattern.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 56, column 31 changed from white to gray as expected. The piece moved from row 37, column 33 to row 21, column 33 and its footprint remained 4 × 4 pixels.

**Composé :** 71 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 56, column 31 changed from white to gray as expected. The piece moved from row 37, column 33 to row 21, column 33 and its footprint remained 4 × 4 pixels.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 2, action globale 21

Why: éligible / Check: orange / Observed: orange.

**Why — hérité :** The piece is prepared, and access depends on which direction it moves after this command.

**Composé :** The route of the matching region at pixel (33, 13) requires the measured direction. Check whether the selected command moves the moving piece at pixel (33, 21).

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Compare its new position with the matching region and record the displacement.

**Composé :** Identify the new position of the moving piece at pixel (33, 21).

Identifier seulement la nouvelle position omet de mesurer le déplacement et de le comparer à la région cible, contrôles utiles pour cette première commande.

**Observed — hérité :** The piece reached row 17, column 33 on the approach to the matching region.

**Composé :** A pattern moved from pixel (32, 20) to pixel (32, 16). The return supported the prediction after Up.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The piece reached row 17, column 33 on the approach to the matching region.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 2, action globale 22

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The measured movement projects the prepared piece onto the matching region. This command tests what contact does.

**Composé :** The earlier return supported the measured displacement. The moving piece at pixel (33, 17) approaches the matching region at pixel (33, 13) with the measured move. Check whether the contact at pixel (33, 13) opens the access.

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check the prepared piece at row 13, column 33 and whether contact grants access.

**Composé :** Check whether the center of the moving piece at pixel (33, 17) reaches pixel (33, 13). Check whether the contact opens the access.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The measured movement projected a landing at the centre of the marked region at row 13, column 33. This image shows 16 pixels changing inside the starting footprint. The projected footprint keeps its earlier appearance in this image. The final position remains unverified in the animation. The game recorded another completed level.

**Composé :** SIC completed level 2.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The measured movement projected a landing at the centre of the marked region at row 13, column 33. This image shows 16 pixels changing inside the starting footprint. The projected footprint keeps its earlier appearance in this image. The final position remains unverified in the animation. The game recorded another completed level. La progression ou le déplacement global ne prouve pas le contact ou la transformation du second objet ; l’incertitude explicite doit rester visible.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 3, action globale 23

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The route needs a clear line to the inset at row 24, column 57 before SIC can test the distant barrier at row 36, column 29. In 1 move, the route reaches row 24, column 41 facing right.

**Composé :** The color of the mark at pixel (57, 24) matches the color of the closed passage at pixel (29, 36). The selected move prepares the clear line of the inset at pixel (57, 24) to test the opening of the closed passage at pixel (29, 36). The approach of the position of the alignment at pixel (41, 24) requires 1 move. The route predicts that the moving piece at pixel (37, 24) has the heading of the rightward direction at pixel (41, 24).

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check whether the piece reaches row 24, column 41 facing right.

**Composé :** Check whether the center of the moving piece at pixel (37, 24) reaches pixel (41, 24). Check whether the moving piece at pixel (37, 24) has the heading of the rightward direction.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The piece reached row 24, column 41 and faces right. The line to the inset at row 24, column 57 is clear.

**Composé :** 32 pixels changed. The return supported the prediction after Right.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The piece reached row 24, column 41 and faces right. The line to the inset at row 24, column 57 is clear.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 3, action globale 24

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small example marks row 52, column 16. Copy that mark into the panel at row 51, column 31. Completing the pattern lets SIC test the aimed effect on the inset at row 24, column 57 and the barrier at row 36, column 29.

**Composé :** The position of the square of the panel at pixel (31, 51) matches the position of the mark of the small example at pixel (16, 52). The square of the panel at pixel (31, 51) ranks first among 3 unchanged squares with the order of the observation. SIC repeats the pattern to test the opening of the closed passage at pixel (29, 36) with the remote effect at the inset at pixel (57, 24). The moving piece at pixel (41, 24) points toward the inset at pixel (57, 24). The color of the mark at pixel (57, 24) matches the color of the closed passage at pixel (29, 36).

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that the selected cell changes and earlier selections stay in place.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 51) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 51, column 31 changed from white to green as expected.

**Composé :** 13 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 51, column 31 changed from white to green as expected.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 3, action globale 25

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small example marks row 55, column 16. Copy that mark into the panel at row 56, column 31. Completing the pattern lets SIC test the aimed effect on the inset at row 24, column 57 and the barrier at row 36, column 29.

**Composé :** The position of the square of the panel at pixel (31, 56) matches the position of the mark of the small example at pixel (16, 55). The square of the panel at pixel (31, 56) ranks first among 2 unchanged squares with the order of the observation. SIC repeats the pattern to test the opening of the closed passage at pixel (29, 36) with the remote effect at the inset at pixel (57, 24). The moving piece at pixel (41, 24) points toward the inset at pixel (57, 24). The color of the mark at pixel (57, 24) matches the color of the closed passage at pixel (29, 36).

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that the selected cell changes and earlier selections stay in place.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 56) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 56, column 31 changed from white to green as expected. The previously selected cells kept their colors.

**Composé :** 9 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 56, column 31 changed from white to green as expected. The previously selected cells kept their colors.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 3, action globale 26

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The piece faces the inset at row 24, column 57. The input pattern copies 3 marked squares from the example. Send the effect and check whether it clears the barrier at row 36, column 29.

**Composé :** The position of the square of the panel at pixel (31, 61) matches the position of the mark of the small example at pixel (16, 58). The square of the panel at pixel (31, 61) is the last square of the pattern with the initial color. The click at pixel (31, 61) completes the pattern of 3 marks to test the opening of the closed passage at pixel (29, 36) with the remote effect at the inset at pixel (57, 24). The moving piece at pixel (41, 24) points toward the inset at pixel (57, 24). The color of the mark at pixel (57, 24) matches the color of the closed passage at pixel (29, 36).

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Watch the effect travel to the inset and check whether the remote barrier disappears.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 61) changes. Check whether the remote effect reaches the inset at pixel (57, 24) during the animation. Check whether the closed passage at pixel (29, 36) opens after the animation.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The visible effect travelled to the inset at row 24, column 57 before the barrier at row 36, column 29 cleared.

**Composé :** 63 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The visible effect travelled to the inset at row 24, column 57 before the barrier at row 36, column 29 cleared.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 3, action globale 34

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The return already showed that the barrier cleared. This step advances through that opening toward the exit.

**Composé :** The earlier returns confirmed the opening at pixel (29, 36). The route can reach the marked exit at pixel (25, 40).

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check the landing and whether the game advances at the framed exit.

**Composé :** Check whether the center of the moving piece at pixel (29, 40) reaches pixel (25, 40). Check whether the moving piece at pixel (29, 40) has the heading of the leftward direction. Check whether the game advances the level.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The measured movement projected a landing at the centre of the marked region at row 40, column 25. This image shows 16 pixels changing inside the starting footprint. The projected footprint keeps its earlier appearance in this image. The final position remains unverified in the animation. The game recorded another completed level.

**Composé :** SIC completed level 3.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The measured movement projected a landing at the centre of the marked region at row 40, column 25. This image shows 16 pixels changing inside the starting footprint. The projected footprint keeps its earlier appearance in this image. The final position remains unverified in the animation. The game recorded another completed level. La progression ou le déplacement global ne prouve pas le contact ou la transformation du second objet ; l’incertitude explicite doit rester visible.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 4, action globale 35

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The current footprint is too wide for the planned alignment. This input pattern is linked to the smaller footprint.

**Composé :** SIC selects the example at pixel (5, 5) to prepare the smaller footprint for the next route. The earlier return supported the resize.

La réduction et l’exemple sont nommés ; le besoin d’une empreinte plus étroite pour l’alignement disparaît derrière «next route».

**Check — hérité :** Check which input cells are ready for copying after selecting the pattern.

**Composé :** Check whether the panel at pixel (31, 56) shows 4 matching marks. Check whether the moving piece at pixel (37, 21) stays in place.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The 4 input cells from the example changed color. The other input cells kept their starting colors.

**Composé :** 36 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The 4 input cells from the example changed color. The other input cells kept their starting colors.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 4, action globale 36

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small example marks row 2, column 5. Copy that mark into the panel at row 51, column 31. This pattern prepares the smaller footprint needed for alignment.

**Composé :** The position of the square of the panel at pixel (31, 51) matches the position of the mark of the small example at pixel (5, 2). The square of the panel at pixel (31, 51) ranks first among 4 unchanged squares with the order of the observation. SIC repeats the pattern to prepare the smaller footprint for the next route.

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that the selected cell changes and earlier selections stay in place.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 51) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 51, column 31 changed from white to green as expected.

**Composé :** 9 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 51, column 31 changed from white to green as expected.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 4, action globale 37

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small example marks row 5, column 2. Copy that mark into the panel at row 56, column 26. This pattern prepares the smaller footprint needed for alignment.

**Composé :** The position of the square of the panel at pixel (26, 56) matches the position of the mark of the small example at pixel (2, 5). The square of the panel at pixel (26, 56) ranks first among 3 unchanged squares with the order of the observation. SIC repeats the pattern to prepare the smaller footprint for the next route.

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that the selected cell changes and earlier selections stay in place.

**Composé :** Check whether the appearance of the square of the panel at pixel (26, 56) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 56, column 26 changed from white to green as expected. The previously selected cells kept their colors.

**Composé :** 13 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 56, column 26 changed from white to green as expected. The previously selected cells kept their colors.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 4, action globale 38

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small example marks row 5, column 8. Copy that mark into the panel at row 56, column 36. This pattern prepares the smaller footprint needed for alignment.

**Composé :** The position of the square of the panel at pixel (36, 56) matches the position of the mark of the small example at pixel (8, 5). The square of the panel at pixel (36, 56) ranks first among 2 unchanged squares with the order of the observation. SIC repeats the pattern to prepare the smaller footprint for the next route.

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that the selected cell changes and earlier selections stay in place.

**Composé :** Check whether the appearance of the square of the panel at pixel (36, 56) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 56, column 36 changed from white to green as expected. The previously selected cells kept their colors.

**Composé :** 13 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 56, column 36 changed from white to green as expected. The previously selected cells kept their colors.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 4, action globale 39

Why: orange / Check: orange / Observed: orange.

**Why — hérité :** The input pattern for a smaller footprint is set. The planned alignment needs the narrower piece.

**Composé :** The position of the square of the panel at pixel (31, 61) matches the position of the mark of the small example at pixel (5, 8). The square of the panel at pixel (31, 61) is the last square of the pattern with the initial color. The click at pixel (31, 61) completes the pattern of 4 marks to prepare the smaller footprint for the next route.

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check whether the piece becomes smaller and keeps its heading.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 61) changes. Check whether the footprint of the moving piece at pixel (37, 21) has the width of 2 pixels and the height of 2 pixels. Compare the heading of the moving piece at pixel (37, 21).

Les dimensions de l’empreinte sont explicites, mais «Compare the heading» perd le maintien de l’orientation attendu par les faits, sans dire quel résultat comparer.

**Observed — hérité :** The returned piece has the expected smaller outline at row 20, column 36 and faces down.

**Composé :** 58 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The returned piece has the expected smaller outline at row 20, column 36 and faces down.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 4, action globale 40

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The route needs a clear line to the inset at row 30, column 9 before SIC can test the distant barrier at row 37, column 49. In 6 moves, the route reaches row 30, column 34 facing left.

**Composé :** The color of the mark at pixel (9, 30) matches the color of the closed passage at pixel (49, 37). The selected move prepares the clear line of the inset at pixel (9, 30) to test the opening of the closed passage at pixel (49, 37). The approach of the position of the alignment at pixel (34, 30) requires 6 moves. The route predicts that the moving piece at pixel (36, 20) has the heading of the leftward direction at pixel (34, 30).

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check whether the piece reaches row 22, column 36 facing down.

**Composé :** Check whether the center of the moving piece at pixel (36, 20) reaches pixel (36, 22). Check whether the moving piece at pixel (36, 20) has the heading of the downward direction.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The piece reached row 22, column 36 and faces down. The route still needs a clear line to the inset.

**Composé :** A pattern moved from pixel (36, 20) to pixel (36, 22). The return supported the prediction after Down.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The piece reached row 22, column 36 and faces down. The route still needs a clear line to the inset.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 4, action globale 46

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The narrower piece is ready. It now needs the input pattern that produces the aimed effect.

**Composé :** SIC selects the example at pixel (5, 16) to test the opening of the closed passage at pixel (49, 37) with the remote effect at the inset at pixel (9, 30). The earlier return supported the effect. The moving piece at pixel (34, 30) points toward the inset at pixel (9, 30). The color of the mark at pixel (9, 30) matches the color of the closed passage at pixel (49, 37).

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check which input cells are ready for copying after selecting the pattern.

**Composé :** Check whether the panel at pixel (31, 56) shows 3 matching marks. Check whether the moving piece at pixel (34, 30) stays in place.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The 3 input cells from the example changed color. The other input cells kept their starting colors.

**Composé :** 27 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The 3 input cells from the example changed color. The other input cells kept their starting colors.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 4, action globale 47

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small example marks row 13, column 5. Copy that mark into the panel at row 51, column 31. Completing the pattern lets SIC test the aimed effect on the inset at row 30, column 9 and the barrier at row 37, column 49.

**Composé :** The position of the square of the panel at pixel (31, 51) matches the position of the mark of the small example at pixel (5, 13). The square of the panel at pixel (31, 51) ranks first among 3 unchanged squares with the order of the observation. SIC repeats the pattern to test the opening of the closed passage at pixel (49, 37) with the remote effect at the inset at pixel (9, 30). The moving piece at pixel (34, 30) points toward the inset at pixel (9, 30). The color of the mark at pixel (9, 30) matches the color of the closed passage at pixel (49, 37).

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that the selected cell changes and earlier selections stay in place.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 51) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 51, column 31 changed from white to green as expected.

**Composé :** 9 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 51, column 31 changed from white to green as expected.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 4, action globale 48

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small example marks row 16, column 5. Copy that mark into the panel at row 56, column 31. Completing the pattern lets SIC test the aimed effect on the inset at row 30, column 9 and the barrier at row 37, column 49.

**Composé :** The position of the square of the panel at pixel (31, 56) matches the position of the mark of the small example at pixel (5, 16). The square of the panel at pixel (31, 56) ranks first among 2 unchanged squares with the order of the observation. SIC repeats the pattern to test the opening of the closed passage at pixel (49, 37) with the remote effect at the inset at pixel (9, 30). The moving piece at pixel (34, 30) points toward the inset at pixel (9, 30). The color of the mark at pixel (9, 30) matches the color of the closed passage at pixel (49, 37).

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that the selected cell changes and earlier selections stay in place.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 56) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 56, column 31 changed from white to green as expected. The previously selected cells kept their colors.

**Composé :** 13 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 56, column 31 changed from white to green as expected. The previously selected cells kept their colors.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 4, action globale 49

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The piece faces the inset at row 30, column 9. The input pattern copies 3 marked squares from the example. Send the effect and check whether it clears the barrier at row 37, column 49.

**Composé :** The position of the square of the panel at pixel (31, 61) matches the position of the mark of the small example at pixel (5, 19). The square of the panel at pixel (31, 61) is the last square of the pattern with the initial color. The click at pixel (31, 61) completes the pattern of 3 marks to test the opening of the closed passage at pixel (49, 37) with the remote effect at the inset at pixel (9, 30). The moving piece at pixel (34, 30) points toward the inset at pixel (9, 30). The color of the mark at pixel (9, 30) matches the color of the closed passage at pixel (49, 37).

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Watch the effect travel to the inset and check whether the remote barrier disappears.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 61) changes. Check whether the remote effect reaches the inset at pixel (9, 30) during the animation. Check whether the closed passage at pixel (49, 37) opens after the animation.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The visible effect travelled to the inset at row 30, column 9 before the barrier at row 37, column 49 cleared.

**Composé :** 63 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The visible effect travelled to the inset at row 30, column 9 before the barrier at row 37, column 49 cleared.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 4, action globale 50

Why: orange / Check: orange / Observed: orange.

**Why — hérité :** The displayed reserve needs replenishing. The route approaches the piece associated with the same reserve gauge.

**Composé :** The remaining route needs the additional reserve. The moving piece at pixel (34, 30) approaches the piece at pixel (45, 29) to check whether the contact restores the reserve.

Le besoin de réserve et la pièce à rejoindre sont localisés ; l’association mesurée entre cette pièce et la jauge n’est plus dite. La relation reste à rattacher aux faits du producteur.

**Check — hérité :** Compare the gauge before and after contact.

**Composé :** Check whether the center of the moving piece at pixel (34, 30) reaches pixel (36, 30). Check whether the moving piece at pixel (34, 30) has the heading of the rightward direction. Check whether the gauge at pixel (63, 32) increases.

La destination immédiate précède la recharge. Le dernier Check demande déjà que la jauge augmente ; il doit réserver cette vérification au contact avec la pièce de recharge.

**Observed — hérité :** The piece reached row 30, column 36 on the approach to the supply.

**Composé :** 12 pixels changed. The return supported the prediction after Right.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The piece reached row 30, column 36 on the approach to the supply.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 4, action globale 60

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The return already showed that the barrier cleared. This step advances through that opening toward the exit.

**Composé :** The earlier returns confirmed the opening at pixel (49, 37). The route can reach the marked exit at pixel (53, 37).

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check the landing and whether the game advances at the framed exit.

**Composé :** Check whether the center of the moving piece at pixel (48, 36) reaches pixel (50, 36). Check whether the moving piece at pixel (48, 36) has the heading of the rightward direction.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The piece reached row 36, column 50 on the route through the opened passage.

**Composé :** A pattern moved from pixel (48, 36) to pixel (50, 36). The return supported the prediction after Right.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The piece reached row 36, column 50 on the route through the opened passage.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 4, action globale 61

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The return already showed that the barrier cleared. This step advances through that opening toward the exit.

**Composé :** The earlier returns confirmed the opening at pixel (49, 37). The route can reach the marked exit at pixel (53, 37).

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check the landing and whether the game advances at the framed exit.

**Composé :** Check whether the center of the moving piece at pixel (50, 36) reaches pixel (52, 36). Check whether the moving piece at pixel (50, 36) has the heading of the rightward direction. Check whether the game advances the level.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The measured movement projected a landing at row 36, column 52, overlapping the marked region centred at row 37, column 53. This image shows 4 pixels changing inside the starting footprint. The projected footprint keeps its earlier appearance in this image. The final position remains unverified in the animation. The game recorded another completed level.

**Composé :** SIC completed level 4.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The measured movement projected a landing at row 36, column 52, overlapping the marked region centred at row 37, column 53. This image shows 4 pixels changing inside the starting footprint. The projected footprint keeps its earlier appearance in this image. The final position remains unverified in the animation. The game recorded another completed level. La progression ou le déplacement global ne prouve pas le contact ou la transformation du second objet ; l’incertitude explicite doit rester visible.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 107

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The route needs a smaller outline. This pattern was measured changing the piece’s size. Selecting the example at row 5, column 5 should show which panel cells to copy.

**Composé :** SIC selects the example at pixel (5, 5) to prepare the smaller footprint for the next route. The earlier return supported the resize.

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check for 4 matching marks on the panel while the piece stays in place.

**Composé :** Check whether the panel at pixel (31, 56) shows 4 matching marks. Check whether the moving piece at pixel (43, 23) stays in place.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The selected example shows 4 cells to reproduce. The piece stayed in position.

**Composé :** 36 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The selected example shows 4 cells to reproduce. The piece stayed in position.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 108

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small pattern has a mark at row 2, column 5. The same position in the larger panel is at row 51, column 31. SIC presses the first remaining marked square to copy the pattern.

**Composé :** The position of the square of the panel at pixel (31, 51) matches the position of the mark of the small example at pixel (5, 2). The square of the panel at pixel (31, 51) ranks first among 4 unchanged squares with the order of the observation. SIC repeats the pattern to prepare the smaller footprint for the next route.

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that this input changes and retains the earlier selections.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 51) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 51, column 31 changed from white to green as expected.

**Composé :** 9 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 51, column 31 changed from white to green as expected.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 109

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small pattern has a mark at row 5, column 2. The same position in the larger panel is at row 56, column 26. SIC presses the first remaining marked square to copy the pattern.

**Composé :** The position of the square of the panel at pixel (26, 56) matches the position of the mark of the small example at pixel (2, 5). The square of the panel at pixel (26, 56) ranks first among 3 unchanged squares with the order of the observation. SIC repeats the pattern to prepare the smaller footprint for the next route.

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that this input changes and retains the earlier selections.

**Composé :** Check whether the appearance of the square of the panel at pixel (26, 56) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 56, column 26 changed from white to green as expected.

**Composé :** 13 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 56, column 26 changed from white to green as expected.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 110

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small pattern has a mark at row 5, column 8. The same position in the larger panel is at row 56, column 36. SIC presses the first remaining marked square to copy the pattern.

**Composé :** The position of the square of the panel at pixel (36, 56) matches the position of the mark of the small example at pixel (8, 5). The square of the panel at pixel (36, 56) ranks first among 2 unchanged squares with the order of the observation. SIC repeats the pattern to prepare the smaller footprint for the next route.

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that this input changes and retains the earlier selections.

**Composé :** Check whether the appearance of the square of the panel at pixel (36, 56) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 56, column 36 changed from white to green as expected.

**Composé :** 9 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 56, column 36 changed from white to green as expected.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 111

Why: orange / Check: orange / Observed: orange.

**Why — hérité :** The marked cells for the size change are set. A smaller footprint can fit the next alignment.

**Composé :** The position of the square of the panel at pixel (31, 61) matches the position of the mark of the small example at pixel (5, 8). The square of the panel at pixel (31, 61) is the last square of the pattern with the initial color. The click at pixel (31, 61) completes the pattern of 4 marks to prepare the smaller footprint for the next route.

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Compare the footprint and direction after applying the pattern.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 61) changes. Check whether the footprint of the moving piece at pixel (43, 23) has the width of 2 pixels and the height of 2 pixels. Compare the heading of the moving piece at pixel (43, 23).

Les dimensions de l’empreinte sont explicites, mais «Compare the heading» perd le maintien de l’orientation attendu par les faits, sans dire quel résultat comparer.

**Observed — hérité :** Completing the pattern changed the piece to a 2 by 2 pixel outline at the same site.

**Composé :** 62 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : Completing the pattern changed the piece to a 2 by 2 pixel outline at the same site.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 112

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The route continues in another area. This pattern was measured moving the piece between areas. Selecting the example at row 16, column 5 should show which panel cells to copy.

**Composé :** SIC selects the example at pixel (5, 16) to reach the other region to continue the route. The earlier return supported the transfer.

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check for 3 matching marks on the panel while the piece stays in place.

**Composé :** Check whether the panel at pixel (31, 56) shows 3 matching marks. Check whether the moving piece at pixel (42, 22) stays in place.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The selected example shows 3 cells to reproduce. The piece stayed in position.

**Composé :** 27 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The selected example shows 3 cells to reproduce. The piece stayed in position.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 113

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small pattern has a mark at row 13, column 2. The same position in the larger panel is at row 51, column 26. SIC presses the first remaining marked square to copy the pattern.

**Composé :** The position of the square of the panel at pixel (26, 51) matches the position of the mark of the small example at pixel (2, 13). The square of the panel at pixel (26, 51) ranks first among 3 unchanged squares with the order of the observation. SIC repeats the pattern to reach the other region to continue the route.

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that this input changes and retains the earlier selections.

**Composé :** Check whether the appearance of the square of the panel at pixel (26, 51) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 51, column 26 changed from white to green as expected.

**Composé :** 13 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 51, column 26 changed from white to green as expected.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 114

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small pattern has a mark at row 13, column 5. The same position in the larger panel is at row 51, column 31. SIC presses the first remaining marked square to copy the pattern.

**Composé :** The position of the square of the panel at pixel (31, 51) matches the position of the mark of the small example at pixel (5, 13). The square of the panel at pixel (31, 51) ranks first among 2 unchanged squares with the order of the observation. SIC repeats the pattern to reach the other region to continue the route.

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that this input changes and retains the earlier selections.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 51) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 51, column 31 changed from white to green as expected.

**Composé :** 9 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 51, column 31 changed from white to green as expected.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 115

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The transfer pattern is set. The next route depends on which platform receives the piece.

**Composé :** The position of the square of the panel at pixel (31, 56) matches the position of the mark of the small example at pixel (5, 16). The square of the panel at pixel (31, 56) is the last square of the pattern with the initial color. The click at pixel (31, 56) completes the pattern of 3 marks to reach the other region to continue the route.

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Locate the piece after the transfer and check whether it reached the intended platform.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 56) changes. Identify the new position of the moving piece at pixel (42, 22). Check whether the moving piece at pixel (42, 22) reaches the receiving region.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** Completing the pattern moved the piece to the linked area at row 42, column 14.

**Composé :** 39 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : Completing the pattern moved the piece to the linked area at row 42, column 14.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 116

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The inset at row 35, column 19 is linked to the barrier at row 39, column 44. The approach takes 3 moves. From row 40, column 18, facing up, the piece will have a clear line to the inset. This is the only pending inset with a reachable aiming position within the available moves.

**Composé :** The color of the mark at pixel (19, 35) matches the color of the closed passage at pixel (44, 39). The selected move prepares the clear line of the inset at pixel (19, 35) to test the opening of the closed passage at pixel (44, 39). The approach of the position of the alignment at pixel (18, 40) requires 3 moves. The route predicts that the moving piece at pixel (14, 42) has the heading of the upward direction at pixel (18, 40). The inset at pixel (19, 35) is the unique target with the reachable route.

L’inset, la barrière, les trois gestes et l’orientation finale sont distingués du geste immédiat. «unique target with reachable route» perd la limite «within the available moves» de la sélection.

**Check — hérité :** Check that the piece reaches row 42, column 16 facing right.

**Composé :** Check whether the center of the moving piece at pixel (14, 42) reaches pixel (16, 42). Check whether the moving piece at pixel (14, 42) has the heading of the rightward direction.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The piece reached row 42, column 16 on the planned approach toward the linked inset.

**Composé :** 12 pixels changed. The return supported the prediction after Right.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The piece reached row 42, column 16 on the planned approach toward the linked inset.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 119

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The piece faces the inset at row 35, column 19, linked to the barrier at row 39, column 44. This pattern prepares that aimed effect. Selecting the example at row 27, column 5 should show which panel cells to copy.

**Composé :** SIC selects the example at pixel (5, 27) to test the opening of the closed passage at pixel (44, 39) with the remote effect at the inset at pixel (19, 35). The earlier return supported the effect. The moving piece at pixel (18, 40) points toward the inset at pixel (19, 35). The color of the mark at pixel (19, 35) matches the color of the closed passage at pixel (44, 39).

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check for 3 matching marks on the panel while the piece stays in place.

**Composé :** Check whether the panel at pixel (31, 56) shows 3 matching marks. Check whether the moving piece at pixel (18, 40) stays in place.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The selected example shows 3 cells to reproduce. The piece stayed in position.

**Composé :** 27 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The selected example shows 3 cells to reproduce. The piece stayed in position.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 120

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small pattern has a mark at row 24, column 5. The same position in the larger panel is at row 51, column 31. SIC presses the first remaining marked square to copy the pattern.

**Composé :** The position of the square of the panel at pixel (31, 51) matches the position of the mark of the small example at pixel (5, 24). The square of the panel at pixel (31, 51) ranks first among 3 unchanged squares with the order of the observation. SIC repeats the pattern to test the opening of the closed passage at pixel (44, 39) with the remote effect at the inset at pixel (19, 35). The moving piece at pixel (18, 40) points toward the inset at pixel (19, 35). The color of the mark at pixel (19, 35) matches the color of the closed passage at pixel (44, 39).

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that this input changes and retains the earlier selections.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 51) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 51, column 31 changed from white to green as expected.

**Composé :** 9 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 51, column 31 changed from white to green as expected.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 121

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small pattern has a mark at row 27, column 5. The same position in the larger panel is at row 56, column 31. SIC presses the first remaining marked square to copy the pattern.

**Composé :** The position of the square of the panel at pixel (31, 56) matches the position of the mark of the small example at pixel (5, 27). The square of the panel at pixel (31, 56) ranks first among 2 unchanged squares with the order of the observation. SIC repeats the pattern to test the opening of the closed passage at pixel (44, 39) with the remote effect at the inset at pixel (19, 35). The moving piece at pixel (18, 40) points toward the inset at pixel (19, 35). The color of the mark at pixel (19, 35) matches the color of the closed passage at pixel (44, 39).

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that this input changes and retains the earlier selections.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 56) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 56, column 31 changed from white to green as expected.

**Composé :** 13 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 56, column 31 changed from white to green as expected.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 122

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The marked cells are set and the moving piece is aimed at the inset linked to the barrier.

**Composé :** The position of the square of the panel at pixel (31, 61) matches the position of the mark of the small example at pixel (5, 30). The square of the panel at pixel (31, 61) is the last square of the pattern with the initial color. The click at pixel (31, 61) completes the pattern of 3 marks to test the opening of the closed passage at pixel (44, 39) with the remote effect at the inset at pixel (19, 35). The moving piece at pixel (18, 40) points toward the inset at pixel (19, 35). The color of the mark at pixel (19, 35) matches the color of the closed passage at pixel (44, 39).

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Follow the effect in the return and check whether the barrier clears.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 61) changes. Check whether the remote effect reaches the inset at pixel (19, 35) during the animation. Check whether the closed passage at pixel (44, 39) opens after the animation.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The launch reached the inset at row 35, column 19. The linked barrier cleared at row 39, column 44.

**Composé :** 59 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The launch reached the inset at row 35, column 19. The linked barrier cleared at row 39, column 44.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 123

Why: éligible / Check: orange / Observed: orange.

**Why — hérité :** The remaining route needs more reserve. The observed refill is on the receiving platform.

**Composé :** The remaining route needs the additional reserve. The moving piece at pixel (18, 40) approaches the piece at pixel (18, 34) to check whether the contact restores the reserve.

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check the landing and whether the reserve increases after contact.

**Composé :** Check whether the center of the moving piece at pixel (18, 40) reaches pixel (18, 38). Check whether the moving piece at pixel (18, 40) has the heading of the upward direction. Check whether the gauge at pixel (63, 32) increases.

La destination immédiate précède la recharge. Le dernier Check demande déjà que la jauge augmente ; il doit réserver cette vérification au contact avec la pièce de recharge.

**Observed — hérité :** The piece reached row 38, column 18 on the planned approach to the supply.

**Composé :** A pattern moved from pixel (18, 40) to pixel (18, 38). The return supported the prediction after Up.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The piece reached row 38, column 18 on the planned approach to the supply.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 136

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The piece faces the inset at row 39, column 39, linked to the barrier at row 16, column 35. This pattern prepares that aimed effect. Selecting the example at row 27, column 5 should show which panel cells to copy.

**Composé :** SIC selects the example at pixel (5, 27) to test the opening of the closed passage at pixel (35, 16) with the remote effect at the inset at pixel (39, 39). The earlier return supported the effect. The moving piece at pixel (51, 39) points toward the inset at pixel (39, 39). The color of the mark at pixel (39, 39) matches the color of the closed passage at pixel (35, 16).

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check for 3 matching marks on the panel while the piece stays in place.

**Composé :** Check whether the panel at pixel (31, 56) shows 3 matching marks. Check whether the moving piece at pixel (51, 39) stays in place.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The selected example shows 3 cells to reproduce. The piece stayed in position.

**Composé :** 27 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The selected example shows 3 cells to reproduce. The piece stayed in position.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 137

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small pattern has a mark at row 24, column 5. The same position in the larger panel is at row 51, column 31. SIC presses the first remaining marked square to copy the pattern.

**Composé :** The position of the square of the panel at pixel (31, 51) matches the position of the mark of the small example at pixel (5, 24). The square of the panel at pixel (31, 51) ranks first among 3 unchanged squares with the order of the observation. SIC repeats the pattern to test the opening of the closed passage at pixel (35, 16) with the remote effect at the inset at pixel (39, 39). The moving piece at pixel (51, 39) points toward the inset at pixel (39, 39). The color of the mark at pixel (39, 39) matches the color of the closed passage at pixel (35, 16).

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that this input changes and retains the earlier selections.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 51) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 51, column 31 changed from white to green as expected.

**Composé :** 9 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 51, column 31 changed from white to green as expected.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 138

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small pattern has a mark at row 27, column 5. The same position in the larger panel is at row 56, column 31. SIC presses the first remaining marked square to copy the pattern.

**Composé :** The position of the square of the panel at pixel (31, 56) matches the position of the mark of the small example at pixel (5, 27). The square of the panel at pixel (31, 56) ranks first among 2 unchanged squares with the order of the observation. SIC repeats the pattern to test the opening of the closed passage at pixel (35, 16) with the remote effect at the inset at pixel (39, 39). The moving piece at pixel (51, 39) points toward the inset at pixel (39, 39). The color of the mark at pixel (39, 39) matches the color of the closed passage at pixel (35, 16).

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that this input changes and retains the earlier selections.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 56) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 56, column 31 changed from white to green as expected.

**Composé :** 13 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 56, column 31 changed from white to green as expected.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 139

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The marked cells are set and the moving piece is aimed at the inset linked to the barrier.

**Composé :** The position of the square of the panel at pixel (31, 61) matches the position of the mark of the small example at pixel (5, 30). The square of the panel at pixel (31, 61) is the last square of the pattern with the initial color. The click at pixel (31, 61) completes the pattern of 3 marks to test the opening of the closed passage at pixel (35, 16) with the remote effect at the inset at pixel (39, 39). The moving piece at pixel (51, 39) points toward the inset at pixel (39, 39). The color of the mark at pixel (39, 39) matches the color of the closed passage at pixel (35, 16).

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Follow the effect in the return and check whether the barrier clears.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 61) changes. Check whether the remote effect reaches the inset at pixel (39, 39) during the animation. Check whether the closed passage at pixel (35, 16) opens after the animation.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The launch reached the inset at row 39, column 39. The linked barrier cleared at row 16, column 35.

**Composé :** 59 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The launch reached the inset at row 39, column 39. The linked barrier cleared at row 16, column 35.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 140

Why: éligible / Check: orange / Observed: orange.

**Why — hérité :** The remaining route needs more reserve. The observed refill is on the receiving platform.

**Composé :** The remaining route needs the additional reserve. The moving piece at pixel (51, 39) approaches the piece at pixel (38, 38) to check whether the contact restores the reserve.

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check the landing and whether the reserve increases after contact.

**Composé :** Check whether the center of the moving piece at pixel (51, 39) reaches pixel (47, 39). Check whether the moving piece at pixel (51, 39) has the heading of the leftward direction. Check whether the gauge at pixel (63, 32) increases.

La destination immédiate précède la recharge. Le dernier Check demande déjà que la jauge augmente ; il doit réserver cette vérification au contact avec la pièce de recharge.

**Observed — hérité :** The piece reached row 39, column 47 on the planned approach to the supply.

**Composé :** A pattern moved from pixel (50, 38) to pixel (46, 38). The return supported the prediction after Left.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The piece reached row 39, column 47 on the planned approach to the supply.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 143

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The route continues in another area. This pattern was measured moving the piece between areas. Selecting the example at row 16, column 5 should show which panel cells to copy.

**Composé :** SIC selects the example at pixel (5, 16) to reach the other region to continue the route. The earlier return supported the transfer.

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check for 3 matching marks on the panel while the piece stays in place.

**Composé :** Check whether the panel at pixel (31, 56) shows 3 matching marks. Check whether the moving piece at pixel (39, 39) stays in place.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The selected example shows 3 cells to reproduce. The piece stayed in position.

**Composé :** 27 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The selected example shows 3 cells to reproduce. The piece stayed in position.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 144

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small pattern has a mark at row 13, column 2. The same position in the larger panel is at row 51, column 26. SIC presses the first remaining marked square to copy the pattern.

**Composé :** The position of the square of the panel at pixel (26, 51) matches the position of the mark of the small example at pixel (2, 13). The square of the panel at pixel (26, 51) ranks first among 3 unchanged squares with the order of the observation. SIC repeats the pattern to reach the other region to continue the route.

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that this input changes and retains the earlier selections.

**Composé :** Check whether the appearance of the square of the panel at pixel (26, 51) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 51, column 26 changed from white to green as expected.

**Composé :** 13 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 51, column 26 changed from white to green as expected.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 145

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The small pattern has a mark at row 13, column 5. The same position in the larger panel is at row 51, column 31. SIC presses the first remaining marked square to copy the pattern.

**Composé :** The position of the square of the panel at pixel (31, 51) matches the position of the mark of the small example at pixel (5, 13). The square of the panel at pixel (31, 51) ranks first among 2 unchanged squares with the order of the observation. SIC repeats the pattern to reach the other region to continue the route.

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Check that this input changes and retains the earlier selections.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 51) changes. Check whether the earlier selections remain unchanged.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The input at row 51, column 31 changed from white to green as expected.

**Composé :** 9 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The input at row 51, column 31 changed from white to green as expected.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 146

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The transfer pattern is set. The next route depends on which platform receives the piece.

**Composé :** The position of the square of the panel at pixel (31, 56) matches the position of the mark of the small example at pixel (5, 16). The square of the panel at pixel (31, 56) is the last square of the pattern with the initial color. The click at pixel (31, 56) completes the pattern of 3 marks to reach the other region to continue the route.

La case du modèle et celle du panneau sont retrouvables, mais «position … matches position …» rapproche deux coordonnées absolues différentes. Il faut énoncer la correspondance utilisée pour sélectionner la case, puis son rôle dans la préparation.

**Check — hérité :** Locate the piece after the transfer and check whether it reached the intended platform.

**Composé :** Check whether the appearance of the square of the panel at pixel (31, 56) changes. Identify the new position of the moving piece at pixel (39, 39). Check whether the moving piece at pixel (39, 39) reaches the receiving region.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** Completing the pattern moved the piece to the linked area at row 35, column 31.

**Composé :** 71 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : Completing the pattern moved the piece to the linked area at row 35, column 31.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 147

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** SIC verified openings at row 39, column 44 and row 16, column 35. The route to the exit at row 11, column 35 has 7 moves left. This route reaches the opening at row 16, column 35 in 6 moves.

**Composé :** The earlier returns confirmed the opening at pixel (44, 39) and the opening at pixel (35, 16). The route can reach the marked exit at pixel (35, 11). The route of the exit at pixel (35, 11) requires 7 remaining moves. The approach of the opening at pixel (35, 16) requires 6 moves.

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check that the piece reaches row 31, column 31 facing up.

**Composé :** Check whether the center of the moving piece at pixel (31, 35) reaches pixel (31, 31). Check whether the moving piece at pixel (31, 35) has the heading of the upward direction.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The piece reached row 31, column 31 on the planned approach to the exit.

**Composé :** 36 pixels changed. The return supported the prediction after Up.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The piece reached row 31, column 31 on the planned approach to the exit.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 150

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** SIC verified openings at row 39, column 44 and row 16, column 35. The route to the exit at row 11, column 35 has 4 moves left. This route reaches the opening at row 16, column 35 in 3 moves.

**Composé :** The earlier returns confirmed the opening at pixel (44, 39) and the opening at pixel (35, 16). The route can reach the marked exit at pixel (35, 11). The route of the exit at pixel (35, 11) requires 4 remaining moves. The approach of the opening at pixel (35, 16) requires 3 moves.

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check that the piece reaches row 23, column 35 facing up.

**Composé :** Check whether the center of the moving piece at pixel (35, 27) reaches pixel (35, 23). Check whether the moving piece at pixel (35, 27) has the heading of the upward direction.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The piece reached row 23, column 35 on the planned approach to the exit.

**Composé :** A pattern moved from pixel (34, 26) to pixel (34, 22). The return supported the prediction after Up.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The piece reached row 23, column 35 on the planned approach to the exit.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 151

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** SIC verified openings at row 39, column 44 and row 16, column 35. The route to the exit at row 11, column 35 has 3 moves left. This route reaches the opening at row 16, column 35 in 2 moves.

**Composé :** The earlier returns confirmed the opening at pixel (44, 39) and the opening at pixel (35, 16). The route can reach the marked exit at pixel (35, 11). The route of the exit at pixel (35, 11) requires 3 remaining moves. The approach of the opening at pixel (35, 16) requires 2 moves.

L’étape sélectionnée conserve son statut : démonstration, mesure, sélection, préparation, tir conditionnel ou trajet via les ouvertures confirmées. Les lieux décisifs et l’objectif sont rattachés aux landmarks et références capturés.

**Check — hérité :** Check that the piece reaches row 19, column 35 facing up.

**Composé :** Check whether the center of the moving piece at pixel (35, 23) reaches pixel (35, 19). Check whether the moving piece at pixel (35, 23) has the heading of the upward direction.

Le contrôle désigne la case ou le centre de la pièce et l’état projeté. Les tirs distinguent effet pendant l’animation et ouverture ensuite ; les transitions demandent une vérification sans convertir le progrès officiel en contact mesuré.

**Observed — hérité :** The piece reached row 19, column 35 on the planned approach to the exit.

**Composé :** A pattern moved from pixel (34, 22) to pixel (34, 18). The return supported the prediction after Up.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The piece reached row 19, column 35 on the planned approach to the exit.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 152

Why: orange / Check: orange / Observed: orange.

**Why — hérité :** Contact from row 5, column 9 tests whether the part at row 4, column 9 can move to row 3, column 9.

**Composé :** The movable object occupies the required landing so check whether the displacement frees the landing. The movable object has the free landing beyond the current position. Check whether the contact moves the object to row 3, column 9. The selected test minimizes the length of the approach among 1 reachable contact.

Producteur préparé commun : A152 qualifie de movable l’objet encore testé ; A153 transforme l’avancement antérieur en contact physique confirmé. Les faits ne permettent pas cette promotion.

**Check — hérité :** Check for the part at row 3, column 9 and the controlled piece at the part’s former position at row 4, column 9.

**Composé :** [absent]

Check composé absent dans le producteur préparé commun ; conserver intégralement la vérification héritée de position et d’avancement.

**Observed — hérité :** The controlled piece reached row 4, column 9. The predicted change to the part at row 3, column 9 remains unconfirmed.

**Composé :** A pattern moved from pixel (34, 18) to pixel (34, 14).

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The controlled piece reached row 4, column 9. The predicted change to the part at row 3, column 9 remains unconfirmed. La progression ou le déplacement global ne prouve pas le contact ou la transformation du second objet ; l’incertitude explicite doit rester visible.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

### Niveau 6, action globale 153

Why: orange / Check: orange / Observed: orange.

**Why — hérité :** This mark matches the color and shape of the one SIC aimed for when an earlier level advanced. SIC is testing whether reaching it advances this level.

**Composé :** SIC completed an earlier level when the actor reached the matching mark. The measured route has 1 move.

Producteur préparé commun : A152 qualifie de movable l’objet encore testé ; A153 transforme l’avancement antérieur en contact physique confirmé. Les faits ne permettent pas cette promotion.

**Check — hérité :** Check the new position and whether the level advances.

**Composé :** [absent]

Check composé absent dans le producteur préparé commun ; conserver intégralement la vérification héritée de position et d’avancement.

**Observed — hérité :** Before the winning action, the piece was one projected move from the visible mark. The contact remains unverified in the return. The final board stayed visible after the winning action. A patch of 16 connected pixels changed between row 14, column 34 and row 17, column 37. The exact winning condition remains open. The game recorded another completed level.

**Composé :** SIC completed level 6.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : Before the winning action, the piece was one projected move from the visible mark. The contact remains unverified in the return. The final board stayed visible after the winning action. A patch of 16 connected pixels changed between row 14, column 34 and row 17, column 37. The exact winning condition remains open. The game recorded another completed level. La progression ou le déplacement global ne prouve pas le contact ou la transformation du second objet ; l’incertitude explicite doit rester visible.

Preuve : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt` de la même ligne dans le JSON ; offsets F conservés dans `baselineFLocation`.

## Reprise exacte

Préparer les corrections privées relevées, puis demander un rejeu PORT/S5I5/SC25 depuis L1 sur leur SHA gelé. Réévaluer uniquement les champs modifiés après identité des autres champs et du parcours. Les lecteurs de retours communs, les contrôles préparés communs et la convention de coordonnées ne sont pas modifiés dans cette série.
