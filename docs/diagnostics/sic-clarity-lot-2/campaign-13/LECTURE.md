# Les 55 gestes de C13 dans le panneau anglais

Chaque ligne reprend le texte affiché. Pour chaque geste, deux champs sont admis et le troisième garde son texte et sa signature. Les 75 autres gestes de la [relecture](readings.json) servent de contexte.

[Bilan](BILAN.md) · [Signatures et preuves](verdicts.json) · [Champs restants](checks/proofs.json)

## UPST

### Niveau 2 · A20 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The passage at pixel (43, 14) can connect 4 small pieces and 2 green resources. The score of this passage exceeds the score of a competing passage with 2 small pieces and 1 green resource. This passage keeps the reference outside the group. | Conservé |
| Check | Check whether the passage at column 43, row 14 opens and the small pieces use any of the reachable resources. | Watch the passage at pixel (43, 14). Does it open? Follow the small pieces toward the 2 green resources, then count the resources still visible. Check separately for growth. |
| Observed | The passage opened and the number of visible resources decreased. | The passage at (43, 14) opened in frame 1. The spot at (46, 7) cleared and a yellow piece appeared at (32, 7). None of the 2 targeted green resources are still visible. Check for growth before counting this as feeding. |

### Niveau 2 · A21 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The passage at pixel (22, 14) can connect 2 small pieces and 1 green resource. This passage keeps the reference outside the group. | Conservé |
| Check | Check whether the passage at column 22, row 14 opens and the small pieces use any of the reachable resources. | Watch the passage at pixel (22, 14). Does it open? Follow the small pieces toward the green resource, then count the resources still visible. Check separately for growth. |
| Observed | The passage opened and the number of visible resources decreased. | The passage at (22, 14) opened in frame 1. In frame 8, a yellow dot replaced the green resource at (11, 7). Two red squares now cover four pixels each. Watch whether either grows to match the 5-pixel reference. |

### Niveau 3 · A24 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The passage at pixel (50, 14) can connect 3 small pieces and 2 green resources. The score of this passage exceeds the score of a competing passage with 2 small pieces and 2 green resources. This passage keeps the reference outside the group. | Conservé |
| Check | Check whether the passage at column 50, row 14 opens and the small pieces use any of the reachable resources. | Watch the passage at pixel (50, 14). Does it open? Follow the small pieces toward the 2 green resources, then count the resources still visible. Check separately for growth. |
| Observed | The passage opened and the number of visible resources decreased. | The passage at (50, 14) opened in frame 1. The spot at (60, 7) cleared and a yellow piece appeared at (39, 7). None of the 2 targeted green resources are still visible. Check for growth before counting this as feeding. |

### Niveau 3 · A27 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The passage at pixel (22, 14) can connect 2 small pieces and 1 green resource. This passage keeps the reference outside the group. | Conservé |
| Check | Check whether the passage at column 22, row 14 opens and the small pieces use any of the reachable resources. | Watch the passage at pixel (22, 14). Does it open? Follow the small pieces toward the green resource, then count the resources still visible. Check separately for growth. |
| Observed | A patch of 11 connected pixels changed between row 11, column 21 and row 17, column 23. 8 other regions changed. | The passage at (22, 14) opened in frame 1. The cyan dot moved from (32, 28) to (32, 7). A five-pixel red cross formed at (32, 35). All 6 green resources stayed visible. The route is open, but feeding remains unconfirmed. |

### Niveau 5 · A42 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The passage at pixel (15, 49) can connect 3 small pieces and 2 green resources. The score of this passage exceeds the score of a competing passage with 2 small pieces and 2 green resources. This passage keeps the reference outside the group. | Conservé |
| Check | Check whether the passage at column 15, row 49 opens and the small pieces use any of the reachable resources. | Watch the passage at pixel (15, 49). Does it open? Follow the small pieces toward the 2 green resources, then count the resources still visible. Check separately for growth. |
| Observed | The passage opened and the number of visible resources decreased. | The passage at (15, 49) opened in frame 1. The spot at (11, 49) cleared and a yellow piece appeared at (25, 49). One of the 2 green resources remains visible. Check for growth before counting this as feeding. |

## COLM

### Niveau 4 · A56 · complément demandé

| Champ | C12 | C13 |
|---|---|---|
| Why | The two pieces at column 4, row 29 and column 19, row 29 have the same appearance. The last tested direction, Up, moved 0 of the two pieces. SIC tests the remaining directions in order (Down, Left, Right) to see how each moves the pair. | Up left both matching squares in place. Down comes next in the test order. SIC needs to know how each square responds before planning how to bring them together. |
| Check | Check whether each piece moves, how far it moves and whether it follows the other in the same direction. | Start at the top left corners of the 3×3 squares at pixels (4, 29) and (19, 29). After Down, can you still identify both? Compare how far and in which direction each moved, if at all. |
| Observed | The first piece at pixel (4, 29) stayed in place. The second piece at pixel (19, 29) stayed in place. | Conservé |

### Niveau 4 · A57 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The two pieces at column 4, row 29 and column 19, row 29 have the same appearance. The last tested direction, Down, moved 0 of the two pieces. SIC tests the remaining directions in order (Left, Right) to see how each moves the pair. | Both squares stayed put after Up and Down. Left comes next in the test order. SIC is checking whether a direction can bring them closer together. |
| Check | Check whether each piece moves, how far it moves and whether it follows the other in the same direction. | Track the top left corners of the two 3×3 squares at pixels (4, 29) and (19, 29). Does Left move either corner or change the gap between them? |
| Observed | The first piece at pixel (4, 29) stayed in place. The second piece at pixel (19, 29) stayed in place. | Conservé |

### Niveau 4 · A58 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The two pieces at column 4, row 29 and column 19, row 29 have the same appearance. The last tested direction, Left, moved 0 of the two pieces. Right is the last direction without a recorded comparison. | Both squares stayed put after Up, Down and Left. Right is the last untested direction. SIC is checking whether a direction can bring them closer together. |
| Check | Check whether each piece moves, how far it moves and whether it follows the other in the same direction. | Track the top left corners of the two 3×3 squares at pixels (4, 29) and (19, 29). Does Right move either corner or change the gap between them? |
| Observed | The first piece at pixel (4, 29) stayed in place. The second piece at pixel (19, 29) stayed in place. | Conservé |

## BP35

### Niveau 3 · A68 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The tile at row 6, column 7 blocks the upward route. Open the tile at row 6, column 7 to prepare the upward route. The projected support at row 2, column 7 may stop the piece at row 3, column 7. The projected route reaches the higher opening at row 1, column 6 over 2 commands. The position of the exit is unknown. | Conservé |
| Check | Check the piece at row 3, column 7 and the opened tile at row 6, column 7. | Watch column 7 if the view scrolls. Does the tile at row 6, column 7 open? Look for the piece 4 rows above its start, just below the support now at row 2, column 7. |
| Observed | The selected tile opened and the piece reached the projected column. | The tile opened. The piece rose 4 rows to just below the support at row 6, column 7. It still appears at row 7, column 7 because the view rose with it. The support blocks a further rise here. |

### Niveau 3 · A85 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | A solid tile at row 6, column 7 can stop the piece before it rises into the visible hazard. | Moving left now could send the piece up into the hazard at row 4, column 7. SIC first tries to make the tile at row 6, column 7 solid to stop the rise before it reaches the hazard. |
| Check | Check whether the tile at row 6, column 7 becomes the solid support. Check whether the support at row 6, column 8 remains visible. Check whether the piece reaches row 7, column 8. | Conservé |
| Observed | The selected tile became solid. | The tile at row 6, column 7 turned solid. The piece stayed at row 7, column 8. It can now try moving left under the new block. |

### Niveau 3 · A86 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | Moving under the solid tile at row 6, column 7 gives the piece a stop before it continues upward. | The tile at row 6, column 7 is solid now. Left puts the piece directly under it, so it can cross toward the opening at row 1, column 4 without rising here. |
| Check | Check whether the support at row 6, column 7 remains visible. Check whether the piece reaches row 7, column 7. | Conservé |
| Observed | The piece moved into the next column and stopped beneath the solid tile. | The piece moved left to row 7, column 7 and stopped under the tile at row 6, column 7. That tile held, so the piece can continue across. |

### Niveau 3 · A92 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The tile at row 6, column 4 blocks the rise along the projected route. Opening it gives the piece room to move upward. | The piece is directly below the opening at row 1, column 4. The tile at row 6, column 4 blocks the way. SIC clicks it to see if the piece can now rise through this column. |
| Check | Check whether the tile at row 6, column 4 opens. Check whether the piece moves toward the upper rows. Compare the position of the piece with the returned terrain. Identify the observed stop. | Conservé |
| Observed | The piece rose far enough that the edited tile moved out of view. | The piece rose 6 rows to the old top row and stopped at row 7, column 4, under the block at row 6, column 4. The clicked tile scrolled out of sight. Its final state is unknown. |

### Niveau 4 · A110 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | Earlier returns showed how this block reverses the fall. The route through visible and remembered terrain now needs the piece to move down. The search projects an intermediate stop in 2 commands. | A similar tile reversed the fall earlier. SIC clicks the tile at row 10, column 6 so the piece can fall down to the support at row 10, column 8. This is the first step toward an intermediate stop. |
| Check | Check whether the piece starts falling down. Check the piece at row 9, column 8 after any vertical movement. | Follow the piece from row 7, column 8. Does it travel 2 rows down and stop just above the support? Count against the terrain as the view scrolls. |
| Observed | The tile at row 10, column 6 reversed the fall. The piece moved 2 rows down and reached row 5, column 8 in the new view. The view shifted 4 rows down. | Conservé |

### Niveau 6 · A154 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | Earlier returns showed how this block reverses the fall. The route through visible and remembered terrain now needs the piece to move down. The search projects a landing shielded from the hazard in 2 commands. | A similar tile reversed the fall earlier. SIC clicks the tile at row 6, column 7 so the piece can fall down to the support at row 9, column 8. This prepares a protected stop. |
| Check | Check whether the piece starts falling down. Check the piece at row 8, column 8 after any vertical movement. | Follow the piece from row 7, column 8. Does it travel 1 row down and stop just above the support? Count against the terrain as the view scrolls. |
| Observed | The tile at row 6, column 7 reversed the fall. The piece moved 1 row down and reached row 5, column 8 in the new view. The view shifted 3 rows down. | Conservé |

### Niveau 7 · A195 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | Earlier returns showed how this block reverses the fall. The route through visible and remembered terrain now needs the piece to move down. | A similar tile reversed the fall earlier. SIC clicks the tile at row 7, column 1 so the piece can fall down to the support at row 9, column 7. |
| Check | Check whether the piece starts falling down. Check the piece at row 8, column 7 after any vertical movement. | Follow the piece from row 7, column 7. Does it travel 1 row down and stop just above the support? Count against the terrain as the view scrolls. |
| Observed | The tile at row 7, column 1 reversed the fall. The piece moved 1 row down and reached row 5, column 7 in the new view. The view shifted 3 rows down. | Conservé |

### Niveau 7 · A197 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | Earlier returns showed how this block reverses the fall. The route through visible and remembered terrain now needs the piece to move up. | A similar tile reversed the fall earlier. SIC clicks the tile at row 5, column 1 to reverse the fall upward. The support at row 4, column 8 may keep the piece in place. |
| Check | Check whether the piece starts falling up. Check the piece at row 5, column 8 after any vertical movement. | Does the tile at row 5, column 1 open? Track the piece at row 5, column 8 against the support above it. If they stay together, the direction will still need testing. |
| Observed | The tile at row 5, column 1 opened. The piece stayed at row 7, column 8. The view shifted 2 rows up. | Conservé |

### Niveau 7 · A203 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | Earlier returns showed how this block reverses the fall. The route through visible and remembered terrain now needs the piece to move down. | A similar tile reversed the fall earlier. SIC clicks the tile at row 7, column 1 to send the piece down column 5, past the bottom of the view. The stop is out of sight. |
| Check | Check whether the piece moves toward the lower rows. Compare the position of the piece with the returned terrain. Identify the observed stop. | Conservé |
| Observed | The fall reversed down. The piece traveled 4 rows down. | The fall reversed. The piece moved 4 rows down. The view shifted 6 rows down. The piece stopped at row 5, column 5, above the block at row 6, column 5. The piece needs another way down. |

### Niveau 7 · A207 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The visible and remembered path in column 3 has room to move up. Enter it to see what lies beyond the edge. | Left takes the piece into column 3. The path above is clear to the edge, so rising there can reveal more terrain. |
| Check | Check whether the piece moves toward the upper rows. Compare the position of the piece with the returned terrain. Identify the observed stop. | Conservé |
| Observed | The piece traveled 7 rows up. It reached column 3. The returned view includes 7 rows above the previous view. SIC had not mapped 50 cells in that terrain before. The newly mapped cells include 43 solid cells and 1 hazard cell. | The piece moved left and rose 7 rows. The view shifted 7 rows up. The piece stopped at row 7, column 3, below the block at row 6, column 3. The piece needs another way up. |

### Niveau 7 · A212 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | Earlier returns showed how this block reverses the fall. The route through visible and remembered terrain now needs the piece to move down. | The piece needs to go down instead of up. SIC clicks the tile at row 7, column 1 so the piece can fall down to the support at row 10, column 4. |
| Check | Check whether the piece starts falling down. Check the piece at row 9, column 4 after any vertical movement. | Follow the piece from row 7, column 4. Does it travel 2 rows down and stop just above the support? Count against the terrain as the view scrolls. |
| Observed | The tile at row 7, column 1 reversed the fall. The piece moved 2 rows down and reached row 5, column 4 in the new view. The view shifted 4 rows down. | Conservé |

### Niveau 7 · A224 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | This sideways move reaches a column with a projected safe stop. The piece can settle there before the next part of the route. | Right puts the piece in column 8, where it can rise to the top row. SIC expects a stop there before continuing. |
| Check | Check the piece at row 1, column 8 after any vertical movement. | Watch the move from column 7 to 8. Does the piece rise 6 rows to the old top row? Follow the terrain as the view changes. |
| Observed | The piece moved 6 rows up and reached row 7, column 8 in the new view. The view shifted 6 rows up. | Conservé |

### Niveau 9 · A311 · complément demandé

| Champ | C12 | C13 |
|---|---|---|
| Why | Earlier returns showed how this block reverses the fall. The route through visible and remembered terrain now needs the piece to move down. | The route now calls for a downward fall. SIC clicks the tile at row 5, column 1 because a similar tile reversed the fall earlier. The support at row 8, column 8 may keep the piece in place. |
| Check | Check whether the piece starts falling down. Check the piece at row 7, column 8 after any vertical movement. | Watch the piece at row 7, column 8 and the support just below it. Do they stay together as the view changes? If the clicked tile at row 5, column 1 stays in view, does it open? |
| Observed | The tile at row 5, column 1 opened. The piece stayed at row 5, column 8. The view shifted 2 rows down. | Conservé |

### Niveau 9 · A351 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | Earlier returns showed how this block reverses the fall. The route through visible and remembered terrain now needs the piece to move up. | The piece needs to go up instead of down. SIC clicks the tile at row 6, column 1 to send the piece up column 1, past the top of the view. The stop is out of sight. |
| Check | Check whether the piece moves toward the upper rows. Compare the position of the piece with the returned terrain. Identify the observed stop. | Conservé |
| Observed | The fall reversed up. The piece traveled 7 rows up. Previously observed terrain confirms the landing. | The fall reversed. The piece moved 7 rows up. The view shifted 9 rows up. The piece stopped at row 7, column 1, below the block at row 6, column 1. The landing matches previously mapped terrain. The piece needs another way up. |

### Niveau 9 · A352 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | Earlier returns showed how this block reverses the fall. The route through visible and remembered terrain now needs the piece to move down. | The piece needs to go down instead of up. SIC clicks the tile at row 1, column 3 to send the piece down column 1, past the bottom of the view. The stop is out of sight. |
| Check | Check whether the piece moves toward the lower rows. Compare the position of the piece with the returned terrain. Identify the observed stop. | Conservé |
| Observed | The fall reversed down. The piece traveled 13 rows down. Previously observed terrain confirms the landing. | The fall reversed. The piece moved 13 rows down. The view shifted 15 rows down. The piece stopped at row 5, column 1, above the block at row 6, column 1. The landing matches previously mapped terrain. The piece needs another way down. |

## SS07

### Niveau 1 · A22 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | This move prepares the route by shifting the weight to row 6, column 6. | The weight at row 6, column 5 blocks the orange piece’s path toward a test of the control. Push right now to take its square. |
| Check | Check whether the orange piece moves from row 6, column 4 to row 6, column 5. Check whether the load moves from row 6, column 5 to row 6, column 6. | Conservé |
| Observed | The orange piece moved from row 6, column 4 to row 6, column 5. The green piece stayed at row 7, column 8. The pattern from row 6, column 5 appeared at row 6, column 6. The effect on passage access remains unverified in this return. | The orange piece reached row 6, column 5. The weight’s pattern shifted to row 6, column 6. The next step right would meet it again. Access to the control is still untested. |

### Niveau 1 · A26 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | Move the orange piece to row 6, column 9 while the other piece stays at row 7, column 8 for this step. | The route depends on a foothold at row 6, column 9. Move the orange piece right onto that square to advance toward the control. |
| Check | Check whether the orange piece moves from row 6, column 8 to row 6, column 9. Check whether the green piece stays at row 7, column 8. | Conservé |
| Observed | The orange piece moved from row 6, column 8 to row 6, column 9. The green piece stayed at row 7, column 8. | The orange piece reached row 6, column 9 and now covers the checkered square. The green piece stayed put. Both pieces are where expected, but the board as a whole differs from the prediction. Recheck the route before trying Right. |

### Niveau 2 · A56 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | This step takes the orange piece to row 12, column 7. The route needs 3 more moves of this piece to reach the marked destination at row 14, column 8. | The route depends on a foothold at row 12, column 7. Move the orange piece down onto that square to advance toward the mark at row 14, column 8. |
| Check | Check whether the orange piece moves from row 11, column 7 to row 12, column 7. Check whether the green piece stays at row 11, column 13. | Conservé |
| Observed | The orange piece moved from row 11, column 7 to row 12, column 7. The green piece stayed at row 11, column 13. | The orange piece reached row 12, column 7 and now covers the checkered square. The green piece stayed put. Both pieces are where expected, but the board as a whole differs from the prediction. Recheck the route before trying Right. |

### Niveau 4 · A175 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | This move prepares the route by shifting the weight to row 11, column 13. | The weight at row 11, column 12 is just behind the green piece. Moving right should pull it along the route toward the mark at row 15, column 18. |
| Check | Check whether the green piece moves from row 11, column 13 to row 11, column 14. Check whether the load moves from row 11, column 12 to row 11, column 13. | Conservé |
| Observed | The green piece moved from row 11, column 13 to row 11, column 14. The orange piece stayed at row 12, column 14. The pattern from row 11, column 12 appeared at row 11, column 13. The effect on passage access remains unverified in this return. | The green piece reached row 11, column 14. The weight’s pattern followed it into row 11, column 13. The plan calls for another step right from here. |

### Niveau 4 · A181 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | This step takes the orange piece to row 10, column 14. The route needs 12 more moves of this piece to reach the marked destination at row 15, column 19. | The route depends on a foothold at row 10, column 14. Move the orange piece up onto that square to line up the next push at row 10, column 15. |
| Check | Check whether the orange piece moves from row 11, column 14 to row 10, column 14. Check whether the green piece stays at row 11, column 15. | Conservé |
| Observed | The orange piece moved from row 11, column 14 to row 10, column 14. The green piece stayed at row 11, column 15. | The orange piece reached row 10, column 14 and now covers the checkered square. The green piece stayed put. Both pieces are where expected, but the board as a whole differs from the prediction. Recheck the route before trying Right. |

### Niveau 4 · A193 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | This move prepares the route by shifting the weight to row 10, column 19. | The weight at row 9, column 19 is just behind the green piece. Moving down should pull it along the route toward the mark at row 15, column 18. |
| Check | Check whether the green piece moves from row 10, column 19 to row 11, column 19. Check whether the load moves from row 9, column 19 to row 10, column 19. | Conservé |
| Observed | The green piece moved from row 10, column 19 to row 11, column 19. The orange piece stayed at row 11, column 15. The pattern from row 9, column 19 appeared at row 10, column 19. The effect on passage access remains unverified in this return. | The green piece reached row 11, column 19. The weight’s pattern followed it into row 10, column 19. The plan calls for another step down from here. |

### Niveau 4 · A205 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | This step takes the orange piece to row 13, column 18. The route needs 3 more moves of this piece to reach the marked destination at row 15, column 19. | The route depends on a foothold at row 13, column 18. Move the orange piece down onto that square to advance toward the mark at row 15, column 19. |
| Check | Check whether the orange piece moves from row 12, column 18 to row 13, column 18. Check whether the green piece stays at row 11, column 17. | Conservé |
| Observed | The green piece stayed at row 11, column 17. The orange piece moved from row 12, column 18 to row 13, column 18. | The orange piece reached row 13, column 18 and now covers the checkered square. The green piece stayed put. Both pieces are where expected, but the board as a whole differs from the prediction. Recheck the route before trying Down. |

### Niveau 6 · A315 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | This step takes the orange piece to row 16, column 11. The route needs 6 more moves of this piece to reach the marked destination at row 16, column 17. | The route depends on a foothold at row 16, column 11. Move the orange piece right onto that square to advance toward the mark at row 16, column 17. |
| Check | Check whether the orange piece moves from row 16, column 10 to row 16, column 11. Check whether the green piece stays at row 15, column 10. | Conservé |
| Observed | The green piece stayed at row 15, column 10. The orange piece moved from row 16, column 10 to row 16, column 11. | The orange piece reached row 16, column 11 and now covers the checkered square. The green piece stayed put. Both pieces are where expected, but the board as a whole differs from the prediction. Recheck the route before trying Right. |

### Niveau 7 · A329 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The route reaches the available test at row 3, column 13. Earlier steps preserve the access it needs. | The weight at row 10, column 6 blocks the orange piece’s path toward the control at row 3, column 13. Push right now to take its square. |
| Check | Check whether the orange piece moves from row 10, column 5 to row 10, column 6. Check whether the load moves from row 10, column 6 to row 10, column 7. | Conservé |
| Observed | The green piece stayed at row 6, column 3. The orange piece moved from row 10, column 5 to row 10, column 6. The pattern from row 10, column 6 appeared at row 10, column 7. The passage at row 6, column 9 stayed closed. The passage at row 10, column 15 stayed closed. The passage at row 16, column 12 stayed closed. | The orange piece reached row 10, column 6. The weight’s pattern shifted to row 10, column 7. The next step right would meet it again. The matching passages are still closed. |

## CWSE

### Niveau 1 · A1 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The geometric route toward the receivers needs a step toward row 3, column 3. This input is available and still needs a movement measurement. | The route to the receivers starts one square right. Try Right from row 3, column 2 to see whether the pieces follow the cursor. |
| Check | Check whether the cursor reaches row 3, column 3. Compare the returned position of the neighboring pieces with the earlier positions. | Conservé |
| Observed | The cursor reached row 3, column 3. 0 of the 2 receivers match in position and color. | The cursor reached row 3, column 3. Both pieces moved one square right too. Each is now one square left of its receiver, so another Right is worth trying. |

### Niveau 1 · A2 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The geometric route toward the receivers starts at row 3, column 4. An earlier command measured the displacement needed to reach it. | The cursor needs another step right from row 3, column 3. Right worked once. Repeat it to see whether the pieces reach their receivers. |
| Check | Check whether the cursor reaches row 3, column 4. Compare the returned position of the neighboring pieces with the earlier positions. | Conservé |
| Observed | This return could not be compared with the earlier receiver layout. | Watch the last frames. The cursor reached row 3, column 4 and both pieces matched their receivers. The layout then changed. The new pair is already in place but needs different colors. |

### Niveau 1 · A3 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | A piece occupies the receiver at row 4, column 3 with a different color. The click should turn the beam left. This is the untried orientation closest to the piece’s direction from the cursor. | The cyan piece at row 4, column 3 already sits on its red receiver. Try the left dial button. It points straight at the piece, so the beam may change its color in place. |
| Check | Check whether the cyan piece at row 4, column 3 becomes red. Check whether the cyan piece at row 4, column 3 stays in place. Check whether the beam has the leftward orientation. Check whether the cursor at row 4, column 5 stays in place. | Conservé |
| Observed | The cursor kept its position. The active beam now points left. The piece at row 4, column 3 now has the required color. 1 of the 2 receivers match in position and color. | The beam turned left. The piece at row 4, column 3 turned red without moving. One receiver now matches. The piece to the right of the cursor still needs a color change. |

### Niveau 4 · A50 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | This route is projected to match all 6 receivers in position and color. The model projects a piece reaching row 4, column 6. The planned route projects the match at row 4, column 8 after 2 commands. 12 other first commands miss at least one intended match when the later commands stay the same. | Aim right to set up the receiver at row 4, column 8. The plan needs one more command after this click. All 12 other first moves tested missed that match with the same follow-up. |
| Check | Check whether the cursor at row 4, column 2 stays in place. Check whether the beam has the rightward orientation. Check whether the purple piece at row 4, column 4 becomes green. Check whether the purple piece at row 4, column 4 reaches row 4, column 5. Check whether the red piece at row 4, column 5 becomes cyan. Check whether the red piece at row 4, column 5 reaches row 4, column 6. Check whether the red piece at row 4, column 7 becomes cyan. Check whether the red piece at row 4, column 7 stays in place. Check whether 0 of 6 receivers contain the matching pieces. | Conservé |
| Observed | The cursor stayed in place. The beam points right. A piece occupies row 4, column 6. The visible color changed at row 4, column 5 and row 4, column 7. 0 of the 6 receivers match in position and color. | The beam turned right. On row 4, column 5 now shows green and columns 6 and 7 show cyan. None of the 6 receivers match yet. Watch column 8 on the next move. |

## M0R0

### Niveau 2 · A44 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The spacing grows on this move. The projected route first brings the pieces closer than they are now after 3 moves, including this one. The route leads to column 27, row 47 in 3 moves from here. | The squares are stacked. Right would split them so Up can lift the lower one while the upper one stays at (31, 47). That lines them up for a meeting at (27, 47). |
| Check | Check whether the first piece at pixel (27, 47) reaches pixel (31, 47). Check whether the second piece at pixel (27, 51) reaches pixel (23, 51). | Conservé |
| Observed | Both pieces reached their projected positions. | The squares separated to (31, 47) and (23, 51). Watch the upper one on Up — if it moves too, the rows will still differ. |

### Niveau 3 · A72 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The obstacle placement is ready. Selecting a matching piece tests whether the directional controls return to the pair. The route projects the two pieces meeting at column 23, row 27 in 32 commands, including this one. | The block is out of the way. The pair's route now uses the cleared tile at (39, 31). Click the first square at (23, 47) to give the pair control again. |
| Check | Check whether the first piece at pixel (23, 47) and the second piece at pixel (39, 47) share the selection color. Check whether both pieces stay at pixel (23, 47) and pixel (39, 47). Check whether the movable obstacle at pixel (43, 19) remains in place. | Conservé |
| Observed | Both pieces show the shared selection color. The two pieces stayed at column 23, row 47 and column 39, row 47. | Both squares turned cyan. The block stayed put. Up can now test whether both move. |

### Niveau 3 · A95 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The route uses the tile at column 19, row 15 after the obstacle was moved away. The route projects the two pieces meeting at column 23, row 27 in 9 commands, including this one. | The first square is on the cleared tile at (19, 15). Right can bring the second one left toward its column while the first stays there. |
| Check | Check whether the first piece at pixel (19, 15) remains at pixel (19, 15). Check whether the second piece at pixel (43, 11) reaches pixel (39, 11). | Conservé |
| Observed | The two pieces reached column 19, row 15 and column 39, row 11. | The first square stayed on (19, 15). The other moved left to (39, 11), closing the gap by one square. The plan calls for Right next. |

### Niveau 4 · A109 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The obstacle placement is ready. Selecting a matching piece tests whether the directional controls return to the pair. The route projects the two pieces meeting at column 30, row 30 in 6 commands, including this one. | The block at (20, 35) can now hold one piece at (20, 30). Click the first square at (45, 20) to give the pair control again. |
| Check | Check whether the first piece at pixel (45, 20) and the second piece at pixel (15, 30) share the selection color. Check whether both pieces stay at pixel (45, 20) and pixel (15, 30). Check whether the movable obstacle at pixel (20, 35) remains in place. | Conservé |
| Observed | Both pieces show the shared selection color. The two pieces stayed at column 45, row 20 and column 15, row 30. | Both squares turned cyan. The block stayed put. Right can now test whether both move. |

### Niveau 4 · A111 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The obstacle at column 20, row 35 blocks the projected move from column 20, row 30. The same input can still move the other piece. The route projects the two pieces meeting at column 30, row 30 in 4 commands, including this one. | The block just below (20, 30) should hold the second square there. That lets Down bring just the first square closer to its row. |
| Check | Check whether the first piece at pixel (40, 20) reaches pixel (40, 25). Check whether the second piece at pixel (20, 30) remains at pixel (20, 30). Check whether the movable obstacle at pixel (20, 35) remains in place. | Conservé |
| Observed | One piece stayed at column 20, row 30. The other reached column 40, row 25. | Only the first square moved, to (40, 25). The second stayed above the block. One more Down should put both on row 30. |

### Niveau 6 · A170 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | SIC selects the obstacle at column 8, row 11 to test moving it independently. The route next moves it to column 7, row 11. The plan projects a meeting at column 5, row 11 in 41 commands, including this one. | The plan needs the block at row 5, column 5 to hold one square at row 4, column 5. Click the block at row 11, column 8 to move it separately. |
| Check | Check whether the movable obstacle at row 11, column 8 shows the selection color. Check whether both pieces stay at row 4, column 5 and row 4, column 11. Check whether the movable obstacle at row 11, column 8 remains at row 11, column 8. | Conservé |
| Observed | The obstacle shows the selection color. The obstacle stayed at column 8, row 11. The two pieces are visible at column 5, row 4 and column 11, row 4. | The block and both squares changed color in place. Left can test whether the block alone moves to row 11, column 7. |

### Niveau 6 · A171 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The selected obstacle moves toward column 7, row 11 while the two pieces stay in place. The plan projects a meeting at column 5, row 11 in 40 commands, including this one. | The plan needs the block at row 5, column 5 to hold one square at row 4, column 5. Now that the block is selected, Left should move just the block toward that spot. |
| Check | Check whether both pieces stay at row 4, column 5 and row 4, column 11. Check whether the movable obstacle at row 11, column 8 reaches row 11, column 7. | Conservé |
| Observed | The obstacle arrived at column 7, row 11. The two pieces are visible at column 5, row 4 and column 11, row 4. | The block moved alone to row 11, column 7. Independent control worked, so the plan can continue with Up. |

### Niveau 6 · A180 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The obstacle is in its planned position at column 5, row 5. Select the pair to restore its shared controls. The plan projects a meeting at column 5, row 11 in 31 commands, including this one. | The block at row 5, column 5 can now hold one piece at row 4, column 5. Click the first square at row 4, column 5 to give the pair control again. |
| Check | Check whether the first piece at row 4, column 5 and the second piece at row 4, column 11 share the selection color. Check whether both pieces stay at row 4, column 5 and row 4, column 11. Check whether the movable obstacle at row 5, column 5 remains at row 5, column 5. | Conservé |
| Observed | The two pieces show their shared color. The obstacle stayed at column 5, row 5. The two pieces are visible at column 5, row 4 and column 11, row 4. | Both squares turned cyan. The block stayed put. Down can now test whether the second moves while the other stays put. |

### Niveau 6 · A185 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | SIC selects the obstacle at column 5, row 5 to test moving it independently. The route next moves it to column 5, row 6. The plan projects a meeting at column 5, row 11 in 26 commands, including this one. | The plan needs the block at row 7, column 6 to hold one square at row 7, column 5. Click the block at row 5, column 5 to move it separately. |
| Check | Check whether the movable obstacle at row 5, column 5 shows the selection color. Check whether both pieces stay at row 4, column 5 and row 8, column 11. Check whether the movable obstacle at row 5, column 5 remains at row 5, column 5. | Conservé |
| Observed | The obstacle shows the selection color. The obstacle stayed at column 5, row 5. The two pieces are visible at column 5, row 4 and column 11, row 8. | The block and both squares changed color in place. Down can test whether the block alone moves to row 6, column 5. |

### Niveau 6 · A189 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The obstacle is in its planned position at column 6, row 7. Select the pair to restore its shared controls. The plan projects a meeting at column 5, row 11 in 22 commands, including this one. | The block at row 7, column 6 can now hold one piece at row 7, column 5. Click the first square at row 4, column 5 to give the pair control again. |
| Check | Check whether the first piece at row 4, column 5 and the second piece at row 8, column 11 share the selection color. Check whether both pieces stay at row 4, column 5 and row 8, column 11. Check whether the movable obstacle at row 7, column 6 remains at row 7, column 6. | Conservé |
| Observed | The two pieces show their shared color. The obstacle stayed at column 6, row 7. The two pieces are visible at column 5, row 4 and column 11, row 8. | Both squares turned cyan. The block stayed put. Down can now test whether both move. |

### Niveau 6 · A199 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | SIC selects the obstacle at column 6, row 7 to test moving it independently. The route next moves it to column 6, row 8. The plan projects a meeting at column 5, row 11 in 12 commands, including this one. | The plan needs the block at row 12, column 5 to hold one square at row 11, column 5. Click the block at row 7, column 6 to move it separately. |
| Check | Check whether the movable obstacle at row 7, column 6 shows the selection color. Check whether both pieces stay at row 7, column 5 and row 11, column 5. Check whether the movable obstacle at row 7, column 6 remains at row 7, column 6. | Conservé |
| Observed | The obstacle shows the selection color. The obstacle stayed at column 6, row 7. The two pieces are visible at column 5, row 7 and column 5, row 11. | The block and both squares changed color in place. Down can test whether the block alone moves to row 8, column 6. |

## CGWL

### Niveau 2 · A16 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The light gray object shares the color of the empty frame at row 24, column 48 and fits inside it. The measured vertical move brings the controlled piece closer to the row where it can test pickup. | The light gray object is closer vertically than the green one. Down heads for row 26 to collect it for the matching frame at (48, 24). |
| Check | Check whether the carrier reaches pixel (18, 22). Check whether the light gray object at pixel (10, 27) stays in place. | Conservé |
| Observed | The controlled piece reached row 22, column 18. The light gray object stayed at row 27, column 10. | The carrier reached (18, 22). The light gray object stayed at (10, 27). Another 4 pixels vertically will line up the pickup. |

### Niveau 2 · A19 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The controlled piece now overlaps the pickup position of the light gray object. The interaction learned earlier can test whether this object attaches there. | The carrier now overlaps the right edge of the light gray object at (10, 27). Try Space here to pick it up for the frame at (48, 24). |
| Check | Check whether the light gray object at pixel (10, 27) leaves pixel (10, 27). Check whether the light gray object appears beside the carrier. Check whether the carrier stays in place. | Conservé |
| Observed | The light gray object left its pickup point at row 27, column 10 and appeared beside the controlled piece. | The carrier stayed at (14, 26). The light gray shape reappeared above it. A move can now test whether it follows. |

### Niveau 2 · A20 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The light gray object is held beside the controlled piece. This crossing height leaves the green object within reach after the return trip. | Move down with the light gray object before crossing. Starting at row 38 should leave the carrier within reach of the green object on the return trip. |
| Check | Check whether the carrier reaches pixel (14, 30). Check whether the carrier and the light gray object move together. | Conservé |
| Observed | The controlled piece reached row 30, column 14. The light gray object moved with it to row 25, column 9. | Both moved down 4 pixels. The light gray object followed to (9, 25), and the carrier still needs 8 pixels to reach the crossing row. |

### Niveau 2 · A23 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The light gray object is already held. This measured move puts the controlled piece at the departure point of the crossing. | The carrier is on the crossing row with the light gray object. Right should take it to the departure point at (18, 38). |
| Check | Check whether the carrier reaches pixel (18, 38). Check whether the carrier and the light gray object move together. | Conservé |
| Observed | The controlled piece reached row 38, column 18. The light gray object moved with it to row 33, column 13. | Both moved right 4 pixels. The carrier reached the departure point with the load at (13, 33). Another Right can test the crossing. |

### Niveau 2 · A24 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | SIC measured this crossing earlier. The controlled piece is in position to use the same passage with the light gray object. | The carrier is at (18, 38), where Right can cross the gap. Take the light gray object across to its frame at (48, 24). |
| Check | Check whether the carrier reaches pixel (38, 38). Check whether the carrier and the light gray object move together. Check whether the light gray object appears in the receiving region. | Conservé |
| Observed | The controlled piece reached row 38, column 38 across the gap. The light gray object appeared beside it at row 25, column 43. | The carrier crossed to (38, 38). The load switched sides and touches the frame at its lower left. It still extends outside, so delivery remains to be tested. |

### Niveau 3 · A33 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The dark gray object shares the color of the empty frame at row 8, column 48 and fits inside it. The measured vertical move brings the controlled piece closer to the row where it can test pickup. | Both pickup rows are equally close. The plan starts with the upper dark gray object. Up heads for row 14 to collect it for the matching frame at (48, 8). |
| Check | Check whether the carrier reaches pixel (18, 14). Check whether the dark gray object at pixel (10, 11) stays in place. | Conservé |
| Observed | The controlled piece reached row 14, column 18. The dark gray object stayed at row 11, column 10. | The carrier reached (18, 14). The dark gray object stayed at (10, 11). The row lines up, so try moving left toward it. |

### Niveau 4 · A47 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | The dark gray object shares the color of the empty frame at row 8, column 48 and fits inside it. The measured vertical move brings the controlled piece closer to the row where it can test pickup. | The dark gray object has the nearer pickup row. Up heads for row 14 to collect it for the matching frame at (48, 8). |
| Check | Check whether the carrier reaches pixel (18, 14). Check whether the dark gray object at pixel (10, 11) stays in place. | Conservé |
| Observed | The controlled piece reached row 14, column 18. The dark gray object stayed at row 11, column 10. | The carrier reached (18, 14). The dark gray object stayed at (10, 11). The row lines up, so try moving left toward it. |

## COMB

### Niveau 1 · A1 · décisif

| Champ | C12 | C13 |
|---|---|---|
| Why | Check whether Up moves a visible shape in this arrangement. Up and Down have no recorded test in this comparison. The test order ranks Up first. This comparison has 33 other inputs. | Conservé |
| Check | Compare the positions of visible shapes. Check whether the input moves a shape, changes its appearance, or changes the available commands. | After Up, compare the outlines and their colors with the starting board. If a matching shape appears elsewhere, what remains at the old spot? Check the available commands too. |
| Observed | A matching white shape appears 10 pixels right from its previous position. Whether this command directly controls the shape remains open. | After Up, the white outline at (13, 47) turned green. A matching white outline appeared 10 pixels to the right at (23, 47). Try another direction to see whether a piece moved or the selection changed. |
