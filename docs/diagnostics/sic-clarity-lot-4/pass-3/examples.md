# Anglais hérité et candidat sur le même geste

Ouvrir **Resolution Summary → Full timeline** dans Playground. A désigne le rang depuis L1. Le nombre après la barre indique le geste dans le niveau. Les liens ouvrent la matrice et la ligne précise du reçu est repérée par son empreinte dans le dernier champ avant le verdict. Le blanc dans cette revue est une proposition éditoriale. La colonne « Écran » vient du passage Chromium avec le registre existant.

## [AS66](AS66.json.gz)

[Exécution 48633819752](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005404) · 59a57c18af80d2e2f5abcbf2029f437d7ab4aa61

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L6 A91/12 Observed | The return differs from the predicted resting positions or obstacle phase. SIC ended this route to reassess the board. | The center of the cell at row 4, column 10 did not match the expected color before Left. The center of the cell at row 4, column 4 did not match the predicted color after Left. The board contradicted the prediction, so SIC ended this route. | Blanc | Orange |
| L6 A95/16 Check | On this command, check whether the piece at row 10, column 9 stops at row 10, column 8 and the obstacle is centered at row 13, column 5, heading right. | Compare the center of the cell at row 10, column 9 with the expected color. Check whether the magenta piece stops at row 10, column 8. Check whether the obstacle at row 13, column 5 has a rightward heading. | Blanc | Orange |
| L6 A99/20 Observed | The return differs from the predicted resting positions or obstacle phase. SIC ended this route to reassess the board. | The center of the cell at row 7, column 13 did not match the predicted color after Right. The board contradicted the prediction, so SIC ended this route. | Blanc | Orange |
| L6 A103/24 Observed | The return differs from the predicted resting positions or obstacle phase. SIC ended this route to reassess the board. | The center of the cell at row 15, column 2 did not match the predicted color after Down. The board contradicted the prediction, so SIC ended this route. | Blanc | Orange |
| L6 A110/31 Observed | The return differs from the predicted resting positions or obstacle phase. SIC ended this route to reassess the board. | The center of the cell at row 14, column 8 did not match the expected color before Right. The center of the cell at row 14, column 10 did not match the predicted color after Right. The board contradicted the prediction, so SIC ended this route. | Blanc | Orange |
| L7 A126/10 Observed | The return did not give a unique correspondence for both pieces. | The piece at pixel (47, 39) stayed in place. The other piece moved from pixel (39, 23) to pixel (39, 15). | Blanc | Orange |
| L7 A127/11 Why | The projected route crosses between opposite edges to approach the matching opening at row 8, column 11. The next animation can test that crossing. | The model predicts a blue piece at row 4, column 9. Down tests the passage between the opposite edges. Down begins the projected route to touch the opening at row 8, column 11 in 3 commands. Check whether the contact can advance the level. | Blanc | Orange |
| L7 A127/11 Check | On this command, check whether the piece at row 4, column 9 stops at row 2, column 9. | Compare the center of the cell at row 4, column 9 with the expected color. Check whether the animation shows the crossing of the border. Check whether the blue piece stops at row 2, column 9. | Blanc | Orange |
| L7 A127/11 Observed | The settled board confirms that the piece at row 4, column 9 stops at row 2, column 9. The crossing itself remains unverified in the returned frames. | The center of the cell at row 4, column 9 did not match the expected color before Down. The center of the cell at row 2, column 9 showed the expected color before Down. It remained unchanged during the animation. The crossing of the border remained unconfirmed. | Blanc | Orange |
| L9 A147/1 Why | This command keeps both pieces in place while the obstacle advances or turns. The projected route reaches the two openings at row 4, column 4 and row 12, column 12 in 15 commands, including this one. | Both pieces should stay in place while the obstacle may change its position. The projected route predicts the next placement at row 4, column 4 in 7 commands. Left begins the projected route to fill the opening at row 4, column 4 and the opening at row 12, column 12 together in 15 commands. | Orange | Orange |
| L9 A153/7 Observed | The animation shows the piece at one edge (row 17, column 4) and then at the opposite edge (row 1, column 4). The settled board confirms that the piece at row 8, column 4 stops at row 4, column 4 and the piece at row 15, column 12 stays there and the obstacle is centered at row 15, column 6, heading left. | The blue square at row 8, column 4 disappeared. A blue square appeared at row 4, column 4. The blue piece moved from the edge at row 17, column 4 to the opposite edge at row 1, column 4. The cyan square at row 15, column 12 matched the prediction. The crossing of the border remained unconfirmed. | Orange | Orange |
| L9 A157/11 Why | One piece is already in its opening. The route moves it aside so the other piece can approach, then puts both in place within 5 commands. The next projected placement is at row 12, column 12 in 4 commands, counting this one. | The placed piece would leave the opening at row 4, column 4 temporarily to allow the approach of the other piece. Up tests the passage between the opposite edges. The projected route predicts the next placement at row 12, column 12 in 4 commands. Up begins the projected route to fill the opening at row 4, column 4 and the opening at row 12, column 12 together in 5 commands. | Blanc | Orange |

## [LS19](LS19.json.gz)

[Exécution 48633819752](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005404) · 59a57c18af80d2e2f5abcbf2029f437d7ab4aa61

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L3 A66/30 Why | The displayed motif fits the exit at row 5, column 29. The route aims to preserve it until arrival. The projected route to the exit at row 5, column 29 takes 13 moves. The reserve covers 9 moves. At the refill at row 9, column 9, 7 moves from here, the reserve is projected to rise from 3 moves to 22 moves on contact. | The displayed motif matches the exit. The planned route reaches the exit at pixel (29, 5) in 13 moves. The reserve covers 9 moves. The planned route reaches the refill at pixel (9, 9) in 7 moves. The reserve should increase from 3 moves to 22 moves at the refill at pixel (9, 9). The planned route needs 4 additional moves. | Orange | Orange |
| L3 A71/35 Check | The next position is row 9, column 13. Check the next landing and compare the displayed motif and reserve. | Check whether the piece reaches pixel (13, 9). Check whether the displayed motif remains unchanged. Compare the reserve with 3 moves. | Blanc | Orange |
| L6 A174/1 Observed | The piece at column 9, row 37 stayed in place. The piece at column 25, row 41 stayed in place. | The piece at pixel (9, 37) and the piece at pixel (25, 41) stayed in place. A different pattern moved from pixel (17, 37) to pixel (17, 33). | Blanc | Orange |
| L6 A175/2 Observed | The piece reached row 33, column 13 with its displayed shape, color and orientation preserved. The gauge changed from 21 moves to 20 moves. | The piece moved from pixel (17, 33) to pixel (13, 33). The displayed motif remained unchanged. The reserve changed from 21 moves to 20 moves. | Blanc | Orange |
| L6 A204/31 Why | Reach the marked refill to restore the reserve for the rest of the route. The refill at row 25, column 41 is reachable in 7 moves with 22 moves in reserve. The full projected route to the exit at row 53, column 29 takes 17 moves. On contact, the reserve is projected to rise from 16 moves to 22 moves. | The planned route reaches the refill at pixel (41, 25) in 7 moves. The planned route reaches the exit at pixel (29, 53) in 17 moves. The reserve covers 22 moves. The reserve should increase from 16 moves to 22 moves at the contact. | Blanc | Orange |
| L7 A225/5 Why | Reach the marked refill to restore the reserve for the rest of the route. The refill at row 33, column 25 is reachable in 3 moves with 18 moves in reserve. The full projected route to the exit at row 9, column 13 takes 18 moves. On contact, the reserve is projected to rise from 16 moves to 22 moves. | The planned route reaches the refill at pixel (25, 33) in 3 moves. The planned route reaches the exit at pixel (13, 9) in 18 moves. The reserve covers 18 moves. The reserve should increase from 16 moves to 22 moves at the contact. | Blanc | Orange |
| L7 A227/7 Why | Reach the marked refill to restore the reserve for the rest of the route. The refill at row 33, column 25 is reachable in 1 move with 16 moves in reserve. The full projected route to the exit at row 9, column 13 takes 16 moves. On contact, the reserve is projected to rise from 16 moves to 22 moves. | The planned route reaches the refill at pixel (25, 33) in 1 move. The planned route reaches the exit at pixel (13, 9) in 16 moves. The reserve covers 16 moves. The reserve should increase from 16 moves to 22 moves at the contact. | Blanc | Orange |
| L8 A317/39 Why | The exit needs a different orientation. If the station repeats the observed turn, 3 contacts would align the motif. The route to row 21, column 25 takes 4 moves. The gauge shows 2 moves available. The route includes the refill at row 21, column 13. The plan projects 19 moves left on arrival. | The piece can reach the refill at pixel (13, 21) to restore the reserve. The orientation of the displayed motif must change to match the exit. 3 contacts would align the displayed motif if the station repeats the observed turn. The planned route reaches the projected contact at pixel (25, 21) in 4 moves. The reserve covers 2 moves. The planned route needs 2 additional moves. The plan predicts 19 remaining moves on the arrival at pixel (25, 21). | Orange | Orange |
| L8 A317/39 Observed | The piece reached row 21, column 13. The gauge rose from 2 moves to 22 moves at the refill. The gauge showed 22 moves available after the command. | The piece moved from pixel (13, 25) to pixel (13, 21). The displayed motif remained unchanged. The reserve changed from 2 moves to 22 moves. | Blanc | Orange |
| L8 A320/42 Observed | The piece reached row 21, column 25. The display made the same turn measured earlier. The gauge showed 19 moves available after the command. | The piece moved from pixel (21, 21) to pixel (25, 21). The displayed motif rotated. The shape and the color stayed unchanged. The reserve changed from 20 moves to 19 moves. | Orange | Orange |

## [SS02](SS02.json.gz)

[Exécution 48633819752](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005406) · 59a57c18af80d2e2f5abcbf2029f437d7ab4aa61

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L5 A226/40 Observed | The movable piece came to rest on the pressure mark. | The controlled piece moved from pixel (33, 27) to pixel (33, 24). The block moved from pixel (33, 24) onto the plate at pixel (33, 21). The passage at pixel (39, 39) remained closed. | Blanc | Orange |
| L5 A227/41 Why | The planned push uses the measured direction. The controlled piece needs 25 more moves to reach the side opposite the displacement. The preceding return matched, so SIC can continue the projected route. | The earlier return matched the prediction. The controlled piece needs 25 moves to reach the square at pixel (15, 39) directly above the block at pixel (15, 42). The plan uses Down to push this block to pixel (15, 45). The remaining route requires 86 commands to reach the matching destination at pixel (39, 36). | Blanc | Orange |
| L5 A242/56 Observed | The controlled piece reached row 45, column 36 and the movable pieces stayed put. A matching red shape appears 3 pixels left from its previous position. Whether this command directly controls the shape remains open. | The controlled piece moved from pixel (39, 45) to pixel (36, 45). The blocks stayed in place. The plate at pixel (33, 21) remained occupied. | Orange | Orange |
| L5 A243/57 Why | The planned push uses Down. The controlled piece needs 9 more moves to reach the side opposite the displacement. The preceding return matched, so SIC can continue the projected route. | The earlier return matched the prediction. The controlled piece needs 9 moves to reach the square at pixel (15, 39) directly above the block at pixel (15, 42). The plan uses Down to push this block to pixel (15, 45). The remaining route requires 70 commands to reach the matching destination at pixel (39, 36). | Blanc | Orange |
| L5 A252/66 Check | Check both the controlled piece’s advance and the displacement of the contacted piece or group. | Check that the controlled piece reaches pixel (15, 42) and the block at pixel (15, 42) moves to pixel (15, 45). | Blanc | Orange |
| L5 A252/66 Observed | The movable pieces shifted to the predicted arrangement. | The controlled piece moved from pixel (15, 39) to pixel (15, 42). The block moved from pixel (15, 42) to pixel (15, 45). The plate at pixel (33, 21) remained occupied. | Blanc | Orange |
| L8 A525/63 Observed | The movable piece came to rest on the pressure mark. The barrier opened. | The controlled piece moved from pixel (45, 21) to pixel (45, 18). The block moved from pixel (45, 18) onto the plate at pixel (45, 15). The plate at pixel (15, 15) remained occupied. The plate at pixel (30, 45) remained occupied. The passage at pixel (27, 30) opened. | Blanc | Orange |
| L8 A526/64 Observed | The controlled piece reached row 21, column 45 and the movable pieces stayed put. | The controlled piece moved from pixel (45, 18) to pixel (45, 21). The blocks stayed in place. The plate at pixel (15, 15) remained occupied. The plate at pixel (30, 45) remained occupied. The plate at pixel (45, 15) remained occupied. | Blanc | Orange |

## [SKBN](SKBN.json.gz)

[Exécution 48633819752](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005457) · 59a57c18af80d2e2f5abcbf2029f437d7ab4aa61

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L5 A89/20 Why | To push the piece at row 4, column 4 toward row 4, column 3, the controlled piece needs to stand behind it at row 4, column 5. This approach takes 1 move. | The controlled piece must reach the square at row 4, column 5 directly to the right of the block at row 4, column 4 to push this block onto the mark at row 4, column 3. This approach requires 1 move. | Blanc | Orange |
| L5 A90/21 Check | Check the controlled piece at row 4, column 4 and the pushed piece at row 4, column 3. | Check that the controlled piece reaches row 4, column 4 and the block at row 4, column 4 moves onto the mark at row 4, column 3. Check that the other blocks stay in place. | Blanc | Orange |
| L5 A90/21 Observed | The only returned image shows the next level. Before the push, 2 of 3 marked sites were occupied. The piece at row 4, column 4 was lined up with the empty mark at row 4, column 3. An earlier push visibly filled a mark on this level. The return leaves the last mark’s occupancy unverified. The game recorded another completed level. | SIC completed level 5. | Orange | Orange |

## [PIPE](PIPE.json.gz)

[Exécution 48633819752](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005391) · 59a57c18af80d2e2f5abcbf2029f437d7ab4aa61

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L3 A13/1 Observed | A patch of 152 connected pixels changed between row 17, column 12 and row 29, column 32. | 152 pixels changed. | Orange | Orange |
| L5 A49/8 Why | The tile at row 19, column 53 opens down, left. It is the first tile in the scan that still needs to turn for the planned layout, which needs openings facing up, left here. This click should put the tile in its planned orientation. | Rotate the tile at row 2, column 5 with Click at pixel (53, 19). This tile has a downward opening and a leftward opening. The earlier click at pixel (23, 9) confirmed a clockwise rotation, so this turn should supply an upward opening and a leftward opening to this tile. The predicted orientation matches the planned orientation of this tile. The scan ranks this tile first among 8 unmatched tiles. | Blanc | Orange |
| L6 A84/24 Why | The tile at row 49, column 43 still opens up. One measured clockwise turn should bring its openings to right and connect every tile. | Rotate the tile at row 5, column 4 with Click at pixel (43, 49). This tile has an upward opening. The earlier click at pixel (23, 9) confirmed a clockwise rotation, so this turn should supply a rightward opening to this tile. This turn should connect all 25 tiles. | Blanc | Orange |

## [SERI](SERI.json.gz)

[Exécution 48633819752](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005391) · 59a57c18af80d2e2f5abcbf2029f437d7ab4aa61

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L5 A18/2 Why | The gray shape repeats every 2 cards. At the gap it should match card 2. The red shape repeats every 3 cards. At the gap it should match card 1. The blue shape repeats every 3 cards. At the gap it should match card 1. The yellow shape repeats every 3 cards. At the gap it should match card 1. Only one of the 6 available cards fits at position 4. | The gray shape repeats every 2 cards, so match it to the second card from the left. The red shape, the blue shape, and the yellow shape repeat every 3 cards, so match them to the first card from the left. 1 of 6 options fits the pattern at the fourth position from the left at pixel (38, 17), so select the first option from the left at pixel (7, 55). | Blanc | Orange |
| L6 A29/9 Why | The color repeats every 3 cards. At the gap it should match card 1. The shape follows both the outer shape pattern and the pattern of filled interiors. Only one of the 6 available cards fits at position 4. | The color repeats every 3 cards, so match it to the first card from the left. The outline rotates a quarter turn clockwise between adjacent cards. The fill repeats every 2 cards, so match it to the second card from the left. 1 of 6 options fits the pattern at the fourth position from the left at pixel (38, 28), so select the fourth option from the left at pixel (37, 55). | Blanc | Orange |
| L6 A54/34 Observed | The final board stayed visible after the winning action. A patch of 42 connected pixels changed between row 35, column 54 and row 43, column 62. 11 other regions changed. The exact winning condition remains open. The game recorded another completed level. | SIC completed level 6. | Orange | Orange |

## [GABA](GABA.json.gz)

[Exécution 48633819752](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005431) · 59a57c18af80d2e2f5abcbf2029f437d7ab4aa61

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L1 A1/1 Observed | The tiles at column 10, rows 8–10 changed color and stayed in place. | The tiles at column 10, rows 8–10 stayed in place. The tiles changed from yellow to orange. The cyan piece stayed at row 7, column 10. | Blanc | Orange |
| L1 A2/2 Observed | The controlled piece reached row 6, column 10. The attached tiles reached column 10, rows 7–9 with the same orientation. | The cyan piece moved from row 7, column 10 to row 6, column 10. The held tiles moved to column 10, rows 7–9. The group kept its orientation. | Blanc | Orange |
| L6 A356/11 Observed | Only 1 of the 4 touching tiles took on the attachment color. The rest kept their color and position. SIC now treats them as separate groups. It found a new route with 91 commands from this arrangement. | 1 of 4 tiles changed from pink to magenta. The tile at row 2, column 2 attached to the cyan piece. The tiles at column 2, rows 3–5 kept their color and their positions. SIC divided the group into 2 separate groups. SIC found a new route with 91 commands. | Blanc | Orange |
| L6 A381/36 Observed | The tiles stayed at row 6, column 4, row 6, column 5, and row 7, column 5 on the receiving cells, and their attachment color cleared. | The tiles at row 6, columns 4–5 and row 7, column 5 stayed on the receiving cells. The tiles returned to their yellow resting color. The cyan piece stayed at row 5, column 4. | Blanc | Orange |
| L6 A447/102 Observed | The winning animation shows the last load released on its pads while the other loads stay on their matching pads. The game recorded another completed level. | SIC completed level 6. | Orange | Hors échantillon |

## [GRIL](GRIL.json.gz)

[Exécution 48633819752](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005391) · 59a57c18af80d2e2f5abcbf2029f437d7ab4aa61

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L1 A2/2 Check | Check whether the game accepts this card and advances or leaves another shape to identify. | Check whether the game marks the leftmost red card at pixel (12, 54) or SIC completes the level. Check whether the blue shape at pixel (50, 23) needs the comparison of the blue cards. | Blanc | Orange |
| L5 A37/11 Observed | The view was compared with the measured background. 2 cards still fit. | 2 purple cards fit the new view. | Orange | Orange |
| L6 A40/1 Why | The same kind of marker predicted an arrival in an earlier level. This marker points to column 22, row 5. Click at row 5, column 22 produced the earlier arrival and can test whether the marker still works here. | The earlier click at pixel (27, 5) moved the white outline onto the blue button. SIC tests the same rule with the blue button at pixel (22, 5). | Blanc | Orange |
| L6 A43/4 Why | SIC needs to see this shape’s cards before it can compare the possible arrangements of the overlapping shapes. | SIC did not compare the red cards. The red button at pixel (12, 5) can open the red cards to compare the possible arrangements of the visible shapes. | Blanc | Orange |
| L6 A47/8 Observed | The shift ruled out 9 possible arrangements across 3 shapes. | The selected cyan shape at pixel (28, 18) moved 2 pixels toward the rightmost edge of the field. The other shapes stayed in place. The new view excluded 3 possible arrangements for the red shape. The new view excluded 1 possible arrangement for the blue shape. The new view excluded 5 possible arrangements for the cyan shape. | Orange | Orange |
| L6 A72/33 Why | Only card 6 from the left remains for this shape after comparing the collected views. | The earlier comparison excluded the fifth yellow card from the left. The sixth yellow card from the left at pixel (57, 54) remains the unique match for the yellow shape at pixel (42, 13). | Blanc | Orange |
| L6 A74/35 Observed | The game advanced after the final submission. The board at submission shows card 5 from the left and the visible parts used to identify it. The game recorded another completed level. | SIC completed level 6. | Orange | Orange |

## [GARE](GARE.json.gz)

[Exécution 48633819752](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005431) · 59a57c18af80d2e2f5abcbf2029f437d7ab4aa61

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L5 A39/5 Why | After this shift, the prepared route needs 4 moves to bring a matching shape to a slot. No available shift is projected to fill or uncover a slot in one move. | No available shift should fill a slot or expose a slot in 1 move. Use the rail at pixel (30, 34) to move the empty train at pixel (50, 34) to pixel (40, 34). The current shift aligns the receiving position at pixel (35, 34) with the transfer arm at pixel (35, 29). The next move should bring the load from pixel (55, 14) to pixel (55, 24). 2 moves after this shift, the transfer arm at pixel (35, 29) should move the load from pixel (35, 24) to the receiving position at pixel (35, 34). 4 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44). | Blanc | Orange |
| L5 A45/11 Why | After this shift, the prepared route needs 5 moves to bring a matching shape to a slot. This continues the prepared route. | The return of action 44 confirmed the predicted placement. Use the rail at pixel (35, 14) to move the empty train at pixel (20, 14) to pixel (25, 14). The transfer arm at pixel (30, 9) should move the load from pixel (30, 4) to the receiving position at pixel (30, 14). The next move should move the empty train at pixel (45, 34) to pixel (40, 34). 5 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44). | Orange | Orange |
| L6 A52/2 Why | After this shift, the prepared route needs 2 moves to bring a matching shape to a slot. No available shift is projected to fill or uncover a slot in one move. | No available shift should fill a slot or expose a slot in 1 move. Use the rail at pixel (50, 44) to move the loaded train at pixel (33, 44) to pixel (38, 44). The current shift aligns the matching slot at pixel (40, 44) with the transfer arm at pixel (40, 39). The transfer arm at pixel (20, 29) should move the load from pixel (20, 24) to the receiving position at pixel (20, 34) when the next move is complete. The transfer arm at pixel (35, 39) should move the load from pixel (35, 44) to the receiving position at pixel (35, 34) when the next move is complete. 2 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44). | Orange | Orange |
| L6 A53/3 Observed | The train and transferred loads reached their projected positions. | The train moved from pixel (35, 34) to pixel (25, 34). A load moved from pixel (20, 24) into the receiving position at pixel (20, 34). A load moved from pixel (35, 44) into the receiving position at pixel (35, 34). | Blanc | Orange |
| L6 A54/4 Observed | The train reached its projected position. A load with the expected shape occupies its matching slot at row 9, column 8. | The train moved from pixel (25, 34) to pixel (45, 34). The position at pixel (40, 34) was empty. A load moved from pixel (20, 34) into the matching slot at pixel (40, 44). | Blanc | Orange |

## [CN04](CN04.json.gz)

[Exécution 48634209862](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680716) · 4767bfb8ca7c868fdead641ec7bf1b780a89f93f

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L6 A202/11 Observed | The selected piece changed shape while the other pieces kept their positions. The clicked cell changed the piece geometry while the other pieces kept their pose. | The white cell moved from row 11, column 8 to row 11, column 10. The rest of the selected piece changed its shape. It occupied 3 new cells. The other pieces stayed in place. | Blanc | Orange |
| L6 A203/12 Observed | The selected piece changed shape while the other pieces kept their positions. The clicked cell changed the piece geometry while the other pieces kept their pose. | The white cell moved from row 11, column 10 to row 11, column 12. The rest of the selected piece changed its shape. It occupied 2 new cells. The other pieces stayed in place. | Blanc | Orange |

## [SC25](SC25.json.gz)

[Exécution 48634209862](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680716) · 4767bfb8ca7c868fdead641ec7bf1b780a89f93f

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L6 A152/46 Check | Check for the part at row 3, column 9 and the controlled piece at the part’s former position at row 4, column 9. | Check whether the movable object at row 4, column 9 reaches row 3, column 9. Check whether the controlled piece at row 5, column 9 reaches row 4, column 9. | Blanc | Orange |
| L6 A153/47 Check | Check the new position and whether the level advances. | Check whether the controlled piece reaches the matching mark at pixel (35.5, 10.5). Check whether SIC completes the level. | Blanc | Orange |
| L6 A153/47 Observed | Before the winning action, the piece was one projected move from the visible mark. The contact remains unverified in the return. The final board stayed visible after the winning action. A patch of 16 connected pixels changed between row 14, column 34 and row 17, column 37. The exact winning condition remains open. The game recorded another completed level. | SIC completed level 6. | Orange | Orange |

## [TICT](TICT.json.gz)

[Exécution 48634209862](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680704) · 4767bfb8ca7c868fdead641ec7bf1b780a89f93f

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L4 A23/1 Why | The same kind of marker predicted an arrival in an earlier level. This marker points to column 49, row 43. Click at row 30, column 15 produced the earlier arrival and can test whether the marker still works here. | Click at pixel (7, 30) produced an arrival at pixel (49, 30.5). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (49, 43). Click at pixel (15, 30) can test the observed rule at the current arrangement. | Blanc | Orange |
| L5 A40/8 Observed | The controlled mark appeared at row 3, column 1. The reply appeared at row 3, column 3. | The controlled yellow mark appeared at row 3, column 1. The red reply appeared at row 3, column 3. | Blanc | Orange |

## [CRAF](CRAF.json.gz)

[Exécution 48634209862](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680842) · 4767bfb8ca7c868fdead641ec7bf1b780a89f93f

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L1 A7/7 Observed | The matching request at row 45, column 51 now shows green. The selection outline disappeared. | The selected green symbol filled the matching request at pixel (51, 45). The selection outline disappeared from the stock. The level did not advance. | Blanc | Orange |
| L1 A9/9 Observed | The board at submission shows the selected symbol alongside its matching request. The game accepted the delivery. The game recorded another completed level. | The selected cyan symbol matched the request at pixel (51, 51) before the submission. The game accepted the delivery. SIC completed level 1. | Blanc | Orange |
| L4 A48/12 Observed | The input slots cleared. The new symbols included the colors and quantities shown in the recipe. | The loaded slot cleared. The stock received 2 blue symbols from the recipe. | Blanc | Orange |

## [MIND](MIND.json.gz)

[Exécution 48634209862](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680797) · 4767bfb8ca7c868fdead641ec7bf1b780a89f93f

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L6 A72/3 Why | 7776 answers fit the current feedback. This tile preserves the chosen trial, which leaves at most 155 possible answers if it is rejected, the smallest worst case among the trials compared. | 7776 possible answers remain. The blue tile at pixel (17, 55) should fill the next slot at pixel (17, 47) to continue the selected trial. The selected trial begins with the red tile at pixel (5, 47) and the green tile at pixel (11, 47). The model predicts at most 155 remaining answers if the positional feedback contradicts the complete trial after the submission. The selected trial minimizes the worst-case count of the answers among the compared trials. | Blanc | Orange |
| L6 A93/24 Why | Every slot is filled and this command produced positional feedback for an earlier trial. | The sequence of pink, red, pink, blue, and orange occupies all 5 slots. Space produced the positional feedback for the earlier trial. | Blanc | Orange |
| L6 A93/24 Observed | All 5 slots contained the submitted sequence when the game accepted it. The game recorded another completed level. | The sequence of pink, red, pink, blue, and orange filled all 5 slots. The game accepted the trial. SIC completed level 6. | Blanc | Orange |

## [HANO](HANO.json.gz)

[Exécution 48634209862](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680797) · 4767bfb8ca7c868fdead641ec7bf1b780a89f93f

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L4 A42/12 Why | The visible reference marks support 3 as the destination. The plan has 10 transfers left. The exposed piece is 11 pixels wide and the exposed piece on support 2 is wider (15 pixels). | The return of action 41 supported the prediction. The visible reference marks the rightmost support at pixel (50, 50). The plan has 10 remaining transfers to form a stack on the marked support. The 11-pixel-wide yellow piece can fit on the 15-pixel-wide piece. SIC can move the selected piece from the rightmost support at pixel (50, 50) to the central support at pixel (32, 50) to preserve the order of the widths. This temporary placement enables the next transfer of the 7-pixel-wide piece from the leftmost support onto the yellow piece. | Blanc | Orange |
| L4 A44/14 Observed | The resulting support configuration matched the transfer predicted by SRA. | The green piece with a width of 7 pixels moved from the leftmost support to the central support. This move exposed the piece with a width of 19 pixels. The arrangement of all stacks matched the forecast. | Blanc | Orange |
| L4 A60/30 Observed | The winning animation shows all 4 pieces stacked from widest to narrowest on the marked support. The game recorded another completed level. | Frame 1 showed a stack of all 4 pieces on the marked support at pixel (50, 50). The stack narrowed from 19 pixels to 7 pixels. SIC completed level 4. | Blanc | Orange |

## [ZIPP](ZIPP.json.gz)

[Exécution 48634209862](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680704) · 4767bfb8ca7c868fdead641ec7bf1b780a89f93f

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L3 A24/1 Why | The same kind of marker predicted an arrival in an earlier level. This marker points to column 27, row 11. Click at row 11, column 27 produced the earlier arrival and can test whether the marker still works here. | Click at pixel (15, 35) produced an arrival at pixel (15, 35). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (27, 11). Click at pixel (27, 11) can test the observed rule at the current arrangement. | Blanc | Orange |
| L6 A83/6 Observed | The trace extended to row 3, column 5 and the previous links stayed in place. | The trace extended from row 4, column 5 to row 3, column 5. 5 earlier connections stayed visible. The trace connects 7 of 25 cells. | Blanc | Orange |

## [HPDL](HPDL.json.gz)

[Exécution 48634209862](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680842) · 4767bfb8ca7c868fdead641ec7bf1b780a89f93f

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L5 A32/9 Why | The projected arrangement covers all 13 units. It needs receiver 6 to use output color light gray. | The modeled arrangement requires receiver 6 at pixel (55, 31) to produce light green. Click should change the planned recoloring at pixel (60, 30) from blue to red. The planned setting requires 1 remaining change after Click. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 3 commands includes 1 launch. | Blanc | Orange |
| L5 A33/10 Observed | Receiver 6 changed its output color to light gray. The sequence and the other settings stayed in place. | The recoloring of receiver 6 at pixel (60, 30) changed from red to light green. The sequence and the other settings stayed unchanged. | Blanc | Orange |
| L6 A44/10 Observed | Receiver 4 changed its color filter to cyan. The sequence and the other settings stayed in place. | The filter of receiver 4 at pixel (10, 30) changed from purple to blue. The sequence and the other settings stayed unchanged. | Blanc | Orange |

## [S5I5](S5I5.json.gz)

[Exécution 48641289155](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48641289155/job/149491325906) · e80fcf39bcfdd0e734c670d9c0bf31547b832eef

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L2 A26/13 Why | A shortest route to the target at row 32, column 53 starts by extending the bar at row 40, column 11. The projected movement keeps the bars clear of the divider. 26 presses remain on the route to alignment. | The orange control at pixel (13, 58) can extend the orange bar at pixel (11, 40). The alignment requires the brown mark at pixel (17, 38) to reach the marked target at pixel (53, 32). The current press can move the brown mark at pixel (17, 38) to pixel (20, 38). The retained route would leave this brown mark at pixel (50, 32) if SIC does not issue the current press. The shortest route avoids the separator. The selected route requires 26 remaining presses. | Blanc | Orange |
| L2 A26/13 Observed | The bar starting at row 40, column 11 turns from vertical to horizontal. The bar starting at row 40, column 13 shifts to row 40, column 16. 2 bars also change. The marker at row 38, column 17 moves to row 38, column 20. | 45 pixels changed. The return supported the prediction after Click. | Orange | Orange |
| L2 A42/29 Why | A shortest route to the target at row 32, column 53 starts by extending the bar at row 40, column 11. The projected movement keeps the bars clear of the divider. 10 presses remain on the route to alignment. | The orange control at pixel (13, 58) can extend the orange bar at pixel (11, 40). The alignment requires the brown mark at pixel (41, 14) to reach the marked target at pixel (53, 32). The current press can move the brown mark at pixel (41, 14) to pixel (44, 14). The retained route would leave this brown mark at pixel (50, 32) if SIC does not issue the current press. The shortest route avoids the separator. The selected route requires 10 remaining presses. | Blanc | Orange |
| L7 A194/23 Why | Turning at row 41, column 14 puts the linked bars into the orientation needed for the route around the obstacle. 23 presses remain on the route to alignment. | The return of action 193 supported the prediction. The blue control at pixel (40, 52) can produce a counterclockwise rotation of the blue bar at pixel (13, 40) around pixel (14, 41). The alignment requires the brown mark at pixel (11, 41) to reach the marked target at pixel (26, 17). The current press can move the brown mark at pixel (11, 41) to pixel (14, 44). The quarter turn changes the orientation of the blue bar at pixel (13, 40). The overlap of the bars would block the modeled route after 1 press if SIC does not issue the current press. The retained route requires 23 remaining presses. | Blanc | Orange |
| L7 A194/23 Observed | The bar starting at row 40, column 13 turns from vertical to horizontal. The bar starting at row 40, column 10 turns from horizontal to vertical. The marker at row 41, column 11 moves to row 44, column 14. | The linked bars rotated a quarter turn around pixel (14, 41). The counterclockwise rotation matched the return. The blue vertical bar at pixel (13, 40) became horizontal at pixel (13, 41). The orange horizontal bar at pixel (10, 40) became vertical at pixel (13, 43). The brown marker at pixel (11, 41) moved to pixel (14, 44). The brown marker at pixel (23, 8) stayed in place. | Blanc | Orange |

## [PORT](PORT.json.gz)

[Exécution 48634209862](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680704) · 4767bfb8ca7c868fdead641ec7bf1b780a89f93f

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L4 A61/1 Why | The same kind of marker predicted an arrival in an earlier level. This marker points to column 17, row 9. Up produced the earlier arrival and can test whether the marker still works here. | Up produced an arrival at pixel (17, 37). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (17, 9). Up can test the observed rule at the current arrangement. | Blanc | Orange |
| L6 A104/6 Observed | The square reached the marked tile at (35, 15). The openings at (19, 15) and (31, 19) now share the same mark. | The white square entered the opening at pixel (20, 16). It reached the marked tile at pixel (36, 16) beyond the opening at pixel (32, 16). The opening at pixel (20, 16) and the opening at pixel (32, 20) share the same mark. The indicators changed. | Blanc | Orange |

## [FOGW](FOGW.json.gz)

[Exécution 48634209862](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680842) · 4767bfb8ca7c868fdead641ec7bf1b780a89f93f

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L6 A136/26 Observed | The controlled piece is at row 15, column 51. The changed request badge persisted after the next command. | The controlled piece moved from pixel (51, 11) to pixel (51, 15). The change of the badge at pixel (25, 58) remained visible. | Blanc | Orange |
| L6 A137/27 Observed | The board returned to the starting scene. On turn 17, SIC had projected a landing at row 19, column 51. The route search will exclude that position at that turn. | The board returned to the initial arrangement. The change of the badge at pixel (25, 58) disappeared. The search excludes the projected landing at pixel (51, 19) on turn 17. | Blanc | Orange |

## [WA30](WA30.json.gz)

[Exécution 48636337796](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48636337796/job/149476376356) · 097824bf7ff6e2379d95243db7f593fe77a6b5fe

| Geste et champ | Hérité | Composé | Proposition | Écran |
|---|---|---|---|---|
| L2 A71/45 Check | Compare the positions of the shapes and check for one that moves by a regular step. | Compare the pattern at pixel (13, 33) and the pattern at pixel (41, 25). Check whether the pattern at pixel (13, 33) moves. Check whether the pattern at pixel (41, 25) moves. | Orange | Orange |
| L2 A72/46 Check | Compare the positions of the shapes and check for one that moves by a regular step. | Compare the pattern at pixel (13, 33) and the pattern at pixel (41, 25). Check whether the pattern at pixel (13, 33) moves. Check whether the pattern at pixel (41, 25) moves. | Orange | Orange |
| L2 A73/47 Check | Compare the positions of the shapes and check for one that moves by a regular step. | Compare the pattern at pixel (13, 33) and the pattern at pixel (41, 25). Check whether the pattern at pixel (13, 33) moves. Check whether the pattern at pixel (41, 25) moves. | Orange | Orange |
| L2 A81/55 Observed | The part stayed at row 10, column 5 and returned to its resting appearance. The controlled piece is free to move again. | The controlled carrier stayed at row 11, column 2. The carrier kept the rightward orientation. The border of the piece at row 10, column 5 changed from black to dark gray. The contact with the controlled carrier remained unconfirmed. | Orange | Orange |
| L7 A379/9 Observed | The controlled piece waited. The tracked parts kept their positions. The other moving piece stayed at row 9, column 14. | 13 pixels changed. The return supported the prediction after Space. | Orange | Orange |
| L7 A380/10 Observed | The controlled piece waited. The tracked parts kept their positions. The other moving piece reached row 8, column 14. Its visible outline now supports a contact test. | The controlled carrier stayed at row 8, column 13. The carrier kept the rightward orientation. The tracked pieces stayed in place. The other carrier moved from row 9, column 14 to row 8, column 14. SIC can test the contact at row 8, column 14. | Blanc | Orange |
| L7 A381/11 Observed | The other moving piece disappeared after contact at row 8, column 14. Earlier, SIC saw it move a part out of a receiving cell. | The controlled carrier stayed at row 8, column 13. The carrier kept the rightward orientation. The other carrier disappeared from row 8, column 14 after the contact. | Orange | Orange |
| L7 A403/33 Why | An earlier move showed an attached part following the controlled piece. Deliver the part with the white border at row 9, column 13 to the receiving cell at row 9, column 4. 10 commands remain on the selected route. This is the only complete route the model found. | The earlier observation showed that a held piece followed the controlled carrier. The controlled carrier at row 9, column 12 should carry the piece with the white border at row 9, column 13 to the receiver at row 9, column 4. The selected route requires 10 remaining commands. The model found 1 complete route. The selected route has the clearance of the carrier and the held cargo. | Orange | Blanc |
| L8 A451/39 Observed | The controlled piece stayed at row 14, column 10 and changed its facing. The other moving piece is visible at row 12, column 11. Its forecast contact square was row 14, column 11. | The controlled carrier stayed at row 14, column 10. The orientation of the controlled carrier changed from the downward orientation to the rightward orientation. The route predicted the contact at row 14, column 11, but the other carrier appeared at row 12, column 11. | Blanc | Orange |
| L8 A452/40 Observed | The controlled piece moved to row 13, column 10. | The controlled carrier moved from row 14, column 10 to row 13, column 10. The orientation of the controlled carrier changed from the rightward orientation to the upward orientation. The other carrier moved from row 12, column 11 to row 11, column 11. | Blanc | Orange |
| L8 A487/75 Observed | The controlled piece moved to row 11, column 14. The attached part kept the same offset. | The controlled carrier reached the expected position at row 11, column 14. The held piece moved from row 12, column 13 to row 11, column 13 with the controlled carrier. The piece kept its offset. | Blanc | Orange |
| L8 A512/100 Observed | The controlled piece reached row 5, column 12 as predicted. The part at row 4, column 3 showed border color 5. The route expected color 4. | The controlled carrier reached the expected position at row 5, column 12. The piece at row 4, column 3 had a black border, but the route predicted a dark gray border. No piece occupied row 4, column 13. | Blanc | Orange |
| L8 A513/101 Observed | The controlled piece moved to row 5, column 11. | The controlled carrier reached the expected position at row 5, column 11. No piece occupied row 4, column 15. The piece at row 3, column 2 had a dark gray border. | Blanc | Orange |
| L9 A557/10 Observed | The controlled piece reached row 6, column 12 as predicted. The part at row 4, column 12 showed border color 5. The route expected color 3. | The controlled carrier reached the expected position at row 6, column 12. The piece at row 4, column 12 had a black border, but the route predicted a gray border. No piece occupied row 4, column 13. The piece at row 8, column 13 had a dark gray border. | Blanc | Orange |
| L9 A558/11 Observed | The controlled piece reached row 7, column 12 as predicted. A part was detected at row 4, column 13, where the route expected none. | The controlled carrier reached the expected position at row 7, column 12. The route expected no piece at row 4, column 13, but the return showed a piece with a black border. The piece at row 8, column 13 had a dark gray border. | Blanc | Orange |
| L9 A559/12 Observed | The controlled piece moved to row 8, column 12. | The controlled carrier reached the expected position at row 8, column 12. No piece occupied row 4, column 12. The piece at row 8, column 13 had a dark gray border. | Blanc | Orange |
| L9 A612/65 Observed | The controlled piece moved to row 9, column 9. 1 other part moved during this turn. Receiving cells occupied changed from 8 to 9 of 13. | The controlled carrier moved from row 8, column 9 to row 9, column 9. The carrier kept the downward orientation. A piece moved from row 7, column 8 to row 6, column 8. 8 of 13 receivers were occupied before the move and 9 of 13 receivers are occupied after the move. | Blanc | Orange |
| L9 A613/66 Observed | In the winning animation, the receiving cell at row 6, column 8 now shows a resting part. 9 of 13 measured receiving cells show a resting part in this frame. The full winning arrangement remains open. The game recorded another completed level. | SIC completed level 9. | Orange | Orange |

