# FT09 F — correctifs ciblés avant gel

Base de développement : `b51f73e1d38c7c2bbb68b8830cf3c79cd24c8ea7`. Référence native E : `d634ed055be4d381f9fcf57d31f436cc0c84a3a8`.

Ce dossier est une recomposition et un rejeu du sélecteur sur les 75 retours publics conservés. Il ne constitue pas un nouveau reçu natif de campagne, une note F publiée ni une admission en blanc.

## Changements

- Why 5/12/27/28/29 : le tri spatial porte seulement sur les cellules liées au plus grand nombre de motifs. La priorité est maintenant exprimée avant le départage.
- Why 12/13/26 : toutes les contraintes de couleur distinctes sont énoncées, y compris les exclusions déjà satisfaites. Une répétition de la même relation peut être regroupée sans perdre une contrainte différente.
- Observed 4/11/25/41/62/75 : le texte cite la cellule et sa couleur réellement vues dans l’image gagnante, la préservation du reste du champ et le niveau officiellement terminé. Une victoire sans image concordante ne reçoit aucune affirmation physique.

## Vérification

Le sélecteur conserve exactement les 75 commandes, les faits qui décident et les gardes des préfixes. Les 32 contrôles ciblés passent, ainsi que TypeScript. Les contre-épreuves retirent les images, corrompent les changements ou une zone supposée préservée, déplacent le plateau et permutent les couleurs. Why et Check restent ceux capturés avant le geste lorsque le retour est modifié.

La continuité complète et le rejeu natif propre après intégration restent requis avant livraison. Les anciennes admissions E ne sont pas réattribuées à ces producteurs modifiés.

## Limite encore ouverte

Le préambule du repère et le motif du plan restent répétés. Le correctif suivant doit garder l’explication complète à l’entrée d’un plan ou d’un niveau, puis nommer seulement le contrôle, la cible et le changement courant avec un lien explicite vers cette première explication. Aucune note maximale de clarté n’est proposée.

## Comparaisons exactes

### Niveau 1 · action 4

**result — ancienne formulation**

The winning animation shows the selected cell taking the value predicted by the examples, with the other cells preserved. The game recorded another completed level.

**result — native E**

SIC completed level 1.

**result — développement F**

Frame 1 shows that the blue cell at pixel (56, 48) changed to red. The rest of the field stayed unchanged. SIC completed level 1.

### Niveau 2 · action 5

**reason — ancienne formulation**

The cell at row 31, column 21 disagrees with the constraints from example positions at row 39, column 29 and row 23, column 29. The cell is blue and the examples call for orange. SIC breaks the tie by checking the leftmost cell first, then the uppermost. SIC still needs to measure the effect of the click.

**reason — native E**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (32, 42) has a white square above and to the left of its orange center, so the large cell above and to the left of this pattern must match orange. The cell at pixel (24, 34) is blue. The white square of the pattern at pixel (32, 26) requires the selected blue cell to match orange. The effect of this click is unknown. SIC tests the click at pixel (24, 34) to identify the next color. SIC selects the leftmost cell first among 7 eligible cells. The uppermost row resolves the remaining ties.

**reason — développement F**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (32, 42) has a white square above and to the left of its orange center, so the large cell above and to the left of this pattern must match orange. The cell at pixel (24, 34) is blue. The white square of the pattern at pixel (32, 26) requires the selected blue cell to match orange. The effect of this click is unknown. SIC tests the click at pixel (24, 34) to identify the next color. SIC gives priority to eligible cells with the most pattern requirements. SIC selects the leftmost cell first among 2 tied cells. The uppermost row resolves the remaining ties.

### Niveau 2 · action 11

**result — ancienne formulation**

The winning animation shows the selected cell taking the value predicted by the examples, with the other cells preserved. The game recorded another completed level.

**result — native E**

SIC completed level 2.

**result — développement F**

Frame 1 shows that the blue cell at pixel (40, 26) changed to orange. The rest of the field stayed unchanged. SIC completed level 2.

### Niveau 3 · action 12

**reason — ancienne formulation**

The cell at row 21, column 29 disagrees with the constraints from example positions at row 29, column 21, row 29, column 37, and row 13, column 29. The cell is red and the examples call for orange. SIC breaks the tie by checking the leftmost cell first, then the uppermost. SIC still needs to measure the effect of the click.

**reason — native E**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (24, 32) has a gray square above and to the right of its red center, so the large cell above and to the right of this pattern must differ from red. The cell at pixel (32, 24) is red. 2 other squares supply 2 additional requirements for the selected cell. The effect of this click is unknown. SIC tests the click at pixel (32, 24) to identify the next color. SIC selects the leftmost cell first among 14 eligible cells. The uppermost row resolves the remaining ties.

**reason — développement F**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (24, 32) has a gray square above and to the right of its red center, so the large cell above and to the right of this pattern must differ from red. The cell at pixel (32, 24) is red. The white square of the pattern at pixel (32, 16) requires the selected red cell to match orange. The effect of this click is unknown. SIC tests the click at pixel (32, 24) to identify the next color. SIC gives priority to eligible cells with the most pattern requirements. SIC selects the leftmost cell first among 2 tied cells. The uppermost row resolves the remaining ties.

### Niveau 3 · action 13

**reason — ancienne formulation**

The cell at row 37, column 29 disagrees with the constraints from example positions at row 29, column 21, row 29, column 37, and row 45, column 29. The cell is red and the examples call for orange. SIC tries the cell with more example positions to compare first. One earlier click changed red to orange. SIC needs the same change at a second cell before reusing it.

**reason — native E**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (24, 32) has a gray square below and to the right of its red center, so the large cell below and to the right of this pattern must differ from red. The cell at pixel (32, 40) is red. 2 other squares supply 2 additional requirements for the selected cell. An earlier click changed a red cell to orange. SIC tests a second cell to check whether it changes from red to orange. Reuse of this effect requires the same change at 2 distinct cells. SIC selects the red cell at pixel (32, 40) because 3 patterns give requirements for this cell, while 1 pattern gives requirements for the next candidate.

**reason — développement F**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (24, 32) has a gray square below and to the right of its red center, so the large cell below and to the right of this pattern must differ from red. The cell at pixel (32, 40) is red. The white square of the pattern at pixel (32, 48) requires the selected red cell to match orange. An earlier click changed a red cell to orange. SIC tests a second cell to check whether it changes from red to orange. Reuse of this effect requires the same change at 2 distinct cells. SIC selects the red cell at pixel (32, 40) because 3 patterns give requirements for this cell, while 1 pattern gives requirements for the next candidate.

### Niveau 3 · action 25

**result — ancienne formulation**

The winning animation shows the selected cell taking the value predicted by the examples, with the other cells preserved. The game recorded another completed level.

**result — native E**

SIC completed level 3.

**result — développement F**

Frame 1 shows that the red cell at pixel (48, 40) changed to orange. The rest of the field stayed unchanged. SIC completed level 3.

### Niveau 4 · action 26

**reason — ancienne formulation**

The cell at row 31, column 29 disagrees with the constraints from example positions at row 23, column 37, row 39, column 29, and row 23, column 21. The examples rule out the cell’s current color, blue. SIC tries the cell with more example positions to compare first. SIC still needs to measure the effect of the click.

**reason — native E**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (40, 26) has a gray square below and to the left of its blue center, so the large cell below and to the left of this pattern must differ from blue. The cell at pixel (32, 34) is blue. 2 other squares supply 2 additional requirements for the selected cell. The effect of this click is unknown. SIC tests the click at pixel (32, 34) to identify the next color. SIC selects the blue cell at pixel (32, 34) because 3 patterns give requirements for this cell, while 2 patterns give requirements for the next candidate.

**reason — développement F**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (40, 26) has a gray square below and to the left of its blue center, so the large cell below and to the left of this pattern must differ from blue. The cell at pixel (32, 34) is blue. The gray squares of the patterns at pixel (32, 42) and pixel (24, 26) require the selected blue cell to differ from orange. The effect of this click is unknown. SIC tests the click at pixel (32, 34) to identify the next color. SIC selects the blue cell at pixel (32, 34) because 3 patterns give requirements for this cell, while 2 patterns give requirements for the next candidate.

### Niveau 4 · action 27

**reason — ancienne formulation**

The cell at row 31, column 21 disagrees with the constraints from example positions at row 39, column 29 and row 23, column 21. The cell is blue and the examples call for orange. SIC breaks the tie by checking the leftmost cell first, then the uppermost. One earlier click changed blue to red. SIC needs the same change at a second cell before reusing it.

**reason — native E**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (32, 42) has a white square above and to the left of its orange center, so the large cell above and to the left of this pattern must match orange. The cell at pixel (24, 34) is blue. The white square of the pattern at pixel (24, 26) requires the selected blue cell to match orange. An earlier click changed a blue cell to red. SIC tests a second cell to check whether it changes from blue to red. Reuse of this effect requires the same change at 2 distinct cells. SIC selects the leftmost cell first among 10 eligible cells. The uppermost row resolves the remaining ties.

**reason — développement F**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (32, 42) has a white square above and to the left of its orange center, so the large cell above and to the left of this pattern must match orange. The cell at pixel (24, 34) is blue. The white square of the pattern at pixel (24, 26) requires the selected blue cell to match orange. An earlier click changed a blue cell to red. SIC tests a second cell to check whether it changes from blue to red. Reuse of this effect requires the same change at 2 distinct cells. SIC gives priority to eligible cells with the most pattern requirements. SIC selects the leftmost cell first among 4 tied cells. The uppermost row resolves the remaining ties.

### Niveau 4 · action 28

**reason — ancienne formulation**

The cell at row 15, column 29 disagrees with the constraints from example positions at row 23, column 37 and row 23, column 21. The examples rule out the cell’s current color, blue. SIC breaks the tie by checking the leftmost cell first, then the uppermost. Clicks at 2 distinct cells changed blue to red. The examples allow that color here.

**reason — native E**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (40, 26) has a gray square above and to the left of its blue center, so the large cell above and to the left of this pattern must differ from blue. The cell at pixel (32, 18) is blue. The gray square of the pattern at pixel (24, 26) requires the selected blue cell to differ from orange. Clicks at 2 distinct cells changed blue cells to red. SIC uses the confirmed change to satisfy 2 requirements. SIC selects the leftmost cell first among 9 eligible cells. The uppermost row resolves the remaining ties.

**reason — développement F**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (40, 26) has a gray square above and to the left of its blue center, so the large cell above and to the left of this pattern must differ from blue. The cell at pixel (32, 18) is blue. The gray square of the pattern at pixel (24, 26) requires the selected blue cell to differ from orange. Clicks at 2 distinct cells changed blue cells to red. SIC uses the confirmed change to satisfy 2 requirements. SIC gives priority to eligible cells with the most pattern requirements. SIC selects the leftmost cell first among 3 tied cells. The uppermost row resolves the remaining ties.

### Niveau 4 · action 29

**reason — ancienne formulation**

The cell at row 23, column 29 disagrees with the constraints from example positions at row 23, column 37 and row 23, column 21. The examples rule out the cell’s current color, blue. SIC breaks the tie by checking the leftmost cell first, then the uppermost. Clicks at 2 distinct cells changed blue to red. The examples allow that color here.

**reason — native E**

The return of action 28 supported the prediction. The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (40, 26) has a gray square directly to the left of its blue center, so the large cell directly to the left of this pattern must differ from blue. The cell at pixel (32, 26) is blue. The gray square of the pattern at pixel (24, 26) requires the selected blue cell to differ from orange. Clicks at 2 distinct cells changed blue cells to red. SIC uses the confirmed change to satisfy 2 requirements. SIC selects the leftmost cell first among 8 eligible cells. The uppermost row resolves the remaining ties.

**reason — développement F**

The return of action 28 supported the prediction. The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (40, 26) has a gray square directly to the left of its blue center, so the large cell directly to the left of this pattern must differ from blue. The cell at pixel (32, 26) is blue. The gray square of the pattern at pixel (24, 26) requires the selected blue cell to differ from orange. Clicks at 2 distinct cells changed blue cells to red. SIC uses the confirmed change to satisfy 2 requirements. SIC gives priority to eligible cells with the most pattern requirements. SIC selects the leftmost cell first among 2 tied cells. The uppermost row resolves the remaining ties.

### Niveau 4 · action 41

**result — ancienne formulation**

The winning animation shows the selected cell taking the value predicted by the examples, with the other cells preserved. The game recorded another completed level.

**result — native E**

SIC completed level 4.

**result — développement F**

Frame 1 shows that the red cell at pixel (40, 50) changed to orange. The rest of the field stayed unchanged. SIC completed level 4.

### Niveau 5 · action 62

**result — ancienne formulation**

The winning animation shows all the predicted field edits, with the other cells preserved. The game recorded another completed level.

**result — native E**

SIC completed level 5.

**result — développement F**

Frame 1 shows that the selected purple cell changed to green. The rest of the field stayed unchanged. SIC completed level 5.

### Niveau 6 · action 63

**reason — ancienne formulation**

The marking at row 39, column 45 suggests a control. SIC needs to verify which cells it changes to decide whether it can make the field match the examples.

**reason — native E**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (48, 50) has a white square directly above its green center, so the large cell directly above this pattern must match green. The cell at pixel (48, 42) is yellow. The gray square of the pattern at pixel (40, 26) requires the yellow cell directly above the selected cell to differ from green. The magenta mark points toward the cell directly above the selected cell. The effect of this click is unknown. SIC tests the click at pixel (48, 42) before the planned repair to verify the predicted change of 2 cells. The yellow cell directly above the selected cell would change temporarily to green, although green does not satisfy the requirement of this cell. The planned click at pixel (48, 34) would restore this cell to yellow, while the selected cell would stay green. The predicted changes would leave 12 unmatched cells. The plan with 13 clicks can satisfy 22 requirements if tests confirm the predicted effects.

**reason — développement F**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (48, 50) has a white square directly above its green center, so the large cell directly above this pattern must match green. The cell at pixel (48, 42) is yellow. The gray square of the pattern at pixel (40, 26) requires the yellow cell directly above the selected cell to differ from green. The magenta mark points toward the cell directly above the selected cell. The effect of this click is unknown. SIC tests the click at pixel (48, 42) before the planned repair to verify the predicted change of 2 cells. The yellow cell directly above the selected cell would change temporarily to green, although green does not satisfy the requirement of this cell. The planned click at pixel (48, 34) would restore this cell to yellow, while the selected cell would stay green. The predicted changes would leave 12 unmatched cells. The plan with 13 clicks can satisfy 22 requirements if tests confirm the predicted effects.

**expectation — ancienne formulation**

Check for predicted color changes at row 31, column 45 from yellow to green and row 39, column 45 from yellow to green. The rest of the field should stay as it was.

**expectation — native E**

Check whether the yellow cell directly above the selected cell and the selected yellow cell change to green. Check that the rest of the field stays unchanged.

**expectation — développement F**

Check whether the yellow cell directly above the selected cell and the selected yellow cell change to green. Check that the rest of the field stays unchanged.

**result — ancienne formulation**

The predicted color changes appeared at row 31, column 45 from yellow to green and row 39, column 45 from yellow to green. The rest of the field stayed the same.

**result — native E**

The yellow cell directly above the selected cell and the selected yellow cell changed to green. The rest of the field stayed unchanged.

**result — développement F**

The yellow cell directly above the selected cell and the selected yellow cell changed to green. The rest of the field stayed unchanged.

### Niveau 6 · action 64

**reason — ancienne formulation**

The repair uses the measured effect of the control at row 39, column 21 to make the field match the examples.

**reason — native E**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (24, 34) has a white square directly below its green center, so the large cell directly below this pattern must match green. The cell at pixel (24, 42) is yellow. The magenta mark points toward the cell directly above the selected cell. The neighbor directly above the selected cell is a pattern, so this pattern should stay unchanged. Action 63 confirmed the effect of this type of control. This click should reduce the mismatches from 12 cells to 11 cells. This click belongs to the earlier repair plan of 12 clicks, and this plan can satisfy all 22 requirements. 1 cell would remain unmatched without this click.

**reason — développement F**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (24, 34) has a white square directly below its green center, so the large cell directly below this pattern must match green. The cell at pixel (24, 42) is yellow. The magenta mark points toward the cell directly above the selected cell. The neighbor directly above the selected cell is a pattern, so this pattern should stay unchanged. Action 63 confirmed the effect of this type of control. This click should reduce the mismatches from 12 cells to 11 cells. This click belongs to the earlier repair plan of 12 clicks, and this plan can satisfy all 22 requirements. 1 cell would remain unmatched without this click.

**expectation — ancienne formulation**

Check for predicted color changes at row 39, column 21 from yellow to green. The rest of the field should stay as it was.

**expectation — native E**

Check that the selected yellow cell changes to green. Check that the rest of the field stays unchanged.

**expectation — développement F**

Check that the selected yellow cell changes to green. Check that the rest of the field stays unchanged.

**result — ancienne formulation**

The predicted color changes appeared at row 39, column 21 from yellow to green. The rest of the field stayed the same.

**result — native E**

The selected yellow cell changed to green. The rest of the field stayed unchanged.

**result — développement F**

The selected yellow cell changed to green. The rest of the field stayed unchanged.

### Niveau 6 · action 75

**result — ancienne formulation**

The winning animation shows all the predicted field edits, with the other cells preserved. The game recorded another completed level.

**result — native E**

SIC completed level 6.

**result — développement F**

Frame 1 shows that the selected green cell changed to yellow. The rest of the field stayed unchanged. SIC completed level 6.

