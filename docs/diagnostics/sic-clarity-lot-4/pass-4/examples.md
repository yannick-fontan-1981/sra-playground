# Lecture des gestes et contre-exemples

99 comparaisons sur les mêmes actions. Chaque séquence a été reconstruite sur le SHA de la [campagne combinée](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941). Le numéro après la barre est local au niveau. Les références correspondent aux actions qui ont fourni des observations avant la décision. Le retour du geste courant sert à Observed. Les statuts décrivent le choix éditorial de cette passe. Les couleurs effectives du panneau sont traitées dans le [bilan](README.md).

## AS66

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026149) · [Critères](README.md)


### L6 A91/12 · Observed · blanc proposé

**Hérité**  
The return differs from the predicted resting positions or obstacle phase. SIC ended this route to reassess the board.

**Passe 3 fusionnée**  
The center of the cell at row 4, column 10 did not match the expected color before Left. The center of the cell at row 4, column 4 did not match the predicted color after Left. The board contradicted the prediction, so SIC ended this route.

**Passe 4**  
The center of the cell at row 4, column 10 did not match blue before Left. The center of the cell at row 4, column 4 did not match blue after Left. The board contradicted the prediction, so SIC ended this route.

Observations accessibles au choix · A90, A84, A85, A86, A87, A88, A89. Empreinte de la ligne native `7c91603971e3dbcf`.

### L6 A95/16 · Why · orange maintenu

**Hérité**  
Using the measured slide, SIC found a way to contact the opening at row 10, column 4 in 6 commands. The route tests whether contact during a slide is sufficient to advance.

**Passe 3 fusionnée**  
The model predicts a magenta piece at row 10, column 9. Left begins the projected route to touch the opening at row 10, column 4 in 6 commands. Check whether the contact can advance the level.

**Passe 4**  
The model predicts a magenta piece at row 10, column 9, but the center of this cell shows purple. The model predicts the movement of the modeled obstacle before the slide. Left begins the projected route to touch the opening at row 10, column 4 in 6 commands. Check whether the contact can advance the level.

Observations accessibles au choix · A94, A92, A87, A93. Empreinte de la ligne native `e2ec0c5339ee1ea3`.

### L6 A99/20 · Observed · blanc proposé

**Hérité**  
The return differs from the predicted resting positions or obstacle phase. SIC ended this route to reassess the board.

**Passe 3 fusionnée**  
The center of the cell at row 7, column 13 did not match the predicted color after Right. The board contradicted the prediction, so SIC ended this route.

**Passe 4**  
The magenta square at row 7, column 11 matched the prediction before Right. The center of the cell at row 7, column 13 did not match magenta after Right. The obstacle had its center at row 13, column 2 and a leftward heading. The board contradicted the prediction, so SIC ended this route.

Observations accessibles au choix · A98, A95, A87, A96, A97. Empreinte de la ligne native `49963b7f38cba20f`.

### L6 A103/24 · Observed · blanc proposé

**Hérité**  
The return differs from the predicted resting positions or obstacle phase. SIC ended this route to reassess the board.

**Passe 3 fusionnée**  
The center of the cell at row 15, column 2 did not match the predicted color after Down. The board contradicted the prediction, so SIC ended this route.

**Passe 4**  
The magenta square at row 10, column 2 matched the prediction before Down. The center of the cell at row 15, column 2 did not match magenta after Down. The obstacle had its center at row 13, column 6 and a rightward heading. The board contradicted the prediction, so SIC ended this route.

Observations accessibles au choix · A102, A87, A95, A99, A100, A101. Empreinte de la ligne native `f3308634ebc7da30`.

### L6 A110/31 · Check · blanc proposé

**Hérité**  
On this command, check whether the piece at row 14, column 8 stops at row 14, column 10 and the obstacle is centered at row 13, column 3, heading right.

**Passe 3 fusionnée**  
Compare the center of the cell at row 14, column 8 with the expected color. Check whether the magenta piece stops at row 14, column 10. Check whether the obstacle at row 13, column 3 has a rightward heading.

**Passe 4**  
Compare the center of the cell at row 14, column 8 with the expected color. Check whether the magenta piece stops at row 14, column 10. Check whether the obstacle has its center at row 13, column 3 and a rightward heading.

Observations accessibles au choix · A109, A99, A103, A104, A105, A106, A107. Empreinte de la ligne native `038c0092da867adb`.

### L7 A126/10 · Observed · blanc proposé

**Hérité**  
The return did not give a unique correspondence for both pieces.

**Passe 4**  
The piece at pixel (47, 39) stayed in place. The other piece moved from pixel (39, 23) to pixel (39, 15).

Observations accessibles au choix · A125. Empreinte de la ligne native `b6d597e54282b5d0`.

### L7 A127/11 · Observed · blanc proposé

**Hérité**  
The settled board confirms that the piece at row 4, column 9 stops at row 2, column 9. The crossing itself remains unverified in the returned frames.

**Passe 3 fusionnée**  
The center of the cell at row 4, column 9 did not match the expected color before Down. The center of the cell at row 2, column 9 showed the expected color before Down. It remained unchanged during the animation. The crossing of the border remained unconfirmed.

**Passe 4**  
The center of the cell at row 4, column 9 did not match blue before Down. The center of the cell at row 2, column 9 showed the expected color before Down. It remained unchanged during the animation. The crossing of the border remained unconfirmed.

Observations accessibles au choix · A126, A119, A120, A121, A122, A123, A124. Empreinte de la ligne native `4a4e36b49a72284d`.

### L9 A147/1 · Why · blanc proposé

**Hérité**  
This command keeps both pieces in place while the obstacle advances or turns. The projected route reaches the two openings at row 4, column 4 and row 12, column 12 in 15 commands, including this one.

**Passe 3 fusionnée**  
Both pieces should stay in place while the obstacle may change its position. The projected route predicts the next placement at row 4, column 4 in 7 commands. Left begins the projected route to fill the opening at row 4, column 4 and the opening at row 12, column 12 together in 15 commands.

**Passe 4**  
Both pieces should stay in place while the obstacle at row 15, column 5 should move to row 15, column 6. The projected route predicts the next placement at row 4, column 4 in 7 commands. Left begins the projected route to fill the opening at row 4, column 4 and the opening at row 12, column 12 together in 15 commands.

Observations accessibles au choix · A146. Empreinte de la ligne native `f893f3e44355f738`.

### L9 A153/7 · Observed · blanc proposé

**Hérité**  
The animation shows the piece at one edge (row 17, column 4) and then at the opposite edge (row 1, column 4). The settled board confirms that the piece at row 8, column 4 stops at row 4, column 4 and the piece at row 15, column 12 stays there and the obstacle is centered at row 15, column 6, heading left.

**Passe 3 fusionnée**  
The blue square at row 8, column 4 disappeared. A blue square appeared at row 4, column 4. The blue piece moved from the edge at row 17, column 4 to the opposite edge at row 1, column 4. The cyan square at row 15, column 12 matched the prediction. The crossing of the border remained unconfirmed.

**Passe 4**  
The blue square at row 8, column 4 disappeared. A blue square appeared at row 4, column 4. The blue piece at row 8, column 4 moved from the edge at row 17, column 4 to the opposite edge at row 1, column 4. The cyan square at row 15, column 12 matched the prediction. The crossing of the cyan piece at row 15, column 12 remained unconfirmed. The obstacle had its center at row 15, column 6 and a leftward heading.

Observations accessibles au choix · A152, A147, A148, A149, A150, A151. Empreinte de la ligne native `da4ac3354edfb6fc`.

## LS19

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026175) · [Critères](README.md)


### L3 A66/30 · Why · blanc proposé

**Hérité**  
The displayed motif fits the exit at row 5, column 29. The route aims to preserve it until arrival. The projected route to the exit at row 5, column 29 takes 13 moves. The reserve covers 9 moves. At the refill at row 9, column 9, 7 moves from here, the reserve is projected to rise from 3 moves to 22 moves on contact.

**Passe 3 fusionnée**  
The displayed motif matches the exit. The planned route reaches the exit at pixel (29, 5) in 13 moves. The reserve covers 9 moves. The planned route reaches the refill at pixel (9, 9) in 7 moves. The reserve should increase from 3 moves to 22 moves at the refill at pixel (9, 9). The planned route needs 4 additional moves.

**Passe 4**  
The displayed motif matches the exit so preserve the displayed motif until the arrival. The planned route reaches the exit at pixel (29, 5) in 13 moves. The reserve covers 9 moves so the planned route needs 4 additional moves. The planned route reaches the refill at pixel (9, 9) in 7 moves. The reserve should increase from 3 moves to 22 moves at the contact.

Observations accessibles au choix · A65, A60, A61, A62, A63, A64. Empreinte de la ligne native `f20ce82419d3a056`.

### L3 A71/35 · Why · blanc proposé

**Hérité**  
The displayed motif fits the exit at row 5, column 29. The route aims to preserve it until arrival. The projected route to the exit at row 5, column 29 takes 8 moves. The reserve covers 4 moves. At the refill at row 9, column 9, 2 moves from here, the reserve is projected to rise from 3 moves to 22 moves on contact.

**Passe 3 fusionnée**  
The return of action 70 supported the prediction. The displayed motif matches the exit. The planned route reaches the exit at pixel (29, 5) in 8 moves. The reserve covers 4 moves. The planned route reaches the refill at pixel (9, 9) in 2 moves. The reserve should increase from 3 moves to 22 moves at the refill at pixel (9, 9). The planned route needs 4 additional moves.

**Passe 4**  
The return of action 70 supported the prediction. The displayed motif matches the exit so preserve the displayed motif until the arrival. The planned route reaches the exit at pixel (29, 5) in 8 moves. The reserve covers 4 moves so the planned route needs 4 additional moves. The planned route reaches the refill at pixel (9, 9) in 2 moves. The reserve should increase from 3 moves to 22 moves at the contact.

Observations accessibles au choix · A65, A60, A61, A62, A63, A64. Empreinte de la ligne native `2dbda2e29f36737a`.

### L6 A174/1 · Observed · blanc proposé

**Hérité**  
The piece at column 9, row 37 stayed in place. The piece at column 25, row 41 stayed in place.

**Passe 4**  
The piece at pixel (9, 37) and the piece at pixel (25, 41) stayed in place. A different pattern moved from pixel (17, 37) to pixel (17, 33).

Observations accessibles au choix · A173. Empreinte de la ligne native `1186469b8a91dd2d`.

### L6 A175/2 · Why · orange maintenu

**Hérité**  
The shown color differs from the exit’s. An earlier contact changed color while preserving shape. The projected route to the next unverified station contact at row 45, column 9 takes 5 moves. The reserve covers 21 moves.

**Passe 3 fusionnée**  
The color of the displayed motif must change to match the exit. The planned route reaches the projected contact at pixel (9, 45) in 5 moves. The reserve covers 21 moves.

**Passe 4**  
The color of the displayed motif must change to match the exit. An earlier contact changed the color while the shape stayed unchanged. The planned route reaches the projected contact at pixel (9, 45) in 5 moves. The reserve covers 21 moves.

Observations accessibles au choix · A174, A173. Empreinte de la ligne native `7baf4420bd2f7a33`.

### L6 A204/31 · Why · blanc proposé

**Hérité**  
Reach the marked refill to restore the reserve for the rest of the route. The refill at row 25, column 41 is reachable in 7 moves with 22 moves in reserve. The full projected route to the exit at row 53, column 29 takes 17 moves. On contact, the reserve is projected to rise from 16 moves to 22 moves.

**Passe 3 fusionnée**  
The planned route reaches the refill at pixel (41, 25) in 7 moves. The planned route reaches the exit at pixel (29, 53) in 17 moves. The reserve covers 22 moves. The reserve should increase from 16 moves to 22 moves at the contact.

**Passe 4**  
The planned route reaches the refill at pixel (41, 25) in 7 moves. The planned route reaches the exit at pixel (29, 53) in 17 moves. The reserve covers 22 moves so the current reserve can cover the planned route without a refill. The reserve should increase from 16 moves to 22 moves at the contact.

Observations accessibles au choix · A203, A198, A199, A200, A201, A202. Empreinte de la ligne native `4b120528b5e8e200`.

### L7 A225/5 · Why · blanc proposé

**Hérité**  
Reach the marked refill to restore the reserve for the rest of the route. The refill at row 33, column 25 is reachable in 3 moves with 18 moves in reserve. The full projected route to the exit at row 9, column 13 takes 18 moves. On contact, the reserve is projected to rise from 16 moves to 22 moves.

**Passe 3 fusionnée**  
The planned route reaches the refill at pixel (25, 33) in 3 moves. The planned route reaches the exit at pixel (13, 9) in 18 moves. The reserve covers 18 moves. The reserve should increase from 16 moves to 22 moves at the contact.

**Passe 4**  
The planned route reaches the refill at pixel (25, 33) in 3 moves. The planned route reaches the exit at pixel (13, 9) in 18 moves. The reserve covers 18 moves so the current reserve can cover the planned route without a refill. The reserve should increase from 16 moves to 22 moves at the contact.

Observations accessibles au choix · A224, A220, A221, A222, A223. Empreinte de la ligne native `5026a12a54731762`.

### L7 A227/7 · Why · blanc proposé

**Hérité**  
Reach the marked refill to restore the reserve for the rest of the route. The refill at row 33, column 25 is reachable in 1 move with 16 moves in reserve. The full projected route to the exit at row 9, column 13 takes 16 moves. On contact, the reserve is projected to rise from 16 moves to 22 moves.

**Passe 3 fusionnée**  
The planned route reaches the refill at pixel (25, 33) in 1 move. The planned route reaches the exit at pixel (13, 9) in 16 moves. The reserve covers 16 moves. The reserve should increase from 16 moves to 22 moves at the contact.

**Passe 4**  
The planned route reaches the refill at pixel (25, 33) in 1 move. The planned route reaches the exit at pixel (13, 9) in 16 moves. The reserve covers 16 moves so the current reserve can cover the planned route without a refill. The reserve should increase from 16 moves to 22 moves at the contact.

Observations accessibles au choix · A226, A221, A222, A223, A224, A225. Empreinte de la ligne native `6951734da5f7f70f`.

### L8 A317/39 · Why · blanc proposé

**Hérité**  
The exit needs a different orientation. If the station repeats the observed turn, 3 contacts would align the motif. The route to row 21, column 25 takes 4 moves. The gauge shows 2 moves available. The route includes the refill at row 21, column 13. The plan projects 19 moves left on arrival.

**Passe 3 fusionnée**  
The piece can reach the refill at pixel (13, 21) to restore the reserve. The orientation of the displayed motif must change to match the exit. 3 contacts would align the displayed motif if the station repeats the observed turn. The planned route reaches the projected contact at pixel (25, 21) in 4 moves. The reserve covers 2 moves. The planned route needs 2 additional moves. The plan predicts 19 remaining moves on the arrival at pixel (25, 21).

**Passe 4**  
The piece can reach the refill at pixel (13, 21) to restore the reserve. The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 3 contacts would align the displayed motif if the station repeats the clockwise turn. The planned route reaches the projected contact at pixel (25, 21) in 4 moves. The reserve covers 2 moves so the planned route needs 2 additional moves. The plan predicts 19 remaining moves on the arrival at pixel (25, 21).

Observations accessibles au choix · A316, A309, A310, A311, A312, A313, A314, A315, A272. Empreinte de la ligne native `5ad22b092f6790f4`.

### L8 A320/42 · Check · blanc proposé

**Hérité**  
Check the piece at row 21, column 25. Check how the displayed motif turns and whether its color and shape stay the same.

**Passe 3 fusionnée**  
Check whether the piece reaches pixel (25, 21). Check whether the displayed motif rotates. Check whether the shape and the color remain unchanged.

**Passe 4**  
Check whether the piece reaches pixel (25, 21). Check whether the displayed motif rotates clockwise. Check whether the shape and the color remain unchanged.

Observations accessibles au choix · A319, A312, A313, A314, A315, A316, A317, A318, A278, A272. Empreinte de la ligne native `296830383f15f9d3`.

### L8 A320/42 · Observed · blanc proposé

**Hérité**  
The piece reached row 21, column 25. The display made the same turn measured earlier. The gauge showed 19 moves available after the command.

**Passe 3 fusionnée**  
The piece moved from pixel (21, 21) to pixel (25, 21). The displayed motif rotated. The shape and the color stayed unchanged. The reserve changed from 20 moves to 19 moves.

**Passe 4**  
The piece moved from pixel (21, 21) to pixel (25, 21). The displayed motif rotated clockwise. The shape and the color stayed unchanged. The reserve changed from 20 moves to 19 moves.

Observations accessibles au choix · A319, A312, A313, A314, A315, A316, A317, A318, A278, A272. Empreinte de la ligne native `296830383f15f9d3`.

### L8 A324/46 · Observed · orange maintenu

**Hérité**  
The piece reached row 21, column 25. The display made the same turn measured earlier. The resulting motif matches the remembered exit. The gauge showed 15 moves available after the command.

**Passe 3 fusionnée**  
The piece moved from pixel (25, 25) to pixel (25, 21). The displayed motif rotated. The shape and the color stayed unchanged. The reserve changed from 16 moves to 15 moves.

**Passe 4**  
The piece moved from pixel (25, 25) to pixel (25, 21). The displayed motif rotated clockwise. The shape and the color stayed unchanged. The reserve changed from 16 moves to 15 moves.

Observations accessibles au choix · A323, A316, A317, A318, A319, A320, A321, A322, A278. Empreinte de la ligne native `5236416f2f26a5b7`.

## SS02

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026109) · [Critères](README.md)


### L1 A6/6 · Check · blanc proposé

**Hérité**  
Check where the controlled piece lands while the object keeps its position.

**Passe 3 fusionnée**  
Aucune composition.

**Passe 4**  
The controlled piece should reach pixel (15, 30). Check whether the object at pixel (21, 30) stays in place.

Observations accessibles au choix · A1, A2, A3, A4, A5. Empreinte de la ligne native `181c7e3c1d44e83e`.

### L1 A8/8 · Observed · blanc proposé

**Hérité**  
A patch of 10 connected pixels changed between row 30, column 15 and row 32, column 20.

**Passe 3 fusionnée**  
10 pixels changed. The return contradicted the prediction after Left.

**Passe 4**  
The controlled piece moved from pixel (18, 30) to pixel (15, 30). The pattern at pixel (21, 30) stayed in place and the object did not follow into pixel (18, 30).

Observations accessibles au choix · A2, A3, A4, A5, A6, A7. Empreinte de la ligne native `a94830a0d0fbcd4b`.

### L1 A9/9 · Why · orange maintenu

**Hérité**  
SIC chooses row 10, column 7 as the next place to test. Its travel cost is 10 points. The nearest mark is 10 cells away, at four points per cell. The total is 50, compared with 52 at row 9, column 6, the next-ranked candidate.

**Passe 3 fusionnée**  
The selected route has the cost of 10 points. The landing at pixel (21, 30) has the distance of 10 cells to the nearest mark. The comparison uses 4 points for a cell. 50 points are less than 52 points.

**Passe 4**  
The selected route costs 10 points. The nearest mark is 10 cells from pixel (21, 30). Each cell adds 4 points. 50 points are less than 52 points so the landing at pixel (21, 30) ranks first before pixel (18, 27).

Observations accessibles au choix · A3, A4, A5, A6, A7, A8, A1, A2. Empreinte de la ligne native `6f3ea3e2e673bc38`.

### L1 A15/15 · Why · blanc proposé

**Hérité**  
This walk prepares the next push from row 10, column 13 to move the piece at row 9, column 13.

**Passe 3 fusionnée**  
The measured push requires the adjacent piece at pixel (39, 27) and the free landing at pixel (39, 24). The current arrangement has 2 unheld marks. The next placement requires the actor at pixel (39, 30).

**Passe 4**  
Reach pixel (39, 30) to push the piece at pixel (39, 27). The landing at pixel (39, 24) must remain empty.

Observations accessibles au choix · A14, A10, A11, A12, A13, A1, A3, A2, A4. Empreinte de la ligne native `f0ff22d485d36655`.

### L1 A23/23 · Why · blanc proposé

**Hérité**  
This push places a piece on the control at row 7, column 14. It can hold the control when the moving piece leaves.

**Passe 3 fusionnée**  
The return of action 22 supported the prediction. The complete placement requires 2 marks so the movable piece can hold the control at pixel (42, 21) after the movement of the actor.

**Passe 4**  
The return of action 22 supported the prediction. Push the piece at pixel (39, 21) to pixel (42, 21) so the movable piece can hold the mark at pixel (42, 21) after the departure of the controlled piece.

Observations accessibles au choix · A20, A11, A12, A13, A14, A19, A1, A3, A2, A4. Empreinte de la ligne native `8546127b9bdff36c`.

### L1 A33/33 · Check · blanc proposé

**Hérité**  
Check where the controlled piece and the other pieces end up and which controls are now held.

**Passe 3 fusionnée**  
Aucune composition.

**Passe 4**  
The controlled piece should reach pixel (39, 39). Check whether the piece at pixel (39, 39) reaches pixel (42, 39) and the movable pieces occupy both marks. Check whether the passage opens.

Observations accessibles au choix · A20, A23, A27, A28, A29, A32, A1, A3, A2, A4. Empreinte de la ligne native `9e1fa12c96706a5e`.

### L1 A40/40 · Observed · orange maintenu

**Hérité**  
The animation shows the controlled piece reach the exit with a movable piece still on each pressure mark. The game recorded another completed level.

**Passe 4**  
SIC completed level 1.

Observations accessibles au choix · A33, A23, A27, A28, A29, A32, A1, A3, A2, A4. Empreinte de la ligne native `fc02e62b7d4bae13`.

### L2 A43/3 · Why · blanc proposé

**Hérité**  
SIC uses the displacement measured from this side to reposition the movable piece. The route has 1 projected moves after this push.

**Passe 3 fusionnée**  
The return of action 42 supported the prediction. Right can push 2 blocks one cell at pixel (24, 24). The remaining route requires 25 commands to reach the matching destination at pixel (18, 36).

**Passe 4**  
The return of action 42 supported the prediction. The controlled piece cannot reach the matching destination at pixel (18, 36) without a push. Right can push 2 blocks one cell at pixel (24, 24). The remaining route requires 25 commands to reach the matching destination at pixel (18, 36).

Observations accessibles au choix · A40, A10, A39, A1, A3, A2, A4. Empreinte de la ligne native `ddea409194f377ba`.

### L5 A226/40 · Observed · blanc proposé

**Hérité**  
The movable piece came to rest on the pressure mark.

**Passe 4**  
The controlled piece moved from pixel (33, 27) to pixel (33, 24). The block moved from pixel (33, 24) onto the plate at pixel (33, 21). The passage at pixel (39, 39) remained closed.

Observations accessibles au choix · A223, A186, A10, A39, A1, A3, A2, A4, A11, A13, A33. Empreinte de la ligne native `de2f2ce904bc2821`.

### L5 A227/41 · Why · blanc proposé

**Hérité**  
The planned push uses the measured direction. The controlled piece needs 25 more moves to reach the side opposite the displacement. The preceding return matched, so SIC can continue the projected route.

**Passe 4**  
The earlier return matched the prediction. The controlled piece needs 25 moves to reach the square at pixel (15, 39) directly above the block at pixel (15, 42). The plan uses Down to push this block to pixel (15, 45). The remaining route requires 86 commands to reach the matching destination at pixel (39, 36).

Observations accessibles au choix · A226, A186, A10, A39, A1, A3, A2, A4, A11, A13, A33. Empreinte de la ligne native `8059bb417e35b29c`.

### L5 A242/56 · Observed · orange maintenu

**Hérité**  
The controlled piece reached row 45, column 36 and the movable pieces stayed put. A matching red shape appears 3 pixels left from its previous position. Whether this command directly controls the shape remains open.

**Passe 4**  
The controlled piece moved from pixel (39, 45) to pixel (36, 45). The blocks stayed in place. The plate at pixel (33, 21) remained occupied.

Observations accessibles au choix · A226, A186, A10, A39, A1, A3, A2, A4, A11, A13, A33. Empreinte de la ligne native `aef90b92cbebe78f`.

### L5 A243/57 · Why · blanc proposé

**Hérité**  
The planned push uses Down. The controlled piece needs 9 more moves to reach the side opposite the displacement. The preceding return matched, so SIC can continue the projected route.

**Passe 4**  
The earlier return matched the prediction. The controlled piece needs 9 moves to reach the square at pixel (15, 39) directly above the block at pixel (15, 42). The plan uses Down to push this block to pixel (15, 45). The remaining route requires 70 commands to reach the matching destination at pixel (39, 36).

Observations accessibles au choix · A242, A186, A10, A39, A1, A3, A2, A4, A11, A13, A33. Empreinte de la ligne native `d178086d71eb52f5`.

### L5 A252/66 · Check · blanc proposé

**Hérité**  
Check both the controlled piece’s advance and the displacement of the contacted piece or group.

**Passe 4**  
Check that the controlled piece reaches pixel (15, 42) and the block at pixel (15, 42) moves to pixel (15, 45).

Observations accessibles au choix · A242, A186, A10, A39, A1, A3, A2, A4, A11, A13, A33. Empreinte de la ligne native `7ecba14296b30eda`.

### L8 A525/63 · Observed · blanc proposé

**Hérité**  
The movable piece came to rest on the pressure mark. The barrier opened.

**Passe 4**  
The controlled piece moved from pixel (45, 21) to pixel (45, 18). The block moved from pixel (45, 18) onto the plate at pixel (45, 15). The plate at pixel (15, 15) remained occupied. The plate at pixel (30, 45) remained occupied. The passage at pixel (27, 30) opened.

Observations accessibles au choix · A521, A462, A10, A39, A1, A3, A2, A4, A11, A13, A33. Empreinte de la ligne native `f3478abc42ce5fef`.

### L8 A526/64 · Why · orange maintenu

**Hérité**  
The next clear square is at row 21, column 45, on the walking route to the matching destination at row 30, column 30. This step leaves the movable pieces in place. SIC can reach it in 21 measured moves.

**Passe 4**  
The clear square at pixel (45, 21) leads to the matching destination at pixel (30, 30). No block needs to move. The remaining route requires 21 commands to reach the matching destination at pixel (30, 30).

Observations accessibles au choix · A525, A462, A10, A39, A1, A3, A2, A4, A11, A13, A33. Empreinte de la ligne native `25c088ba989d78a2`.

## GRIL

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026047) · [Critères](README.md)


### L5 A37/11 · Observed · blanc proposé

**Hérité**  
The view was compared with the measured background. 2 cards still fit.

**Passe 3 fusionnée**  
2 purple cards fit the new view.

**Passe 4**  
The visible purple shape and the measured background excluded no cards. 2 purple cards fit the new view.

Observations accessibles au choix · A36, A32, A33, A34, A35. Empreinte de la ligne native `1969c46168ee209c`.

### L6 A47/8 · Observed · blanc proposé

**Hérité**  
The shift ruled out 9 possible arrangements across 3 shapes.

**Passe 3 fusionnée**  
The selected cyan shape at pixel (28, 18) moved 2 pixels toward the rightmost edge of the field. The other shapes stayed in place. The new view excluded 3 possible arrangements for the red shape. The new view excluded 1 possible arrangement for the blue shape. The new view excluded 5 possible arrangements for the cyan shape.

**Passe 4**  
The selected cyan shape at pixel (28, 18) moved 2 pixels toward the rightmost edge of the field. The other shapes stayed in place. The shift excluded 9 possible arrangements for 3 shapes. The new view excluded 3 red cards, 1 blue card, and 5 cyan cards.

Observations accessibles au choix · A46, A43, A44, A45. Empreinte de la ligne native `8877e55af1dd71ee`.

### L6 A74/35 · Observed · orange maintenu

**Hérité**  
The game advanced after the final submission. The board at submission shows card 5 from the left and the visible parts used to identify it. The game recorded another completed level.

**Passe 3 fusionnée**  
SIC completed level 6.

**Passe 4**  
SIC selected the fifth cyan card from the left at pixel (47, 54). SIC completed level 6.

Observations accessibles au choix · A73, A67, A68, A69, A70, A71, A72, A46, A47. Empreinte de la ligne native `2c527ed44beda536`.

## WA30

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026383) · [Critères](README.md)


### L2 A71/45 · Check · blanc proposé

**Hérité**  
Compare the positions of the shapes and check for one that moves by a regular step.

**Passe 3 fusionnée**  
Compare the pattern at pixel (13, 33) and the pattern at pixel (41, 25). Check whether the pattern at pixel (13, 33) moves. Check whether the pattern at pixel (41, 25) moves.

**Passe 4**  
Compare the pattern at pixel (13, 33) and the pattern at pixel (41, 25). Check whether the pattern at pixel (13, 33) moves or the pattern at pixel (41, 25) moves. Measure the displacement of each moving pattern to check whether the size of the step stays unchanged.

Observations accessibles au choix · A70. Empreinte de la ligne native `7c7539c915c66907`.

### L2 A73/47 · Check · blanc proposé

**Hérité**  
Compare the positions of the shapes and check for one that moves by a regular step.

**Passe 3 fusionnée**  
Compare the pattern at pixel (13, 33) and the pattern at pixel (41, 25). Check whether the pattern at pixel (13, 33) moves. Check whether the pattern at pixel (41, 25) moves.

**Passe 4**  
Compare the pattern at pixel (13, 33) and the pattern at pixel (41, 25). Check whether the pattern at pixel (13, 33) moves or the pattern at pixel (41, 25) moves. Measure the displacement of each moving pattern to check whether the size of the step stays unchanged.

Observations accessibles au choix · A72. Empreinte de la ligne native `6da7453add7d2a73`.

### L2 A81/55 · Observed · orange maintenu

**Hérité**  
The part stayed at row 10, column 5 and returned to its resting appearance. The controlled piece is free to move again.

**Passe 3 fusionnée**  
The controlled carrier stayed at row 11, column 2. The carrier kept the rightward orientation. The border of the piece at row 10, column 5 changed from black to dark gray. The contact with the controlled carrier remained unconfirmed.

**Passe 4**  
The controlled carrier stayed at row 11, column 2. The carrier kept the rightward orientation. The border of the piece at row 10, column 5 changed from black to dark gray. The piece at row 10, column 5 had the resting appearance. The contact with the controlled carrier remained unconfirmed.

Observations accessibles au choix · A80, A65, A66, A67, A68, A69, A70, A33, A32, A49, A50, A51. Empreinte de la ligne native `db37f692a9702050`.

### L7 A379/9 · Check · blanc proposé

**Hérité**  
Compare the controlled piece’s position and facing after this input. Check whether the other moving piece reaches the open square at row 8, column 14.

**Passe 4**  
Check whether the other carrier at row 9, column 14 reaches the open contact at row 8, column 14. Check whether the controlled carrier stays at row 8, column 13. Check whether the controlled carrier at row 8, column 13 keeps the rightward orientation.

Observations accessibles au choix · A378, A373, A374, A375, A376, A377, A33, A338, A32, A326, A327, A347, A348, A349. Empreinte de la ligne native `3fd06798dcc57756`.

### L7 A381/11 · Observed · orange maintenu

**Hérité**  
The other moving piece disappeared after contact at row 8, column 14. Earlier, SIC saw it move a part out of a receiving cell.

**Passe 4**  
The controlled carrier stayed at row 8, column 13. The carrier kept the rightward orientation. The other carrier disappeared from row 8, column 14 after the contact.

Observations accessibles au choix · A380, A375, A376, A377, A378, A379, A33, A338, A32, A326, A327, A347, A348, A349. Empreinte de la ligne native `e8686347754a6bc8`.

### L7 A403/33 · Why · blanc proposé

**Hérité**  
An earlier move showed an attached part following the controlled piece. Deliver the part with the white border at row 9, column 13 to the receiving cell at row 9, column 4. 10 commands remain on the selected route. This is the only complete route the model found.

**Passe 3 fusionnée**  
The earlier observation showed that a held piece followed the controlled carrier. The controlled carrier at row 9, column 12 should carry the piece with the white border at row 9, column 13 to the receiver at row 9, column 4. The selected route requires 10 remaining commands. The model found 1 complete route. The selected route has the clearance of the carrier and the held cargo.

**Passe 4**  
The earlier observation showed that a held piece followed the controlled carrier. The controlled carrier at row 9, column 12 should carry the piece with the white border at row 9, column 13 to the receiver at row 9, column 4. The selected route requires 10 remaining commands. The model found 1 complete route. The carrier should move to row 9, column 11, so the held piece can move to row 9, column 12.

Observations accessibles au choix · A402, A397, A398, A399, A400, A401, A33, A381, A387, A32, A326, A327, A392, A393, A394. Empreinte de la ligne native `56bc4bbd9a300fe6`.

### L8 A451/39 · Observed · blanc proposé

**Hérité**  
The controlled piece stayed at row 14, column 10 and changed its facing. The other moving piece is visible at row 12, column 11. Its forecast contact square was row 14, column 11.

**Passe 4**  
The controlled carrier stayed at row 14, column 10. The orientation of the controlled carrier changed from the downward orientation to the rightward orientation. The route predicted the contact at row 14, column 11, but the other carrier appeared at row 12, column 11.

Observations accessibles au choix · A450, A445, A446, A447, A448, A449, A33, A381, A32, A326, A327, A392, A393, A394. Empreinte de la ligne native `78cb2842eea72ae4`.

### L8 A452/40 · Check · blanc proposé

**Hérité**  
The controlled piece should reach row 13, column 10 facing up.

**Passe 4**  
Check whether the controlled carrier at row 14, column 10 reaches the position at row 13, column 10. Check whether the controlled carrier at row 14, column 10 has the upward orientation.

Observations accessibles au choix · A451, A446, A447, A448, A449, A450, A33, A381, A32, A326, A327, A392, A393, A394. Empreinte de la ligne native `7a43d6ca7959ef31`.

### L8 A487/75 · Why · orange maintenu

**Hérité**  
Deliver the part with the white border at row 12, column 13 to the receiving cell at row 4, column 12. 24 commands remain on the selected route. It has the fewest commands among 3 routes the model could complete.

**Passe 3 fusionnée**  
The controlled carrier at row 12, column 14 should carry the piece with the white border at row 12, column 13 to the receiver at row 4, column 12. The selected route requires 24 remaining commands. The model found 3 complete routes. The selection minimizes the count of the commands. The controlled carrier would need 27 commands to deliver the same piece to the receiver at row 4, column 15. The controlled carrier would need 28 commands to deliver the same piece to the receiver at row 3, column 15. The selected route has the clearance of the carrier and the held cargo.

**Passe 4**  
The controlled carrier at row 12, column 14 should carry the piece with the white border at row 12, column 13 to the receiver at row 4, column 12. The selected route requires 24 remaining commands. The model found 3 complete routes. The selection minimizes the count of the commands. The controlled carrier would need 27 commands to deliver the same piece to the receiver at row 4, column 15. The controlled carrier would need 28 commands to deliver the same piece to the receiver at row 3, column 15. The next move requires the clearance of the site at row 11, column 14 and the site at row 11, column 13.

Observations accessibles au choix · A486, A481, A482, A483, A484, A485, A33, A381, A32, A326, A327, A392, A393, A394. Empreinte de la ligne native `2552ee40e1491a93`.

### L8 A512/100 · Observed · blanc proposé

**Hérité**  
The controlled piece reached row 5, column 12 as predicted. The part at row 4, column 3 showed border color 5. The route expected color 4.

**Passe 4**  
The controlled carrier reached the expected position at row 5, column 12. The piece at row 4, column 3 had a black border, but the route predicted a dark gray border. No piece occupied row 4, column 13.

Observations accessibles au choix · A510, A505, A506, A507, A508, A509, A33, A381, A32, A326, A327, A392, A393, A394. Empreinte de la ligne native `6033678fab079c1b`.

### L8 A513/101 · Why · blanc proposé

**Hérité**  
Deliver the part with the dark gray border at row 3, column 2 to the receiving cell at row 4, column 15. Approach row 3, column 3 to put the part in front for an attachment test. 29 commands remain on the selected route. It has the fewest commands among 10 routes the model could complete.

**Passe 4**  
The return of action 512 contradicted the projected placement. The earlier route expected a piece with the dark gray border at row 4, column 3. The return of action 512 showed a piece with the black border at row 4, column 3. Deliver the piece with the dark gray border at row 3, column 2 to the receiver at row 4, column 15. The selected route requires 29 remaining commands. The model found 10 complete routes. The selection minimizes the count of the commands. The controlled carrier at row 5, column 12 approaches the position at row 3, column 3 to align the orientation toward the piece with the dark gray border at row 3, column 2 to prepare a test of attachment.

Observations accessibles au choix · A512, A507, A508, A509, A510, A511, A33, A381, A32, A326, A327. Empreinte de la ligne native `6984c92bc7913a9b`.

### L9 A557/10 · Observed · blanc proposé

**Hérité**  
The controlled piece reached row 6, column 12 as predicted. The part at row 4, column 12 showed border color 5. The route expected color 3.

**Passe 4**  
The controlled carrier reached the expected position at row 6, column 12. The piece at row 4, column 12 had a black border, but the route predicted a gray border. No piece occupied row 4, column 13. The piece at row 8, column 13 had a dark gray border.

Observations accessibles au choix · A556, A551, A552, A553, A554, A555, A33, A381, A32, A326, A327, A509, A510, A511. Empreinte de la ligne native `8920b60e60c9f865`.

### L9 A558/11 · Why · blanc proposé

**Hérité**  
Approach row 9, column 13 to face the part at row 8, column 13 before carrying it to the handoff tile at row 4, column 13. The other piece can then try collecting it from the other side. This leg has 5 moves left. This route uses 9 movement commands, the fewest among 7 projected routes.

**Passe 4**  
The return of action 557 contradicted the projected placement. The earlier route expected a piece with the gray border at row 4, column 12. The return of action 557 showed a piece with the black border at row 4, column 12. The controlled carrier at row 6, column 12 approaches the position at row 9, column 13 to align the orientation toward the piece with the dark gray border at row 8, column 13 to prepare a test of attachment. The destination of the piece with the dark gray border at row 8, column 13 is the shared site at row 4, column 13. The placement at row 4, column 13 may allow the other carrier to test the pickup of the same piece from row 3, column 13. The current leg requires 5 remaining moves. The selected route requires 9 commands for movement. The selected route minimizes the count of the commands among 7 compared routes.

Observations accessibles au choix · A557, A552, A553, A554, A555, A556, A33, A381, A32, A326, A327, A509, A510, A511. Empreinte de la ligne native `1f8a08a384182477`.

### L9 A559/12 · Check · blanc proposé

**Hérité**  
The controlled piece should reach row 8, column 12 facing down. Parts tracked for this route should match their projected positions and borders.

**Passe 4**  
Check whether the controlled carrier at row 7, column 12 reaches the position at row 8, column 12. Check whether the controlled carrier at row 7, column 12 has the downward orientation. Check whether no piece occupies the site at row 4, column 12. Check whether the piece at row 8, column 13 has a dark gray border.

Observations accessibles au choix · A558, A553, A554, A555, A556, A557, A33, A381, A32, A326, A327, A509, A510, A511. Empreinte de la ligne native `4776d5e139b186e2`.

### L9 A612/65 · Observed · blanc proposé

**Hérité**  
The controlled piece moved to row 9, column 9. 1 other part moved during this turn. Receiving cells occupied changed from 8 to 9 of 13.

**Passe 4**  
The controlled carrier moved from row 8, column 9 to row 9, column 9. The carrier kept the downward orientation. A piece moved from row 7, column 8 to row 6, column 8. 8 of 13 receivers were occupied before the move and 9 of 13 receivers are occupied after the move.

Observations accessibles au choix · A610, A605, A606, A607, A608, A609, A33, A596, A32, A326, A327. Empreinte de la ligne native `a847f1e4e7a31eb0`.

### L9 A613/66 · Why · orange maintenu

**Hérité**  
Move to the free square at row 8, column 9 to give the other piece room for its delivery. Check which of the 5 remaining receiving cells acquire a resting part.

**Passe 4**  
The return of action 612 supported the prediction. The earlier observation showed that the other carrier moved the tracked piece to row 8, column 8. The free square allows the clearance of the delivery. The controlled carrier at row 9, column 9 moves to the landing at row 10, column 9 to allow the clearance of the delivery of the other carrier. The earlier observation showed that 5 unfilled receivers needed resting pieces. Check whether the other carrier advances the delivery.

Observations accessibles au choix · A610, A605, A606, A607, A608, A609, A33, A596, A32, A326, A327. Empreinte de la ligne native `3959c13add867198`.

## SKBN

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026109) · [Critères](README.md)


### L2 A24/2 · Why · blanc proposé

**Hérité**  
To push the piece at row 3, column 3 toward row 3, column 4, the controlled piece needs to stand behind it at row 3, column 2. This approach takes 4 moves. The route later brings this piece to the marked site at row 2, column 5. Under the current push model, a shortest route to fill all marked sites takes 9 commands from here.

**Passe 3 fusionnée**  
The controlled piece must reach the square at row 3, column 2 directly to the left of the block at row 3, column 3 to push this block to row 3, column 4. This approach requires 4 moves. The planned destination of this block is the mark at row 2, column 5. The model predicts that the shortest route requires 9 commands to fill all marks.

**Passe 4**  
The controlled piece should move from row 3, column 4 to row 4, column 4. The controlled piece must reach the square at row 3, column 2 directly to the left of the block at row 3, column 3 to push this block to row 3, column 4. This approach requires 4 moves. The planned destination of this block is the mark at row 2, column 5. The model predicts that the shortest route requires 9 commands to fill all marks.

Observations accessibles au choix · A23. Empreinte de la ligne native `95a4afbf01a807fa`.

### L2 A32/10 · Check · blanc proposé

**Hérité**  
Check the controlled piece at row 3, column 5 and the pushed piece at row 2, column 5.

**Passe 3 fusionnée**  
Check that the controlled piece reaches row 3, column 5 and the block at row 3, column 5 moves onto the mark at row 2, column 5. Check that the other block stays in place.

**Passe 4**  
Check that the controlled piece reaches row 3, column 5 and the block at row 3, column 5 moves onto the mark at row 2, column 5. Check that the other block stays in place. Check whether both marks are occupied after the push.

Observations accessibles au choix · A23. Empreinte de la ligne native `5bbacc9fdbc005dd`.

### L6 A109/19 · Observed · orange maintenu

**Hérité**  
The winning animation shows every marked site occupied after the last push. The game recorded another completed level.

**Passe 4**  
SIC completed level 6.

Observations accessibles au choix · A93, A91, A92. Empreinte de la ligne native `f7d471c8d937028b`.

## SERI

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026156) · [Critères](README.md)


### L5 A18/2 · Why · blanc proposé

**Hérité**  
The gray shape repeats every 2 cards. At the gap it should match card 2. The red shape repeats every 3 cards. At the gap it should match card 1. The blue shape repeats every 3 cards. At the gap it should match card 1. The yellow shape repeats every 3 cards. At the gap it should match card 1. Only one of the 6 available cards fits at position 4.

**Passe 3 fusionnée**  
The gray shape repeats every 2 cards, so match it to the second card from the left. The red shape, the blue shape, and the yellow shape repeat every 3 cards, so match them to the first card from the left. 1 of 6 options fits the pattern at the fourth position from the left at pixel (38, 17), so select the first option from the left at pixel (7, 55).

**Passe 4**  
The gray shape repeats every 2 cards, so match it to the second card from the left. The red shape, the blue shape, and the yellow shape repeat every 3 cards, so match them to the first card from the left. The second option from the left, the third option from the left, and the sixth option from the left do not match the gray shape of the second card from the left. The fourth option from the left and the fifth option from the left do not match the red shape of the first card from the left. 1 of 6 options fits the pattern at the fourth position from the left at pixel (38, 17), so select the first option from the left at pixel (7, 55).

Observations accessibles au choix · A17. Empreinte de la ligne native `4950915a19e33bd5`.

### L6 A29/9 · Why · blanc proposé

**Hérité**  
The color repeats every 3 cards. At the gap it should match card 1. The shape follows both the outer shape pattern and the pattern of filled interiors. Only one of the 6 available cards fits at position 4.

**Passe 3 fusionnée**  
The color repeats every 3 cards, so match it to the first card from the left. The outline rotates a quarter turn clockwise between adjacent cards. The fill repeats every 2 cards, so match it to the second card from the left. 1 of 6 options fits the pattern at the fourth position from the left at pixel (38, 28), so select the fourth option from the left at pixel (37, 55).

**Passe 4**  
The color repeats every 3 cards, so match it to the first card from the left. The outline rotates a quarter turn clockwise between adjacent cards. The fill repeats every 2 cards, so match it to the second card from the left. The first option from the left, the second option from the left, the third option from the left, and the fifth option from the left do not match the color of the first card from the left. 1 of 6 options fits the pattern at the fourth position from the left at pixel (38, 28), so select the fourth option from the left at pixel (37, 55).

Observations accessibles au choix · A28. Empreinte de la ligne native `a3c88050e4884fb8`.

### L6 A30/10 · Why · blanc proposé

**Hérité**  
A click on the black shape at row 39, column 58 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 39, column 58 or Click at row 17, column 7. The test order puts the larger visible shape first (49 versus 40 pixels). There are 34 other inputs to test on this board.

**Passe 3 fusionnée**  
The effect of Click at the black shape at pixel (58, 39) is unknown in this arrangement. Click at pixel (58, 39) and Click at pixel (7, 17) have no recorded test in this comparison. The larger black shape at pixel (58, 39) ranks before the black shape at pixel (7, 17) because 49 pixels exceed 40 pixels. This comparison has 34 other inputs to test.

**Passe 4**  
Check whether Click can change the black shape at pixel (58, 39) or affect a different region. Click at pixel (58, 39) and Click at pixel (7, 17) have no recorded test in this comparison. The larger black shape at pixel (58, 39) ranks before the black shape at pixel (7, 17) because 49 pixels exceed 40 pixels. This comparison has 34 other inputs to test.

Observations accessibles au choix · A29. Empreinte de la ligne native `091f24e916fdbf85`.

### L6 A52/32 · Why · orange maintenu

**Hérité**  
A click on the black shape at row 55, column 27 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 55, column 27 or Click at row 55, column 37. The test order breaks the tie by putting Click at row 55, column 27 first. There are 34 other inputs to test on this board.

**Passe 3 fusionnée**  
The effect of Click at the black shape at pixel (27, 55) is unknown in this arrangement. Click at pixel (27, 55) and Click at pixel (37, 55) have no recorded test in this comparison. The test order ranks Click at pixel (27, 55) first. This comparison has 34 other inputs to test.

**Passe 4**  
Check whether Click can change the black shape at pixel (27, 55) or affect a different region. Click at pixel (27, 55) and Click at pixel (37, 55) have no recorded test in this comparison. The test order ranks Click at pixel (27, 55) first. This comparison has 34 other inputs to test.

Observations accessibles au choix · A51. Empreinte de la ligne native `b00c7764b013c14c`.

## GARE

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026149) · [Critères](README.md)


### L5 A39/5 · Why · blanc proposé

**Hérité**  
After this shift, the prepared route needs 4 moves to bring a matching shape to a slot. No available shift is projected to fill or uncover a slot in one move.

**Passe 3 fusionnée**  
No available shift should fill a slot or expose a slot in 1 move. Use the rail at pixel (30, 34) to move the empty train at pixel (50, 34) to pixel (40, 34). The current shift aligns the receiving position at pixel (35, 34) with the transfer arm at pixel (35, 29). The next move should bring the load from pixel (55, 14) to pixel (55, 24). 2 moves after this shift, the transfer arm at pixel (35, 29) should move the load from pixel (35, 24) to the receiving position at pixel (35, 34). 4 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).

**Passe 4**  
No available shift should fill a slot or expose a slot in 1 move. Use the rail at pixel (30, 34) to move the empty train at pixel (50, 34) to pixel (40, 34). The current shift aligns the receiving position at pixel (35, 34) with the transfer arm at pixel (35, 29). The next move should bring the load from pixel (55, 14) to pixel (55, 24). 2 moves after this shift, the load should move from pixel (35, 24) to the receiving position at pixel (35, 34). 4 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).

Observations accessibles au choix · A38, A34, A35, A36, A37. Empreinte de la ligne native `0f83aa260c6eec8e`.

### L5 A44/10 · Why · blanc proposé

**Hérité**  
After this shift, the prepared route needs 6 moves to bring a matching shape to a slot. No available shift is projected to fill or uncover a slot in one move.

**Passe 3 fusionnée**  
No available shift should fill a slot or expose a slot in 1 move. Use the rail at pixel (15, 24) to move the empty train at pixel (30, 24) to pixel (25, 24). The current shift aligns the receiving position at pixel (20, 24) with the transfer arm at pixel (20, 19). The next move should bring the load from pixel (30, 4) to pixel (30, 14). 3 moves after this shift, the transfer arm at pixel (20, 19) should move the load from pixel (20, 14) to the receiving position at pixel (20, 24). 6 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).

**Passe 4**  
No available shift should fill a slot or expose a slot in 1 move. Use the rail at pixel (15, 24) to move the empty train at pixel (30, 24) to pixel (25, 24). The current shift aligns the receiving position at pixel (20, 24) with the transfer arm at pixel (20, 19). The next move should bring the load from pixel (30, 4) to pixel (30, 14). 3 moves after this shift, the load should move from pixel (20, 14) to the receiving position at pixel (20, 24). 6 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).

Observations accessibles au choix · A43, A39, A40, A41, A42. Empreinte de la ligne native `24ab9527e7d32eba`.

### L5 A46/12 · Why · blanc proposé

**Hérité**  
After this shift, the prepared route needs 4 moves to bring a matching shape to a slot. This continues the prepared route.

**Passe 3 fusionnée**  
The return of action 45 confirmed the predicted placement. Use the rail at pixel (30, 34) to move the empty train at pixel (45, 34) to pixel (40, 34). The current shift aligns the receiving position at pixel (35, 34) with the transfer arm at pixel (35, 29). The next move should bring the load from pixel (20, 14) to pixel (20, 24). 3 moves after this shift, the transfer arm at pixel (35, 29) should move the load from pixel (35, 24) to the receiving position at pixel (35, 34). 4 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).

**Passe 4**  
The return of action 45 confirmed the predicted placement. Use the rail at pixel (30, 34) to move the empty train at pixel (45, 34) to pixel (40, 34). The current shift aligns the receiving position at pixel (35, 34) with the transfer arm at pixel (35, 29). The next move should bring the load from pixel (20, 14) to pixel (20, 24). 3 moves after this shift, the load should move from pixel (35, 24) to the receiving position at pixel (35, 34). 4 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).

Observations accessibles au choix · A45, A41, A42, A43, A44. Empreinte de la ligne native `dc4168faeb657000`.

### L6 A52/2 · Why · orange maintenu

**Hérité**  
After this shift, the prepared route needs 2 moves to bring a matching shape to a slot. No available shift is projected to fill or uncover a slot in one move.

**Passe 3 fusionnée**  
No available shift should fill a slot or expose a slot in 1 move. Use the rail at pixel (50, 44) to move the loaded train at pixel (33, 44) to pixel (38, 44). The current shift aligns the matching slot at pixel (40, 44) with the transfer arm at pixel (40, 39). The transfer arm at pixel (20, 29) should move the load from pixel (20, 24) to the receiving position at pixel (20, 34) when the next move is complete. The transfer arm at pixel (35, 39) should move the load from pixel (35, 44) to the receiving position at pixel (35, 34) when the next move is complete. 2 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).

**Passe 4**  
No available shift should fill a slot or expose a slot in 1 move. Use the rail at pixel (50, 44) to move the loaded train at pixel (33, 44) to pixel (38, 44). The current shift aligns the matching slot at pixel (40, 44) with the transfer arm at pixel (40, 39). The next move should use the transfer arms at pixel (20, 29) and pixel (35, 39) to fill the receiving positions at pixel (20, 34) and pixel (35, 34). 2 moves after this shift, the load should move from pixel (40, 34) to the matching slot at pixel (40, 44).

Observations accessibles au choix · A51, A48, A49, A50. Empreinte de la ligne native `a6887b935c4b4744`.

### L6 A53/3 · Observed · blanc proposé

**Hérité**  
The train and transferred loads reached their projected positions.

**Passe 4**  
The train moved from pixel (35, 34) to pixel (25, 34). A load moved from pixel (20, 24) into the receiving position at pixel (20, 34). A load moved from pixel (35, 44) into the receiving position at pixel (35, 34).

Observations accessibles au choix · A52, A49, A50, A51. Empreinte de la ligne native `756191864af30468`.

## SC25

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026187) · [Critères](README.md)


### L6 A152/46 · Why · orange maintenu

**Hérité**  
Contact from row 5, column 9 tests whether the part at row 4, column 9 can move to row 3, column 9.

**Passe 3 fusionnée**  
The movable object occupies the required landing so check whether the displacement frees the landing. The movable object has the free landing beyond the current position. Check whether the contact moves the object to row 3, column 9. The selected test minimizes the length of the approach among 1 reachable contact.

**Passe 4**  
The movable object occupies the required landing so check whether the displacement frees the landing. The movable object at row 4, column 9 has the free landing beyond the current position. Use 1 reachable contact from row 5, column 9 to check whether the object moves to row 3, column 9.

Observations accessibles au choix · A151. Empreinte de la ligne native `43a474f42b2b3a08`.

### L6 A152/46 · Check · blanc proposé

**Hérité**  
Check for the part at row 3, column 9 and the controlled piece at the part’s former position at row 4, column 9.

**Passe 4**  
Check whether the movable object at row 4, column 9 reaches row 3, column 9. Check whether the controlled piece at row 5, column 9 reaches row 4, column 9.

Observations accessibles au choix · A151. Empreinte de la ligne native `43a474f42b2b3a08`.

### L6 A152/46 · Observed · orange maintenu

**Hérité**  
The controlled piece reached row 4, column 9. The predicted change to the part at row 3, column 9 remains unconfirmed.

**Passe 4**  
A pattern moved from pixel (34, 18) to pixel (34, 14).

Observations accessibles au choix · A151. Empreinte de la ligne native `43a474f42b2b3a08`.

### L6 A153/47 · Why · orange maintenu

**Hérité**  
This mark matches the color and shape of the one SIC aimed for when an earlier level advanced. SIC is testing whether reaching it advances this level.

**Passe 4**  
SIC completed an earlier level when the actor reached the matching mark. The measured route has 1 move.

Observations accessibles au choix · A152, A105, A106. Empreinte de la ligne native `62a985a9f841b350`.

### L6 A153/47 · Check · blanc proposé

**Hérité**  
Check the new position and whether the level advances.

**Passe 4**  
Check whether the controlled piece reaches the matching mark at pixel (35.5, 10.5). Check whether SIC completes the level.

Observations accessibles au choix · A152, A105, A106. Empreinte de la ligne native `62a985a9f841b350`.

### L6 A153/47 · Observed · orange maintenu

**Hérité**  
Before the winning action, the piece was one projected move from the visible mark. The contact remains unverified in the return. The final board stayed visible after the winning action. A patch of 16 connected pixels changed between row 14, column 34 and row 17, column 37. The exact winning condition remains open. The game recorded another completed level.

**Passe 4**  
SIC completed level 6.

Observations accessibles au choix · A152, A105, A106. Empreinte de la ligne native `62a985a9f841b350`.

## PIPE

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026182) · [Critères](README.md)


### L3 A13/1 · Check · blanc proposé

**Hérité**  
Look for a moving object and track where it starts and ends in the animation.

**Passe 3 fusionnée**  
Check whether a piece moves during the animation. Follow the moving piece through the animation. Compare the initial position of the moving piece with the final position of the moving piece.

**Passe 4**  
Check whether a piece moves during the animation. Follow the moving piece through the animation. Compare its initial position with its final position.

Observations accessibles au choix · A12. Empreinte de la ligne native `315e08661e34c47f`.

### L3 A14/2 · Why · blanc proposé

**Hérité**  
The tile at row 11, column 51 opens right. The connected layout needs openings facing left here. This is the first tile in the scan that needs to turn. The click tests which quarter-turn the control applies.

**Passe 4**  
Test a quarter turn of the tile at row 1, column 4 with Click at pixel (51, 11). This tile has a rightward opening. The direction of the rotation is unknown. The connected layout needs a leftward opening on this tile. The scan ranks this tile first among 9 unmatched tiles.

Observations accessibles au choix · A13. Empreinte de la ligne native `cc594d8406499eba`.

## GABA

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026182) · [Critères](README.md)


### L6 A346/1 · Why · blanc proposé

**Hérité**  
The same kind of marker predicted an arrival in an earlier level. This marker points to column 55, row 9. Up produced the earlier arrival and can test whether the marker still works here.

**Passe 3 fusionnée**  
Up produced an arrival at pixel (55, 44). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (55, 9). Up can test the observed rule at the current arrangement.

**Passe 4**  
Up produced an arrival at pixel (55, 44). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (55, 9). Test Up to check whether the piece at pixel (55, 14) covers the current mark.

Observations accessibles au choix · A345, A241, A242. Empreinte de la ligne native `3d9b242a59d0858c`.

### L6 A346/1 · Observed · blanc proposé

**Hérité**  
The tracked piece was at column 55, row 14 after the command. The marker at column 55, row 9 did not predict a new arrival for it.

**Passe 4**  
The tracked piece at pixel (55, 14) stayed in place. The mark at pixel (55, 9) did not predict a new arrival.

Observations accessibles au choix · A345, A241, A242. Empreinte de la ligne native `3d9b242a59d0858c`.

### L6 A347/2 · Why · orange maintenu

**Hérité**  
The same kind of marker predicted an arrival in an earlier level. This marker points to column 55, row 9. Up produced the earlier arrival and can test whether the marker still works here.

**Passe 3 fusionnée**  
Up produced an arrival at pixel (55, 44). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (55, 9). Up can test the observed rule at the current arrangement.

**Passe 4**  
Up produced an arrival at pixel (55, 44). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (55, 9). The last return contradicted the earlier prediction. Up can test an untried pairing of the piece at pixel (55, 14) and the indicator at pixel (55, 9).

Observations accessibles au choix · A346, A241, A242. Empreinte de la ligne native `647309cc7d0767a7`.

### L6 A347/2 · Observed · blanc proposé

**Hérité**  
The tracked piece was at column 55, row 14 after the command. The marker at column 55, row 9 did not predict a new arrival for it.

**Passe 4**  
The tracked piece at pixel (55, 14) stayed in place. The mark at pixel (55, 9) did not predict a new arrival.

Observations accessibles au choix · A346, A241, A242. Empreinte de la ligne native `647309cc7d0767a7`.

## CN04

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026047) · [Critères](README.md)


### L6 A202/11 · Why · blanc proposé

**Hérité**  
The separate cell attached to the selected piece is the available local control to test. A shape change could give the piece a different set of connection points to pair.

**Passe 3 fusionnée**  
Click at pixel (25, 34) tests the white cell at row 11, column 8. Check whether this cell changes the shape of the piece containing the solid cell at row 8, column 8 and the connections of this piece to prepare a different pairing.

**Passe 4**  
Click at pixel (25, 34) tests the white cell at row 11, column 8. Check whether this cell changes the shape of the piece containing the solid cell at row 8, column 8. A different shape may allow a new pairing of the connections.

Observations accessibles au choix · A201, A194, A195, A196. Empreinte de la ligne native `5cd0019b9e153093`.

### L6 A203/12 · Check · blanc proposé

**Hérité**  
Compare the selected piece and its connection points while the other pieces keep their positions.

**Passe 3 fusionnée**  
Compare the shape of the piece containing the solid cell at row 8, column 8 and the connections of the piece containing the solid cell at row 8, column 8. Check whether the other pieces keep their positions.

**Passe 4**  
Compare the shape of the piece containing the solid cell at row 8, column 8 and its connections. Check whether the other pieces keep their positions.

Observations accessibles au choix · A202, A195, A196, A201. Empreinte de la ligne native `09dcf20af34eb0a3`.

## HPDL

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026093) · [Critères](README.md)


### L5 A32/9 · Why · blanc proposé

**Hérité**  
The projected arrangement covers all 13 units. It needs receiver 6 to use output color light gray.

**Passe 3 fusionnée**  
The modeled arrangement requires receiver 6 at pixel (55, 31) to produce light green. Click should change the planned recoloring at pixel (60, 30) from blue to red. The planned setting requires 1 remaining change after Click. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 3 commands includes 1 launch.

**Passe 4**  
The modeled arrangement requires receiver 6 at pixel (55, 31) to produce light green. Click should change the planned recoloring at pixel (60, 30) from blue to red. The planned setting requires 1 remaining change after Click to reach light green. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 3 commands includes 1 launch.

Observations accessibles au choix · A31, A27, A28, A29, A30. Empreinte de la ligne native `fa060c97f4ab314c`.

### L5 A33/10 · Why · blanc proposé

**Hérité**  
The projected arrangement covers all 13 units. It needs receiver 6 to use output color light gray.

**Passe 4**  
The modeled arrangement requires receiver 6 at pixel (55, 31) to produce light green. Click should change the planned recoloring at pixel (60, 30) from red to light green. The next change should reach the planned setting. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 2 commands includes 1 launch.

Observations accessibles au choix · A32, A28, A29, A30, A31. Empreinte de la ligne native `f89a907e1aef80b8`.

## TICT

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026175) · [Critères](README.md)


### L4 A23/1 · Why · blanc proposé

**Hérité**  
The same kind of marker predicted an arrival in an earlier level. This marker points to column 49, row 43. Click at row 30, column 15 produced the earlier arrival and can test whether the marker still works here.

**Passe 3 fusionnée**  
Click at pixel (7, 30) produced an arrival at pixel (49, 30.5). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (49, 43). Click at pixel (15, 30) can test the observed rule at the current arrangement.

**Passe 4**  
Click at pixel (7, 30) produced an arrival at pixel (49, 30.5). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (49, 43). Test Click at pixel (15, 30) to check whether the piece at pixel (15, 30.5) covers the current mark.

Observations accessibles au choix · A22, A18, A19. Empreinte de la ligne native `0828397a6f497d2d`.

### L4 A26/4 · Why · blanc proposé

**Hérité**  
The same kind of marker predicted an arrival in an earlier level. This marker points to column 49, row 22. Click at row 30, column 15 produced the earlier arrival and can test whether the marker still works here.

**Passe 3 fusionnée**  
Click at pixel (7, 30) produced an arrival at pixel (49, 30.5). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (49, 22). Click at pixel (15, 30) can test the observed rule at the current arrangement.

**Passe 4**  
Click at pixel (7, 30) produced an arrival at pixel (49, 30.5). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (49, 22). The last return contradicted the earlier prediction. Click at pixel (15, 30) can test an untried pairing of the piece at pixel (15, 30.5) and the indicator at pixel (49, 22).

Observations accessibles au choix · A25, A18, A19. Empreinte de la ligne native `c2768b3da1436441`.

## CRAF

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026093) · [Critères](README.md)


### L1 A7/7 · Check · blanc proposé

**Hérité**  
Look for the request to fill, then check whether the game advances.

**Passe 3 fusionnée**  
Check whether the green symbol fills the open request with the green outline at pixel (51, 45). Check whether the selection outline disappears. Check whether the game advances.

**Passe 4**  
Check whether the green symbol fills the open request with the green outline at pixel (51, 45) and the selection outline disappears. Check whether the game advances.

Observations accessibles au choix · A6, A2, A3, A4, A5. Empreinte de la ligne native `1d142cbd1ad7e2ed`.

### L1 A9/9 · Check · blanc proposé

**Hérité**  
Look for the request to fill, then check whether the game advances.

**Passe 3 fusionnée**  
Check whether the cyan symbol fills the open request with the cyan outline at pixel (51, 51). Check whether the selection outline disappears. Check whether the game advances.

**Passe 4**  
Check whether the cyan symbol fills the open request with the cyan outline at pixel (51, 51) and the selection outline disappears. Check whether the game advances.

Observations accessibles au choix · A8, A4, A5, A6, A7. Empreinte de la ligne native `e09b0f88d873a390`.

## S5I5

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026187) · [Critères](README.md)


### L2 A26/13 · Why · blanc proposé

**Hérité**  
A shortest route to the target at row 32, column 53 starts by extending the bar at row 40, column 11. The projected movement keeps the bars clear of the divider. 26 presses remain on the route to alignment.

**Passe 3 fusionnée**  
The orange control at pixel (13, 58) can extend the orange bar at pixel (11, 40). The alignment requires the brown mark at pixel (17, 38) to reach the marked target at pixel (53, 32). The current press can move the brown mark at pixel (17, 38) to pixel (20, 38). The retained route would leave this brown mark at pixel (50, 32) if SIC does not issue the current press. The shortest route avoids the separator. The selected route requires 26 remaining presses.

**Passe 4**  
The orange control at pixel (13, 58) can extend the orange bar at pixel (11, 40). The alignment requires the brown mark at pixel (17, 38) to reach the marked target at pixel (53, 32). The current press can move this brown mark to pixel (20, 38). The retained route would leave this brown mark at pixel (50, 32) if SIC does not issue the current press. The shortest route avoids the separator. The selected route requires 26 remaining presses.

Observations accessibles au choix · A25, A15, A16, A18, A19, A21, A22, A24. Empreinte de la ligne native `39eb3aab5f001dab`.

### L2 A42/29 · Why · blanc proposé

**Hérité**  
A shortest route to the target at row 32, column 53 starts by extending the bar at row 40, column 11. The projected movement keeps the bars clear of the divider. 10 presses remain on the route to alignment.

**Passe 3 fusionnée**  
The orange control at pixel (13, 58) can extend the orange bar at pixel (11, 40). The alignment requires the brown mark at pixel (41, 14) to reach the marked target at pixel (53, 32). The current press can move the brown mark at pixel (41, 14) to pixel (44, 14). The retained route would leave this brown mark at pixel (50, 32) if SIC does not issue the current press. The shortest route avoids the separator. The selected route requires 10 remaining presses.

**Passe 4**  
The orange control at pixel (13, 58) can extend the orange bar at pixel (11, 40). The alignment requires the brown mark at pixel (41, 14) to reach the marked target at pixel (53, 32). The current press can move this brown mark to pixel (44, 14). The retained route would leave this brown mark at pixel (50, 32) if SIC does not issue the current press. The shortest route avoids the separator. The selected route requires 10 remaining presses.

Observations accessibles au choix · A41, A15, A16, A18, A19, A21, A22, A24, A25. Empreinte de la ligne native `671940c77936fad2`.

## FOGW

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026156) · [Critères](README.md)


### L6 A136/26 · Why · blanc proposé

**Hérité**  
1 request still lacks a recorded badge change. The shortest route SIC found to the active support at row 35, column 11, which has no recorded receipt, takes 16 commands. Reaching that support lets SIC test which badge changes there.

**Passe 3 fusionnée**  
1 request lacks a recorded change. The shortest route of 16 commands leads to the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 11) should occupy the support to check whether the request at pixel (32, 58) changes.

**Passe 4**  
1 request lacks a recorded change. The shortest route of 16 commands leads to the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 11) should move to pixel (51, 15) to approach the support. Check whether the request at pixel (32, 58) changes when the piece occupies the support.

Observations accessibles au choix · A135, A130, A131, A132, A133, A134. Empreinte de la ligne native `cbadb9b0b4002441`.

### L6 A138/28 · Why · blanc proposé

**Hérité**  
The candidate landing sites started red. The earlier successful site was blue. SIC approaches the enclosed mark at row 43, column 43 to test whether contact changes that cue.

**Passe 4**  
The earlier crossing restored the initial arrangement. The earlier change of the request at pixel (25, 58) did not remain visible. The red color of the candidate supports differs from the blue color of the successful support. Check whether the enclosed mark at pixel (43, 43) moves or a candidate support changes to the blue color. The cyan controlled piece at pixel (35, 43) approaches the enclosed mark at pixel (43, 43) to test the activation of a candidate support.

Observations accessibles au choix · A137, A132, A133, A134, A135, A136, A110. Empreinte de la ligne native `ef701ba3bb65556d`.

## MIND

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026093) · [Critères](README.md)


### L4 A35/4 · Why · blanc proposé

**Hérité**  
625 answers fit the current feedback. This tile preserves the chosen trial, which leaves at most 23 possible answers if it is rejected, the smallest worst case among the trials compared.

**Passe 3 fusionnée**  
625 possible answers remain. The magenta tile at pixel (23, 55) should fill the next slot at pixel (23, 47) to continue the selected trial. The selected trial begins with the red tile at pixel (5, 47), the green tile at pixel (11, 47), and the blue tile at pixel (17, 47). The model predicts at most 23 remaining answers if the positional feedback contradicts the complete trial after the submission. The selected trial minimizes the worst-case count of the answers among the compared trials.

**Passe 4**  
625 possible answers remain. The magenta tile at pixel (23, 55) should fill the next slot at pixel (23, 47) to continue the selected trial. The selected trial begins with red, green, and blue. The model predicts at most 23 remaining answers if the positional feedback contradicts the complete trial after the submission. The selected trial minimizes the worst-case count of the answers among the compared trials.

Observations accessibles au choix · A34, A29, A30, A31, A32, A33. Empreinte de la ligne native `edae66c1ed6e305b`.

### L6 A92/23 · Why · blanc proposé

**Hérité**  
2 answers fit the current feedback. This tile preserves the chosen trial, which leaves at most 1 possible answers if it is rejected, the smallest worst case among the trials compared.

**Passe 3 fusionnée**  
2 answers fit the observed feedback. The orange tile at pixel (29, 55) should fill the next slot at pixel (29, 47) to continue the selected trial. The selected trial begins with the pink tile at pixel (5, 47), the red tile at pixel (11, 47), the pink tile at pixel (17, 47), and the blue tile at pixel (23, 47). The model predicts at most 1 remaining answer if the positional feedback contradicts the complete trial after the submission. The selected trial minimizes the worst-case count of the answers among the compared trials.

**Passe 4**  
2 answers fit the observed feedback. The orange tile at pixel (29, 55) should fill the next slot at pixel (29, 47) to continue the selected trial. The selected trial begins with pink, red, pink, and blue. The model predicts at most 1 remaining answer if the positional feedback contradicts the complete trial after the submission. The selected trial minimizes the worst-case count of the answers among the compared trials.

Observations accessibles au choix · A91, A86, A87, A88, A89, A90. Empreinte de la ligne native `09c6154c5ab1a6b0`.

## ZIPP

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026047) · [Critères](README.md)


### L1 A1/1 · Why · blanc proposé

**Hérité**  
The trace covers 1 of 9 cells. The current passage model rules out the other neighboring clicks. Choosing row 1, column 2 keeps a route through all 8 unvisited cells, with the marked endpoint last.

**Passe 3 fusionnée**  
The trace covers 1 of 9 cells. Extend the trace from the cell at row 1, column 1 to the selected cell at row 1, column 2 to preserve the complete route. The selected route should cover 7 unvisited cells before the arrival at row 3, column 3. The current model requires 1 remaining connection from row 1, column 1 to row 1, column 2. A click at row 2, column 1 would require an additional connection. The planned test requires 1 visit at each cell. The planned test requires the last visit at row 3, column 3. The role of the modeled endpoint at row 3, column 3 remains unconfirmed. Check whether the adjacent click extends the trace.

**Passe 4**  
The trace covers 1 of 9 cells. Extend the trace from the cell at row 1, column 1 to the selected cell at row 1, column 2 to preserve the complete route. The selected route should cover 7 unvisited cells before the arrival at row 3, column 3. The current model requires 1 remaining connection from row 1, column 1 to row 1, column 2. A click at row 2, column 1 would require an additional connection. The planned test requires 1 visit at each cell with the last visit at row 3, column 3. The role of the modeled endpoint at row 3, column 3 remains unconfirmed. Check whether the adjacent click extends the trace.

Observations accessibles au choix · entrée. Empreinte de la ligne native `e532eef73ada2885`.

### L3 A24/1 · Why · blanc proposé

**Hérité**  
The same kind of marker predicted an arrival in an earlier level. This marker points to column 27, row 11. Click at row 11, column 27 produced the earlier arrival and can test whether the marker still works here.

**Passe 3 fusionnée**  
Click at pixel (15, 35) produced an arrival at pixel (15, 35). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (27, 11). Click at pixel (27, 11) can test the observed rule at the current arrangement.

**Passe 4**  
Click at pixel (15, 35) produced an arrival at pixel (15, 35). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (27, 11). Test Click at pixel (27, 11) to check whether the piece at pixel (15, 11) covers the current mark.

Observations accessibles au choix · A23, A8, A9. Empreinte de la ligne native `9800b7514c159f7d`.

### L5 A69/16 · Why · blanc proposé

**Hérité**  
The trace covers 16 of 25 cells. The current passage model rules out the other neighboring clicks. Choosing row 3, column 3 keeps a route through all 9 unvisited cells, with the marked endpoint last.

**Passe 3 fusionnée**  
The return of action 68 supported the prediction. The trace covers 16 of 25 cells. Extend the trace from the cell at row 3, column 2 to the selected cell at row 3, column 3 to preserve the complete route. The selected route should cover 8 unvisited cells before the arrival at row 5, column 1. The step of the other neighbors at row 2, column 2 and row 3, column 1 would leave the remaining cell at row 3, column 3 with 1 remaining connection while the remaining cell at row 3, column 3 needs 2 connections. The visit of the cell at row 3, column 3 requires an entry and an exit. The step of the other neighbor at row 4, column 2 would repeat the earlier visit. The search ranks the neighbors by the count of the remaining connections. The planned test requires 1 visit at each cell. The planned test requires the last visit at row 5, column 1. 2 earlier returns supported the local extension.

**Passe 4**  
The return of action 68 supported the prediction. The trace covers 16 of 25 cells. Extend the trace from the cell at row 3, column 2 to the selected cell at row 3, column 3 to preserve the complete route. The selected route should cover 8 unvisited cells before the arrival at row 5, column 1. The step of the other neighbors at row 2, column 2 and row 3, column 1 would leave the remaining cell at row 3, column 3 with 1 remaining connection while the remaining cell at row 3, column 3 needs 2 connections. The visit of the cell at row 3, column 3 requires an entry and an exit. The step of the other neighbor at row 4, column 2 would repeat the earlier visit. The search ranks the neighbors by the count of the remaining connections. The planned test requires 1 visit at each cell with the last visit at row 5, column 1. 2 earlier returns supported the local extension.

Observations accessibles au choix · A55, A54. Empreinte de la ligne native `b97543119d9fa53b`.

## HANO

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026182) · [Critères](README.md)


### L4 A42/12 · Why · blanc proposé

**Hérité**  
The visible reference marks support 3 as the destination. The plan has 10 transfers left. The exposed piece is 11 pixels wide and the exposed piece on support 2 is wider (15 pixels).

**Passe 3 fusionnée**  
The return of action 41 supported the prediction. The visible reference marks the rightmost support at pixel (50, 50). The plan has 10 remaining transfers to form a stack on the marked support. The 11-pixel-wide yellow piece can fit on the 15-pixel-wide piece. SIC can move the selected piece from the rightmost support at pixel (50, 50) to the central support at pixel (32, 50) to preserve the order of the widths. This temporary placement enables the next transfer of the 7-pixel-wide piece from the leftmost support onto the yellow piece.

**Passe 4**  
The return of action 41 supported the prediction. The visible reference marks the rightmost support at pixel (50, 50). The plan has 10 remaining transfers to form a stack on the marked support. The 11-pixel-wide yellow piece can fit on the 15-pixel-wide piece. SIC can move the selected piece from the rightmost support to the central support at pixel (32, 50). This temporary placement enables the next transfer of the 7-pixel-wide piece from the leftmost support onto the yellow piece.

Observations accessibles au choix · A40. Empreinte de la ligne native `20a9f764ee7bb294`.

### L4 A44/14 · Why · blanc proposé

**Hérité**  
The visible reference marks support 3 as the destination. The plan has 9 transfers left. The exposed piece is 7 pixels wide and the exposed piece on support 2 is wider (11 pixels). This exposes the 19-pixel piece on support 1 for the next transfer.

**Passe 3 fusionnée**  
The return of action 43 supported the prediction. The visible reference marks the rightmost support at pixel (50, 50). The plan has 9 remaining transfers to form a stack on the marked support. The 7-pixel-wide green piece can fit on the 11-pixel-wide piece. SIC can move the selected piece from the leftmost support at pixel (14, 50) to the central support at pixel (32, 50) to preserve the order of the widths. The planned transfer exposes the 19-pixel-wide piece at the leftmost support to enable the following transfer.

**Passe 4**  
The return of action 43 supported the prediction. The visible reference marks the rightmost support at pixel (50, 50). The plan has 9 remaining transfers to form a stack on the marked support. The 7-pixel-wide green piece can fit on the 11-pixel-wide piece. SIC can move the selected piece from the leftmost support at pixel (14, 50) to the central support at pixel (32, 50). The planned transfer exposes the 19-pixel-wide piece at the leftmost support to enable the following transfer.

Observations accessibles au choix · A42. Empreinte de la ligne native `4a0bd9ce38e0c84d`.

## PORT

[Rejeu et artefact](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48654132941/job/149538026156) · [Critères](README.md)


### L4 A61/1 · Why · blanc proposé

**Hérité**  
The same kind of marker predicted an arrival in an earlier level. This marker points to column 17, row 9. Up produced the earlier arrival and can test whether the marker still works here.

**Passe 3 fusionnée**  
Up produced an arrival at pixel (17, 37). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (17, 9). Up can test the observed rule at the current arrangement.

**Passe 4**  
Up produced an arrival at pixel (17, 37). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (17, 9). Test Up to check whether the piece at pixel (13, 9) covers the current mark.

Observations accessibles au choix · A60, A48, A49. Empreinte de la ligne native `0ee9a2684ed537b1`.

### L4 A62/2 · Why · blanc proposé

**Hérité**  
The same kind of marker predicted an arrival in an earlier level. This marker points to column 17, row 9. Left produced the earlier arrival and can test whether the marker still works here.

**Passe 3 fusionnée**  
Left produced an arrival at pixel (37, 37). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (17, 9). Left can test the observed rule at the current arrangement.

**Passe 4**  
Left produced an arrival at pixel (37, 37). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (17, 9). Test Left to check whether the piece at pixel (13, 9) covers the current mark.

Observations accessibles au choix · A61, A54, A55. Empreinte de la ligne native `bbfc4f60bfe2d8ef`.
