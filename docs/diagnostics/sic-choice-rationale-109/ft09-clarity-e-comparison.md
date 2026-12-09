# FT09 — readable explanations, candidate E source proposal

This is revision 3 after independent comparison of the nine principal cases. No phrase is admitted to the live catalogue by this document. The native field selector preserves all 75 commands, before-command guards, return checks and original deciding facts against the retained public trajectory. The induction receipt and future restorations come from the source before each command. A clean frozen game-runtime replay and per-variant editorial attestations remain required.

The current source hashes and all 75 records are retained in `ft09-clarity-e-prefix.json`. See `ft09-clarity-e-source-review.md` for proof boundaries, counterexamples and integration requirements.

## Action 1 · level 1 · field.measure_unknown_cell_effect

### reason

**Inherited**

The example at row 45, column 45 disagrees with the cell at row 37, column 37. The cell is blue and the examples call for red. SIC breaks the tie by checking the leftmost cell first, then the uppermost. SIC still needs to measure the effect of the click.

**Candidate D**

The red central cell of the pattern at pixel (45, 45) at row 2, column 2 anchors the fitted alignment. The white symbol of the pattern at pixel (45, 45) at row 1, column 1 requires the red color at pixel (37, 37). The blue cell at pixel (37, 37) does not match 1 visible example and the fitted model predicts the red color at pixel (37, 37). The effect of Click at pixel (40, 40) requires the test to identify the response. The blue cell at pixel (37, 37) ranks first among 4 eligible cells with the column-then-row order.

**Candidate E proposal**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (48, 48) has a white square above and to the left of its red center, so the large cell above and to the left of this pattern must match red. The cell at pixel (40, 40) is blue. The effect of this click is unknown. SIC tests the click at pixel (40, 40) to identify the next color. SIC selects the leftmost cell first among 4 eligible cells. The uppermost row resolves the remaining ties.

### expectation

**Inherited**

Measure the new cell value and check whether the other cells stay in place.

**Candidate D**

Check whether the blue cell at pixel (37, 37) changes. Check that the remaining field stays unchanged.

**Candidate E proposal**

Check whether the blue cell at pixel (40, 40) changes. Check that the rest of the field stays unchanged.

### result

**Inherited**

The cell at row 37, column 37 changed from blue to red. The rest of the field stayed the same.

**Candidate D**

The blue cell at pixel (37, 37) changed from the blue color to the red color. The remaining field stayed unchanged.

**Candidate E proposal**

The blue cell at pixel (40, 40) changed to red. The rest of the field stayed unchanged.

## Action 2 · level 1 · field.replicate_single_cell_effect

### reason

**Inherited**

The example at row 45, column 45 disagrees with the cell at row 45, column 37. The cell is blue and the examples call for red. SIC breaks the tie by checking the leftmost cell first, then the uppermost. One earlier click changed blue to red. SIC needs the same change at a second cell before reusing it.

**Candidate D**

The red central cell of the pattern at pixel (45, 45) at row 2, column 2 anchors the fitted alignment. The white symbol of the pattern at pixel (45, 45) at row 2, column 1 requires the red color at pixel (37, 45). The blue cell at pixel (37, 45) does not match 1 visible example and the fitted model predicts the red color at pixel (37, 45). 1 measured cell changed from the blue color to the red color and the verified effect requires 2 distinct cells. The blue cell at pixel (37, 45) ranks first among 3 eligible cells with the column-then-row order.

**Candidate E proposal**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (48, 48) has a white square directly to the left of its red center, so the large cell directly to the left of this pattern must match red. The cell at pixel (40, 48) is blue. An earlier click changed a blue cell to red. SIC tests a second cell to check whether it changes from blue to red. Reuse of this effect requires the same change at 2 distinct cells. SIC selects the leftmost cell first among 3 eligible cells. The uppermost row resolves the remaining ties.

### expectation

**Inherited**

Measure the new cell value and check whether the other cells stay in place.

**Candidate D**

Check whether the blue cell at pixel (37, 45) changes. Check that the remaining field stays unchanged.

**Candidate E proposal**

Check whether the blue cell at pixel (40, 48) changes to red. Check that the rest of the field stays unchanged.

### result

**Inherited**

The cell at row 45, column 37 changed from blue to red. The rest of the field stayed the same.

**Candidate D**

The blue cell at pixel (37, 45) changed from the blue color to the red color. The remaining field stayed unchanged.

**Candidate E proposal**

The blue cell at pixel (40, 48) changed to red. The rest of the field stayed unchanged.

## Action 3 · level 1 · field.reuse_observed_cell_rewrite

### reason

**Inherited**

The example at row 45, column 45 disagrees with the cell at row 53, column 37. The cell is blue and the examples call for red. SIC breaks the tie by checking the leftmost cell first, then the uppermost. Clicks at 2 distinct cells changed blue to red. The examples allow that color here.

**Candidate D**

The red central cell of the pattern at pixel (45, 45) at row 2, column 2 anchors the fitted alignment. The white symbol of the pattern at pixel (45, 45) at row 3, column 1 requires the red color at pixel (37, 53). The blue cell at pixel (37, 53) does not match 1 visible example and the fitted model predicts the red color at pixel (37, 53). 2 distinct cells changed from the blue color to the red color and the red color matches 1 example. The blue cell at pixel (37, 53) ranks first among 2 eligible cells with the column-then-row order.

**Candidate E proposal**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (48, 48) has a white square below and to the left of its red center, so the large cell below and to the left of this pattern must match red. The cell at pixel (40, 56) is blue. Clicks at 2 distinct cells changed blue cells to red. SIC uses the confirmed change to satisfy 1 requirement. SIC selects the leftmost cell first among 2 eligible cells. The uppermost row resolves the remaining ties.

### expectation

**Inherited**

The cell at row 53, column 37 should become red while the other cells stay unchanged.

**Candidate D**

Check that the blue cell at pixel (37, 53) changes from the blue color to the red color. Check that the remaining field stays unchanged.

**Candidate E proposal**

Check that the blue cell at pixel (40, 56) changes to red. Check that the rest of the field stays unchanged.

### result

**Inherited**

The cell at row 53, column 37 changed from blue to red. The rest of the field stayed the same.

**Candidate D**

The blue cell at pixel (37, 53) changed from the blue color to the red color. The remaining field stayed unchanged.

**Candidate E proposal**

The blue cell at pixel (40, 56) changed to red. The rest of the field stayed unchanged.

## Action 31 · level 4 · field.known_intermediate_rewrite

### reason

**Inherited**

The example at row 23, column 21 disagrees with the cell at row 15, column 21. The cell is blue and the examples call for orange. SIC breaks the tie by checking the leftmost cell first, then the uppermost. Clicks at 2 distinct cells changed blue to red. That gives an intermediate color on the way to a match.

**Candidate D**

The return of action 30 supported the prediction. The orange central cell of the pattern at pixel (21, 23) at row 2, column 2 anchors the transferred alignment. The white symbol of the pattern at pixel (21, 23) at row 1, column 2 requires the orange color at pixel (21, 15). The blue cell at pixel (21, 15) does not match 1 visible example and the fitted model predicts the orange color at pixel (21, 15). 2 distinct cells changed from the blue color to the red color and The measured sequence has the unknown effect after the red color. The next effect requires the measurement to match the examples. The blue cell at pixel (21, 15) ranks first among 6 eligible cells with the column-then-row order.

**Candidate E proposal**

The return of action 30 supported the prediction. The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (24, 26) has a white square directly above its orange center, so the large cell directly above this pattern must match orange. The cell at pixel (24, 18) is blue. Clicks at 2 distinct cells changed blue cells to red. This click should change the selected cell to red, so SIC can test the next click to find the allowed color. The next change is unknown. SIC selects the leftmost cell first among 6 eligible cells. The uppermost row resolves the remaining ties.

### expectation

**Inherited**

The cell at row 15, column 21 should become red while the other cells stay unchanged.

**Candidate D**

Check that the blue cell at pixel (21, 15) changes from the blue color to the red color. Check that the remaining field stays unchanged.

**Candidate E proposal**

Check that the blue cell at pixel (24, 18) changes to red. Check that the rest of the field stays unchanged.

### result

**Inherited**

The cell at row 15, column 21 changed from blue to red. The rest of the field stayed the same.

**Candidate D**

The blue cell at pixel (21, 15) changed from the blue color to the red color. The remaining field stayed unchanged.

**Candidate E proposal**

The blue cell at pixel (24, 18) changed to red. The rest of the field stayed unchanged.

## Action 42 · level 5 · field.group_effect_probe

### reason

**Inherited**

The marking at row 13, column 23 suggests a control. SIC needs to verify which cells it changes to decide whether it can make the field match the examples.

**Candidate D**

The green central cell of the pattern at pixel (15, 5) at row 2, column 2 anchors the transferred alignment. The white symbol of the pattern at pixel (15, 5) at row 3, column 2 requires the green color at pixel (15, 13). The white symbol of the pattern at pixel (15, 5) at row 2, column 3 requires the green color at pixel (23, 5). The gray symbol of the pattern at pixel (15, 5) at row 3, column 3 excludes the green color at pixel (23, 13). The purple central cell of the pattern at pixel (39, 13) at row 2, column 2 anchors the transferred alignment. The gray symbol of the pattern at pixel (39, 13) at row 2, column 1 excludes the purple color at pixel (31, 13). The magenta mark at pixel (26, 14) points toward the upper neighbor. The magenta mark at pixel (24, 16) points toward the leftward neighbor. The magenta mark at pixel (28, 16) points toward the rightward neighbor. The magenta mark at pixel (26, 18) points toward the lower neighbor. The visible pattern suggests the change of 5 cells and the effect of Click at pixel (26, 16) requires the test to identify the footprint.

**Candidate E proposal**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (18, 8) has a gray square below and to the right of its green center, so the large cell below and to the right of this pattern must differ from green. The cell at pixel (26, 16) is green. 3 other squares supply 3 additional requirements for the affected cells. The magenta mark points toward 4 adjacent cells. The effect of this click is unknown. SIC tests the click at pixel (26, 16) before the planned repair to verify the predicted change of 5 cells. The green cell directly to the left of the selected cell, the green cell directly above the selected cell, and the green cell directly to the right of the selected cell would change temporarily to purple, although purple does not satisfy the requirements of these cells. The planned clicks at these cells would restore them to green, while the selected cell would stay purple. The predicted changes would leave 14 unmatched cells. The plan with 21 clicks can satisfy 29 requirements if tests confirm the predicted effects.

### expectation

**Inherited**

Check for predicted color changes at row 13, column 15 from green to purple, row 5, column 23 from green to purple, row 13, column 23 from green to purple, and 2 more cells. The rest of the field should stay as it was.

**Candidate D**

Check whether the green cell at pixel (15, 13) changes from the green color to the purple color. Check whether the green cell at pixel (23, 5) changes from the green color to the purple color. Check whether the green cell at pixel (23, 13) changes from the green color to the purple color. Check whether the green cell at pixel (23, 21) changes from the green color to the purple color. Check whether the green cell at pixel (31, 13) changes from the green color to the purple color. Check that the remaining field stays unchanged.

**Candidate E proposal**

Check whether the selected cell and 4 adjacent cells change from green to purple. Check that the rest of the field stays unchanged.

### result

**Inherited**

The predicted color changes appeared at row 13, column 15 from green to purple, row 5, column 23 from green to purple, row 13, column 23 from green to purple, and 2 more cells. The rest of the field stayed the same.

**Candidate D**

The green cell at pixel (15, 13) changed from the green color to the purple color. The green cell at pixel (23, 5) changed from the green color to the purple color. The green cell at pixel (23, 13) changed from the green color to the purple color. The green cell at pixel (23, 21) changed from the green color to the purple color. The green cell at pixel (31, 13) changed from the green color to the purple color. The remaining field stayed unchanged.

**Candidate E proposal**

The selected cell and 4 adjacent cells changed from green to purple. The rest of the field stayed unchanged.

## Action 44 · level 5 · field.group_repair

### reason

**Inherited**

The repair uses the measured effect of the control at row 29, column 23 to make the field match the examples.

**Candidate D**

The green central cell of the pattern at pixel (23, 37) at row 2, column 2 anchors the transferred alignment. The white symbol of the pattern at pixel (23, 37) at row 1, column 1 requires the green color at pixel (15, 29). The purple central cell of the pattern at pixel (7, 29) at row 2, column 2 anchors the transferred alignment. The gray symbol of the pattern at pixel (7, 29) at row 2, column 3 excludes the purple color at pixel (15, 29). The gray symbol of the pattern at pixel (23, 37) at row 1, column 2 excludes the green color at pixel (23, 29). The white symbol of the pattern at pixel (23, 37) at row 1, column 3 requires the green color at pixel (31, 29). The green central cell of the pattern at pixel (39, 29) at row 2, column 2 anchors the transferred alignment. The white symbol of the pattern at pixel (39, 29) at row 2, column 1 requires the green color at pixel (31, 29). The magenta mark at pixel (26, 30) points toward the upper neighbor. The magenta mark at pixel (24, 32) points toward the leftward neighbor. The magenta mark at pixel (28, 32) points toward the rightward neighbor. The magenta mark at pixel (26, 34) points toward the lower neighbor. The measured effect of Click at pixel (26, 32) can increase the mismatches from 13 cells to 14 cells. The selected combination includes the measured effect of Click at pixel (26, 32) because the combination of the other effects predicts 3 unmatched cells. The modeled combination of 19 clicks can satisfy 29 requirements. The selected combination ranks first among 2 compared combinations with the lowest count of the clicks.

**Candidate E proposal**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (26, 40) has a gray square directly above its green center, so the large cell directly above this pattern must differ from green. The cell at pixel (26, 32) is green. 4 other squares supply 4 additional requirements for the affected cells. The magenta mark points toward 4 adjacent cells. The neighbor directly below the selected cell is a pattern, so this pattern should stay unchanged. The earlier test confirmed the effect of this type of control. The green cell directly to the left of the selected cell and the green cell directly to the right of the selected cell should change temporarily to purple, although purple does not satisfy the requirements of these cells. The planned clicks at these cells would restore them to green, while the selected cell would stay purple. The plan with 19 clicks can satisfy all 29 requirements. 3 cells would remain unmatched without this click. This plan uses the fewest clicks among 2 compared combinations.

### expectation

**Inherited**

Check for predicted color changes at row 29, column 15 from green to purple, row 21, column 23 from purple to green, row 29, column 23 from green to purple, and 1 more cells. The rest of the field should stay as it was.

**Candidate D**

Check that the green cell at pixel (15, 29) changes from the green color to the purple color. Check that the purple cell at pixel (23, 21) changes from the purple color to the green color. Check that the green cell at pixel (23, 29) changes from the green color to the purple color. Check that the green cell at pixel (31, 29) changes from the green color to the purple color. Check that the remaining field stays unchanged.

**Candidate E proposal**

Check that the green cell directly to the left of the selected cell, the selected green cell, and the green cell directly to the right of the selected cell change to purple. Check that the purple cell directly above the selected cell changes to green. Check that the rest of the field stays unchanged.

### result

**Inherited**

The predicted color changes appeared at row 29, column 15 from green to purple, row 21, column 23 from purple to green, row 29, column 23 from green to purple, and 1 more cells. The rest of the field stayed the same.

**Candidate D**

The green cell at pixel (15, 29) changed from the green color to the purple color. The purple cell at pixel (23, 21) changed from the purple color to the green color. The green cell at pixel (23, 29) changed from the green color to the purple color. The green cell at pixel (31, 29) changed from the green color to the purple color. The remaining field stayed unchanged.

**Candidate E proposal**

The green cell directly to the left of the selected cell, the selected green cell, and the green cell directly to the right of the selected cell changed to purple. The purple cell directly above the selected cell changed to green. The rest of the field stayed unchanged.

## Action 63 · level 6 · field.group_effect_probe

### reason

**Inherited**

The marking at row 39, column 45 suggests a control. SIC needs to verify which cells it changes to decide whether it can make the field match the examples.

**Candidate D**

The green central cell of the pattern at pixel (37, 23) at row 2, column 2 anchors the transferred alignment. The gray symbol of the pattern at pixel (37, 23) at row 3, column 3 excludes the green color at pixel (45, 31). The green central cell of the pattern at pixel (45, 47) at row 2, column 2 anchors the transferred alignment. The white symbol of the pattern at pixel (45, 47) at row 1, column 2 requires the green color at pixel (45, 39). The magenta mark at pixel (48, 40) points toward the upper neighbor. The visible pattern suggests the change of 2 cells and the effect of Click at pixel (48, 42) requires the test to identify the footprint.

**Candidate E proposal**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (48, 50) has a white square directly above its green center, so the large cell directly above this pattern must match green. The cell at pixel (48, 42) is yellow. The gray square of the pattern at pixel (40, 26) requires the yellow cell directly above the selected cell to differ from green. The magenta mark points toward the cell directly above the selected cell. The effect of this click is unknown. SIC tests the click at pixel (48, 42) before the planned repair to verify the predicted change of 2 cells. The yellow cell directly above the selected cell would change temporarily to green, although green does not satisfy the requirement of this cell. The planned click at pixel (48, 34) would restore this cell to yellow, while the selected cell would stay green. The predicted changes would leave 12 unmatched cells. The plan with 13 clicks can satisfy 22 requirements if tests confirm the predicted effects.

### expectation

**Inherited**

Check for predicted color changes at row 31, column 45 from yellow to green and row 39, column 45 from yellow to green. The rest of the field should stay as it was.

**Candidate D**

Check whether the yellow cell at pixel (45, 31) changes from the yellow color to the green color. Check whether the yellow cell at pixel (45, 39) changes from the yellow color to the green color. Check that the remaining field stays unchanged.

**Candidate E proposal**

Check whether the yellow cell directly above the selected cell and the selected yellow cell change to green. Check that the rest of the field stays unchanged.

### result

**Inherited**

The predicted color changes appeared at row 31, column 45 from yellow to green and row 39, column 45 from yellow to green. The rest of the field stayed the same.

**Candidate D**

The yellow cell at pixel (45, 31) changed from the yellow color to the green color. The yellow cell at pixel (45, 39) changed from the yellow color to the green color. The remaining field stayed unchanged.

**Candidate E proposal**

The yellow cell directly above the selected cell and the selected yellow cell changed to green. The rest of the field stayed unchanged.

## Action 64 · level 6 · field.group_repair

### reason

**Inherited**

The repair uses the measured effect of the control at row 39, column 21 to make the field match the examples.

**Candidate D**

The green central cell of the pattern at pixel (21, 31) at row 2, column 2 anchors the transferred alignment. The white symbol of the pattern at pixel (21, 31) at row 3, column 2 requires the green color at pixel (21, 39). The magenta mark at pixel (24, 40) points toward the upper neighbor. The measured effect of Click at pixel (24, 42) can reduce the mismatches from 12 cells to 11 cells. The selected combination includes the measured effect of Click at pixel (24, 42) because the combination of the other effects predicts 1 unmatched cell. The modeled combination of 12 clicks can satisfy 22 requirements.

**Candidate E proposal**

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (24, 34) has a white square directly below its green center, so the large cell directly below this pattern must match green. The cell at pixel (24, 42) is yellow. The magenta mark points toward the cell directly above the selected cell. The neighbor directly above the selected cell is a pattern, so this pattern should stay unchanged. Action 63 confirmed the effect of this type of control. This click should reduce the mismatches from 12 cells to 11 cells. The plan with 12 clicks can satisfy all 22 requirements. 1 cell would remain unmatched without this click.

### expectation

**Inherited**

Check for predicted color changes at row 39, column 21 from yellow to green. The rest of the field should stay as it was.

**Candidate D**

Check that the yellow cell at pixel (21, 39) changes from the yellow color to the green color. Check that the remaining field stays unchanged.

**Candidate E proposal**

Check that the selected yellow cell changes to green. Check that the rest of the field stays unchanged.

### result

**Inherited**

The predicted color changes appeared at row 39, column 21 from yellow to green. The rest of the field stayed the same.

**Candidate D**

The yellow cell at pixel (21, 39) changed from the yellow color to the green color. The remaining field stayed unchanged.

**Candidate E proposal**

The selected yellow cell changed to green. The rest of the field stayed unchanged.

## Action 66 · level 6 · field.group_repair

### reason

**Inherited**

The repair uses the measured effect of the control at row 31, column 13 to make the field match the examples.

**Candidate D**

The return of action 65 supported the prediction. The green central cell of the pattern at pixel (21, 31) at row 2, column 2 anchors the transferred alignment. The gray symbol of the pattern at pixel (21, 31) at row 1, column 1 excludes the green color at pixel (13, 23). The white symbol of the pattern at pixel (21, 31) at row 2, column 1 requires the green color at pixel (13, 31). The magenta mark at pixel (16, 32) points toward the upper neighbor. The measured effect of Click at pixel (16, 34) can preserve the mismatches at 10 cells. The selected combination includes the measured effect of Click at pixel (16, 34) because the combination of the other effects predicts 2 unmatched cells. The modeled combination of 12 clicks can satisfy 22 requirements.

**Candidate E proposal**

The return of action 65 supported the prediction. The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (24, 34) has a white square directly to the left of its green center, so the large cell directly to the left of this pattern must match green. The cell at pixel (16, 34) is yellow. The gray square of the pattern at pixel (24, 34) requires the yellow cell directly above the selected cell to differ from green. The magenta mark points toward the cell directly above the selected cell. The earlier test confirmed the effect of this type of control. The yellow cell directly above the selected cell should change temporarily to green, although green does not satisfy the requirement of this cell. The planned click at pixel (16, 26) would restore this cell to yellow, while the selected cell would stay green. The plan with 12 clicks can satisfy all 22 requirements. 2 cells would remain unmatched without this click.

### expectation

**Inherited**

Check for predicted color changes at row 23, column 13 from yellow to green and row 31, column 13 from yellow to green. The rest of the field should stay as it was.

**Candidate D**

Check that the yellow cell at pixel (13, 23) changes from the yellow color to the green color. Check that the yellow cell at pixel (13, 31) changes from the yellow color to the green color. Check that the remaining field stays unchanged.

**Candidate E proposal**

Check that the yellow cell directly above the selected cell and the selected yellow cell change to green. Check that the rest of the field stays unchanged.

### result

**Inherited**

The predicted color changes appeared at row 23, column 13 from yellow to green and row 31, column 13 from yellow to green. The rest of the field stayed the same.

**Candidate D**

The yellow cell at pixel (13, 23) changed from the yellow color to the green color. The yellow cell at pixel (13, 31) changed from the yellow color to the green color. The remaining field stayed unchanged.

**Candidate E proposal**

The yellow cell directly above the selected cell and the selected yellow cell changed to green. The rest of the field stayed unchanged.

