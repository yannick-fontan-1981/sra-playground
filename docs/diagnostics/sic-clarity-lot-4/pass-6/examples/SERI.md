# SERI

### SERI L5 A18 · geste 2 du niveau

Critère `patterns.unique_compatible_option` · preuves 17 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162557)

| Champ | Hérité | Passe 5 | Passe 6 | Décision et affichage |
|---|---|---|---|---|
| Why | The gray shape repeats every 2 cards. At the gap it should match card 2. The red shape repeats every 3 cards. At the gap it should match card 1. The blue shape repeats every 3 cards. At the gap it should match card 1. The yellow shape repeats every 3 cards. At the gap it should match card 1. Only one of the 6 available cards fits at position 4. | The gray shape repeats every 2 cards, so match it to the second card from the left. The red shape, the blue shape, and the yellow shape repeat every 3 cards, so match them to the first card from the left. The second option from the left, the third option from the left, and the sixth option from the left do not match the gray shape of the second card from the left. The fourth option from the left and the fifth option from the left do not match the red shape of the first card from the left. 1 of 6 options fits the pattern at the fourth position from the left at pixel (38, 17), so select the first option from the left at pixel (7, 55). | The gray shape repeats every 2 cards, so match it to the second card from the left. The red shape, the blue shape, and the yellow shape repeat every 3 cards, so match them to the first card from the left. The second option from the left, the third option from the left, and the sixth option from the left do not match the gray shape of the second card from the left. The fourth option from the left and the fifth option from the left do not match the red shape of the first card from the left. 1 of 6 options fits the pattern at the fourth position from the left at pixel (38, 17), so select the first option from the left at pixel (7, 55). | Proposé · orange |
| Check | The missing space should show the chosen card. The other cards should stay the same. | Check that the missing space at pixel (38, 17) shows the selected card at pixel (7, 55). Check that the other cards stay unchanged. | Check that the missing space at pixel (38, 17) shows the selected card at pixel (7, 55). Check that the other cards stay unchanged. | Proposé · orange |
| Observed | The missing space now shows the chosen card. The other cards stayed the same. | The selected card at pixel (7, 55) filled the empty space at pixel (38, 17). The other cards stayed unchanged. | The selected card at pixel (7, 55) filled the empty space at pixel (38, 17). The other cards stayed unchanged. | Proposé · orange |

### SERI L6 A21 · geste 1 du niveau

Critère `input.encounter_order.input_order` · preuves 20 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162557)

| Champ | Hérité | Passe 5 | Passe 6 | Décision et affichage |
|---|---|---|---|---|
| Why | SIC is checking which visible shape, if any, Up can move in this arrangement. This comparison has no recorded tests of Up or Down. The test order breaks the tie by putting Up first. There are 34 other inputs to test on this board. | Check whether Up moves a visible shape in this arrangement. Up and Down have no recorded test in this comparison. The test order ranks Up first to resolve the tie. This comparison has 34 other inputs to test. | Compare the positions of the visible shapes to check whether Up moves a shape. Up and Down have no recorded test in this comparison. The test order ranks Up first to resolve the tie. This comparison has 34 other inputs to test. | Proposé · orange |
| Check | Compare the positions of visible shapes. Check whether the input moves a shape, changes its appearance, or changes the available commands. | Check whether Up changes the board. Compare the animation with the settled board. Check whether the available commands change. | Check whether Up changes the board. Compare the animation with the settled board. Check whether the available commands change. | Réservé · orange |
| Observed | A matching white shape appears 33 pixels down from its previous position. Whether this command directly controls the shape remains open. | A pattern moved from pixel (54, 35) to pixel (54, 2). | A white matching shape appeared 33 pixels down from pixel (2, 4) at pixel (2, 37). Direct control remains unconfirmed. | Proposé · orange |

### SERI L6 A22 · geste 2 du niveau

Critère `input.encounter_order.input_order` · preuves 21 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162557)

| Champ | Hérité | Passe 5 | Passe 6 | Décision et affichage |
|---|---|---|---|---|
| Why | SIC is checking which visible shape, if any, Left can move in this arrangement. This comparison has no recorded tests of Left or Right. The test order breaks the tie by putting Left first. There are 34 other inputs to test on this board. | Check whether Left moves a visible shape in this arrangement. Left and Right have no recorded test in this comparison. The test order ranks Left first to resolve the tie. This comparison has 34 other inputs to test. | Compare the positions of the visible shapes to check whether Left moves a shape. Left and Right have no recorded test in this comparison. The test order ranks Left first to resolve the tie. This comparison has 34 other inputs to test. | Proposé · orange |
| Check | Compare the positions of visible shapes. Check whether the input moves a shape, changes its appearance, or changes the available commands. | Check whether Left changes the board. Compare the animation with the settled board. Check whether the available commands change. | Check whether Left changes the board. Compare the animation with the settled board. Check whether the available commands change. | Réservé · orange |
| Observed | A patch of 32 connected pixels changed from one color to another between row 51, column 3 and row 59, column 11. 1 other region changed. | 64 pixels changed. | 32 white pixels became gray between pixel (3, 51) and pixel (11, 59). 1 other region changed. Direct control remains unconfirmed. | Proposé · orange |

### SERI L6 A23 · geste 3 du niveau

Critère `input.encounter_order.input_order` · preuves 22 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162557)

| Champ | Hérité | Passe 5 | Passe 6 | Décision et affichage |
|---|---|---|---|---|
| Why | SIC is checking which visible shape, if any, Down can move in this arrangement. This comparison has no recorded tests of Down or Space. The test order breaks the tie by putting Down first. There are 34 other inputs to test on this board. | Check whether Down moves a visible shape in this arrangement. Down and Space have no recorded test in this comparison. The test order ranks Down first to resolve the tie. This comparison has 34 other inputs to test. | Compare the positions of the visible shapes to check whether Down moves a shape. Down and Space have no recorded test in this comparison. The test order ranks Down first to resolve the tie. This comparison has 34 other inputs to test. | Proposé · orange |
| Check | Compare the positions of visible shapes. Check whether the input moves a shape, changes its appearance, or changes the available commands. | Check whether Down changes the board. Compare the animation with the settled board. Check whether the available commands change. | Check whether Down changes the board. Compare the animation with the settled board. Check whether the available commands change. | Réservé · orange |
| Observed | A matching white shape appears 33 pixels up from its previous position. Whether this command directly controls the shape remains open. | A pattern moved from pixel (54, 2) to pixel (54, 35). | A white matching shape appeared 33 pixels up from pixel (2, 37) at pixel (2, 4). Direct control remains unconfirmed. | Proposé · orange |

### SERI L6 A24 · geste 4 du niveau

Critère `input.encounter_order.input_order` · preuves 23 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162557)

| Champ | Hérité | Passe 5 | Passe 6 | Décision et affichage |
|---|---|---|---|---|
| Why | SIC is checking which visible shape, if any, Right can move in this arrangement. This comparison has no recorded tests of Right or Space. The test order breaks the tie by putting Right first. There are 33 other inputs to test on this board. | Check whether Right moves a visible shape in this arrangement. Right and Space have no recorded test in this comparison. The test order ranks Right first to resolve the tie. This comparison has 33 other inputs to test. | Compare the positions of the visible shapes to check whether Right moves a shape. Right and Space have no recorded test in this comparison. The test order ranks Right first to resolve the tie. This comparison has 33 other inputs to test. | Proposé · orange |
| Check | Compare the positions of visible shapes. Check whether the input moves a shape, changes its appearance, or changes the available commands. | Check whether Right changes the board. Compare the animation with the settled board. Check whether the available commands change. | Check whether Right changes the board. Compare the animation with the settled board. Check whether the available commands change. | Réservé · orange |
| Observed | A patch of 32 connected pixels changed from one color to another between row 51, column 3 and row 59, column 11. 1 other region changed. | 64 pixels changed. | 32 white pixels became gray between pixel (3, 51) and pixel (11, 59). 1 other region changed. Direct control remains unconfirmed. | Proposé · orange |

### SERI L6 A25 · geste 5 du niveau

Critère `input.encounter_order.input_order` · preuves 24 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162557)

| Champ | Hérité | Passe 5 | Passe 6 | Décision et affichage |
|---|---|---|---|---|
| Why | The effect of Space is still open on this board. SIC checks for a response to this input. This comparison has no recorded tests of Space or Click at row 47, column 32. The test order breaks the tie by putting Space first. There are 34 other inputs to test on this board. | The effect of Space is unknown in this arrangement. Space and Click at pixel (32, 47) have no recorded test in this comparison. The test order ranks Space first to resolve the tie. This comparison has 34 other inputs to test. | Check whether Space can change the board or produce a visible response during the animation. Space and Click at pixel (32, 47) have no recorded test in this comparison. The test order ranks Space first to resolve the tie. This comparison has 34 other inputs to test. | Proposé · orange |
| Check | Watch for a visible response, including one that appears briefly and disappears. Also check whether the available commands change. | Check whether Space changes the board. Compare the animation with the settled board. Check whether the available commands change. | Check whether Space changes the board. Compare the animation with the settled board. Check whether the available commands change. | Réservé · orange |
| Observed | A patch of 52 connected pixels changed between row 51, column 3 and row 59, column 11. 46 other regions changed. | 587 pixels changed. | 587 pixels changed. | Réservé · orange |

### SERI L6 A29 · geste 9 du niveau

Critère `patterns.unique_compatible_option` · preuves 28 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162557)

| Champ | Hérité | Passe 5 | Passe 6 | Décision et affichage |
|---|---|---|---|---|
| Why | The color repeats every 3 cards. At the gap it should match card 1. The shape follows both the outer shape pattern and the pattern of filled interiors. Only one of the 6 available cards fits at position 4. | The color repeats every 3 cards, so match it to the first card from the left. The outline rotates a quarter turn clockwise between adjacent cards. The fill repeats every 2 cards, so match it to the second card from the left. The first option from the left, the second option from the left, the third option from the left, and the fifth option from the left do not match the color of the first card from the left. 1 of 6 options fits the pattern at the fourth position from the left at pixel (38, 28), so select the fourth option from the left at pixel (37, 55). | The color repeats every 3 cards, so match it to the first card from the left. The outline rotates a quarter turn clockwise between adjacent cards. The fill repeats every 2 cards, so match it to the second card from the left. The first option from the left, the second option from the left, the third option from the left, and the fifth option from the left do not match the color of the first card from the left. 1 of 6 options fits the pattern at the fourth position from the left at pixel (38, 28), so select the fourth option from the left at pixel (37, 55). | Proposé · orange |
| Check | The missing space should show the chosen card. The other cards should stay the same. | Check that the missing space at pixel (38, 28) shows the selected card at pixel (37, 55). Check that the other cards stay unchanged. | Check that the missing space at pixel (38, 28) shows the selected card at pixel (37, 55). Check that the other cards stay unchanged. | Proposé · orange |
| Observed | The missing space now shows the chosen card. The other cards stayed the same. | The selected card at pixel (37, 55) filled the empty space at pixel (38, 28). The other cards stayed unchanged. | The selected card at pixel (37, 55) filled the empty space at pixel (38, 28). The other cards stayed unchanged. | Proposé · orange |

### SERI L6 A54 · geste 34 du niveau

Critère `input.encounter_order.input_order` · preuves 53 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48691148926/job/149667162557)

| Champ | Hérité | Passe 5 | Passe 6 | Décision et affichage |
|---|---|---|---|---|
| Why | A click on the black shape at row 55, column 47 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 55, column 47 or Click at row 55, column 57. The test order breaks the tie by putting Click at row 55, column 47 first. There are 34 other inputs to test on this board. | Check whether Click can change the black shape at pixel (47, 55) or affect a different region. Click at pixel (47, 55) and Click at pixel (57, 55) have no recorded test in this comparison. The test order ranks Click at pixel (47, 55) first to resolve the tie. This comparison has 34 other inputs to test. | Check whether Click can change the black shape at pixel (47, 55) or affect a different region. Click at pixel (47, 55) and Click at pixel (57, 55) have no recorded test in this comparison. The test order ranks Click at pixel (47, 55) first to resolve the tie. This comparison has 34 other inputs to test. | Proposé · orange |
| Check | Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands. | Check whether the black shape at pixel (47, 55) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change. | Check whether the black shape at pixel (47, 55) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change. | Proposé · orange |
| Observed | The final board stayed visible after the winning action. A patch of 42 connected pixels changed between row 35, column 54 and row 43, column 62. 11 other regions changed. The exact winning condition remains open. The game recorded another completed level. | SIC completed level 6. | SIC completed level 6. | Réservé · orange |
