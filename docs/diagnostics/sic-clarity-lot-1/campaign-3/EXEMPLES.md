# Avant et après · Lecture des décisions

Ces extraits reproduisent les textes des [comparaisons par champ](decisions.json) sur les mêmes commandes et les mêmes images. L’adresse à ouvrir sur la branche est `/sic-lot-1-review.html?campaign=3&game=REGN&action=92&view=reading`. Remplacer le jeu et le numéro pour changer de décision. Les liens de preuve du lecteur donnent accès aux positions, à la commande et au retour d’origine.

Seuls les changements proposés figurent ci-dessous. Les textes déjà admis ne sont pas réimprimés. Une réserve conserve l’hérité en orange. Les coordonnées du plateau commencent à 1 dans les indications de ligne et colonne. Certains anciens couples de pixels utilisent une origine à zéro. Le reset de SS04 conserve sa propre revue entre A130 et A131.

## DC22

### A42 · Why · admis

**Hérité**

> The modeled route to the other piece is still missing, so SIC tries a marker whose color has no matching control yet. The gray tile at row 53, column 17 is the next step toward it. The current measured route to the marker at row 53, column 17 has 1 action left.

**Proposition**

> SIC did not find a route to the other piece at row 13, column 23, so test the red marker with no matching control at row 53, column 17. Down can move the piece onto the gray tile at row 53, column 17 because this tile supports the complete footprint of the piece.

### A42 · Check · admis

**Hérité**

> The piece should reach row 53, column 17. Check whether contact adds a matching control to the panel.

**Proposition**

> Check whether the piece moves from row 51, column 17 to row 53, column 17. Check whether a red control appears on the panel.

### A42 · Observed · admis

**Hérité**

> Contact with the marker made the missing control visible.

**Proposition**

> A new control appeared at row 32, column 53 when the controlled piece reached the marker at row 53, column 17.

### A349 · Why · admis

**Hérité**

> The cursor can reach row 45, column 21 because the terrain there supports its entire footprint with the tool in its current position. The projected route reaches the marked destination at row 51, column 11 in 24 commands from here.

**Proposition**

> The surface at row 45, column 21 changed after the refused move, so test Right from row 45, column 19. Right can move the cursor to row 45, column 21 because the terrain supports the complete footprint of the cursor while the tool stays at row 26, column 3. The projected route reaches the marked destination at row 51, column 11 in 24 commands.

### A349 · Check · admis

**Hérité**

> The cursor should move to row 45, column 21 with the tool in the same position.

**Proposition**

> Check whether the cursor moves from row 45, column 19 to row 45, column 21 while the tool stays at row 26, column 3.

### A349 · Observed · admis

**Hérité**

> The cursor reached row 45, column 21 on the terrain.

**Proposition**

> The cursor moved from row 45, column 19 onto the terrain at row 45, column 21. The tool stayed at row 26, column 3.

### A515 · Why · admis

**Hérité**

> Contact at row 60, column 38 revealed a new command on the panel. Test it to identify which part of the board it affects.

**Proposition**

> The contact at row 60, column 38 revealed the new control at row 37, column 55, so test it to identify the affected region of the board.

### A515 · Check · admis

**Hérité**

> Compare the panel, the nearby piece, and the playing surface after the command.

**Proposition**

> Check whether the panel changes at row 37, column 55. Check whether the nearby piece moves from row 60, column 38. Check whether the surface changes.

### A515 · Observed · admis

**Hérité**

> The control changed the playing surface while the panel stayed the same. The tool and its support moved by the same measured displacement.

**Proposition**

> The tool and its support moved together from row 35, column 11 to row 35, column 15 while the panel remained unchanged.

### A518 · Check · admis

**Hérité**

> Compare the tool and support positions. Check whether they move together and remain attached.

**Proposition**

> Check whether the tool and the support move together from row 35, column 15. Check whether the tool holds the support after the move.

## REGN

### A2 · Why · admis

**Hérité**

> After Left, SIC found the same red outline 16 pixels right and 54 pixels up from its earlier position. Test Right to see whether the same outline shifts again or a different shape responds.

**Proposition**

> After Left, the matching red outline appeared 16 pixels right and 54 pixels up from its old position at row 61, column 6. Try Right to see whether the outline at row 7, column 22 moves again or another shape responds.

### A92 · Observed · admis

**Hérité**

> SIC could not identify the piece after this command. Its projected arrival remains unverified.

**Proposition**

> SIC did not identify the tracked piece after Right. The movement of the piece at pixel (8, 61) and the projected arrival at pixel (12, 61) remain unconfirmed.

## SS03

### A48 · Why · réserve

**Hérité**

> This move takes the controlled piece to row 12, column 9 on the approach. From row 12, column 9, the next interaction is projected to move a movable piece from row 12, column 8 to row 12, column 9. Later the route occupies the linked control at row 11, column 9. The barrier at row 9, column 10 should close. The model found an exit route of 27 commands before committing this segment.

**Proposition**

> Up would take the controlled piece from row 13, column 9 to row 12, column 9, the square needed for the next pull. From row 12, column 9, Right would take the controlled piece to row 12, column 10 and pull the piece at row 12, column 8 into row 12, column 9. This step leaves 3 moves in the current segment. Before starting this segment, SIC found a route of 27 commands to the exit at row 12, column 13.

### A48 · Check · admis

**Hérité**

> The controlled piece should reach row 12, column 9. Check that the movable pieces stay in place.

**Proposition**

> Check whether Up takes the controlled piece from row 13, column 9 to row 12, column 9. All 2 movable pieces should stay in place.

### A48 · Observed · admis

**Hérité**

> The controlled piece reached row 12, column 9. The movable pieces kept their positions.

**Proposition**

> The controlled piece moved from row 13, column 9 to row 12, column 9. Both movable pieces stayed in place.

### A483 · Why · admis

**Hérité**

> The route changes the paired controls because a closing barrier can displace a piece that occupies it. The projected displacement helps continue the route.

**Proposition**

> Left would take the controlled piece from row 11, column 13 to row 11, column 12. The closing barrier at row 10, column 13 would push a line of 6 pieces left into row 10, column 7. Then the closing barrier at row 10, column 9 would push one piece up into row 9, column 9. This would open the passage at row 6, column 12 on the way to the exit at row 6, column 11.

## SS04

### A95 · Check · admis

**Hérité**

> Check the controlled piece on the square at (44,38). Check whether the passage at (23,35) opens.

**Proposition**

> Check whether Right takes the controlled piece from row 39, column 42 to row 39, column 45. The movable piece should stay in place. Check whether the passage at row 36, column 24 opens.

### A95 · Observed · admis

**Hérité**

> The controlled piece reached the square at (44,38). The movable piece stayed at row 12, column 15. The passage at (23,35) opened.

**Proposition**

> The controlled piece moved from pixel (42, 39) to pixel (45, 39). The movable piece stayed at pixel (45, 36). The passage at pixel (24, 36) opened when the controlled piece held the control at pixel (45, 39).

### A130 · Why · admis

**Hérité**

> SIC is checking which visible shape, if any, Right can move in this arrangement. This comparison has counted fewer tests of Right than Down (0 vs 1).

**Proposition**

> Try Right before Down because this comparison has 0 tests of Right against 1 of Down. Use Right to find out which shape, if any, moves in this arrangement. 3 other inputs remain to be tested on this board.

### A130 · Check · admis

**Hérité**

> Compare the positions of visible shapes. Check whether the input moves a shape, changes its appearance, or changes the available commands.

**Proposition**

> Compare each shape before and after Right. Look for a change in position or appearance and check whether the available commands change.

### A131 · Why · admis

**Hérité**

> An earlier landing beside a hazard ended the run. This step goes through the square at (14,17), 4 squares from the nearest tracked hazard, toward the exit at (47,41).

**Proposition**

> An earlier landing beside a hazard ended the run. Down would take the controlled piece from row 15, column 15 to row 18, column 15 on the way to the exit at row 42, column 48. The nearest tracked hazard would be 4 squares from that landing.

### A131 · Check · admis

**Hérité**

> Check the controlled piece on the square at (14,17).

**Proposition**

> Check whether Down takes the controlled piece from row 15, column 15 to row 18, column 15. All 19 movable pieces should stay in place.

## G50T

### A29 · Why · admis

**Hérité**

> Only one candidate contact is reachable in the current model. The chosen route to the contact at row 27, column 39 takes 2 moves. A visible connection leads from the contact to a distant part near row 51, column 39. Reaching the contact tests whether that part changes. Left was measured to move the piece 6 pixels left. From row 27, column 51, that reaches row 27, column 45. Left starts a route of 2 moves. The shortest one found with a different first move starts with Up and takes 8 moves.

**Proposition**

> Only one of the 2 candidate contacts is reachable on the current map. The contact at row 27, column 39 is 2 moves away. Based on the measured 6-pixel shift, Left would take the controlled piece from row 27, column 51 to row 27, column 45. A narrow line leads to the patch near row 51, column 39, so test whether standing on the contact changes it. The shortest route found with a different first move starts with Up and takes 8 moves.

### A143 · Why · admis

**Hérité**

> The recorded route showed a brief signal at row 27, column 51 on move 11. It should repeat in 11 commands, counting this one. Enter at row 39, column 27 with the signal active to test arrival at row 51, column 27. This move approaches via row 9, column 21. Left starts a route of 14 moves. The search found no route to the same destination starting with Up, Down, Right.

**Proposition**

> The recorded signal at row 27, column 51 flashed on step 11. To enter at row 39, column 27 if it repeats in 11 commands including this one, take Left to row 9, column 21 now. The crossing would test whether the piece emerges at row 51, column 27. Left starts a route of 14 moves to row 51, column 9. The search found no route to row 51, column 9 starting with Up, Down or Right.

### A143 · Check · admis

**Hérité**

> Check that the moving piece reaches row 9, column 21 before the crossing.

**Proposition**

> Check whether Left takes the controlled piece from row 9, column 27 to row 9, column 21 before the crossing. On replay step 1, look for 2 recorded pieces at row 15, column 27.

## ISOS

### A6 · Why · admis

**Hérité**

> The matched reference has a branch here. This exposed side gives SIC a way to test adding it.

**Proposition**

> The next part of the reference at row 49, column 45 branches sideways. Click the exposed green side face at row 19, column 32 to test whether it adds that branch as part 3 of 4.

### A6 · Check · admis

**Hérité**

> Compare the new faces and colors with the planned arrangement in the workspace.

**Proposition**

> Compare the new faces with the reference at row 49, column 45. Look for blue, red and green in the planned outline starting at row 7, column 24.

## FUIT

### A1 · Why · admis

**Hérité**

> This direction puts the controlled piece at board position (8, 12), where the target’s response can be checked. If the target responds as projected, the shortest route to contact takes 17 moves and reaches it at board position (23, 7).

**Proposition**

> Down should take the controlled piece from (8, 7) to (8, 12), where the target’s response can be tested. If the target responds as predicted, the shortest route found reaches a target at (23, 7) in 17 moves.

### A1 · Check · réserve

**Hérité**

> The route assumes the target will move down to board position (23, 22). The other leading forecasts expect it to move right to board position (28, 17). Check where it appears.

**Proposition**

> After Down, look for the controlled piece at (8, 12). The target should move down from (23, 17) to (23, 22). Check both positions before following the route.

### A159 · Why · admis

**Hérité**

> The selected route puts the carried obstacle down at board position (38, 17). The model keeps it there to block a retreat square when the piece reaches board position (43, 17). In 2 more commands, the plan picks up the movable obstacle at board position (38, 32).

**Proposition**

> Use Space to leave the obstacle at (38, 17). It can block a retreat when the piece reaches (43, 17). The plan calls for 2 more commands to pick up the obstacle at (38, 32).

### A159 · Check · admis

**Hérité**

> Check that the obstacle remains on board position (38, 17) and has its free appearance.

**Proposition**

> After Space, look for the obstacle at (38, 17) with its original appearance. Check that it is no longer attached to the piece at (38, 22).

## KEYD

### A144 · Why · admis

**Hérité**

> This step uses open floor to collect the object needed at a later passage.

**Proposition**

> The next stop at row 2, column 10 lets the piece pick up the blue object needed at a later passage. Use Right to cross open floor from row 2, column 9 to row 2, column 10 and reach that stop.

## GIGO

### A27 · Why · admis

**Hérité**

> Move the 42 × 25 room left to prepare a connection from the source to the exit. This moves the room’s opening to row 41, column 51. The projected passage uses it at row 41, column 49 after the remaining moves. The retained route has 11 commands to align the openings.

**Proposition**

> Move the 42 × 25 room one cell left, taking 4 enclosed rooms with it. The opening at row 41, column 52 should reach row 41, column 51 now and row 41, column 49 later on the route. The planned route uses 11 commands to line up the openings from the source to the exit at row 22, column 56.

### A27 · Check · admis

**Hérité**

> The selected room and its contents should shift together by one cell left. Check whether the opening reaches row 41, column 51.

**Proposition**

> Check that the 42 × 25 room at row 17, column 13 and its contents shift one cell left together. Check that the opening reaches row 41, column 51. Look for the source at row 28, column 23.

## EVAS

### A48 · Why · admis

**Hérité**

> SIC has 81 consecutive observations of the light and patrol positions with no confirmed repeat yet. It waits on the same tile at row 51, column 15 to extend that sequence.

**Proposition**

> The last 81 observations of the light and patrols have not yet confirmed a repeating pattern. Press Space to wait at row 51, column 15 for another 20 frames, allowing SIC to extend the sequence and look for a gap in the patrols.

### A48 · Check · admis

**Hérité**

> Watch how the light and patrols move while the controlled piece stays on its tile.

**Proposition**

> Check that the piece stays at row 51, column 15. Follow the light and 4 patrols to see whether the same arrangement returns.

## SB26

### A44 · Why · admis

**Hérité**

> The sequence linked by this token matches the reference at slot 3. The matching token is still available for that empty position.

**Proposition**

> The linked sequence matches the reference for slot 3 at row 23, column 32. Select the linked token at row 59, column 53, the only available match for the first empty slot.

## TU93

### A175 · Why · admis

**Hérité**

> Follow the route that keeps the pursuing piece behind and opens the passage. The selected tile can be checked against the projected movement of the other pieces.

**Proposition**

> The pursuer should return to the passage at row 21, column 39, so keep moving beyond it. Left should take the piece from row 15, column 39 to row 15, column 33. The pursuer should move from row 27, column 39 to row 21, column 39.

## FITE

### A43 · Why · admis

**Hérité**

> The visible counter has 5 rounds left. This square is initially more exposed than the square reached by Up. The continuation from this square has lower total exposure than Up. SIC uses the current rival positions to compare up to 4 moves.

**Proposition**

> The counter shows 5 rounds left. Right leads to row 3, column 2, initially riskier than Up to row 2, column 1. Up leaves no open step without backtracking, whereas Right leaves 1 way forward. The penalty for running out of moves makes Right safer overall. SIC compares up to 4 moves using the rivals’ current positions.

## SWCH

### A28 · Check · admis

**Hérité**

> Look for the distant room to become visible and for a lighting slot to be used.

**Proposition**

> Check whether the light control at row 18, column 10 reveals the distant room. Look for one lighting slot to be used.

## GORI

### A1 · Check · admis

**Hérité**

> Look for a moving object and track where it starts and ends in the animation.

**Proposition**

> Watch the gap between the pieces near row 43, column 57 and row 45, column 8. If anything moves during the animation, trace its start and end positions.

### A1 · Observed · admis

**Hérité**

> The animation traced motion from board position (7, 44) toward a stationary piece at board position (56, 42). Those observations support a new contact test.

**Proposition**

> The animation shows a path from row 45, column 8 toward the stationary piece at row 43, column 57. This path gives SIC a point for the next contact test at row 33, column 21.

## CD82

### A16 · Observed · admis

**Hérité**

> The tool moved to the upper right. The working surface stayed the same.

**Proposition**

> The tool moved from the top to the upper right. The copy stayed unchanged, so 55 of 100 pixels still differ from the reference.

## THER

### A4 · Why · admis

**Hérité**

> This available direction has not been tried. SIC tests which matching piece, if any, moves and where it comes to rest.

**Proposition**

> Right is the only direction still untried. Try Right to find which matching piece, if any, moves and where it stops.

### A4 · Check · admis

**Hérité**

> Compare the matching pieces before and after the command to identify the one that moved and its stopping point.

**Proposition**

> Compare the matching pieces before and after Right. If one moves, identify it and mark its stopping point.

## HOLE

### A4 · Why · admis

**Hérité**

> The region and its example both have one enclosed space. The example uses cyan here, so select that swatch before painting.

**Proposition**

> The outline at row 11, column 37 and its example both have 1 visible enclosed space. Select the cyan swatch at row 60, column 41 before painting to match the example. This is the last unfinished region.

### A4 · Observed · admis

**Hérité**

> The cyan swatch had the selection border after the click and the field stayed in place.

**Proposition**

> The selection border appeared around the cyan swatch at row 60, column 41. The field stayed unchanged.

## ETAG

### A196 · Why · admis

**Hérité**

> Follow the mapped cells toward the untested opening at row 9, column 4, 6 moves away including the crossing. Earlier crossings with mapped floor immediately beyond the opening revealed another exit or the destination. SIC gives this kind of approach priority. This is the only untested crossing reachable on the map.

**Proposition**

> Earlier crossings with mapped floor just beyond the opening revealed another exit or the destination. The opening at row 9, column 4 is the only reachable untested crossing. Up takes the piece from row 9, column 2 to row 8, column 2. The crossing test is 6 moves away including this move and the crossing.

## KLOT

### A55 · Why · admis

**Hérité**

> The next part of the route needs to make space for the piece that fits the marked opening. Select the piece that must move first.

**Proposition**

> Select the piece covering 4 cells at row 3, column 3 first so it can move to row 3, column 2 to make room for the piece that fits the marked opening. The orange piece at row 5, column 3 needs the vacated cell at row 4, column 4 later in the route.

### A55 · Check · admis

**Hérité**

> Look for a change in selection. The next directional test checks which piece receives the command.

**Proposition**

> Look for the selection to switch to the piece covering 4 cells at row 3, column 3. The next direction will test whether that piece responds.

## SP80

### A69 · Why · admis

**Hérité**

> The selected corner can reach row 11, column 6 in 6 moves, including this one. This is the last placement before testing the flow. Flow is projected to meet this piece at row 11, column 6 and divert toward row 12, column 5. The completed arrangement is projected to reach all 4 openings.

**Proposition**

> Up would move the corner piece from row 13, column 10 to row 12, column 10. The target at row 11, column 6 is 6 moves away including this one. This is the last placement before launch, and the flow should turn at row 11, column 6 toward row 12, column 5. The completed layout should direct the flow to all 4 openings.
