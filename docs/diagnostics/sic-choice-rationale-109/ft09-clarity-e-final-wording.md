# FT09 E — two final wording corrections

These examples come from the native field selector over the 75 retained chronological public returns. They are a source review before the clean E game-runtime replay, and do not approve publication. Commands and original decision facts remain equal to the c570fb3a receipt.

## Meaning of the counts

The non-binary selector orders eligible cells by the number of distinct source patterns contributing a constraint to that cell, then by column and row. The count includes all those constraints; it does not count only conflicts or unmet requirements. The new sentence names both objects being counted and the next candidate.

The grouped selector retains the complete list of controls chosen before executing the prefix. That list is not a count of clicks still pending. The new sentence names this as the earlier repair plan; the adjacent mismatch counts describe the current step. No remaining-action count is inferred.

## Action 6 · level 2 · field.replicate_single_cell_effect

**Legacy Why**

The cell at row 31, column 37 disagrees with the constraints from example positions at row 39, column 29 and row 23, column 29. The cell is blue and the examples call for orange. SIC tries the cell with more example positions to compare first. One earlier click changed blue to orange. SIC needs the same change at a second cell before reusing it.

**E before this correction**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (32, 42) has a white square above and to the right of its orange center, so the large cell above and to the right of this pattern must match orange. The cell at pixel (40, 34) is blue. The white square of the pattern at pixel (32, 26) requires the selected blue cell to match orange. An earlier click changed a blue cell to orange. SIC tests a second cell to check whether it changes from blue to orange. Reuse of this effect requires the same change at 2 distinct cells. SIC selects the blue cell at pixel (40, 34) because 2 examples exceed 1 example.

**E after this correction**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (32, 42) has a white square above and to the right of its orange center, so the large cell above and to the right of this pattern must match orange. The cell at pixel (40, 34) is blue. The white square of the pattern at pixel (32, 26) requires the selected blue cell to match orange. An earlier click changed a blue cell to orange. SIC tests a second cell to check whether it changes from blue to orange. Reuse of this effect requires the same change at 2 distinct cells. SIC selects the blue cell at pixel (40, 34) because 2 patterns give requirements for this cell, while 1 pattern gives requirements for the next candidate.

**Facts used**

- Distinct source patterns for this cell: 2.
- Next eligible candidate: 20,14, with 1 contributing source patterns.

**Check (unchanged)**

Check whether the blue cell at pixel (40, 34) changes to orange. Check that the rest of the field stays unchanged.

**Observed (unchanged)**

The blue cell at pixel (40, 34) changed to orange. The rest of the field stayed unchanged.

## Action 13 · level 3 · field.replicate_single_cell_effect

**Legacy Why**

The cell at row 37, column 29 disagrees with the constraints from example positions at row 29, column 21, row 29, column 37, and row 45, column 29. The cell is red and the examples call for orange. SIC tries the cell with more example positions to compare first. One earlier click changed red to orange. SIC needs the same change at a second cell before reusing it.

**E before this correction**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (24, 32) has a gray square below and to the right of its red center, so the large cell below and to the right of this pattern must differ from red. The cell at pixel (32, 40) is red. 2 other squares supply 2 additional requirements for the selected cell. An earlier click changed a red cell to orange. SIC tests a second cell to check whether it changes from red to orange. Reuse of this effect requires the same change at 2 distinct cells. SIC selects the red cell at pixel (32, 40) because 3 examples exceed 1 example.

**E after this correction**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (24, 32) has a gray square below and to the right of its red center, so the large cell below and to the right of this pattern must differ from red. The cell at pixel (32, 40) is red. 2 other squares supply 2 additional requirements for the selected cell. An earlier click changed a red cell to orange. SIC tests a second cell to check whether it changes from red to orange. Reuse of this effect requires the same change at 2 distinct cells. SIC selects the red cell at pixel (32, 40) because 3 patterns give requirements for this cell, while 1 pattern gives requirements for the next candidate.

**Facts used**

- Distinct source patterns for this cell: 3.
- Next eligible candidate: 12,20, with 1 contributing source patterns.

**Check (unchanged)**

Check whether the red cell at pixel (32, 40) changes to orange. Check that the rest of the field stays unchanged.

**Observed (unchanged)**

The red cell at pixel (32, 40) changed to orange. The rest of the field stayed unchanged.

## Action 26 · level 4 · field.measure_unknown_cell_effect

**Legacy Why**

The cell at row 31, column 29 disagrees with the constraints from example positions at row 23, column 37, row 39, column 29, and row 23, column 21. The examples rule out the cell’s current color, blue. SIC tries the cell with more example positions to compare first. SIC still needs to measure the effect of the click.

**E before this correction**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (40, 26) has a gray square below and to the left of its blue center, so the large cell below and to the left of this pattern must differ from blue. The cell at pixel (32, 34) is blue. 2 other squares supply 2 additional requirements for the selected cell. The effect of this click is unknown. SIC tests the click at pixel (32, 34) to identify the next color. SIC selects the blue cell at pixel (32, 34) because 3 examples exceed 2 examples.

**E after this correction**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (40, 26) has a gray square below and to the left of its blue center, so the large cell below and to the left of this pattern must differ from blue. The cell at pixel (32, 34) is blue. 2 other squares supply 2 additional requirements for the selected cell. The effect of this click is unknown. SIC tests the click at pixel (32, 34) to identify the next color. SIC selects the blue cell at pixel (32, 34) because 3 patterns give requirements for this cell, while 2 patterns give requirements for the next candidate.

**Facts used**

- Distinct source patterns for this cell: 3.
- Next eligible candidate: 20,30, with 2 contributing source patterns.

**Check (unchanged)**

Check whether the blue cell at pixel (32, 34) changes. Check that the rest of the field stays unchanged.

**Observed (unchanged)**

The blue cell at pixel (32, 34) changed to red. The rest of the field stayed unchanged.

## Action 30 · level 4 · field.reuse_observed_cell_rewrite

**Legacy Why**

The cell at row 31, column 37 disagrees with the constraints from example positions at row 23, column 37 and row 39, column 29. The examples rule out the cell’s current color, blue. SIC tries the cell with more example positions to compare first. Clicks at 2 distinct cells changed blue to red. The examples allow that color here.

**E before this correction**

The return of action 29 supported the prediction. The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (40, 26) has a gray square directly below its blue center, so the large cell directly below this pattern must differ from blue. The cell at pixel (40, 34) is blue. The gray square of the pattern at pixel (32, 42) requires the selected blue cell to differ from orange. Clicks at 2 distinct cells changed blue cells to red. SIC uses the confirmed change to satisfy 2 requirements. SIC selects the blue cell at pixel (40, 34) because 2 examples exceed 1 example.

**E after this correction**

The return of action 29 supported the prediction. The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (40, 26) has a gray square directly below its blue center, so the large cell directly below this pattern must differ from blue. The cell at pixel (40, 34) is blue. The gray square of the pattern at pixel (32, 42) requires the selected blue cell to differ from orange. Clicks at 2 distinct cells changed blue cells to red. SIC uses the confirmed change to satisfy 2 requirements. SIC selects the blue cell at pixel (40, 34) because 2 patterns give requirements for this cell, while 1 pattern gives requirements for the next candidate.

**Facts used**

- Distinct source patterns for this cell: 2.
- Next eligible candidate: 20,14, with 1 contributing source patterns.

**Check (unchanged)**

Check that the blue cell at pixel (40, 34) changes to red. Check that the rest of the field stays unchanged.

**Observed (unchanged)**

The blue cell at pixel (40, 34) changed to red. The rest of the field stayed unchanged.

## Action 47 · level 5 · field.group_repair

**Legacy Why**

The repair uses the measured effect of the control at row 29, column 15 to make the field match the examples.

**E before this correction**

The return of action 46 supported the prediction. The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (26, 40) has a white square above and to the left of its green center, so the large cell above and to the left of this pattern must match green. The cell at pixel (18, 32) is purple. The gray square of the pattern at pixel (10, 32) requires the selected purple cell to differ from purple. The earlier test confirmed the effect of this type of control. This click should reduce the mismatches from 16 cells to 15 cells. The plan with 17 clicks can satisfy all 29 requirements. 1 cell would remain unmatched without this click. This plan uses the fewest clicks among 2 compared combinations.

**E after this correction**

The return of action 46 supported the prediction. The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (26, 40) has a white square above and to the left of its green center, so the large cell above and to the left of this pattern must match green. The cell at pixel (18, 32) is purple. The gray square of the pattern at pixel (10, 32) requires the selected purple cell to differ from purple. The earlier test confirmed the effect of this type of control. This click should reduce the mismatches from 16 cells to 15 cells. This click belongs to the earlier repair plan of 17 clicks, and this plan can satisfy all 29 requirements. 1 cell would remain unmatched without this click. This plan uses the fewest clicks among 2 compared combinations.

**Facts used**

- Earlier complete plan: 17 controls.
- Current mismatches: 16 → 15.
- Constraints: 29; omitting this control from the original combination leaves 1 unmatched cells.

**Check (unchanged)**

Check that the selected purple cell changes to green. Check that the rest of the field stays unchanged.

**Observed (unchanged)**

The selected purple cell changed to green. The rest of the field stayed unchanged.

## Action 61 · level 5 · field.group_repair

**Legacy Why**

The repair uses the measured effect of the control at row 37, column 47 to make the field match the examples.

**E before this correction**

The return of action 60 supported the prediction. The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (42, 32) has a gray square below and to the right of its green center, so the large cell below and to the right of this pattern must differ from green. The cell at pixel (50, 40) is green. The gray square of the pattern at pixel (58, 32) requires the selected green cell to differ from green. The earlier test confirmed the effect of this type of control. This click should reduce the mismatches from 2 cells to 1 cell. The plan with 17 clicks can satisfy all 29 requirements. 1 cell would remain unmatched without this click. This plan uses the fewest clicks among 2 compared combinations.

**E after this correction**

The return of action 60 supported the prediction. The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (42, 32) has a gray square below and to the right of its green center, so the large cell below and to the right of this pattern must differ from green. The cell at pixel (50, 40) is green. The gray square of the pattern at pixel (58, 32) requires the selected green cell to differ from green. The earlier test confirmed the effect of this type of control. This click should reduce the mismatches from 2 cells to 1 cell. This click belongs to the earlier repair plan of 17 clicks, and this plan can satisfy all 29 requirements. 1 cell would remain unmatched without this click. This plan uses the fewest clicks among 2 compared combinations.

**Facts used**

- Earlier complete plan: 17 controls.
- Current mismatches: 2 → 1.
- Constraints: 29; omitting this control from the original combination leaves 1 unmatched cells.

**Check (unchanged)**

Check that the selected green cell changes to purple. Check that the rest of the field stays unchanged.

**Observed (unchanged)**

The selected green cell changed to purple. The rest of the field stayed unchanged.

## Action 64 · level 6 · field.group_repair

**Legacy Why**

The repair uses the measured effect of the control at row 39, column 21 to make the field match the examples.

**E before this correction**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (24, 34) has a white square directly below its green center, so the large cell directly below this pattern must match green. The cell at pixel (24, 42) is yellow. The magenta mark points toward the cell directly above the selected cell. The neighbor directly above the selected cell is a pattern, so this pattern should stay unchanged. Action 63 confirmed the effect of this type of control. This click should reduce the mismatches from 12 cells to 11 cells. The plan with 12 clicks can satisfy all 22 requirements. 1 cell would remain unmatched without this click.

**E after this correction**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (24, 34) has a white square directly below its green center, so the large cell directly below this pattern must match green. The cell at pixel (24, 42) is yellow. The magenta mark points toward the cell directly above the selected cell. The neighbor directly above the selected cell is a pattern, so this pattern should stay unchanged. Action 63 confirmed the effect of this type of control. This click should reduce the mismatches from 12 cells to 11 cells. This click belongs to the earlier repair plan of 12 clicks, and this plan can satisfy all 22 requirements. 1 cell would remain unmatched without this click.

**Facts used**

- Earlier complete plan: 12 controls.
- Current mismatches: 12 → 11.
- Constraints: 22; omitting this control from the original combination leaves 1 unmatched cells.

**Check (unchanged)**

Check that the selected yellow cell changes to green. Check that the rest of the field stays unchanged.

**Observed (unchanged)**

The selected yellow cell changed to green. The rest of the field stayed unchanged.

## Action 75 · level 6 · field.group_repair

**Legacy Why**

The repair uses the measured effect of the control at row 7, column 5 to make the field match the examples.

**E before this correction**

The return of action 74 supported the prediction. The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (16, 10) has a gray square directly to the left of its green center, so the large cell directly to the left of this pattern must differ from green. The cell at pixel (8, 10) is green. The magenta mark points toward the cell directly above the selected cell. The earlier test confirmed the effect of this type of control. This click should reduce the mismatches from 1 cell to 0 cells. The plan with 12 clicks can satisfy all 22 requirements. 1 cell would remain unmatched without this click.

**E after this correction**

The return of action 74 supported the prediction. The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (16, 10) has a gray square directly to the left of its green center, so the large cell directly to the left of this pattern must differ from green. The cell at pixel (8, 10) is green. The magenta mark points toward the cell directly above the selected cell. The earlier test confirmed the effect of this type of control. This click should reduce the mismatches from 1 cell to 0 cells. This click belongs to the earlier repair plan of 12 clicks, and this plan can satisfy all 22 requirements. 1 cell would remain unmatched without this click.

**Facts used**

- Earlier complete plan: 12 controls.
- Current mismatches: 1 → 0.
- Constraints: 22; omitting this control from the original combination leaves 1 unmatched cells.

**Check (unchanged)**

Check that the selected green cell changes to yellow. Check that the rest of the field stays unchanged.

**Observed (unchanged)**

SIC completed level 6.

