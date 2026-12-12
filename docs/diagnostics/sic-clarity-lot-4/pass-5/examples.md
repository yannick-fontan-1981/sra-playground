# Comparaisons chronologiques

Chaque champ est comparé au même geste. Le verdict concerne la proposition éditoriale. La mention « identique » concerne les deux campagnes dynamiques. Les preuves sont les numéros des retours disponibles avant le geste, 0 désigne le plateau initial. Les résultats sont lus après la commande. Les [matrices](verify.py) couvrent aussi les gestes non reproduits ici.

## AS66

### AS66 L1 A1

Geste local 1 · Preuves 0 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — The test order puts Up first among the untried directions. SIC tests which matching piece, if any, moves and where it comes to rest.
- Passe 4 — Up has no recorded test. Up ranks first among 4 unmeasured directions with the order of the input. Up tests the movement of a matching piece to identify the controlled piece and the stop.
- Passe 5 — The test order ranks Up first among 4 untried directions. Test Up to identify the controlled piece and the stop.

**Check · hérité conservé**

- Hérité — Compare the matching pieces before and after the command to identify the one that moved and its stopping point.
- Passe 4 — Compare the matching pieces and the resting positions between the current board and the next return.
- Passe 5 — Check whether a matching piece moves. Compare the initial position and the resting position after Up.

**Observed · hérité conservé**

- Hérité — A patch of 48 connected pixels changed between row 6, column 9 and row 6, column 56. SIC could not identify a matching piece and establish its direction from this return.
- Composition identique — 48 pixels changed.

### AS66 L1 A2

Geste local 2 · Preuves 1 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — The test order puts Down first among the untried directions. SIC tests which matching piece, if any, moves and where it comes to rest.
- Passe 4 — Down has no recorded test. Down ranks first among 3 unmeasured directions with the order of the input. Down tests the movement of a matching piece to identify the controlled piece and the stop.
- Passe 5 — The test order ranks Down first among 3 untried directions. Test Down to identify the controlled piece and the stop.

**Check · hérité conservé**

- Hérité — Compare the matching pieces before and after the command to identify the one that moved and its stopping point.
- Passe 4 — Compare the matching pieces and the resting positions between the current board and the next return.
- Passe 5 — Check whether a matching piece moves. Compare the initial position and the resting position after Down.

**Observed · hérité conservé**

- Hérité — SIC matched 2 shapes with 2 different shifts. The green shape at row 6, column 9 has a match 49 pixels down from that position. The red shape at row 15, column 41 has a match 12 pixels down from that position. Which shape responds directly to the command remains open. The rectangle SIC is tracking moves down between the two highlighted positions.
- Passe 4 — 128 pixels changed.
- Passe 5 — The green shape at pixel (32, 6) has a match at pixel (32, 55). The red shape at pixel (42, 16) has a match at pixel (42, 28). The direct effect of Down remains unconfirmed.

### AS66 L1 A3

Geste local 3 · Preuves 2 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The test order puts Left first among the untried directions. SIC tests which matching piece, if any, moves and where it comes to rest.
- Passe 4 — Left has no recorded test. Left ranks first among 2 unmeasured directions with the order of the input. Left tests the movement of the red tracked piece at pixel (42, 28) to identify the controlled piece and the stop.
- Passe 5 — The test order ranks Left first among 2 untried directions. Test Left to identify the stop of the red tracked piece at pixel (42, 28).

**Check · proposé**

- Hérité — Compare the matching pieces before and after the command to identify the one that moved and its stopping point.
- Passe 4 — Compare the matching pieces and the resting positions between the current board and the next return.
- Passe 5 — Check whether the red tracked piece at pixel (42, 28) moves. Compare the initial position and the resting position after Left.

**Observed · hérité conservé**

- Hérité — A matching red shape appears 16 pixels left from its previous position. Whether this command directly controls the shape remains open. The rectangle SIC is tracking moves left between the two highlighted positions.
- Passe 4 — 130 pixels changed.
- Passe 5 — The red shape at pixel (42, 28) has a match at pixel (26, 28). The direct effect of Left remains unconfirmed.

### AS66 L1 A4

Geste local 4 · Preuves 3, 2 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — The measured slide predicts a stop in the opening that fits this piece.
- Passe 4 — The measured direction and the observed surface support the projected route. The projected route has 1 remaining command. Down follows the projected route to reach the matching opening at pixel (26, 40).
- Passe 5 — The measured direction and the observed surface support the projected route. Down follows the route with 1 remaining command toward the matching opening at pixel (26, 40).

**Check · proposé**

- Hérité — Check where the piece stops and whether that matches the route to the opening.
- Passe 4 — Check whether the red tracked piece at pixel (26, 28) stops at the projected stop. Compare the stop of the red tracked piece at pixel (26, 28) with the matching opening at pixel (26, 40).
- Passe 5 — Check whether the red tracked piece at pixel (26, 28) stops at the matching opening at pixel (26, 40).

**Observed · hérité conservé**

- Hérité — The animation shows a moving piece overlap the opening during the slide. The game recorded another completed level.
- Composition identique — SIC completed level 1.

### AS66 L2 A6

Geste local 2 · Preuves 5 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The test order puts Down first among the untried directions. SIC tests which matching piece, if any, moves and where it comes to rest.
- Passe 4 — Down has no recorded test. Down ranks first among 3 unmeasured directions with the order of the input. Down tests the movement of the yellow tracked piece at pixel (50, 48) to identify the controlled piece and the stop.
- Passe 5 — The test order ranks Down first among 3 untried directions. Test Down to identify the stop of the yellow tracked piece at pixel (50, 48).

**Check · proposé**

- Hérité — Compare the matching pieces before and after the command to identify the one that moved and its stopping point.
- Passe 4 — Compare the matching pieces and the resting positions between the current board and the next return.
- Passe 5 — Check whether the yellow tracked piece at pixel (50, 48) moves. Compare the initial position and the resting position after Down.

**Observed · hérité conservé**

- Hérité — SIC matched 2 shapes with 2 different shifts. The green shape at row 6, column 9 has a match 49 pixels down from that position. The yellow shape at row 47, column 49 has a match 8 pixels up from that position. Which shape responds directly to the command remains open. The rectangle SIC is tracking moves down between the two highlighted positions.
- Passe 4 — 128 pixels changed.
- Passe 5 — The green shape at pixel (32, 6) has a match at pixel (32, 55). The yellow shape at pixel (50, 48) has a match at pixel (50, 40). The direct effect of Down remains unconfirmed.

### AS66 L2 A7

Geste local 3 · Preuves 6, 5 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The test order puts Left first among the untried directions. SIC tests which matching piece, if any, moves and where it comes to rest.
- Passe 4 — Left has no recorded test. Left ranks first among 2 unmeasured directions with the order of the input. Left tests the movement of the yellow tracked piece at pixel (50, 40) to identify the controlled piece and the stop.
- Passe 5 — The test order ranks Left first among 2 untried directions. Test Left to identify the stop of the yellow tracked piece at pixel (50, 40).

**Check · proposé**

- Hérité — Compare the matching pieces before and after the command to identify the one that moved and its stopping point.
- Passe 4 — Compare the matching pieces and the resting positions between the current board and the next return.
- Passe 5 — Check whether the yellow tracked piece at pixel (50, 40) moves. Compare the initial position and the resting position after Left.

**Observed · hérité conservé**

- Hérité — A matching yellow shape appears 8 pixels left from its previous position. Whether this command directly controls the shape remains open. The rectangle SIC is tracking moves left between the two highlighted positions.
- Passe 4 — 130 pixels changed.
- Passe 5 — The yellow shape at pixel (50, 40) has a match at pixel (42, 40). The direct effect of Left remains unconfirmed.

### AS66 L2 A8

Geste local 4 · Preuves 7, 5, 6 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — This available direction has not been tried. SIC tests which matching piece, if any, moves and where it comes to rest.
- Passe 4 — Right has no recorded test. Right ranks first among 1 unmeasured direction with the order of the input. Right tests the movement of the yellow tracked piece at pixel (42, 40) to identify the controlled piece and the stop.
- Passe 5 — The test order ranks Right first among 1 untried direction. Test Right to identify the stop of the yellow tracked piece at pixel (42, 40).

**Check · proposé**

- Hérité — Compare the matching pieces before and after the command to identify the one that moved and its stopping point.
- Passe 4 — Compare the matching pieces and the resting positions between the current board and the next return.
- Passe 5 — Check whether the yellow tracked piece at pixel (42, 40) moves. Compare the initial position and the resting position after Right.

**Observed · hérité conservé**

- Hérité — SIC matched 2 shapes with 2 different shifts. The green shape at row 6, column 8 has a match 49 pixels right from that position. The yellow shape at row 39, column 41 has a match 32 pixels left from that position. Which shape responds directly to the command remains open. The rectangle SIC is tracking moves right between the two highlighted positions.
- Passe 4 — 132 pixels changed.
- Passe 5 — The green shape at pixel (8, 30) has a match at pixel (57, 30). The yellow shape at pixel (42, 40) has a match at pixel (10, 40). The direct effect of Right remains unconfirmed.

### AS66 L2 A13

Geste local 9 · Preuves 12, 10, 9, 11, 7 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — The measured slide predicts a stop in the opening that fits this piece.
- Passe 4 — The measured direction and the observed surface support the projected route. The projected route has 1 remaining command. Left follows the projected route to reach the matching opening at pixel (18, 40).
- Passe 5 — The measured direction and the observed surface support the projected route. Left follows the route with 1 remaining command toward the matching opening at pixel (18, 40).

**Check · proposé**

- Hérité — Check where the piece stops and whether that matches the route to the opening.
- Passe 4 — Check whether the yellow tracked piece at pixel (30, 40) stops at the projected stop. Compare the stop of the yellow tracked piece at pixel (30, 40) with the matching opening at pixel (18, 40).
- Passe 5 — Check whether the yellow tracked piece at pixel (30, 40) stops at the matching opening at pixel (18, 40).

**Observed · hérité conservé**

- Hérité — The animation shows a moving piece overlap the opening during the slide. The game recorded another completed level.
- Composition identique — SIC completed level 2.

### AS66 L3 A19

Geste local 6 · Preuves 18 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The test order puts Down first among the untried directions. SIC tests which matching piece, if any, moves and where it comes to rest.
- Passe 4 — Down has no recorded test. Down ranks first among 3 unmeasured directions with the order of the input. Down tests the movement of the yellow tracked piece at pixel (10, 40) to identify the controlled piece and the stop.
- Passe 5 — The test order ranks Down first among 3 untried directions. Test Down to identify the stop of the yellow tracked piece at pixel (10, 40).

**Check · proposé**

- Hérité — Compare the matching pieces before and after the command to identify the one that moved and its stopping point.
- Passe 4 — Compare the matching pieces and the resting positions between the current board and the next return.
- Passe 5 — Check whether the yellow tracked piece at pixel (10, 40) moves. Compare the initial position and the resting position after Down.

**Observed · hérité conservé**

- Hérité — SIC matched 4 shapes with 3 different shifts. The green shape at row 6, column 9 has a match 49 pixels down from that position. The orange shape at row 7, column 25 has a match 4 pixels left from that position. Which shape responds directly to the command remains open. The rectangle SIC is tracking moves down between the two highlighted positions.
- Composition identique — 240 pixels changed.

### AS66 L3 A20

Geste local 7 · Preuves 19, 18 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The test order puts Left first among the untried directions. SIC tests which matching piece, if any, moves and where it comes to rest.
- Passe 4 — Left has no recorded test. Left ranks first among 2 unmeasured directions with the order of the input. Left tests the movement of the yellow tracked piece at pixel (10, 36) to identify the controlled piece and the stop.
- Passe 5 — The test order ranks Left first among 2 untried directions. Test Left to identify the stop of the yellow tracked piece at pixel (10, 36).

**Check · proposé**

- Hérité — Compare the matching pieces before and after the command to identify the one that moved and its stopping point.
- Passe 4 — Compare the matching pieces and the resting positions between the current board and the next return.
- Passe 5 — Check whether the yellow tracked piece at pixel (10, 36) moves. Compare the initial position and the resting position after Left.

**Observed · hérité conservé**

- Hérité — A matching yellow shape appears 12 pixels right from its previous position. 2 other matched shapes share a shift of 4 pixels left. Which shape responds directly to the command remains open. The rectangle SIC is tracking moves left between the two highlighted positions.
- Passe 4 — A pattern moved from pixel (21, 7) to pixel (17, 7).
- Passe 5 — The orange shape at pixel (26, 12) has a match at pixel (22, 12). The brown shape at pixel (22, 12) has a match at pixel (18, 12). The yellow shape at pixel (10, 36) has a match at pixel (22, 36). The direct effect of Left remains unconfirmed.

### AS66 L3 A21

Geste local 8 · Preuves 20, 18, 19 · Contrôle natif contredit.

**Why · hérité conservé**

- Hérité — Two possible reactions of the obstacle were consistent with earlier observations. Both project the same stop for this command on a route of 4 commands.
- Passe 4 — 2 compatible hypotheses agree on the projected stop at pixel (22, 52). The projected route has 4 remaining commands. Down follows the projected route to reach the matching opening at pixel (30, 48).
- Passe 5 — 2 compatible hypotheses agree on the projected stop at pixel (22, 52). Down follows the route with 4 remaining commands toward the matching opening at pixel (30, 48).

**Check · proposé**

- Hérité — Check both the obstacle’s next position and whether the piece stops at the predicted square.
- Composition identique — Check whether the yellow tracked piece at pixel (22, 36) stops at pixel (22, 52). Compare the next position of the obstacle with the forecast. Compare the stop of the yellow tracked piece at pixel (22, 36) with the matching opening at pixel (30, 48).

**Observed · hérité conservé**

- Hérité — A patch of 128 connected pixels changed between row 7, column 13 and row 18, column 28. 3 other regions changed.
- Composition identique — 210 pixels changed. The return contradicted the prediction after Down.

### AS66 L3 A22

Geste local 9 · Preuves 21, 18, 19, 20 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — Two possible reactions of the obstacle were consistent with earlier observations. Both project the same stop for this command on a route of 6 commands.
- Passe 4 — 2 compatible hypotheses agree on the projected stop at pixel (26, 36). The projected route has 6 remaining commands. Down follows the projected route to reach the matching opening at pixel (30, 48).
- Passe 5 — 2 compatible hypotheses agree on the projected stop at pixel (26, 36). Down follows the route with 6 remaining commands toward the matching opening at pixel (30, 48).

**Check · proposé**

- Hérité — Check both the obstacle’s next position and whether the piece stops at the predicted square.
- Composition identique — Check whether the yellow tracked piece at pixel (26, 24) stops at pixel (26, 36). Compare the next position of the obstacle with the forecast. Compare the stop of the yellow tracked piece at pixel (26, 24) with the matching opening at pixel (30, 48).

**Observed · hérité conservé**

- Hérité — The moving piece stopped at the projected square.
- Composition identique — 192 pixels changed. The return supported the prediction after Down.

### AS66 L3 A23

Geste local 10 · Preuves 22, 18, 20, 19 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — Two possible reactions of the obstacle were consistent with earlier observations. Both project the same stop for this command on a route of 7 commands.
- Passe 4 — 2 compatible hypotheses agree on the projected stop at pixel (22, 36). The projected route has 7 remaining commands. Left follows the projected route to reach the matching opening at pixel (30, 48).
- Passe 5 — 2 compatible hypotheses agree on the projected stop at pixel (22, 36). Left follows the route with 7 remaining commands toward the matching opening at pixel (30, 48).

**Check · proposé**

- Hérité — Check both the obstacle’s next position and whether the piece stops at the predicted square.
- Composition identique — Check whether the yellow tracked piece at pixel (26, 36) stops at pixel (22, 36). Compare the next position of the obstacle with the forecast. Compare the stop of the yellow tracked piece at pixel (26, 36) with the matching opening at pixel (30, 48).

**Observed · hérité conservé**

- Hérité — The moving piece stopped at the projected square.
- Composition identique — 242 pixels changed. The return supported the prediction after Left.

### AS66 L3 A24

Geste local 11 · Preuves 23, 18, 22, 19 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — Two possible reactions of the obstacle were consistent with earlier observations. Both project the same stop for this command on a route of 6 commands.
- Passe 4 — 2 compatible hypotheses agree on the projected stop at pixel (22, 32). The projected route has 6 remaining commands. Up follows the projected route to reach the matching opening at pixel (30, 48).
- Passe 5 — 2 compatible hypotheses agree on the projected stop at pixel (22, 32). Up follows the route with 6 remaining commands toward the matching opening at pixel (30, 48).

**Check · proposé**

- Hérité — Check both the obstacle’s next position and whether the piece stops at the predicted square.
- Composition identique — Check whether the yellow tracked piece at pixel (22, 36) stops at pixel (22, 32). Compare the next position of the obstacle with the forecast. Compare the stop of the yellow tracked piece at pixel (22, 36) with the matching opening at pixel (30, 48).

**Observed · hérité conservé**

- Hérité — The moving piece stopped at the projected square.
- Composition identique — 242 pixels changed. The return supported the prediction after Up.

### AS66 L3 A25

Geste local 12 · Preuves 24, 22, 23, 18, 19 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — Two possible reactions of the obstacle were consistent with earlier observations. Both project the same stop for this command on a route of 5 commands.
- Passe 4 — 2 compatible hypotheses agree on the projected stop at pixel (54, 32). The projected route has 5 remaining commands. Left follows the projected route to reach the matching opening at pixel (30, 48).
- Passe 5 — 2 compatible hypotheses agree on the projected stop at pixel (54, 32). Left follows the route with 5 remaining commands toward the matching opening at pixel (30, 48).

**Check · proposé**

- Hérité — Check both the obstacle’s next position and whether the piece stops at the predicted square.
- Composition identique — Check whether the yellow tracked piece at pixel (22, 32) stops at pixel (54, 32). Compare the next position of the obstacle with the forecast. Compare the stop of the yellow tracked piece at pixel (22, 32) with the matching opening at pixel (30, 48).

**Observed · hérité conservé**

- Hérité — The moving piece stopped at the projected square.
- Composition identique — 242 pixels changed. The return supported the prediction after Left.

### AS66 L3 A26

Geste local 13 · Preuves 25, 24, 22, 18, 19 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — Two possible reactions of the obstacle were consistent with earlier observations. Both project the same stop for this command on a route of 4 commands.
- Passe 4 — 2 compatible hypotheses agree on the projected stop at pixel (54, 36). The projected route has 4 remaining commands. Up follows the projected route to reach the matching opening at pixel (30, 48).
- Passe 5 — 2 compatible hypotheses agree on the projected stop at pixel (54, 36). Up follows the route with 4 remaining commands toward the matching opening at pixel (30, 48).

**Check · proposé**

- Hérité — Check both the obstacle’s next position and whether the piece stops at the predicted square.
- Composition identique — Check whether the yellow tracked piece at pixel (54, 32) stops at pixel (54, 36). Compare the next position of the obstacle with the forecast. Compare the stop of the yellow tracked piece at pixel (54, 32) with the matching opening at pixel (30, 48).

**Observed · hérité conservé**

- Hérité — The moving piece stopped at the projected square.
- Composition identique — 226 pixels changed. The return supported the prediction after Up.

### AS66 L3 A27

Geste local 14 · Preuves 26, 22, 25, 18, 19 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — Two possible reactions of the obstacle were consistent with earlier observations. Both project the same stop for this command on a route of 3 commands.
- Passe 4 — 2 compatible hypotheses agree on the projected stop at pixel (54, 40). The projected route has 3 remaining commands. Up follows the projected route to reach the matching opening at pixel (30, 48).
- Passe 5 — 2 compatible hypotheses agree on the projected stop at pixel (54, 40). Up follows the route with 3 remaining commands toward the matching opening at pixel (30, 48).

**Check · proposé**

- Hérité — Check both the obstacle’s next position and whether the piece stops at the predicted square.
- Composition identique — Check whether the yellow tracked piece at pixel (54, 36) stops at pixel (54, 40). Compare the next position of the obstacle with the forecast. Compare the stop of the yellow tracked piece at pixel (54, 36) with the matching opening at pixel (30, 48).

**Observed · hérité conservé**

- Hérité — The moving piece stopped at the projected square.
- Composition identique — 144 pixels changed. The return supported the prediction after Up.

### AS66 L3 A28

Geste local 15 · Preuves 27, 22, 25, 18, 19 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — Two possible reactions of the obstacle were consistent with earlier observations. Both project the same stop for this command on a route of 2 commands.
- Passe 4 — 2 compatible hypotheses agree on the projected stop at pixel (30, 40). The projected route has 2 remaining commands. Left follows the projected route to reach the matching opening at pixel (30, 48).
- Passe 5 — 2 compatible hypotheses agree on the projected stop at pixel (30, 40). Left follows the route with 2 remaining commands toward the matching opening at pixel (30, 48).

**Check · proposé**

- Hérité — Check both the obstacle’s next position and whether the piece stops at the predicted square.
- Composition identique — Check whether the yellow tracked piece at pixel (54, 40) stops at pixel (30, 40). Compare the next position of the obstacle with the forecast. Compare the stop of the yellow tracked piece at pixel (54, 40) with the matching opening at pixel (30, 48).

**Observed · hérité conservé**

- Hérité — The moving piece stopped at the projected square.
- Composition identique — 242 pixels changed. The return supported the prediction after Left.

### AS66 L3 A29

Geste local 16 · Preuves 28, 27, 22, 18, 19 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — Two possible reactions of the obstacle were consistent with earlier observations. Both project the same stop for this command on a route of 1 command.
- Passe 4 — 2 compatible hypotheses agree on the projected stop at pixel (30, 48). The projected route has 1 remaining command. Up follows the projected route to reach the matching opening at pixel (30, 48).
- Passe 5 — 2 compatible hypotheses agree on the projected stop at pixel (30, 48). Up follows the route with 1 remaining command toward the matching opening at pixel (30, 48).

**Check · proposé**

- Hérité — Check both the obstacle’s next position and whether the piece stops at the predicted square.
- Composition identique — Check whether the yellow tracked piece at pixel (30, 40) stops at pixel (30, 48). Compare the next position of the obstacle with the forecast. Compare the stop of the yellow tracked piece at pixel (30, 40) with the matching opening at pixel (30, 48).

**Observed · hérité conservé**

- Hérité — The animation shows a moving piece overlap the opening during the slide. The game recorded another completed level.
- Composition identique — SIC completed level 3.

### AS66 L4 A30

Geste local 1 · Preuves 29 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — Matching edges mark 2 possible openings near (row 36, column 10), (row 44, column 22). SIC is checking which visible shape, if any, Up can move in this arrangement. This comparison has no recorded tests of Up or Down. The test order breaks the tie by putting Up first.
- Passe 4 — The paired border marks 2 candidate openings. The candidate openings include the opening at pixel (10, 36) and the opening at pixel (22, 44). The role of these openings remains unknown. Up tests the entry of a matching piece into a candidate opening. Up may identify the controlled piece. Check whether Up moves a visible shape in this arrangement. Up and Down have no recorded test in this comparison. The test order ranks Up first. This comparison has 3 other inputs to test.
- Passe 5 — The paired border marks 2 candidate openings. The candidate openings include pixel (10, 36) and pixel (22, 44). The role of these openings remains unknown. Up tests the entry of a matching piece into a candidate opening. Up may identify the controlled piece. Check whether Up moves a visible shape in this arrangement. Up and Down have no recorded test in this comparison. The test order ranks Up first to resolve the tie. This comparison has 3 other inputs to test.

**Check · hérité conservé**

- Hérité — Check whether a piece passes through an opening, stops in it, or stays outside.
- Composition identique — Check whether a matching piece crosses through a candidate opening or a matching piece stops in a candidate opening or a matching piece stays outside a candidate opening.

**Observed · hérité conservé**

- Hérité — 2 candidate openings kept their appearance on the settled board. The animation leaves it unclear whether a piece entered an opening.
- Composition identique — 120 pixels changed.

### AS66 L4 A33

Geste local 4 · Preuves 32, 29 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — Matching edges mark 2 possible openings near (row 36, column 10), (row 44, column 22). SIC is checking which visible shape, if any, Down can move in this arrangement. This comparison has no recorded tests of Down or Left. The test order breaks the tie by putting Down first.
- Passe 4 — The paired border marks 2 candidate openings. The candidate openings include the opening at pixel (10, 36) and the opening at pixel (22, 44). The role of these openings remains unknown. Down tests the entry of a matching piece into a candidate opening. Down may identify the controlled piece. Check whether Down moves a visible shape in this arrangement. Down and Left have no recorded test in this comparison. The test order ranks Down first. This comparison has 3 other inputs to test.
- Passe 5 — The paired border marks 2 candidate openings. The candidate openings include pixel (10, 36) and pixel (22, 44). The role of these openings remains unknown. Down tests the entry of a matching piece into a candidate opening. Down may identify the controlled piece. Check whether Down moves a visible shape in this arrangement. Down and Left have no recorded test in this comparison. The test order ranks Down first to resolve the tie. This comparison has 3 other inputs to test.

**Check · hérité conservé**

- Hérité — Check whether a piece passes through an opening, stops in it, or stays outside.
- Composition identique — Check whether a matching piece crosses through a candidate opening or a matching piece stops in a candidate opening or a matching piece stays outside a candidate opening.

**Observed · hérité conservé**

- Hérité — 2 candidate openings kept their appearance on the settled board. The settled board matches the arrangement immediately before the test. The animation leaves it unclear whether a piece entered an opening.
- Composition identique — The board did not change after Down.

### AS66 L4 A34

Geste local 5 · Preuves 33, 29 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — Matching edges mark 2 possible openings near (row 36, column 10), (row 44, column 22). SIC is checking which visible shape, if any, Left can move in this arrangement. This comparison has no recorded tests of Left or Right. The test order breaks the tie by putting Left first.
- Passe 4 — The paired border marks 2 candidate openings. The candidate openings include the opening at pixel (10, 36) and the opening at pixel (22, 44). The role of these openings remains unknown. Left tests the entry of a matching piece into a candidate opening. Left may identify the controlled piece. Check whether Left moves a visible shape in this arrangement. Left and Right have no recorded test in this comparison. The test order ranks Left first. This comparison has 2 other inputs to test. The earlier return repeated the known arrangement.
- Passe 5 — The paired border marks 2 candidate openings. The candidate openings include pixel (10, 36) and pixel (22, 44). The role of these openings remains unknown. Left tests the entry of a matching piece into a candidate opening. Left may identify the controlled piece. Check whether Left moves a visible shape in this arrangement. Left and Right have no recorded test in this comparison. The test order ranks Left first to resolve the tie. This comparison has 2 other inputs to test. The earlier return repeated the known arrangement.

**Check · hérité conservé**

- Hérité — Check whether a piece passes through an opening, stops in it, or stays outside.
- Composition identique — Check whether a matching piece crosses through a candidate opening or a matching piece stops in a candidate opening or a matching piece stays outside a candidate opening.

**Observed · hérité conservé**

- Hérité — 2 candidate openings kept their appearance on the settled board. The animation leaves it unclear whether a piece entered an opening.
- Composition identique — 106 pixels changed.

### AS66 L5 A62

Geste local 2 · Preuves 61 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — The test order puts Down first among the untried directions. SIC tests which matching piece, if any, moves and where it comes to rest.
- Passe 4 — Down has no recorded test. Down ranks first among 3 unmeasured directions with the order of the input. Down tests the movement of a matching piece to identify the controlled piece and the stop.
- Passe 5 — The test order ranks Down first among 3 untried directions. Test Down to identify the controlled piece and the stop.

**Check · hérité conservé**

- Hérité — Compare the matching pieces before and after the command to identify the one that moved and its stopping point.
- Passe 4 — Compare the matching pieces and the resting positions between the current board and the next return.
- Passe 5 — Check whether a matching piece moves. Compare the initial position and the resting position after Down.

**Observed · proposé**

- Hérité — A matching orange shape appears 2 pixels down from its previous position. Whether this command directly controls the shape remains open.
- Passe 4 — A pattern moved from pixel (15, 28) to pixel (15, 30).
- Passe 5 — The orange shape at pixel (17, 26) has a match at pixel (17, 28). The direct effect of Down remains unconfirmed.

### AS66 L5 A63

Geste local 3 · Preuves 62 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — The test order puts Left first among the untried directions. SIC tests which matching piece, if any, moves and where it comes to rest.
- Passe 4 — Left has no recorded test. Left ranks first among 2 unmeasured directions with the order of the input. Left tests the movement of a matching piece to identify the controlled piece and the stop.
- Passe 5 — The test order ranks Left first among 2 untried directions. Test Left to identify the controlled piece and the stop.

**Check · hérité conservé**

- Hérité — Compare the matching pieces before and after the command to identify the one that moved and its stopping point.
- Passe 4 — Compare the matching pieces and the resting positions between the current board and the next return.
- Passe 5 — Check whether a matching piece moves. Compare the initial position and the resting position after Left.

**Observed · proposé**

- Hérité — A matching orange shape appears 2 pixels down from its previous position. Whether this command directly controls the shape remains open.
- Passe 4 — 108 pixels changed.
- Passe 5 — The orange shape at pixel (17, 28) has a match at pixel (17, 30). The direct effect of Left remains unconfirmed.

### AS66 L5 A64

Geste local 4 · Preuves 63, 62 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — This available direction has not been tried. SIC tests which matching piece, if any, moves and where it comes to rest.
- Passe 4 — Right has no recorded test. Right ranks first among 1 unmeasured direction with the order of the input. Right tests the movement of a matching piece to identify the controlled piece and the stop.
- Passe 5 — The test order ranks Right first among 1 untried direction. Test Right to identify the controlled piece and the stop.

**Check · hérité conservé**

- Hérité — Compare the matching pieces before and after the command to identify the one that moved and its stopping point.
- Passe 4 — Compare the matching pieces and the resting positions between the current board and the next return.
- Passe 5 — Check whether a matching piece moves. Compare the initial position and the resting position after Right.

**Observed · proposé**

- Hérité — A matching green shape appears 37 pixels right from its previous position. Whether this command directly controls the shape remains open.
- Passe 4 — 104 pixels changed.
- Passe 5 — The green shape at pixel (14, 30) has a match at pixel (51, 30). The direct effect of Right remains unconfirmed.

### AS66 L6 A81

Geste local 2 · Preuves 80 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The test order puts Down first among the untried directions. SIC tests which matching piece, if any, moves and where it comes to rest.
- Passe 4 — Down has no recorded test. Down ranks first among 3 unmeasured directions with the order of the input. Down tests the movement of the magenta tracked piece at pixel (38, 27) to identify the controlled piece and the stop.
- Passe 5 — The test order ranks Down first among 3 untried directions. Test Down to identify the stop of the magenta tracked piece at pixel (38, 27).

**Check · proposé**

- Hérité — Compare the matching pieces before and after the command to identify the one that moved and its stopping point.
- Passe 4 — Compare the matching pieces and the resting positions between the current board and the next return.
- Passe 5 — Check whether the magenta tracked piece at pixel (38, 27) moves. Compare the initial position and the resting position after Down.

**Observed · hérité conservé**

- Hérité — SIC matched 4 shapes with 3 different shifts. The green shape at row 7, column 13 has a match 46 pixels down from that position. The magenta shape at row 26, column 37 has a match 9 pixels down from that position. Which shape responds directly to the command remains open. The rectangle SIC is tracking moves down between the two highlighted positions.
- Composition identique — 159 pixels changed.

### AS66 L6 A82

Geste local 3 · Preuves 81, 80 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The test order puts Left first among the untried directions. SIC tests which matching piece, if any, moves and where it comes to rest.
- Passe 4 — Left has no recorded test. Left ranks first among 2 unmeasured directions with the order of the input. Left tests the movement of the magenta tracked piece at pixel (38, 36) to identify the controlled piece and the stop.
- Passe 5 — The test order ranks Left first among 2 untried directions. Test Left to identify the stop of the magenta tracked piece at pixel (38, 36).

**Check · proposé**

- Hérité — Compare the matching pieces before and after the command to identify the one that moved and its stopping point.
- Passe 4 — Compare the matching pieces and the resting positions between the current board and the next return.
- Passe 5 — Check whether the magenta tracked piece at pixel (38, 36) moves. Compare the initial position and the resting position after Left.

**Observed · hérité conservé**

- Hérité — A matching magenta shape appears 3 pixels left from its previous position. 2 other matched shapes share a shift of 3 pixels right. Which shape responds directly to the command remains open. The rectangle SIC is tracking moves left between the two highlighted positions.
- Passe 4 — 167 pixels changed.
- Passe 5 — The magenta shape at pixel (38, 36) has a match at pixel (35, 36). The orange shape at pixel (23, 45) has a match at pixel (26, 45). The brown shape at pixel (26, 45) has a match at pixel (29, 45). The direct effect of Left remains unconfirmed.

### AS66 L6 A83

Geste local 4 · Preuves 82, 80, 81 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — This available direction has not been tried. SIC tests which matching piece, if any, moves and where it comes to rest.
- Passe 4 — Right has no recorded test. Right ranks first among 1 unmeasured direction with the order of the input. Right tests the movement of the magenta tracked piece at pixel (35, 36) to identify the controlled piece and the stop.
- Passe 5 — The test order ranks Right first among 1 untried direction. Test Right to identify the stop of the magenta tracked piece at pixel (35, 36).

**Check · proposé**

- Hérité — Compare the matching pieces before and after the command to identify the one that moved and its stopping point.
- Passe 4 — Compare the matching pieces and the resting positions between the current board and the next return.
- Passe 5 — Check whether the magenta tracked piece at pixel (35, 36) moves. Compare the initial position and the resting position after Right.

**Observed · hérité conservé**

- Hérité — A matching green shape appears 40 pixels right from its previous position. 3 other matched shapes share a shift of 3 pixels right. Which shape responds directly to the command remains open. The rectangle SIC is tracking moves right between the two highlighted positions.
- Composition identique — A pattern moved from pixel (28, 41) to pixel (31, 41).

### AS66 L6 A91

Geste local 12 · Preuves 90, 84, 85, 86, 87, 88, 89 · Contrôle natif contredit.

**Why · hérité conservé**

- Hérité — Using the measured slide, SIC found a way to contact the opening at row 10, column 4 in 2 commands. The route tests whether contact during a slide is sufficient to advance.
- Composition identique — The model predicts a blue piece at row 4, column 10, but the center of this cell shows purple. The model predicts the movement of the modeled obstacle before the slide. Left begins the projected route to touch the opening at row 10, column 4 in 2 commands. Check whether the contact can advance the level.

**Check · proposé**

- Hérité — On this command, check whether the piece at row 4, column 10 stops at row 4, column 4 and the obstacle is centered at row 13, column 5, heading right.
- Composition identique — Compare the center of the cell at row 4, column 10 with the expected color. Check whether the blue piece stops at row 4, column 4. Check whether the obstacle has its center at row 13, column 5 and a rightward heading.

**Observed · proposé**

- Hérité — The return differs from the predicted resting positions or obstacle phase. SIC ended this route to reassess the board.
- Composition identique — The center of the cell at row 4, column 10 did not match blue before Left. The center of the cell at row 4, column 4 did not match blue after Left. The board contradicted the prediction, so SIC ended this route.

### AS66 L6 A95

Geste local 16 · Preuves 94, 92, 87, 93 · Contrôle natif contredit.

**Why · hérité conservé**

- Hérité — Using the measured slide, SIC found a way to contact the opening at row 10, column 4 in 6 commands. The route tests whether contact during a slide is sufficient to advance.
- Composition identique — The model predicts a magenta piece at row 10, column 9, but the center of this cell shows purple. The model predicts the movement of the modeled obstacle before the slide. Left begins the projected route to touch the opening at row 10, column 4 in 6 commands. Check whether the contact can advance the level.

**Check · proposé**

- Hérité — On this command, check whether the piece at row 10, column 9 stops at row 10, column 8 and the obstacle is centered at row 13, column 5, heading right.
- Composition identique — Compare the center of the cell at row 10, column 9 with the expected color. Check whether the magenta piece stops at row 10, column 8. Check whether the obstacle has its center at row 13, column 5 and a rightward heading.

**Observed · proposé**

- Hérité — The return differs from the predicted resting positions or obstacle phase. SIC ended this route to reassess the board.
- Composition identique — The center of the cell at row 10, column 9 did not match magenta before Left. The center of the cell at row 10, column 8 did not match magenta after Left. The board contradicted the prediction, so SIC ended this route.

### AS66 L6 A99

Geste local 20 · Preuves 98, 95, 87, 96, 97 · Contrôle natif contredit.

**Why · hérité conservé**

- Hérité — Using the measured slide, SIC found a way to contact the opening at row 10, column 4 in 9 commands. The route tests whether contact during a slide is sufficient to advance.
- Composition identique — The model predicts the movement of the obstacle at row 13, column 3 before the slide. Right begins the projected route to touch the opening at row 10, column 4 in 9 commands. Check whether the contact can advance the level.

**Check · proposé**

- Hérité — On this command, check whether the piece at row 7, column 11 stops at row 7, column 13 and the obstacle is centered at row 13, column 2, heading left.
- Composition identique — Check whether the magenta piece at row 7, column 11 stops at row 7, column 13. Check whether the obstacle has its center at row 13, column 2 and a leftward heading.

**Observed · proposé**

- Hérité — The return differs from the predicted resting positions or obstacle phase. SIC ended this route to reassess the board.
- Composition identique — The magenta square at row 7, column 11 matched the prediction before Right. The center of the cell at row 7, column 13 did not match magenta after Right. The obstacle had its center at row 13, column 2 and a leftward heading. The board contradicted the prediction, so SIC ended this route.

### AS66 L6 A103

Geste local 24 · Preuves 102, 87, 95, 99, 100, 101 · Contrôle natif contredit.

**Why · hérité conservé**

- Hérité — Using the measured slide, SIC found a way to contact the opening at row 10, column 4 in 9 commands. The route tests whether contact during a slide is sufficient to advance.
- Composition identique — The model predicts the movement of the obstacle at row 13, column 5 before the slide. Down begins the projected route to touch the opening at row 10, column 4 in 9 commands. Check whether the contact can advance the level.

**Check · proposé**

- Hérité — On this command, check whether the piece at row 10, column 2 stops at row 15, column 2 and the obstacle is centered at row 13, column 6, heading right.
- Composition identique — Check whether the magenta piece at row 10, column 2 stops at row 15, column 2. Check whether the obstacle has its center at row 13, column 6 and a rightward heading.

**Observed · proposé**

- Hérité — The return differs from the predicted resting positions or obstacle phase. SIC ended this route to reassess the board.
- Composition identique — The magenta square at row 10, column 2 matched the prediction before Down. The center of the cell at row 15, column 2 did not match magenta after Down. The obstacle had its center at row 13, column 6 and a rightward heading. The board contradicted the prediction, so SIC ended this route.

### AS66 L6 A110

Geste local 31 · Preuves 109, 99, 103, 104, 105, 106, 107 · Contrôle natif contredit.

**Why · hérité conservé**

- Hérité — Using the measured slide, SIC found a way to contact the opening at row 10, column 4 in 4 commands. The route tests whether contact during a slide is sufficient to advance.
- Composition identique — The model predicts a magenta piece at row 14, column 8, but the center of this cell shows purple. The model predicts the turn of the modeled obstacle before the slide. Right begins the projected route to touch the opening at row 10, column 4 in 4 commands. Check whether the contact can advance the level.

**Check · proposé**

- Hérité — On this command, check whether the piece at row 14, column 8 stops at row 14, column 10 and the obstacle is centered at row 13, column 3, heading right.
- Composition identique — Compare the center of the cell at row 14, column 8 with the expected color. Check whether the magenta piece stops at row 14, column 10. Check whether the obstacle has its center at row 13, column 3 and a rightward heading.

**Observed · proposé**

- Hérité — The return differs from the predicted resting positions or obstacle phase. SIC ended this route to reassess the board.
- Composition identique — The center of the cell at row 14, column 8 did not match magenta before Right. The center of the cell at row 14, column 10 did not match magenta after Right. The board contradicted the prediction, so SIC ended this route.

### AS66 L7 A126

Geste local 10 · Preuves 125 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — The two pieces at column 39, row 23 and column 47, row 39 have the same appearance. The last tested direction, Up, moved 0 of the two pieces. SIC tests the remaining directions in order (Down, Left, Right) to see how each moves the pair.
- Composition identique — The first piece at pixel (39, 23) and the second piece at pixel (47, 39) share the same appearance. Down lacks a recorded comparison. Down ranks first in the order of Down, Left, and Right. Test Down to measure the displacement of the first piece at pixel (39, 23) and the second piece at pixel (47, 39) to predict the meeting.

**Check · hérité conservé**

- Hérité — Check whether each piece moves, how far it moves and whether it follows the other in the same direction.
- Composition identique — Check whether the first piece at pixel (39, 23) moves. Check whether the second piece at pixel (47, 39) moves. Measure the displacement of the first piece at pixel (39, 23) and the second piece at pixel (47, 39). Compare the direction of the first piece at pixel (39, 23) with the direction of the second piece at pixel (47, 39).

**Observed · proposé**

- Hérité — The return did not give a unique correspondence for both pieces.
- Composition identique — The piece at pixel (47, 39) stayed in place. The other piece moved from pixel (39, 23) to pixel (39, 15).

### AS66 L7 A127

Geste local 11 · Preuves 126, 119, 120, 121, 122, 123, 124 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The projected route crosses between opposite edges to approach the matching opening at row 8, column 11. The next animation can test that crossing.
- Composition identique — The model predicts a blue piece at row 4, column 9, but the center of this cell shows purple. Down tests the passage between the opposite edges. Down begins the projected route to touch the opening at row 8, column 11 in 3 commands. Check whether the contact can advance the level.

**Check · proposé**

- Hérité — On this command, check whether the piece at row 4, column 9 stops at row 2, column 9.
- Composition identique — Compare the center of the cell at row 4, column 9 with the expected color. Check whether the animation shows the crossing of the border. Check whether the center of the cell at row 2, column 9 changes during the animation. Check whether the blue piece stops at row 2, column 9.

**Observed · proposé**

- Hérité — The settled board confirms that the piece at row 4, column 9 stops at row 2, column 9. The crossing itself remains unverified in the returned frames.
- Composition identique — The center of the cell at row 4, column 9 did not match blue before Down. The center of the cell at row 2, column 9 showed the expected color before Down. It remained unchanged during the animation. The crossing of the border remained unconfirmed.

### AS66 L8 A138

Geste local 9 · Preuves 137, 134, 135, 136, 129, 131, 132 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — Two matching edges mark a possible opening near row 42, column 44. SIC is checking which visible shape, if any, Down can move in this arrangement. This comparison has counted the same number of tests for Down and Left (2 each). The test order breaks the tie by putting Down first.
- Passe 4 — The paired border marks 1 candidate opening. The candidate openings include the opening at pixel (44, 42). The role of these openings remains unknown. Down tests the entry of the yellow tracked piece at pixel (20, 38) into the candidate opening at pixel (44, 42). The effect of Down is unknown in this arrangement. 2 tests equal 2 tests. The test order ranks Down first. The earlier return repeated the known arrangement.
- Passe 5 — The paired border marks 1 candidate opening. The candidate openings include pixel (44, 42). The role of these openings remains unknown. Down tests the entry of the yellow tracked piece at pixel (20, 38) into the candidate opening at pixel (44, 42). The effect of Down is unknown in this arrangement. 2 tests equal 2 tests. The test order ranks Down first. The earlier return repeated the known arrangement.

**Check · hérité conservé**

- Hérité — Check whether a piece passes through an opening, stops in it, or stays outside.
- Composition identique — Check whether the yellow tracked piece at pixel (20, 38) crosses through the candidate opening at pixel (44, 42) or the yellow tracked piece at pixel (20, 38) stops in the candidate opening at pixel (44, 42) or the yellow tracked piece at pixel (20, 38) stays outside the candidate opening at pixel (44, 42).

**Observed · hérité conservé**

- Hérité — SIC matched 2 shapes with 2 different shifts. The orange shape at row 24, column 30 has a match 2 pixels right and 2 pixels up from that position. The orange shape at row 34, column 22 has a match 2 pixels right and 2 pixels down from that position. Which shape responds directly to the command remains open. One candidate opening kept its appearance on the settled board. The animation leaves it unclear whether a piece entered an opening.
- Composition identique — 122 pixels changed.

### AS66 L9 A147

Geste local 1 · Preuves 146 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — This command keeps both pieces in place while the obstacle advances or turns. The projected route reaches the two openings at row 4, column 4 and row 12, column 12 in 15 commands, including this one.
- Composition identique — Both pieces should stay in place while the obstacle at row 15, column 5 should move to row 15, column 6. The projected route predicts the next placement at row 4, column 4 in 7 commands. Left begins the projected route to fill the opening at row 4, column 4 and the opening at row 12, column 12 together in 15 commands.

**Check · proposé**

- Hérité — On this command, check whether the piece at row 11, column 4 stays there and the piece at row 15, column 12 stays there and the obstacle is centered at row 15, column 6, heading right.
- Composition identique — Check whether the yellow piece at row 11, column 4 stays in place. Check whether the cyan piece at row 15, column 12 stays in place. Check whether the obstacle has its center at row 15, column 6 and a rightward heading.

**Observed · proposé**

- Hérité — The settled board confirms that the piece at row 11, column 4 stays there and the piece at row 15, column 12 stays there and the obstacle is centered at row 15, column 6, heading right.
- Composition identique — The yellow square at row 11, column 4 matched the prediction. The cyan square at row 15, column 12 matched the prediction. The obstacle had its center at row 15, column 6 and a rightward heading.

### AS66 L9 A153

Geste local 7 · Preuves 152, 147, 148, 149, 150, 151 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The projected route crosses between opposite edges to bring both pieces to their openings at row 4, column 4 and row 12, column 12 together. The next animation can test that crossing.
- Composition identique — The model predicts the movement of the obstacle at row 15, column 7 before the slide. Down tests the passage between the opposite edges. The projected route predicts the next placement at row 4, column 4 in 1 command. Down begins the projected route to fill the opening at row 4, column 4 and the opening at row 12, column 12 together in 9 commands.

**Check · proposé**

- Hérité — On this command, check whether the piece at row 8, column 4 stops at row 4, column 4 and the piece at row 15, column 12 stays there and the obstacle is centered at row 15, column 6, heading left.
- Composition identique — Check whether the animation shows the crossing of the border. Check whether the blue piece at row 8, column 4 stops at row 4, column 4. Check whether the cyan piece at row 15, column 12 stays in place. Check whether the obstacle has its center at row 15, column 6 and a leftward heading.

**Observed · proposé**

- Hérité — The animation shows the piece at one edge (row 17, column 4) and then at the opposite edge (row 1, column 4). The settled board confirms that the piece at row 8, column 4 stops at row 4, column 4 and the piece at row 15, column 12 stays there and the obstacle is centered at row 15, column 6, heading left.
- Composition identique — The blue square at row 8, column 4 disappeared. A blue square appeared at row 4, column 4. The blue piece at row 8, column 4 moved from the edge at row 17, column 4 to the opposite edge at row 1, column 4. The cyan square at row 15, column 12 matched the prediction. The crossing of the cyan piece at row 15, column 12 remained unconfirmed. The obstacle had its center at row 15, column 6 and a leftward heading.

## SS02

### SS02 L1 A1

Geste local 1 · Preuves 0 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — SIC is checking which visible shape, if any, Up can move in this arrangement. This comparison has no recorded tests of Up or Down. The test order breaks the tie by putting Up first.
- Passe 4 — Check whether Up moves a visible shape in this arrangement. Up and Down have no recorded test in this comparison. The test order ranks Up first. This comparison has 3 other inputs to test.
- Passe 5 — Check whether Up moves a visible shape in this arrangement. Up and Down have no recorded test in this comparison. The test order ranks Up first to resolve the tie. This comparison has 3 other inputs to test.

**Check · hérité conservé**

- Hérité — Compare the positions of visible shapes. Check whether the input moves a shape, changes its appearance, or changes the available commands.
- Composition identique — Check whether Up changes the board. Compare the animation with the settled board. Check whether the available commands change.

**Observed · hérité conservé**

- Hérité — A patch of 10 connected pixels changed between row 27, column 15 and row 32, column 17.
- Composition identique — 10 pixels changed.

### SS02 L1 A2

Geste local 2 · Preuves 1 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — SIC is checking which visible shape, if any, Left can move in this arrangement. This comparison has no recorded tests of Left or Right. The test order breaks the tie by putting Left first.
- Passe 4 — Check whether Left moves a visible shape in this arrangement. Left and Right have no recorded test in this comparison. The test order ranks Left first. This comparison has 3 other inputs to test.
- Passe 5 — Check whether Left moves a visible shape in this arrangement. Left and Right have no recorded test in this comparison. The test order ranks Left first to resolve the tie. This comparison has 3 other inputs to test.

**Check · hérité conservé**

- Hérité — Compare the positions of visible shapes. Check whether the input moves a shape, changes its appearance, or changes the available commands.
- Composition identique — Check whether Left changes the board. Compare the animation with the settled board. Check whether the available commands change.

**Observed · hérité conservé**

- Hérité — A patch of 10 connected pixels changed between row 27, column 12 and row 29, column 17.
- Composition identique — 10 pixels changed.

### SS02 L1 A6

Geste local 6 · Preuves 1, 2, 3, 4, 5 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A repeated object at row 10, column 7 can be reached using measured moves. SIC approaches the position beside it where a departure can test whether it follows.
- Composition identique — The board has 3 matching objects. The controlled piece must reach pixel (18, 30) to check whether the object at pixel (21, 30) follows the controlled piece.

**Check · proposé**

- Hérité — Check where the controlled piece lands while the object keeps its position.
- Composition identique — The controlled piece should reach pixel (15, 30). Check whether the object at pixel (21, 30) stays in place.

**Observed · proposé**

- Hérité — A patch of 10 connected pixels changed between row 30, column 15 and row 35, column 17.
- Composition identique — The controlled piece moved from pixel (15, 33) to pixel (15, 30). The pattern at pixel (21, 30) stayed in place.

### SS02 L1 A7

Geste local 7 · Preuves 1, 2, 3, 4, 5, 6 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A repeated object at row 10, column 7 can be reached using measured moves. SIC approaches the position beside it where a departure can test whether it follows.
- Composition identique — The board has 3 matching objects. The controlled piece must reach pixel (18, 30) to check whether the object at pixel (21, 30) follows the controlled piece.

**Check · proposé**

- Hérité — Check where the controlled piece lands while the object keeps its position.
- Composition identique — The controlled piece should reach pixel (18, 30). Check whether the object at pixel (21, 30) stays in place.

**Observed · proposé**

- Hérité — A patch of 10 connected pixels changed between row 30, column 15 and row 32, column 20.
- Composition identique — The controlled piece moved from pixel (15, 30) to pixel (18, 30). The pattern at pixel (21, 30) stayed in place.

### SS02 L1 A8

Geste local 8 · Preuves 2, 3, 4, 5, 6, 7 · Contrôle natif contredit.

**Why · proposé**

- Hérité — Moving away creates a vacant square beside the object at row 10, column 7. SIC tests whether the object follows into that square.
- Composition identique — The board has 3 matching objects. The controlled piece can leave pixel (18, 30) to check whether the object at pixel (21, 30) follows the controlled piece into pixel (18, 30).

**Check · proposé**

- Hérité — Compare the object’s position with the square the controlled piece leaves.
- Composition identique — The controlled piece should reach pixel (15, 30). Check whether the object at pixel (21, 30) moves into pixel (18, 30).

**Observed · proposé**

- Hérité — A patch of 10 connected pixels changed between row 30, column 15 and row 32, column 20.
- Composition identique — The controlled piece moved from pixel (18, 30) to pixel (15, 30). The pattern at pixel (21, 30) stayed in place and the object did not follow into pixel (18, 30).

### SS02 L1 A9

Geste local 9 · Preuves 3, 4, 5, 6, 7, 8, 1, 2 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — SIC chooses row 10, column 7 as the next place to test. Its travel cost is 10 points. The nearest mark is 10 cells away, at four points per cell. The total is 50, compared with 52 at row 9, column 6, the next-ranked candidate.
- Passe 4 — The selected route costs 10 points. The nearest mark is 10 cells from pixel (21, 30). Each cell adds 4 points. 50 points are less than 52 points so the landing at pixel (21, 30) ranks first before pixel (18, 27).
- Passe 5 — Approach the contact at pixel (21, 30) before the contact at pixel (18, 27). The selected route costs 10 points. The nearest mark is 10 cells away. Each cell adds 4 points. The total score is 50 points against 52 points.

**Check · proposé**

- Hérité — Check where the controlled piece lands and what changes on the board.
- Composition identique — The controlled piece should reach pixel (18, 30). Check whether the pattern at pixel (21, 30) changes.

**Observed · proposé**

- Hérité — The controlled piece moved from row 10, column 5 to row 10, column 6. The planned destination is at row 10, column 7.
- Composition identique — The controlled piece moved from pixel (15, 30) to pixel (18, 30). The projected target is at pixel (21, 30).

### SS02 L1 A10

Geste local 10 · Preuves 4, 5, 6, 7, 8, 9, 1, 3, 2 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — SIC chooses row 10, column 7 as the next place to test. Its travel cost is 6 points. The nearest mark is 10 cells away, at four points per cell. The total is 46, compared with 50 at row 9, column 6, the next-ranked candidate.
- Passe 4 — The selected route costs 6 points. The nearest mark is 10 cells from pixel (21, 30). Each cell adds 4 points. 46 points are less than 50 points so the landing at pixel (21, 30) ranks first before pixel (18, 27).
- Passe 5 — Test the contact at pixel (21, 30) before the contact at pixel (18, 27). The selected route costs 6 points. The nearest mark is 10 cells away. Each cell adds 4 points. The total score is 46 points against 50 points.

**Check · proposé**

- Hérité — Check where the controlled piece lands and what changes on the board.
- Composition identique — The controlled piece should reach pixel (21, 30). Check whether the pattern at pixel (21, 30) changes.

**Observed · hérité conservé**

- Hérité — The controlled piece moved from row 10, column 6 to row 10, column 7. It reached the planned test square.
- Composition identique — The controlled piece moved from pixel (18, 30) to pixel (21, 30). The controlled piece reached the target at pixel (21, 30).

### SS02 L1 A11

Geste local 11 · Preuves 5, 6, 7, 8, 9, 10, 1, 3, 2, 4 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — SIC chooses row 10, column 9 as the next place to test. Its travel cost is 4 points. The nearest mark is 8 cells away, at four points per cell. The total is 36, compared with 38 at row 10, column 8, the next-ranked candidate.
- Passe 4 — The selected route costs 4 points. The nearest mark is 8 cells from pixel (27, 30). Each cell adds 4 points. 36 points are less than 38 points so the landing at pixel (27, 30) ranks first before pixel (24, 30).
- Passe 5 — Approach the contact at pixel (27, 30) before the contact at pixel (24, 30). The selected route costs 4 points. The nearest mark is 8 cells away. Each cell adds 4 points. The total score is 36 points against 38 points.

**Check · proposé**

- Hérité — Check where the controlled piece lands and what changes on the board.
- Composition identique — The controlled piece should reach pixel (24, 30). Check whether the pattern at pixel (27, 30) changes.

**Observed · proposé**

- Hérité — The controlled piece moved from row 10, column 7 to row 10, column 8. The planned destination is at row 10, column 9.
- Composition identique — The controlled piece moved from pixel (21, 30) to pixel (24, 30). The projected target is at pixel (27, 30).

### SS02 L1 A12

Geste local 12 · Preuves 6, 7, 8, 9, 10, 11, 1, 3, 2, 4 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — SIC chooses row 10, column 9 as the next place to test. Its travel cost is 2 points. The nearest mark is 8 cells away, at four points per cell. The total is 34, compared with 36 at row 10, column 10, the next-ranked candidate.
- Passe 4 — The selected route costs 2 points. The nearest mark is 8 cells from pixel (27, 30). Each cell adds 4 points. 34 points are less than 36 points so the landing at pixel (27, 30) ranks first before pixel (30, 30).
- Passe 5 — Test the contact at pixel (27, 30) before the contact at pixel (30, 30). The selected route costs 2 points. The nearest mark is 8 cells away. Each cell adds 4 points. The total score is 34 points against 36 points.

**Check · proposé**

- Hérité — Check where the controlled piece lands and what changes on the board.
- Composition identique — The controlled piece should reach pixel (27, 30). Check whether the pattern at pixel (27, 30) changes.

**Observed · hérité conservé**

- Hérité — The controlled piece moved from row 10, column 8 to row 10, column 9. It reached the planned test square.
- Composition identique — The controlled piece moved from pixel (24, 30) to pixel (27, 30). The controlled piece reached the target at pixel (27, 30).

### SS02 L1 A13

Geste local 13 · Preuves 12, 10, 11, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — The measured push repositions the piece from row 10, column 10 to row 10, column 11 for a later placement on the marks.
- Passe 4 — Push the piece at pixel (30, 30) to pixel (33, 30). The next push requires the piece at pixel (33, 30).
- Passe 5 — Push the piece at pixel (30, 30) to pixel (33, 30). The next push would move the same piece to pixel (36, 30).

**Check · proposé**

- Hérité — The controlled piece should reach row 10, column 10. 0 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (30, 30). Check whether the piece at pixel (30, 30) reaches pixel (33, 30) and the movable pieces occupy 0 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 10, column 10. A movable piece left row 10, column 10 and appeared at row 10, column 11. Movable pieces occupy 0 of 2 marked squares.
- Composition identique — The controlled piece moved from pixel (27, 30) to pixel (30, 30). A movable piece moved from pixel (30, 30) to pixel (33, 30). The movable pieces occupied 0 of 2 marks.

### SS02 L1 A14

Geste local 14 · Preuves 12, 10, 11, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — The measured push repositions the piece from row 10, column 11 to row 10, column 12 for a later placement on the marks.
- Passe 4 — The return of action 13 supported the prediction. Push the piece at pixel (33, 30) to pixel (36, 30). The next push requires the piece at pixel (36, 30).
- Passe 5 — The return of action 13 supported the prediction. Push the piece at pixel (33, 30) to pixel (36, 30). The next push would move the same piece to pixel (36, 33).

**Check · proposé**

- Hérité — The controlled piece should reach row 10, column 11. 0 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (33, 30). Check whether the piece at pixel (33, 30) reaches pixel (36, 30) and the movable pieces occupy 0 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 10, column 11. A movable piece left row 10, column 11 and appeared at row 10, column 12. Movable pieces occupy 0 of 2 marked squares.
- Composition identique — The controlled piece moved from pixel (30, 30) to pixel (33, 30). A movable piece moved from pixel (33, 30) to pixel (36, 30). The movable pieces occupied 0 of 2 marks.

### SS02 L1 A15

Geste local 15 · Preuves 14, 10, 11, 12, 13, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — This walk prepares the next push from row 10, column 13 to move the piece at row 9, column 13.
- Composition identique — Reach pixel (39, 30) to push the piece at pixel (39, 27). The landing at pixel (39, 24) must remain empty.

**Check · proposé**

- Hérité — The controlled piece should reach row 11, column 11. 0 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (33, 33). Check whether the movable pieces occupy 0 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 11, column 11. The movable pieces stayed in place. Movable pieces occupy 0 of 2 marked squares.
- Composition identique — The controlled piece moved from pixel (33, 30) to pixel (33, 33). The movable pieces stayed in place. The movable pieces occupied 0 of 2 marks.

### SS02 L1 A16

Geste local 16 · Preuves 14, 10, 11, 12, 13, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — This walk prepares the next push from row 10, column 13 to move the piece at row 9, column 13.
- Composition identique — The return of action 15 supported the prediction. Reach pixel (39, 30) to push the piece at pixel (39, 27). The landing at pixel (39, 24) must remain empty.

**Check · proposé**

- Hérité — The controlled piece should reach row 11, column 12. 0 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (36, 33). Check whether the movable pieces occupy 0 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 11, column 12. The movable pieces stayed in place. Movable pieces occupy 0 of 2 marked squares.
- Composition identique — The controlled piece moved from pixel (33, 33) to pixel (36, 33). The movable pieces stayed in place. The movable pieces occupied 0 of 2 marks.

### SS02 L1 A17

Geste local 17 · Preuves 14, 10, 11, 12, 13, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — This walk prepares the next push from row 10, column 13 to move the piece at row 9, column 13.
- Composition identique — The return of action 16 supported the prediction. Reach pixel (39, 30) to push the piece at pixel (39, 27). The landing at pixel (39, 24) must remain empty.

**Check · proposé**

- Hérité — The controlled piece should reach row 11, column 13. 0 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (39, 33). Check whether the movable pieces occupy 0 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 11, column 13. The movable pieces stayed in place. Movable pieces occupy 0 of 2 marked squares.
- Composition identique — The controlled piece moved from pixel (36, 33) to pixel (39, 33). The movable pieces stayed in place. The movable pieces occupied 0 of 2 marks.

### SS02 L1 A18

Geste local 18 · Preuves 14, 10, 11, 12, 13, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — This walk prepares the next push from row 10, column 13 to move the piece at row 9, column 13.
- Composition identique — The return of action 17 supported the prediction. Reach pixel (39, 30) to push the piece at pixel (39, 27). The landing at pixel (39, 24) must remain empty.

**Check · proposé**

- Hérité — The controlled piece should reach row 10, column 13. 0 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (39, 30). Check whether the movable pieces occupy 0 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 10, column 13. The movable pieces stayed in place. Movable pieces occupy 0 of 2 marked squares.
- Composition identique — The controlled piece moved from pixel (39, 33) to pixel (39, 30). The movable pieces stayed in place. The movable pieces occupied 0 of 2 marks.

### SS02 L1 A19

Geste local 19 · Preuves 14, 10, 11, 12, 13, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — The measured push repositions the piece from row 9, column 13 to row 8, column 13 for a later placement on the marks.
- Passe 4 — The return of action 18 supported the prediction. Push the piece at pixel (39, 27) to pixel (39, 24). The next push requires the piece at pixel (39, 24).
- Passe 5 — The return of action 18 supported the prediction. Push the piece at pixel (39, 27) to pixel (39, 24). The next push would move the same piece to pixel (39, 21).

**Check · proposé**

- Hérité — The controlled piece should reach row 9, column 13. 0 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (39, 27). Check whether the piece at pixel (39, 27) reaches pixel (39, 24) and the movable pieces occupy 0 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 9, column 13. A movable piece left row 9, column 13 and appeared at row 8, column 13. Movable pieces occupy 0 of 2 marked squares.
- Composition identique — The controlled piece moved from pixel (39, 30) to pixel (39, 27). A movable piece moved from pixel (39, 27) to pixel (39, 24). The movable pieces occupied 0 of 2 marks.

### SS02 L1 A20

Geste local 20 · Preuves 10, 11, 12, 13, 14, 19, 1, 3, 2, 4 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The placement plan uses the measured push effect to cover all 2 visible controls.
- Passe 4 — The current arrangement has 0 of 2 held marks. The measured push can change the occupancy without the stationary actor. The search found the simultaneous placement of 2 pieces within 25 commands.
- Passe 5 — Push the piece at pixel (39, 24) to pixel (39, 21). The movable pieces should occupy 0 of 2 marks after this push. The plan uses 25 commands to cover both marks and reach the exit at pixel (51, 30).

**Check · proposé**

- Hérité — Check where the controlled piece and the other pieces end up and which controls are now held.
- Composition identique — The controlled piece should reach pixel (39, 24). Check whether the piece at pixel (39, 24) reaches pixel (39, 21) and the movable pieces occupy 0 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 8, column 13. A movable piece left row 8, column 13 and appeared at row 7, column 13. Movable pieces occupy 0 of 2 marked squares.
- Composition identique — The controlled piece moved from pixel (39, 27) to pixel (39, 24). A movable piece moved from pixel (39, 24) to pixel (39, 21). The movable pieces occupied 0 of 2 marks.

### SS02 L1 A21

Geste local 21 · Preuves 20, 11, 12, 13, 14, 19, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — This walk prepares the next push from row 7, column 12 to move the piece at row 7, column 13.
- Composition identique — Reach pixel (36, 21) to push the piece at pixel (39, 21). The landing at pixel (42, 21) must remain empty.

**Check · proposé**

- Hérité — The controlled piece should reach row 8, column 12. 0 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (36, 24). Check whether the movable pieces occupy 0 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 8, column 12. The movable pieces stayed in place. Movable pieces occupy 0 of 2 marked squares.
- Composition identique — The controlled piece moved from pixel (39, 24) to pixel (36, 24). The movable pieces stayed in place. The movable pieces occupied 0 of 2 marks.

### SS02 L1 A22

Geste local 22 · Preuves 20, 11, 12, 13, 14, 19, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — This walk prepares the next push from row 7, column 12 to move the piece at row 7, column 13.
- Composition identique — The return of action 21 supported the prediction. Reach pixel (36, 21) to push the piece at pixel (39, 21). The landing at pixel (42, 21) must remain empty.

**Check · proposé**

- Hérité — The controlled piece should reach row 7, column 12. 0 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (36, 21). Check whether the movable pieces occupy 0 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 7, column 12. The movable pieces stayed in place. Movable pieces occupy 0 of 2 marked squares.
- Composition identique — The controlled piece moved from pixel (36, 24) to pixel (36, 21). The movable pieces stayed in place. The movable pieces occupied 0 of 2 marks.

### SS02 L1 A23

Geste local 23 · Preuves 20, 11, 12, 13, 14, 19, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — This push places a piece on the control at row 7, column 14. It can hold the control when the moving piece leaves.
- Passe 4 — The return of action 22 supported the prediction. Push the piece at pixel (39, 21) to pixel (42, 21) so the movable piece can hold the mark at pixel (42, 21) after the departure of the controlled piece.
- Passe 5 — The return of action 22 supported the prediction. Push the piece at pixel (39, 21) onto the mark at pixel (42, 21) so this piece can hold the mark while the controlled piece moves away.

**Check · proposé**

- Hérité — The controlled piece should reach row 7, column 13. 1 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (39, 21). Check whether the piece at pixel (39, 21) reaches pixel (42, 21) and the movable pieces occupy 1 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 7, column 13. A movable piece left row 7, column 13 and appeared at row 7, column 14. Movable pieces occupy 1 of 2 marked squares at row 7, column 14.
- Composition identique — The controlled piece moved from pixel (36, 21) to pixel (39, 21). A movable piece moved from pixel (39, 21) to pixel (42, 21). The movable pieces occupied 1 of 2 marks at pixel (42, 21).

### SS02 L1 A24

Geste local 24 · Preuves 23, 12, 13, 14, 19, 20, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — This walk prepares the next push from row 9, column 12 to move the piece at row 10, column 12.
- Composition identique — Reach pixel (36, 27) to push the piece at pixel (36, 30). The landing at pixel (36, 33) must remain empty.

**Check · proposé**

- Hérité — The controlled piece should reach row 8, column 13. 1 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (39, 24). Check whether the movable pieces occupy 1 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 8, column 13. The movable pieces stayed in place. Movable pieces occupy 1 of 2 marked squares at row 7, column 14.
- Composition identique — The controlled piece moved from pixel (39, 21) to pixel (39, 24). The movable pieces stayed in place. The movable pieces occupied 1 of 2 marks at pixel (42, 21).

### SS02 L1 A25

Geste local 25 · Preuves 23, 12, 13, 14, 19, 20, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — This walk prepares the next push from row 9, column 12 to move the piece at row 10, column 12.
- Composition identique — The return of action 24 supported the prediction. Reach pixel (36, 27) to push the piece at pixel (36, 30). The landing at pixel (36, 33) must remain empty.

**Check · proposé**

- Hérité — The controlled piece should reach row 9, column 13. 1 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (39, 27). Check whether the movable pieces occupy 1 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 9, column 13. The movable pieces stayed in place. Movable pieces occupy 1 of 2 marked squares at row 7, column 14.
- Composition identique — The controlled piece moved from pixel (39, 24) to pixel (39, 27). The movable pieces stayed in place. The movable pieces occupied 1 of 2 marks at pixel (42, 21).

### SS02 L1 A26

Geste local 26 · Preuves 23, 12, 13, 14, 19, 20, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — This walk prepares the next push from row 9, column 12 to move the piece at row 10, column 12.
- Composition identique — The return of action 25 supported the prediction. Reach pixel (36, 27) to push the piece at pixel (36, 30). The landing at pixel (36, 33) must remain empty.

**Check · proposé**

- Hérité — The controlled piece should reach row 9, column 12. 1 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (36, 27). Check whether the movable pieces occupy 1 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 9, column 12. The movable pieces stayed in place. Movable pieces occupy 1 of 2 marked squares at row 7, column 14.
- Composition identique — The controlled piece moved from pixel (39, 27) to pixel (36, 27). The movable pieces stayed in place. The movable pieces occupied 1 of 2 marks at pixel (42, 21).

### SS02 L1 A27

Geste local 27 · Preuves 23, 12, 13, 14, 19, 20, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — The measured push repositions the piece from row 10, column 12 to row 11, column 12 for a later placement on the marks.
- Passe 4 — The return of action 26 supported the prediction. Push the piece at pixel (36, 30) to pixel (36, 33). The next push requires the piece at pixel (36, 33).
- Passe 5 — The return of action 26 supported the prediction. Push the piece at pixel (36, 30) to pixel (36, 33). The next push would move the same piece to pixel (36, 36).

**Check · proposé**

- Hérité — The controlled piece should reach row 10, column 12. 1 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (36, 30). Check whether the piece at pixel (36, 30) reaches pixel (36, 33) and the movable pieces occupy 1 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 10, column 12. A movable piece left row 10, column 12 and appeared at row 11, column 12. Movable pieces occupy 1 of 2 marked squares at row 7, column 14.
- Composition identique — The controlled piece moved from pixel (36, 27) to pixel (36, 30). A movable piece moved from pixel (36, 30) to pixel (36, 33). The movable pieces occupied 1 of 2 marks at pixel (42, 21).

### SS02 L1 A28

Geste local 28 · Preuves 23, 12, 13, 14, 19, 20, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — The measured push repositions the piece from row 11, column 12 to row 12, column 12 for a later placement on the marks.
- Passe 4 — The return of action 27 supported the prediction. Push the piece at pixel (36, 33) to pixel (36, 36). The next push requires the piece at pixel (36, 36).
- Passe 5 — The return of action 27 supported the prediction. Push the piece at pixel (36, 33) to pixel (36, 36). The next push would move the same piece to pixel (36, 39).

**Check · proposé**

- Hérité — The controlled piece should reach row 11, column 12. 1 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (36, 33). Check whether the piece at pixel (36, 33) reaches pixel (36, 36) and the movable pieces occupy 1 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 11, column 12. A movable piece left row 11, column 12 and appeared at row 12, column 12. Movable pieces occupy 1 of 2 marked squares at row 7, column 14.
- Composition identique — The controlled piece moved from pixel (36, 30) to pixel (36, 33). A movable piece moved from pixel (36, 33) to pixel (36, 36). The movable pieces occupied 1 of 2 marks at pixel (42, 21).

### SS02 L1 A29

Geste local 29 · Preuves 23, 12, 13, 14, 19, 20, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — The measured push repositions the piece from row 12, column 12 to row 13, column 12 for a later placement on the marks.
- Passe 4 — The return of action 28 supported the prediction. Push the piece at pixel (36, 36) to pixel (36, 39). The next push requires the piece at pixel (36, 39).
- Passe 5 — The return of action 28 supported the prediction. Push the piece at pixel (36, 36) to pixel (36, 39). The next push would move the same piece to pixel (39, 39).

**Check · proposé**

- Hérité — The controlled piece should reach row 12, column 12. 1 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (36, 36). Check whether the piece at pixel (36, 36) reaches pixel (36, 39) and the movable pieces occupy 1 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 12, column 12. A movable piece left row 12, column 12 and appeared at row 13, column 12. Movable pieces occupy 1 of 2 marked squares at row 7, column 14.
- Composition identique — The controlled piece moved from pixel (36, 33) to pixel (36, 36). A movable piece moved from pixel (36, 36) to pixel (36, 39). The movable pieces occupied 1 of 2 marks at pixel (42, 21).

### SS02 L1 A30

Geste local 30 · Preuves 29, 19, 20, 23, 27, 28, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — This walk prepares the next push from row 13, column 11 to move the piece at row 13, column 12.
- Composition identique — Reach pixel (33, 39) to push the piece at pixel (36, 39). The landing at pixel (39, 39) must remain empty.

**Check · proposé**

- Hérité — The controlled piece should reach row 12, column 11. 1 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (33, 36). Check whether the movable pieces occupy 1 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 12, column 11. The movable pieces stayed in place. Movable pieces occupy 1 of 2 marked squares at row 7, column 14.
- Composition identique — The controlled piece moved from pixel (36, 36) to pixel (33, 36). The movable pieces stayed in place. The movable pieces occupied 1 of 2 marks at pixel (42, 21).

### SS02 L1 A31

Geste local 31 · Preuves 29, 19, 20, 23, 27, 28, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — This walk prepares the next push from row 13, column 11 to move the piece at row 13, column 12.
- Composition identique — The return of action 30 supported the prediction. Reach pixel (33, 39) to push the piece at pixel (36, 39). The landing at pixel (39, 39) must remain empty.

**Check · proposé**

- Hérité — The controlled piece should reach row 13, column 11. 1 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (33, 39). Check whether the movable pieces occupy 1 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 13, column 11. The movable pieces stayed in place. Movable pieces occupy 1 of 2 marked squares at row 7, column 14.
- Composition identique — The controlled piece moved from pixel (33, 36) to pixel (33, 39). The movable pieces stayed in place. The movable pieces occupied 1 of 2 marks at pixel (42, 21).

### SS02 L1 A32

Geste local 32 · Preuves 29, 19, 20, 23, 27, 28, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The measured push repositions the piece from row 13, column 12 to row 13, column 13 for a later placement on the marks.
- Passe 4 — The return of action 31 supported the prediction. Push the piece at pixel (36, 39) to pixel (39, 39). The next push requires the piece at pixel (39, 39).
- Passe 5 — The return of action 31 supported the prediction. Push the piece at pixel (36, 39) to pixel (39, 39). The next push would move the same piece onto the mark at pixel (42, 39).

**Check · proposé**

- Hérité — The controlled piece should reach row 13, column 12. 1 of the 2 marked controls should hold a movable piece.
- Composition identique — The controlled piece should reach pixel (36, 39). Check whether the piece at pixel (36, 39) reaches pixel (39, 39) and the movable pieces occupy 1 of 2 marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 13, column 12. A movable piece left row 13, column 12 and appeared at row 13, column 13. Movable pieces occupy 1 of 2 marked squares at row 7, column 14.
- Composition identique — The controlled piece moved from pixel (33, 39) to pixel (36, 39). A movable piece moved from pixel (36, 39) to pixel (39, 39). The movable pieces occupied 1 of 2 marks at pixel (42, 21).

### SS02 L1 A33

Geste local 33 · Preuves 20, 23, 27, 28, 29, 32, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The placement plan uses the measured push effect to cover all 2 visible controls.
- Passe 4 — The current arrangement has 1 of 2 held marks. The measured push can change the occupancy without the stationary actor. The search found the simultaneous placement of 2 pieces within 8 commands.
- Passe 5 — Push the piece at pixel (39, 39) onto the mark at pixel (42, 39). The movable pieces should occupy both marks after this push. The plan uses 8 commands to cover both marks and reach the exit at pixel (51, 30).

**Check · proposé**

- Hérité — Check where the controlled piece and the other pieces end up and which controls are now held.
- Composition identique — The controlled piece should reach pixel (39, 39). Check whether the piece at pixel (39, 39) reaches pixel (42, 39) and the movable pieces occupy both marks. Check whether the passage opens.

**Observed · proposé**

- Hérité — The controlled piece reached row 13, column 13. A movable piece left row 13, column 13 and appeared at row 13, column 14. Movable pieces occupy 2 of 2 marked squares at row 7, column 14 and row 13, column 14.
- Composition identique — The controlled piece moved from pixel (36, 39) to pixel (39, 39). A movable piece moved from pixel (39, 39) to pixel (42, 39). The movable pieces occupied both marks at pixel (42, 21) and pixel (42, 39).

### SS02 L1 A34

Geste local 34 · Preuves 33, 23, 27, 28, 29, 32, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — All 2 marked squares hold movable pieces. Follow the route toward the visible exit at row 10, column 17 to test whether this arrangement is sufficient.
- Passe 4 — The projected movement preserves both held marks to reach the exit.
- Passe 5 — Move to pixel (39, 36) while the placed pieces hold both marks. The route leads to the exit at pixel (51, 30).

**Check · proposé**

- Hérité — Check the next position of the controlled piece and whether the pressure marks remain occupied.
- Composition identique — The controlled piece should reach pixel (39, 36). Check whether the movable pieces occupy both marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 12, column 13. The movable pieces stayed in place. Movable pieces occupy 2 of 2 marked squares at row 7, column 14 and row 13, column 14.
- Composition identique — The controlled piece moved from pixel (39, 39) to pixel (39, 36). The movable pieces stayed in place. The movable pieces occupied both marks at pixel (42, 21) and pixel (42, 39).

### SS02 L1 A35

Geste local 35 · Preuves 33, 23, 27, 28, 29, 32, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — All 2 marked squares hold movable pieces. Follow the route toward the visible exit at row 10, column 17 to test whether this arrangement is sufficient.
- Passe 4 — The return of action 34 supported the prediction. The projected movement preserves both held marks to reach the exit.
- Passe 5 — The return of action 34 supported the prediction. Move to pixel (39, 33) while the placed pieces hold both marks. The route leads to the exit at pixel (51, 30).

**Check · proposé**

- Hérité — Check the next position of the controlled piece and whether the pressure marks remain occupied.
- Composition identique — The controlled piece should reach pixel (39, 33). Check whether the movable pieces occupy both marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 11, column 13. The movable pieces stayed in place. Movable pieces occupy 2 of 2 marked squares at row 7, column 14 and row 13, column 14.
- Composition identique — The controlled piece moved from pixel (39, 36) to pixel (39, 33). The movable pieces stayed in place. The movable pieces occupied both marks at pixel (42, 21) and pixel (42, 39).

### SS02 L1 A36

Geste local 36 · Preuves 33, 23, 27, 28, 29, 32, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — All 2 marked squares hold movable pieces. Follow the route toward the visible exit at row 10, column 17 to test whether this arrangement is sufficient.
- Passe 4 — The return of action 35 supported the prediction. The projected movement preserves both held marks to reach the exit.
- Passe 5 — The return of action 35 supported the prediction. Move to pixel (39, 30) while the placed pieces hold both marks. The route leads to the exit at pixel (51, 30).

**Check · proposé**

- Hérité — Check the next position of the controlled piece and whether the pressure marks remain occupied.
- Composition identique — The controlled piece should reach pixel (39, 30). Check whether the movable pieces occupy both marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 10, column 13. The movable pieces stayed in place. Movable pieces occupy 2 of 2 marked squares at row 7, column 14 and row 13, column 14.
- Composition identique — The controlled piece moved from pixel (39, 33) to pixel (39, 30). The movable pieces stayed in place. The movable pieces occupied both marks at pixel (42, 21) and pixel (42, 39).

### SS02 L1 A37

Geste local 37 · Preuves 33, 23, 27, 28, 29, 32, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — All 2 marked squares hold movable pieces. Follow the route toward the visible exit at row 10, column 17 to test whether this arrangement is sufficient.
- Passe 4 — The return of action 36 supported the prediction. The projected movement preserves both held marks to reach the exit.
- Passe 5 — The return of action 36 supported the prediction. Move to pixel (42, 30) while the placed pieces hold both marks. The route leads to the exit at pixel (51, 30).

**Check · proposé**

- Hérité — Check the next position of the controlled piece and whether the pressure marks remain occupied.
- Composition identique — The controlled piece should reach pixel (42, 30). Check whether the movable pieces occupy both marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 10, column 14. The movable pieces stayed in place. Movable pieces occupy 2 of 2 marked squares at row 7, column 14 and row 13, column 14.
- Composition identique — The controlled piece moved from pixel (39, 30) to pixel (42, 30). The movable pieces stayed in place. The movable pieces occupied both marks at pixel (42, 21) and pixel (42, 39).

### SS02 L1 A38

Geste local 38 · Preuves 33, 23, 27, 28, 29, 32, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — All 2 marked squares hold movable pieces. Follow the route toward the visible exit at row 10, column 17 to test whether this arrangement is sufficient.
- Passe 4 — The return of action 37 supported the prediction. The projected movement preserves both held marks to reach the exit.
- Passe 5 — The return of action 37 supported the prediction. Move to pixel (45, 30) while the placed pieces hold both marks. The route leads to the exit at pixel (51, 30).

**Check · proposé**

- Hérité — Check the next position of the controlled piece and whether the pressure marks remain occupied.
- Composition identique — The controlled piece should reach pixel (45, 30). Check whether the movable pieces occupy both marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 10, column 15. The movable pieces stayed in place. Movable pieces occupy 2 of 2 marked squares at row 7, column 14 and row 13, column 14.
- Composition identique — The controlled piece moved from pixel (42, 30) to pixel (45, 30). The movable pieces stayed in place. The movable pieces occupied both marks at pixel (42, 21) and pixel (42, 39).

### SS02 L1 A39

Geste local 39 · Preuves 33, 23, 27, 28, 29, 32, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — All 2 marked squares hold movable pieces. Follow the route toward the visible exit at row 10, column 17 to test whether this arrangement is sufficient.
- Passe 4 — The return of action 38 supported the prediction. The projected movement preserves both held marks to reach the exit.
- Passe 5 — The return of action 38 supported the prediction. Move to pixel (48, 30) while the placed pieces hold both marks. The route leads to the exit at pixel (51, 30).

**Check · proposé**

- Hérité — Check the next position of the controlled piece and whether the pressure marks remain occupied.
- Composition identique — The controlled piece should reach pixel (48, 30). Check whether the movable pieces occupy both marks.

**Observed · proposé**

- Hérité — The controlled piece reached row 10, column 16. The movable pieces stayed in place. Movable pieces occupy 2 of 2 marked squares at row 7, column 14 and row 13, column 14.
- Composition identique — The controlled piece moved from pixel (45, 30) to pixel (48, 30). The movable pieces stayed in place. The movable pieces occupied both marks at pixel (42, 21) and pixel (42, 39).

### SS02 L1 A40

Geste local 40 · Preuves 33, 23, 27, 28, 29, 32, 1, 3, 2, 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — All 2 marked squares hold movable pieces. Follow the route toward the visible exit at row 10, column 17 to test whether this arrangement is sufficient.
- Passe 4 — The return of action 39 supported the prediction. The projected movement preserves both held marks to reach the exit.
- Passe 5 — The return of action 39 supported the prediction. Move to pixel (51, 30) while the placed pieces hold both marks. Check whether the level advances at the exit at pixel (51, 30).

**Check · proposé**

- Hérité — Check the next position of the controlled piece and whether the pressure marks remain occupied.
- Composition identique — The controlled piece should reach pixel (51, 30). Check whether the movable pieces occupy both marks.

**Observed · hérité conservé**

- Hérité — The animation shows the controlled piece reach the exit with a movable piece still on each pressure mark. The game recorded another completed level.
- Composition identique — SIC completed level 1.

### SS02 L5 A226

Geste local 40 · Preuves 223, 186, 10, 39, 1, 3, 2, 4, 11, 13, 33 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The route needs the barrier to stay open while the controlled piece moves away. A movable piece can keep this pressure mark occupied.
- Composition identique — The return of action 225 supported the prediction. Up can push the block at pixel (33, 24) onto the plate at pixel (33, 21). The block at pixel (33, 24) can hold the plate at pixel (33, 21) while the controlled piece moves away. The route needs the open passage. The remaining route requires 87 commands to reach the matching destination at pixel (39, 36).

**Check · proposé**

- Hérité — Check that the piece remains on the pressure mark and look for the barrier’s response.
- Composition identique — Check that the controlled piece reaches pixel (33, 24) and the block at pixel (33, 24) moves onto the plate at pixel (33, 21). Check whether the passage at pixel (39, 39) opens.

**Observed · proposé**

- Hérité — The movable piece came to rest on the pressure mark.
- Composition identique — The controlled piece moved from pixel (33, 27) to pixel (33, 24). The block moved from pixel (33, 24) onto the plate at pixel (33, 21). The passage at pixel (39, 39) remained closed.

### SS02 L5 A227

Geste local 41 · Preuves 226, 186, 10, 39, 1, 3, 2, 4, 11, 13, 33 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The planned push uses the measured direction. The controlled piece needs 25 more moves to reach the side opposite the displacement. The preceding return matched, so SIC can continue the projected route.
- Composition identique — The earlier return matched the prediction. The controlled piece needs 25 moves to reach the square at pixel (15, 39) directly above the block at pixel (15, 42). The plan uses Down to push this block to pixel (15, 45). The remaining route requires 86 commands to reach the matching destination at pixel (39, 36).

**Check · proposé**

- Hérité — Check that the controlled piece reaches row 27, column 33 and the movable pieces stay put.
- Composition identique — Check that the controlled piece reaches pixel (33, 27) and the blocks stay in place.

**Observed · proposé**

- Hérité — The controlled piece reached row 27, column 33 and the movable pieces stayed put.
- Composition identique — The controlled piece moved from pixel (33, 24) to pixel (33, 27). The blocks stayed in place. The plate at pixel (33, 21) remained occupied.

### SS02 L5 A242

Geste local 56 · Preuves 226, 186, 10, 39, 1, 3, 2, 4, 11, 13, 33 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The planned push uses the measured direction. The controlled piece needs 10 more moves to reach the side opposite the displacement.
- Passe 4 — The return of action 241 supported the prediction. The controlled piece needs 10 moves to reach the square at pixel (15, 39) directly above the block at pixel (15, 42). The plan uses Down to push this block to pixel (15, 45).
- Passe 5 — The return of action 241 supported the prediction. Reach the square at pixel (15, 39) directly above the block at pixel (15, 42) in 10 moves to push this block to pixel (15, 45) with Down.

**Check · proposé**

- Hérité — Check that the controlled piece reaches row 45, column 36 and the movable pieces stay put.
- Composition identique — Check that the controlled piece reaches pixel (36, 45) and the blocks stay in place.

**Observed · hérité conservé**

- Hérité — The controlled piece reached row 45, column 36 and the movable pieces stayed put. A matching red shape appears 3 pixels left from its previous position. Whether this command directly controls the shape remains open.
- Composition identique — The controlled piece moved from pixel (39, 45) to pixel (36, 45). The blocks stayed in place. The plate at pixel (33, 21) remained occupied.

### SS02 L5 A243

Geste local 57 · Preuves 242, 186, 10, 39, 1, 3, 2, 4, 11, 13, 33 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The planned push uses Down. The controlled piece needs 9 more moves to reach the side opposite the displacement. The preceding return matched, so SIC can continue the projected route.
- Composition identique — The earlier return matched the prediction. The controlled piece needs 9 moves to reach the square at pixel (15, 39) directly above the block at pixel (15, 42). The plan uses Down to push this block to pixel (15, 45). The remaining route requires 70 commands to reach the matching destination at pixel (39, 36).

**Check · proposé**

- Hérité — Check that the controlled piece reaches row 45, column 33 and the movable pieces stay put.
- Composition identique — Check that the controlled piece reaches pixel (33, 45) and the blocks stay in place.

**Observed · hérité conservé**

- Hérité — The controlled piece reached row 45, column 33 and the movable pieces stayed put. A matching red shape appears 3 pixels left from its previous position. Whether this command directly controls the shape remains open.
- Composition identique — The controlled piece moved from pixel (36, 45) to pixel (33, 45). The blocks stayed in place. The plate at pixel (33, 21) remained occupied.

### SS02 L5 A252

Geste local 66 · Preuves 242, 186, 10, 39, 1, 3, 2, 4, 11, 13, 33 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — SIC uses the displacement measured from this side to reposition the movable piece. The route has 0 projected moves after this push.
- Composition identique — The return of action 251 supported the prediction. Down can push the block at pixel (15, 42) to pixel (15, 45). The remaining route requires 61 commands to reach the matching destination at pixel (39, 36).

**Check · proposé**

- Hérité — Check both the controlled piece’s advance and the displacement of the contacted piece or group.
- Composition identique — Check that the controlled piece reaches pixel (15, 42) and the block at pixel (15, 42) moves to pixel (15, 45).

**Observed · proposé**

- Hérité — The movable pieces shifted to the predicted arrangement.
- Composition identique — The controlled piece moved from pixel (15, 39) to pixel (15, 42). The block moved from pixel (15, 42) to pixel (15, 45). The plate at pixel (33, 21) remained occupied.

### SS02 L7 A420

Geste local 12 · Preuves 412, 408, 10, 39, 1, 3, 2, 4, 33 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The route needs the barrier to stay open while the controlled piece moves away. A movable piece can keep this pressure mark occupied.
- Composition identique — The return of action 419 supported the prediction. The controlled piece cannot reach the matching destination at pixel (39, 24) without a push. Right can push the block at pixel (27, 36) onto the plate at pixel (30, 36). The block at pixel (27, 36) can hold the plate at pixel (30, 36) while the controlled piece moves away. The route needs the open passage. The remaining route requires 43 commands to reach the matching destination at pixel (39, 24).

**Check · proposé**

- Hérité — Check that the piece remains on the pressure mark and look for the barrier’s response.
- Composition identique — Check that the controlled piece reaches pixel (27, 36) and the block at pixel (27, 36) moves onto the plate at pixel (30, 36). Check whether the passage at pixel (39, 27) opens.

**Observed · proposé**

- Hérité — The movable piece came to rest on the pressure mark.
- Composition identique — The controlled piece moved from pixel (24, 36) to pixel (27, 36). The block moved from pixel (27, 36) onto the plate at pixel (30, 36). The passage at pixel (39, 27) remained closed.

### SS02 L8 A515

Geste local 53 · Preuves 506, 462, 10, 39, 1, 3, 2, 4, 11, 13, 33 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The planned push uses Right. The controlled piece needs 2 more moves to reach the side opposite the displacement.
- Passe 4 — The return of action 514 supported the prediction. The controlled piece needs 2 moves to reach the square at pixel (36, 24) directly to the left of the block at pixel (39, 24). The plan uses Right to push this block to pixel (42, 24).
- Passe 5 — The return of action 514 supported the prediction. Reach the square at pixel (36, 24) directly to the left of the block at pixel (39, 24) in 2 moves to push this block to pixel (42, 24) with Right.

**Check · proposé**

- Hérité — Check that the controlled piece reaches row 27, column 36 and the movable pieces stay put.
- Composition identique — Check that the controlled piece reaches pixel (36, 27) and the blocks stay in place.

**Observed · hérité conservé**

- Hérité — The controlled piece reached row 27, column 36 and the movable pieces stayed put. A matching red shape appears 3 pixels up from its previous position. Whether this command directly controls the shape remains open.
- Composition identique — The controlled piece moved from pixel (36, 30) to pixel (36, 27). The blocks stayed in place. The plate at pixel (15, 15) remained occupied. The plate at pixel (30, 45) remained occupied.

### SS02 L8 A525

Geste local 63 · Preuves 521, 462, 10, 39, 1, 3, 2, 4, 11, 13, 33 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The route needs the barrier to stay open while the controlled piece moves away. A movable piece can keep this pressure mark occupied.
- Composition identique — The return of action 524 supported the prediction. Up can push the block at pixel (45, 18) onto the plate at pixel (45, 15). The block at pixel (45, 18) can hold the plate at pixel (45, 15) while the controlled piece moves away. The route needs the open passage. The remaining route requires 22 commands to reach the matching destination at pixel (30, 30).

**Check · proposé**

- Hérité — Check that the piece remains on the pressure mark and look for the barrier’s response.
- Composition identique — Check that the controlled piece reaches pixel (45, 18) and the block at pixel (45, 18) moves onto the plate at pixel (45, 15). Check whether the passage at pixel (27, 30) opens.

**Observed · proposé**

- Hérité — The movable piece came to rest on the pressure mark. The barrier opened.
- Composition identique — The controlled piece moved from pixel (45, 21) to pixel (45, 18). The block moved from pixel (45, 18) onto the plate at pixel (45, 15). The plate at pixel (15, 15) remained occupied. The plate at pixel (30, 45) remained occupied. The passage at pixel (27, 30) opened.

### SS02 L8 A526

Geste local 64 · Preuves 525, 462, 10, 39, 1, 3, 2, 4, 11, 13, 33 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — The next clear square is at row 21, column 45, on the walking route to the matching destination at row 30, column 30. This step leaves the movable pieces in place. SIC can reach it in 21 measured moves.
- Composition identique — The clear square at pixel (45, 21) leads to the matching destination at pixel (30, 30). No block needs to move. The remaining route requires 21 commands to reach the matching destination at pixel (30, 30).

**Check · proposé**

- Hérité — Check that the controlled piece reaches row 21, column 45 and the movable pieces stay put.
- Composition identique — Check that the controlled piece reaches pixel (45, 21) and the blocks stay in place.

**Observed · proposé**

- Hérité — The controlled piece reached row 21, column 45 and the movable pieces stayed put.
- Composition identique — The controlled piece moved from pixel (45, 18) to pixel (45, 21). The blocks stayed in place. The plate at pixel (15, 15) remained occupied. The plate at pixel (30, 45) remained occupied. The plate at pixel (45, 15) remained occupied.

## LS19

### LS19 L1 A1

Geste local 1 · Preuves 0 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — The board offers directional commands, and SIC still needs to identify which piece responds to one.
- Composition identique — The control of the piece remains unclear. Test Up to identify the moving piece.

**Check · hérité conservé**

- Hérité — Compare the positions of the shapes and check for one that moves by a regular step.
- Composition identique — Compare the pattern at pixel (41, 49) and the pattern at pixel (33, 17). Check whether the pattern at pixel (41, 49) moves or the pattern at pixel (33, 17) moves. Measure the displacement of each moving pattern to check whether the size of the step stays unchanged.

**Observed · hérité conservé**

- Hérité — A visible shape moved from (40, 48) to (40, 40) in board pixels. One pixel changed at row 3, column 3.
- Composition identique — A pattern moved from pixel (41, 49) to pixel (41, 41).

### LS19 L2 A6

Geste local 1 · Preuves 5 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — The exit requires a different motif. This station can test a change to the displayed symbol. The route takes 11 moves from here. The reserve currently covers 22 moves.
- Passe 4 — The shape of the displayed motif must change to match the exit. The planned route reaches the projected contact at pixel (33, 25) in 11 moves. The reserve covers 22 moves.
- Passe 5 — The shape of the displayed motif must change to match the exit. The route reaches the station at pixel (33, 25) in 11 moves. The reserve covers 22 moves.

**Check · proposé**

- Hérité — The next position is row 49, column 25. Check the next landing and compare the displayed motif and reserve.
- Composition identique — Check whether the piece reaches pixel (25, 49). Check whether the displayed motif remains unchanged. Compare the reserve with 21 moves.

**Observed · proposé**

- Hérité — The piece landed at row 49, column 25 and the displayed motif stayed the same. The reserve went from 22 moves to 21 moves.
- Composition identique — The piece moved from pixel (25, 41) to pixel (25, 49). The displayed motif remained unchanged. The reserve changed from 22 moves to 21 moves.

### LS19 L2 A31

Geste local 26 · Preuves 30, 25, 26, 27, 28, 29 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The displayed motif fits the exit at row 33, column 9. The route aims to preserve it until arrival. The route takes 6 moves from here. The reserve currently covers 17 moves.
- Passe 4 — The displayed motif matches the exit so preserve the displayed motif until the arrival. The planned route reaches the exit at pixel (9, 33) in 6 moves. The reserve covers 17 moves.
- Passe 5 — The displayed motif matches the exit so preserve it during the route. The route reaches the exit at pixel (9, 33) in 6 moves. The reserve covers 17 moves.

**Check · proposé**

- Hérité — The next position is row 17, column 33. Check the next landing and compare the displayed motif and reserve.
- Composition identique — Check whether the piece reaches pixel (33, 17). Check whether the displayed motif remains unchanged. Compare the reserve with 16 moves.

**Observed · proposé**

- Hérité — The piece landed at row 17, column 33 and the displayed motif stayed the same. The reserve went from 17 moves to 16 moves.
- Composition identique — The piece moved from pixel (33, 25) to pixel (33, 17). The displayed motif remained unchanged. The reserve changed from 17 moves to 16 moves.

### LS19 L2 A32

Geste local 27 · Preuves 30, 25, 26, 27, 28, 29 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The displayed motif fits the exit at row 33, column 9. The route aims to preserve it until arrival. The planned route has 5 moves left from here. The starting reserve covered 17 moves.
- Passe 4 — The return of action 31 supported the prediction. The displayed motif matches the exit so preserve the displayed motif until the arrival. The planned route reaches the exit at pixel (9, 33) in 5 moves. The reserve covers 16 moves.
- Passe 5 — The return of action 31 supported the prediction. The displayed motif matches the exit so preserve it during the route. The route reaches the exit at pixel (9, 33) in 5 moves. The reserve covers 16 moves.

**Check · proposé**

- Hérité — The next position is row 17, column 25. Check the next landing and compare the displayed motif and reserve.
- Composition identique — Check whether the piece reaches pixel (25, 17). Check whether the displayed motif remains unchanged. Compare the reserve with 15 moves.

**Observed · proposé**

- Hérité — The piece landed at row 17, column 25 and the displayed motif stayed the same. The reserve went from 16 moves to 15 moves.
- Composition identique — The piece moved from pixel (33, 17) to pixel (25, 17). The displayed motif remained unchanged. The reserve changed from 16 moves to 15 moves.

### LS19 L3 A66

Geste local 30 · Preuves 65, 60, 61, 62, 63, 64 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The displayed motif fits the exit at row 5, column 29. The route aims to preserve it until arrival. The projected route to the exit at row 5, column 29 takes 13 moves. The reserve covers 9 moves. At the refill at row 9, column 9, 7 moves from here, the reserve is projected to rise from 3 moves to 22 moves on contact.
- Passe 4 — The displayed motif matches the exit so preserve the displayed motif until the arrival. The planned route reaches the exit at pixel (29, 5) in 13 moves. The reserve covers 9 moves so the planned route needs 4 additional moves. The planned route reaches the refill at pixel (9, 9) in 7 moves. The reserve should increase from 3 moves to 22 moves at the contact.
- Passe 5 — The displayed motif matches the exit so preserve it during the route. The route reaches the exit at pixel (29, 5) in 13 moves. The reserve covers 9 moves so the route needs 4 additional moves. The piece should reach the refill at pixel (9, 9) in 7 moves to increase the reserve from 3 moves to 22 moves.

**Check · proposé**

- Hérité — The next position is row 29, column 13. Check the next landing and compare the displayed motif and reserve.
- Composition identique — Check whether the piece reaches pixel (13, 29). Check whether the displayed motif remains unchanged. Compare the reserve with 8 moves.

**Observed · proposé**

- Hérité — The piece reached row 29, column 13 and the displayed motif stayed the same. The measured reserve now covers 8 moves.
- Composition identique — The piece moved from pixel (13, 33) to pixel (13, 29). The displayed motif remained unchanged. The reserve changed from 9 moves to 8 moves.

### LS19 L3 A71

Geste local 35 · Preuves 65, 60, 61, 62, 63, 64 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The displayed motif fits the exit at row 5, column 29. The route aims to preserve it until arrival. The projected route to the exit at row 5, column 29 takes 8 moves. The reserve covers 4 moves. At the refill at row 9, column 9, 2 moves from here, the reserve is projected to rise from 3 moves to 22 moves on contact.
- Passe 4 — The return of action 70 supported the prediction. The displayed motif matches the exit so preserve the displayed motif until the arrival. The planned route reaches the exit at pixel (29, 5) in 8 moves. The reserve covers 4 moves so the planned route needs 4 additional moves. The planned route reaches the refill at pixel (9, 9) in 2 moves. The reserve should increase from 3 moves to 22 moves at the contact.
- Passe 5 — The return of action 70 supported the prediction. The displayed motif matches the exit so preserve it during the route. The route reaches the exit at pixel (29, 5) in 8 moves. The reserve covers 4 moves so the route needs 4 additional moves. The piece should reach the refill at pixel (9, 9) in 2 moves to increase the reserve from 3 moves to 22 moves.

**Check · proposé**

- Hérité — The next position is row 9, column 13. Check the next landing and compare the displayed motif and reserve.
- Composition identique — Check whether the piece reaches pixel (13, 9). Check whether the displayed motif remains unchanged. Compare the reserve with 3 moves.

**Observed · proposé**

- Hérité — The piece reached row 9, column 13 and the displayed motif stayed the same. The measured reserve now covers 3 moves.
- Composition identique — The piece moved from pixel (13, 13) to pixel (13, 9). The displayed motif remained unchanged. The reserve changed from 4 moves to 3 moves.

### LS19 L4 A80

Geste local 2 · Preuves 78 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — The shown color differs from the exit’s. An earlier contact changed color while preserving shape. The next planned stop at row 45, column 33 is 2 moves away. The reserve covers 21 moves. The full projected route to the exit at row 13, column 49 takes 64 moves. At the refill at row 33, column 57, 19 moves from here, the reserve is projected to rise from 3 moves to 22 moves on contact. At the refill at row 9, column 41, 35 moves from here, the reserve is projected to rise from 7 moves to 22 moves on contact. At the refill at row 21, column 13, 51 moves from here, the reserve is projected to rise from 7 moves to 22 moves on contact.
- Passe 4 — The return of action 79 supported the prediction. The color of the displayed motif must change to match the exit. An earlier contact changed the color while the shape stayed unchanged. The planned route reaches the projected contact at pixel (33, 45) in 2 moves. The planned route reaches the exit at pixel (49, 13) in 64 moves. The reserve covers 21 moves so the planned route needs 43 additional moves. The planned route reaches the refill at pixel (57, 33) in 19 moves. The reserve should increase from 3 moves to 22 moves at the contact. The planned route reaches the refill at pixel (41, 9) in 35 moves. The reserve should increase from 7 moves to 22 moves at the contact. The planned route reaches the refill at pixel (13, 21) in 51 moves. The reserve should increase from 7 moves to 22 moves at the contact.
- Passe 5 — The return of action 79 supported the prediction. The color of the displayed motif must change to match the exit. An earlier contact changed the color while the shape stayed unchanged. The route reaches the station at pixel (33, 45) in 2 moves. The route reaches the exit at pixel (49, 13) in 64 moves. The reserve covers 21 moves so the route needs 43 additional moves. The piece should reach the refill at pixel (57, 33) in 19 moves to increase the reserve from 3 moves to 22 moves. The piece should reach the refill at pixel (41, 9) in 35 moves to increase the reserve from 7 moves to 22 moves. The piece should reach the refill at pixel (13, 21) in 51 moves to increase the reserve from 7 moves to 22 moves.

**Check · proposé**

- Hérité — The next position is row 45, column 37. Check the next landing and compare the displayed motif and reserve.
- Composition identique — Check whether the piece reaches pixel (37, 45). Check whether the displayed motif remains unchanged. Compare the reserve with 20 moves.

**Observed · proposé**

- Hérité — The piece reached row 45, column 37 with its displayed shape, color and orientation preserved. The gauge changed from 21 moves to 20 moves.
- Composition identique — The piece moved from pixel (37, 49) to pixel (37, 45). The displayed motif remained unchanged. The reserve changed from 21 moves to 20 moves.

### LS19 L6 A174

Geste local 1 · Preuves 173 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — The two pieces at column 9, row 37 and column 25, row 41 have the same appearance. SIC tests the remaining directions in order (Up, Down, Left, Right) to see how each moves the pair.
- Composition identique — The first piece at pixel (9, 37) and the second piece at pixel (25, 41) share the same appearance. Up lacks a recorded comparison. Up ranks first in the order of Up, Down, Left, and Right. Test Up to measure the displacement of the first piece at pixel (9, 37) and the second piece at pixel (25, 41) to predict the meeting.

**Check · hérité conservé**

- Hérité — Check whether each piece moves, how far it moves and whether it follows the other in the same direction.
- Composition identique — Check whether the first piece at pixel (9, 37) moves. Check whether the second piece at pixel (25, 41) moves. Measure the displacement of the first piece at pixel (9, 37) and the second piece at pixel (25, 41). Compare the direction of the first piece at pixel (9, 37) with the direction of the second piece at pixel (25, 41).

**Observed · proposé**

- Hérité — The piece at column 9, row 37 stayed in place. The piece at column 25, row 41 stayed in place.
- Composition identique — The piece at pixel (9, 37) and the piece at pixel (25, 41) stayed in place. A different pattern moved from pixel (17, 37) to pixel (17, 33).

### LS19 L6 A175

Geste local 2 · Preuves 174, 173 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — The shown color differs from the exit’s. An earlier contact changed color while preserving shape. The projected route to the next unverified station contact at row 45, column 9 takes 5 moves. The reserve covers 21 moves.
- Passe 4 — The color of the displayed motif must change to match the exit. An earlier contact changed the color while the shape stayed unchanged. The planned route reaches the projected contact at pixel (9, 45) in 5 moves. The reserve covers 21 moves.
- Passe 5 — The color of the displayed motif must change to match the exit. An earlier contact changed the color while the shape stayed unchanged. The route reaches the station at pixel (9, 45) in 5 moves. The reserve covers 21 moves.

**Check · proposé**

- Hérité — The next position is row 33, column 13. Check the next landing and compare the displayed motif and reserve.
- Composition identique — Check whether the piece reaches pixel (13, 33). Check whether the displayed motif remains unchanged. Compare the reserve with 20 moves.

**Observed · proposé**

- Hérité — The piece reached row 33, column 13 with its displayed shape, color and orientation preserved. The gauge changed from 21 moves to 20 moves.
- Composition identique — The piece moved from pixel (17, 33) to pixel (13, 33). The displayed motif remained unchanged. The reserve changed from 21 moves to 20 moves.

### LS19 L6 A204

Geste local 31 · Preuves 203, 198, 199, 200, 201, 202 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — Reach the marked refill to restore the reserve for the rest of the route. The refill at row 25, column 41 is reachable in 7 moves with 22 moves in reserve. The full projected route to the exit at row 53, column 29 takes 17 moves. On contact, the reserve is projected to rise from 16 moves to 22 moves.
- Passe 4 — The planned route reaches the refill at pixel (41, 25) in 7 moves. The planned route reaches the exit at pixel (29, 53) in 17 moves. The reserve covers 22 moves so the current reserve can cover the planned route without a refill. The reserve should increase from 16 moves to 22 moves at the contact.
- Passe 5 — The route reaches the refill at pixel (41, 25) in 7 moves. The route reaches the exit at pixel (29, 53) in 17 moves. The reserve covers 22 moves so it can cover the route without a refill. The reserve should increase from 16 moves to 22 moves at the contact.

**Check · proposé**

- Hérité — The next position is row 13, column 29. Check the next landing and compare the displayed motif and reserve.
- Composition identique — Check whether the piece reaches pixel (29, 13). Check whether the displayed motif remains unchanged. Compare the reserve with 21 moves.

**Observed · proposé**

- Hérité — The piece reached row 13, column 29 with its displayed shape, color and orientation preserved. The gauge changed from 22 moves to 21 moves.
- Composition identique — The piece moved from pixel (29, 9) to pixel (29, 13). The displayed motif remained unchanged. The reserve changed from 22 moves to 21 moves.

### LS19 L7 A225

Geste local 5 · Preuves 224, 220, 221, 222, 223 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — Reach the marked refill to restore the reserve for the rest of the route. The refill at row 33, column 25 is reachable in 3 moves with 18 moves in reserve. The full projected route to the exit at row 9, column 13 takes 18 moves. On contact, the reserve is projected to rise from 16 moves to 22 moves.
- Passe 4 — The planned route reaches the refill at pixel (25, 33) in 3 moves. The planned route reaches the exit at pixel (13, 9) in 18 moves. The reserve covers 18 moves so the current reserve can cover the planned route without a refill. The reserve should increase from 16 moves to 22 moves at the contact.
- Passe 5 — The route reaches the refill at pixel (25, 33) in 3 moves. The route reaches the exit at pixel (13, 9) in 18 moves. The reserve covers 18 moves so it can cover the route without a refill. The reserve should increase from 16 moves to 22 moves at the contact.

**Check · proposé**

- Hérité — The next position is row 29, column 29. Check the next landing and compare the displayed motif and reserve.
- Composition identique — Check whether the piece reaches pixel (29, 29). Check whether the displayed motif remains unchanged. Compare the reserve with 17 moves.

**Observed · proposé**

- Hérité — The piece reached row 29, column 29 with its displayed shape, color and orientation preserved. The gauge changed from 18 moves to 17 moves.
- Composition identique — The piece moved from pixel (29, 25) to pixel (29, 29). The displayed motif remained unchanged. The reserve changed from 18 moves to 17 moves.

### LS19 L7 A227

Geste local 7 · Preuves 226, 221, 222, 223, 224, 225 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — Reach the marked refill to restore the reserve for the rest of the route. The refill at row 33, column 25 is reachable in 1 move with 16 moves in reserve. The full projected route to the exit at row 9, column 13 takes 16 moves. On contact, the reserve is projected to rise from 16 moves to 22 moves.
- Passe 4 — The planned route reaches the refill at pixel (25, 33) in 1 move. The planned route reaches the exit at pixel (13, 9) in 16 moves. The reserve covers 16 moves so the current reserve can cover the planned route without a refill. The reserve should increase from 16 moves to 22 moves at the contact.
- Passe 5 — The route reaches the refill at pixel (25, 33) in 1 move. The route reaches the exit at pixel (13, 9) in 16 moves. The reserve covers 16 moves so it can cover the route without a refill. The reserve should increase from 16 moves to 22 moves at the contact.

**Check · proposé**

- Hérité — The next position is row 33, column 25. Check whether the reserve increases and the motif stays the same.
- Composition identique — Check whether the piece reaches pixel (25, 33). Check whether the reserve increases. Check whether the displayed motif stays unchanged.

**Observed · proposé**

- Hérité — After contact at row 33, column 25, the reserve rose from 16 moves to 22 moves. The displayed motif stayed the same.
- Composition identique — The piece moved from pixel (29, 33) to pixel (25, 33). The displayed motif remained unchanged. The reserve changed from 16 moves to 22 moves.

### LS19 L7 A272

Geste local 52 · Preuves 271, 266, 267, 268, 269, 270 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — A measured rotation can bring the glyph into the exit’s orientation while preserving its color. The next planned stop at row 25, column 29 is 1 move away. The reserve covers 15 moves. The full projected route to the exit at row 13, column 41 takes 7 moves.
- Passe 4 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. The station may repeat the same turn to align the displayed motif. The planned route reaches the projected contact at pixel (29, 25) in 1 move. The planned route reaches the exit at pixel (41, 13) in 7 moves. The reserve covers 15 moves.
- Passe 5 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. The station may repeat the same turn to align the displayed motif. The route reaches the station at pixel (29, 25) in 1 move. The route reaches the exit at pixel (41, 13) in 7 moves. The reserve covers 15 moves.

**Check · proposé**

- Hérité — The next position is row 25, column 29. Check the glyph’s orientation and whether its color stays the same.
- Composition identique — Check whether the piece reaches pixel (29, 25). Check whether the displayed motif rotates clockwise. Check whether the shape and the color remain unchanged.

**Observed · proposé**

- Hérité — The motif turned and retained its shape and color.
- Composition identique — The piece moved from pixel (29, 29) to pixel (29, 25). The displayed motif rotated. The shape and the color stayed unchanged. The reserve changed from 15 moves to 14 moves.

### LS19 L8 A315

Geste local 37 · Preuves 314, 307, 308, 309, 310, 311, 312, 313, 272, 278 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The exit needs a different orientation. If the station repeats the observed turn, 3 contacts would align the motif. The route to row 21, column 25 takes 6 moves. The gauge shows 4 moves available. The route includes the refill at row 21, column 13. The plan projects 19 moves left on arrival.
- Passe 4 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 3 contacts would align the displayed motif if the station repeats the clockwise turn. The planned route reaches the projected contact at pixel (25, 21) in 6 moves. The reserve covers 4 moves so the planned route needs 2 additional moves. The planned route includes the refill at pixel (13, 21). The plan predicts 19 remaining moves on the arrival at pixel (25, 21).
- Passe 5 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 3 contacts would align the displayed motif if the station repeats the same turn. The route reaches the station at pixel (25, 21) in 6 moves. The reserve covers 4 moves so the route needs 2 additional moves. The route includes the refill at pixel (13, 21). The plan predicts 19 remaining moves at pixel (25, 21).

**Check · proposé**

- Hérité — Check the piece at row 29, column 13. Check the map and the movement reserve after the step.
- Composition identique — Check whether the piece reaches pixel (13, 29). Check whether the displayed motif remains unchanged. Compare the reserve with 3 moves. Compare the map with the new view.

**Observed · proposé**

- Hérité — The piece reached row 29, column 13. The displayed motif stayed the same. The gauge showed 3 moves available after the command.
- Composition identique — The piece moved from pixel (13, 33) to pixel (13, 29). The displayed motif remained unchanged. The reserve changed from 4 moves to 3 moves.

### LS19 L8 A316

Geste local 38 · Preuves 315, 308, 309, 310, 311, 312, 313, 314, 272, 278 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The exit needs a different orientation. If the station repeats the observed turn, 3 contacts would align the motif. The route to row 21, column 25 takes 5 moves. The gauge shows 3 moves available. The route includes the refill at row 21, column 13. The plan projects 19 moves left on arrival.
- Passe 4 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 3 contacts would align the displayed motif if the station repeats the clockwise turn. The planned route reaches the projected contact at pixel (25, 21) in 5 moves. The reserve covers 3 moves so the planned route needs 2 additional moves. The planned route includes the refill at pixel (13, 21). The plan predicts 19 remaining moves on the arrival at pixel (25, 21).
- Passe 5 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 3 contacts would align the displayed motif if the station repeats the same turn. The route reaches the station at pixel (25, 21) in 5 moves. The reserve covers 3 moves so the route needs 2 additional moves. The route includes the refill at pixel (13, 21). The plan predicts 19 remaining moves at pixel (25, 21).

**Check · proposé**

- Hérité — Check the piece at row 25, column 13. Check the map and the movement reserve after the step.
- Composition identique — Check whether the piece reaches pixel (13, 25). Check whether the displayed motif remains unchanged. Compare the reserve with 2 moves. Compare the map with the new view.

**Observed · proposé**

- Hérité — The piece reached row 25, column 13. The displayed motif stayed the same. The gauge showed 2 moves available after the command.
- Composition identique — The piece moved from pixel (13, 29) to pixel (13, 25). The displayed motif remained unchanged. The reserve changed from 3 moves to 2 moves.

### LS19 L8 A317

Geste local 39 · Preuves 316, 309, 310, 311, 312, 313, 314, 315, 272, 278 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The exit needs a different orientation. If the station repeats the observed turn, 3 contacts would align the motif. The route to row 21, column 25 takes 4 moves. The gauge shows 2 moves available. The route includes the refill at row 21, column 13. The plan projects 19 moves left on arrival.
- Passe 4 — The piece can reach the refill at pixel (13, 21) to restore the reserve. The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 3 contacts would align the displayed motif if the station repeats the clockwise turn. The planned route reaches the projected contact at pixel (25, 21) in 4 moves. The reserve covers 2 moves so the planned route needs 2 additional moves. The plan predicts 19 remaining moves on the arrival at pixel (25, 21).
- Passe 5 — The piece can reach the refill at pixel (13, 21) to restore the reserve. The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 3 contacts would align the displayed motif if the station repeats the same turn. The route reaches the station at pixel (25, 21) in 4 moves. The reserve covers 2 moves so the route needs 2 additional moves. The plan predicts 19 remaining moves at pixel (25, 21).

**Check · proposé**

- Hérité — Check the piece at row 21, column 13. Look for the reserve to increase and the refill to disappear.
- Composition identique — Check whether the piece reaches pixel (13, 21). Check whether the reserve increases. Check whether the displayed motif stays unchanged. Check whether the refill at pixel (13, 21) disappears.

**Observed · proposé**

- Hérité — The piece reached row 21, column 13. The gauge rose from 2 moves to 22 moves at the refill. The gauge showed 22 moves available after the command.
- Composition identique — The piece moved from pixel (13, 25) to pixel (13, 21). The displayed motif remained unchanged. The reserve changed from 2 moves to 22 moves.

### LS19 L8 A318

Geste local 40 · Preuves 317, 310, 311, 312, 313, 314, 315, 316, 272, 278 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The exit needs a different orientation. If the station repeats the observed turn, 3 contacts would align the motif. The route to row 21, column 25 takes 3 moves. The gauge shows 22 moves available. The plan projects 19 moves left on arrival.
- Passe 4 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 3 contacts would align the displayed motif if the station repeats the clockwise turn. The planned route reaches the projected contact at pixel (25, 21) in 3 moves. The reserve covers 22 moves. The plan predicts 19 remaining moves on the arrival at pixel (25, 21).
- Passe 5 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 3 contacts would align the displayed motif if the station repeats the same turn. The route reaches the station at pixel (25, 21) in 3 moves. The reserve covers 22 moves. The plan predicts 19 remaining moves at pixel (25, 21).

**Check · proposé**

- Hérité — Check the piece at row 21, column 17. Check the map and the movement reserve after the step.
- Composition identique — Check whether the piece reaches pixel (17, 21). Check whether the displayed motif remains unchanged. Compare the reserve with 21 moves. Compare the map with the new view.

**Observed · proposé**

- Hérité — The piece reached row 21, column 17. The displayed motif stayed the same. The gauge showed 21 moves available after the command.
- Composition identique — The piece moved from pixel (13, 21) to pixel (17, 21). The displayed motif remained unchanged. The reserve changed from 22 moves to 21 moves.

### LS19 L8 A319

Geste local 41 · Preuves 318, 311, 312, 313, 314, 315, 316, 317, 272, 278 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The exit needs a different orientation. If the station repeats the observed turn, 3 contacts would align the motif. The route to row 21, column 25 takes 2 moves. The gauge shows 21 moves available. The plan projects 19 moves left on arrival.
- Passe 4 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 3 contacts would align the displayed motif if the station repeats the clockwise turn. The planned route reaches the projected contact at pixel (25, 21) in 2 moves. The reserve covers 21 moves. The plan predicts 19 remaining moves on the arrival at pixel (25, 21).
- Passe 5 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 3 contacts would align the displayed motif if the station repeats the same turn. The route reaches the station at pixel (25, 21) in 2 moves. The reserve covers 21 moves. The plan predicts 19 remaining moves at pixel (25, 21).

**Check · proposé**

- Hérité — Check the piece at row 21, column 21. Check the map and the movement reserve after the step.
- Composition identique — Check whether the piece reaches pixel (21, 21). Check whether the displayed motif remains unchanged. Compare the reserve with 20 moves. Compare the map with the new view.

**Observed · proposé**

- Hérité — The piece reached row 21, column 21. The displayed motif stayed the same. The gauge showed 20 moves available after the command.
- Composition identique — The piece moved from pixel (17, 21) to pixel (21, 21). The displayed motif remained unchanged. The reserve changed from 21 moves to 20 moves.

### LS19 L8 A320

Geste local 42 · Preuves 319, 312, 313, 314, 315, 316, 317, 318, 278, 272 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The exit needs a different orientation. If the station repeats the observed turn, 3 contacts would align the motif. The route to row 21, column 25 takes 1 move. The gauge shows 20 moves available. The plan projects 19 moves left on arrival.
- Passe 4 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 3 contacts would align the displayed motif if the station repeats the clockwise turn. The planned route reaches the projected contact at pixel (25, 21) in 1 move. The reserve covers 20 moves. The plan predicts 19 remaining moves on the arrival at pixel (25, 21).
- Passe 5 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 3 contacts would align the displayed motif if the station repeats the same turn. The route reaches the station at pixel (25, 21) in 1 move. The reserve covers 20 moves. The plan predicts 19 remaining moves at pixel (25, 21).

**Check · proposé**

- Hérité — Check the piece at row 21, column 25. Check how the displayed motif turns and whether its color and shape stay the same.
- Composition identique — Check whether the piece reaches pixel (25, 21). Check whether the displayed motif rotates clockwise. Check whether the shape and the color remain unchanged.

**Observed · proposé**

- Hérité — The piece reached row 21, column 25. The display made the same turn measured earlier. The gauge showed 19 moves available after the command.
- Composition identique — The piece moved from pixel (21, 21) to pixel (25, 21). The displayed motif rotated clockwise. The shape and the color stayed unchanged. The reserve changed from 20 moves to 19 moves.

### LS19 L8 A321

Geste local 43 · Preuves 320, 313, 314, 315, 316, 317, 318, 319, 278 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The exit needs a different orientation. If the station repeats the observed turn, 2 contacts would align the motif. The route to row 21, column 25 takes 2 moves. The gauge shows 19 moves available. The plan projects 17 moves left on arrival.
- Passe 4 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 2 contacts would align the displayed motif if the station repeats the clockwise turn. The planned route reaches the projected contact at pixel (25, 21) in 2 moves. The reserve covers 19 moves. The plan predicts 17 remaining moves on the arrival at pixel (25, 21).
- Passe 5 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 2 contacts would align the displayed motif if the station repeats the same turn. The route reaches the station at pixel (25, 21) in 2 moves. The reserve covers 19 moves. The plan predicts 17 remaining moves at pixel (25, 21).

**Check · proposé**

- Hérité — Check the piece at row 25, column 25. Check the map and the movement reserve after the step.
- Composition identique — Check whether the piece reaches pixel (25, 25). Check whether the displayed motif remains unchanged. Compare the reserve with 18 moves. Compare the map with the new view.

**Observed · proposé**

- Hérité — The piece reached row 25, column 25. The displayed motif stayed the same. The gauge showed 18 moves available after the command.
- Composition identique — The piece moved from pixel (25, 21) to pixel (25, 25). The displayed motif remained unchanged. The reserve changed from 19 moves to 18 moves.

### LS19 L8 A322

Geste local 44 · Preuves 321, 314, 315, 316, 317, 318, 319, 320, 278 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The exit needs a different orientation. If the station repeats the observed turn, 2 contacts would align the motif. The route to row 21, column 25 takes 1 move. The gauge shows 18 moves available. The plan projects 17 moves left on arrival.
- Passe 4 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 2 contacts would align the displayed motif if the station repeats the clockwise turn. The planned route reaches the projected contact at pixel (25, 21) in 1 move. The reserve covers 18 moves. The plan predicts 17 remaining moves on the arrival at pixel (25, 21).
- Passe 5 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 2 contacts would align the displayed motif if the station repeats the same turn. The route reaches the station at pixel (25, 21) in 1 move. The reserve covers 18 moves. The plan predicts 17 remaining moves at pixel (25, 21).

**Check · proposé**

- Hérité — Check the piece at row 21, column 25. Check how the displayed motif turns and whether its color and shape stay the same.
- Composition identique — Check whether the piece reaches pixel (25, 21). Check whether the displayed motif rotates clockwise. Check whether the shape and the color remain unchanged.

**Observed · proposé**

- Hérité — The piece reached row 21, column 25. The display made the same turn measured earlier. The gauge showed 17 moves available after the command.
- Composition identique — The piece moved from pixel (25, 25) to pixel (25, 21). The displayed motif rotated clockwise. The shape and the color stayed unchanged. The reserve changed from 18 moves to 17 moves.

### LS19 L8 A323

Geste local 45 · Preuves 322, 315, 316, 317, 318, 319, 320, 321, 278 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The exit needs a different orientation. If the station repeats the observed turn, one contact would align the motif. The route to row 21, column 25 takes 2 moves. The gauge shows 17 moves available. The plan projects 15 moves left on arrival.
- Passe 4 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 1 contact would align the displayed motif if the station repeats the clockwise turn. The planned route reaches the projected contact at pixel (25, 21) in 2 moves. The reserve covers 17 moves. The plan predicts 15 remaining moves on the arrival at pixel (25, 21).
- Passe 5 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 1 contact would align the displayed motif if the station repeats the same turn. The route reaches the station at pixel (25, 21) in 2 moves. The reserve covers 17 moves. The plan predicts 15 remaining moves at pixel (25, 21).

**Check · proposé**

- Hérité — Check the piece at row 25, column 25. Check the map and the movement reserve after the step.
- Composition identique — Check whether the piece reaches pixel (25, 25). Check whether the displayed motif remains unchanged. Compare the reserve with 16 moves. Compare the map with the new view.

**Observed · proposé**

- Hérité — The piece reached row 25, column 25. The displayed motif stayed the same. The gauge showed 16 moves available after the command.
- Composition identique — The piece moved from pixel (25, 21) to pixel (25, 25). The displayed motif remained unchanged. The reserve changed from 17 moves to 16 moves.

### LS19 L8 A324

Geste local 46 · Preuves 323, 316, 317, 318, 319, 320, 321, 322, 278 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The exit needs a different orientation. If the station repeats the observed turn, one contact would align the motif. The route to row 21, column 25 takes 1 move. The gauge shows 16 moves available. The plan projects 15 moves left on arrival.
- Passe 4 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 1 contact would align the displayed motif if the station repeats the clockwise turn. The planned route reaches the projected contact at pixel (25, 21) in 1 move. The reserve covers 16 moves. The plan predicts 15 remaining moves on the arrival at pixel (25, 21).
- Passe 5 — The orientation of the displayed motif must change to match the exit. The displayed motif rotated clockwise on an earlier contact. 1 contact would align the displayed motif if the station repeats the same turn. The route reaches the station at pixel (25, 21) in 1 move. The reserve covers 16 moves. The plan predicts 15 remaining moves at pixel (25, 21).

**Check · proposé**

- Hérité — Check the piece at row 21, column 25. Check how the displayed motif turns and whether its color and shape stay the same.
- Passe 4 — Check whether the piece reaches pixel (25, 21). Check whether the displayed motif rotates clockwise. Check whether the shape and the color remain unchanged.
- Passe 5 — Check whether the piece reaches pixel (25, 21). Check whether the displayed motif rotates clockwise. Check whether the shape and the color remain unchanged. Check whether the displayed motif matches the remembered exit at pixel (49, 13).

**Observed · proposé**

- Hérité — The piece reached row 21, column 25. The display made the same turn measured earlier. The resulting motif matches the remembered exit. The gauge showed 15 moves available after the command.
- Passe 4 — The piece moved from pixel (25, 25) to pixel (25, 21). The displayed motif rotated clockwise. The shape and the color stayed unchanged. The reserve changed from 16 moves to 15 moves.
- Passe 5 — The piece moved from pixel (25, 25) to pixel (25, 21). The displayed motif rotated clockwise. The shape and the color stayed unchanged. The displayed motif matches the remembered exit at pixel (49, 13). The reserve changed from 16 moves to 15 moves.

### LS19 L8 A332

Geste local 54 · Preuves 331, 324, 325, 326, 327, 328, 329, 330 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — The displayed motif matches the remembered exit. The route uses the cells learned earlier to return to it. The route to row 13, column 49 takes 1 move. The gauge shows 8 moves available. The plan projects 7 moves left on arrival.
- Passe 4 — The displayed motif matches the exit so preserve the displayed motif until the arrival. The planned route reaches the exit at pixel (49, 13) in 1 move. The reserve covers 8 moves. The plan predicts 7 remaining moves on the arrival at pixel (49, 13).
- Passe 5 — The displayed motif matches the exit so preserve it during the route. The route reaches the exit at pixel (49, 13) in 1 move. The reserve covers 8 moves. The plan predicts 7 remaining moves at pixel (49, 13).

**Check · hérité conservé**

- Hérité — Check the piece at row 13, column 49. Check the map and the movement reserve after the step.
- Composition identique — Check whether the piece reaches pixel (49, 13). Check whether the displayed motif remains unchanged. Compare the reserve with 7 moves. Compare the map with the new view.

**Observed · hérité conservé**

- Hérité — The winning animation shows the piece at the exit found on the partial map, with the matching motif on the display. The game recorded another completed level.
- Composition identique — SIC completed level 8.

## WA30

### WA30 L1 A1

Geste local 1 · Preuves 0 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — Deliver the part with the dark gray border at row 10, column 9 to the receiving cell at row 8, column 9. Approach row 11, column 9 to put the part in front for an attachment test. 6 commands remain on the selected route. It has the fewest commands among 36 routes the model could complete.
- Passe 4 — Deliver the piece with the dark gray border at row 10, column 9 to the receiver at row 8, column 9. The selected route requires 6 remaining commands. The model found 36 complete routes. The selection minimizes the count of the commands. The controlled carrier at row 13, column 9 approaches the position at row 11, column 9 to align the orientation toward the piece with the dark gray border at row 10, column 9 to prepare a test of attachment.
- Passe 5 — Deliver the piece with the dark gray border at row 10, column 9 to the receiver at row 8, column 9. The selected route requires 6 remaining commands. This route needs the fewest commands among 36 complete routes. The controlled carrier at row 13, column 9 approaches the position at row 11, column 9 to align the orientation toward the piece with the dark gray border at row 10, column 9 to prepare a test of attachment.

**Check · proposé**

- Hérité — Compare the controlled piece’s position and facing after this input.
- Composition identique — Compare the returned position of the controlled carrier at row 13, column 9 with row 13, column 9. Compare the returned orientation of the controlled carrier at row 13, column 9 with the upward orientation.

**Observed · hérité conservé**

- Hérité — The controlled piece moved from row 13, column 9 to row 12, column 9 and kept its facing.
- Composition identique — A pattern moved from pixel (33, 49) to pixel (33, 45).

### WA30 L1 A4

Geste local 4 · Preuves 3, 1, 2 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — Deliver the part with the white border at row 10, column 9 to the receiving cell at row 8, column 9. 3 commands remain on the selected route. It has the fewest commands among 3 routes the model could complete.
- Passe 4 — The controlled carrier at row 11, column 9 should carry the piece with the white border at row 10, column 9 to the receiver at row 8, column 9. The selected route requires 3 remaining commands. The model found 3 complete routes. The selection minimizes the count of the commands. The controlled carrier would need 4 commands to deliver the same piece to the receiver at row 8, column 8. The controlled carrier would need 4 commands to deliver the same piece to the receiver at row 8, column 10.
- Passe 5 — The controlled carrier at row 11, column 9 should carry the piece with the white border at row 10, column 9 to the receiver at row 8, column 9. The selected route requires 3 remaining commands. This route needs the fewest commands among 3 complete routes. SIC would need 4 commands to deliver the same piece to the receiver at row 8, column 8. SIC would need 4 commands to deliver the same piece to the receiver at row 8, column 10.

**Check · proposé**

- Hérité — Check whether the part follows the controlled piece and keeps the same relative position when it moves.
- Composition identique — Check whether the piece with the white border at row 10, column 9 follows the controlled carrier at row 11, column 9 when the controlled carrier moves. Check whether the piece with the white border at row 10, column 9 keeps the relative position to the controlled carrier.

**Observed · hérité conservé**

- Hérité — The controlled piece moved from row 11, column 9 to row 10, column 9. The part moved from row 10, column 9 to row 9, column 9 with it, keeping the same relative position.
- Composition identique — 44 pixels changed. The return supported the prediction after Up.

### WA30 L1 A5

Geste local 5 · Preuves 4, 1, 2, 3 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — An earlier move showed an attached part following the controlled piece. Deliver the part with the white border at row 9, column 9 to the receiving cell at row 8, column 9. 2 commands remain on the selected route. It has the fewest commands among 3 routes the model could complete.
- Passe 4 — Action 4 showed that a held piece followed the controlled carrier. The controlled carrier at row 10, column 9 should carry the piece with the white border at row 9, column 9 to the receiver at row 8, column 9. The selected route requires 2 remaining commands. The model found 3 complete routes. The selection minimizes the count of the commands. The controlled carrier would need 3 commands to deliver the same piece to the receiver at row 8, column 8. The controlled carrier would need 3 commands to deliver the same piece to the receiver at row 8, column 10. The next move requires the clearance of the site at row 9, column 9 and the site at row 8, column 9.
- Passe 5 — Action 4 showed that a held piece followed the controlled carrier. The controlled carrier at row 10, column 9 should carry the piece with the white border at row 9, column 9 to the receiver at row 8, column 9. The selected route requires 2 remaining commands. This route needs the fewest commands among 3 complete routes. SIC would need 3 commands to deliver the same piece to the receiver at row 8, column 8. SIC would need 3 commands to deliver the same piece to the receiver at row 8, column 10. The next move needs space at row 9, column 9 and row 8, column 9.

**Check · proposé**

- Hérité — The controlled piece should reach row 9, column 9 facing up. The attached part should follow to row 8, column 9.
- Composition identique — Check whether the controlled carrier at row 10, column 9 reaches the position at row 9, column 9. Check whether the controlled carrier at row 10, column 9 has the upward orientation. Check whether the piece with the white border at row 9, column 9 reaches the position at row 8, column 9. Check whether the held cargo preserves the offset of the controlled carrier at row 10, column 9.

**Observed · hérité conservé**

- Hérité — The controlled piece moved from row 10, column 9 to row 9, column 9 and kept its facing. The attached part moved with it to row 8, column 9. Receiving cells occupied changed from 0 to 1 of 3.
- Composition identique — 45 pixels changed. The return supported the prediction after Up.

### WA30 L1 A12

Geste local 12 · Preuves 11, 6, 7, 8, 9, 10, 4, 5 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — An earlier move showed an attached part following the controlled piece. Deliver the part with the white border at row 7, column 12 to the receiving cell at row 8, column 10. 4 commands remain on the selected route. It has the fewest commands among 2 routes the model could complete.
- Passe 4 — The earlier observation showed that a held piece followed the controlled carrier. The controlled carrier at row 8, column 12 should carry the piece with the white border at row 7, column 12 to the receiver at row 8, column 10. The selected route requires 4 remaining commands. The model found 2 complete routes. The selection minimizes the count of the commands. The controlled carrier would need 8 commands to deliver the same piece to the receiver at row 8, column 8.
- Passe 5 — The earlier observation showed that a held piece followed the controlled carrier. The controlled carrier at row 8, column 12 should carry the piece with the white border at row 7, column 12 to the receiver at row 8, column 10. The selected route requires 4 remaining commands. This route needs the fewest commands among 2 complete routes. SIC would need 8 commands to deliver the same piece to the receiver at row 8, column 8.

**Check · proposé**

- Hérité — Check whether the part follows the controlled piece and keeps the same relative position when it moves.
- Composition identique — Check whether the piece with the white border at row 7, column 12 follows the controlled carrier at row 8, column 12 when the controlled carrier moves. Check whether the piece with the white border at row 7, column 12 keeps the relative position to the controlled carrier.

**Observed · hérité conservé**

- Hérité — The controlled piece moved from row 8, column 12 to row 9, column 12. The part moved from row 7, column 12 to row 8, column 12 with it, keeping the same relative position.
- Composition identique — 44 pixels changed. The return supported the prediction after Down.

### WA30 L2 A33

Geste local 7 · Preuves 32, 29, 30, 31 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — Deliver the part with the black border at row 8, column 9 to the receiving cell at row 8, column 5. Approach row 7, column 9 to put the part in front for an attachment test. 13 commands remain on the selected route. It has the fewest commands among 114 routes the model could complete.
- Passe 4 — The return of action 32 contradicted the projected placement. The earlier route expected a piece with the black border at row 8, column 10. The return of action 32 showed no piece at row 8, column 10. The earlier route expected no piece at row 8, column 9. The return of action 32 showed a piece with the black border at row 8, column 9. Deliver the piece with the black border at row 8, column 9 to the receiver at row 8, column 5. The selected route requires 13 remaining commands. The model found 114 complete routes. The selection minimizes the count of the commands. The order of the orientations resolves the tie. The controlled carrier at row 5, column 4 approaches the position at row 7, column 9 to align the orientation toward the piece with the black border at row 8, column 9 to prepare a test of attachment.
- Passe 5 — The earlier route expected a piece with the black border at row 8, column 10, but the return of action 32 showed no piece at row 8, column 10. The earlier route expected no piece at row 8, column 9, but the return of action 32 showed a piece with the black border at row 8, column 9. Deliver the piece with the black border at row 8, column 9 to the receiver at row 8, column 5. The selected route requires 13 remaining commands. This route needs the fewest commands among 114 complete routes. The order of the orientations resolves the tie. The controlled carrier at row 5, column 4 approaches the position at row 7, column 9 to align the orientation toward the piece with the black border at row 8, column 9 to prepare a test of attachment.

**Check · proposé**

- Hérité — The controlled piece should reach row 6, column 4 facing down.
- Composition identique — Check whether the controlled carrier at row 5, column 4 reaches the position at row 6, column 4. Check whether the controlled carrier at row 5, column 4 has the downward orientation.

**Observed · hérité conservé**

- Hérité — The controlled piece moved from row 5, column 4 to row 6, column 4 and kept its facing.
- Composition identique — A pattern moved from pixel (13, 17) to pixel (13, 21). The return supported the prediction after Down.

### WA30 L2 A71

Geste local 45 · Preuves 70 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — The board offers directional commands, and SIC still needs to identify which piece responds to one.
- Composition identique — The control of the piece remains unclear. Test Up to identify the moving piece.

**Check · proposé**

- Hérité — Compare the positions of the shapes and check for one that moves by a regular step.
- Composition identique — Compare the pattern at pixel (13, 33) and the pattern at pixel (41, 25). Check whether the pattern at pixel (13, 33) moves or the pattern at pixel (41, 25) moves. Measure the displacement of each moving pattern to check whether the size of the step stays unchanged.

**Observed · hérité conservé**

- Hérité — One pixel changed at row 64, column 24.
- Composition identique — 1 pixel changed.

### WA30 L2 A72

Geste local 46 · Preuves 71 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — The board offers directional commands, and SIC still needs to identify which piece responds to one.
- Composition identique — The control of the piece remains unclear. Test Down to identify the moving piece.

**Check · proposé**

- Hérité — Compare the positions of the shapes and check for one that moves by a regular step.
- Composition identique — Compare the pattern at pixel (13, 33) and the pattern at pixel (41, 25). Check whether the pattern at pixel (13, 33) moves or the pattern at pixel (41, 25) moves. Measure the displacement of each moving pattern to check whether the size of the step stays unchanged.

**Observed · hérité conservé**

- Hérité — A visible shape moved from (12, 36) to (12, 40) in board pixels. A patch of 64 connected pixels changed between row 25, column 37 and row 32, column 44. 1 other region changed.
- Composition identique — A pattern moved from pixel (13, 37) to pixel (13, 41).

### WA30 L2 A73

Geste local 47 · Preuves 72 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — The board offers directional commands, and SIC still needs to identify which piece responds to one.
- Composition identique — The control of the piece remains unclear. Test Left to identify the moving piece.

**Check · proposé**

- Hérité — Compare the positions of the shapes and check for one that moves by a regular step.
- Composition identique — Compare the pattern at pixel (13, 33) and the pattern at pixel (41, 25). Check whether the pattern at pixel (13, 33) moves or the pattern at pixel (41, 25) moves. Measure the displacement of each moving pattern to check whether the size of the step stays unchanged.

**Observed · hérité conservé**

- Hérité — A visible shape moved from (36, 24) to (32, 24) in board pixels. A patch of 28 connected pixels changed between row 41, column 9 and row 44, column 15. 2 other regions changed.
- Composition identique — A pattern moved from pixel (37, 25) to pixel (33, 25).

### WA30 L2 A81

Geste local 55 · Preuves 80, 65, 66, 67, 68, 69, 70, 33, 32, 49, 50, 51 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — The part is already over the receiving cell at row 10, column 5. Releasing it tests whether it stays there in its resting state.
- Composition identique — The piece with the black border at row 10, column 5 occupies the receiver at row 10, column 5. The controlled carrier at row 11, column 2 should stay in place. The attachment of the piece with the black border at row 10, column 5 remains unconfirmed. Space tests the detachment of the piece with the black border at row 10, column 5. Check whether the piece with the black border at row 10, column 5 has the resting appearance.

**Check · proposé**

- Hérité — The part should remain at row 10, column 5 after detaching.
- Composition identique — Check whether the piece with the black border at row 10, column 5 stays on the receiver at row 10, column 5. Check whether the piece with the black border at row 10, column 5 has the resting appearance. Check whether the controlled carrier at row 11, column 2 stays at row 11, column 2. Check whether the controlled carrier at row 11, column 2 has the rightward orientation.

**Observed · hérité conservé**

- Hérité — The part stayed at row 10, column 5 and returned to its resting appearance. The controlled piece is free to move again.
- Composition identique — The controlled carrier stayed at row 11, column 2. The carrier kept the rightward orientation. The border of the piece at row 10, column 5 changed from black to dark gray. The piece at row 10, column 5 had the resting appearance. The contact with the controlled carrier remained unconfirmed.

### WA30 L7 A379

Geste local 9 · Preuves 378, 373, 374, 375, 376, 377, 33, 338, 32, 326, 327, 347, 348, 349 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The part at row 9, column 13 is still on the handoff tile. The other moving piece is one square from the open contact at row 8, column 14. Wait to see whether it moves there from row 9, column 14. SIC allows up to 2 waits here. This is wait 1.
- Composition identique — The piece at row 9, column 13 occupies the shared site. The other carrier at row 9, column 14 is 1 cell from the contact at row 8, column 14. This turn is the first turn of 2 waiting turns. The controlled carrier stays at row 8, column 13 to check whether the other carrier reaches the contact at row 8, column 14.

**Check · proposé**

- Hérité — Compare the controlled piece’s position and facing after this input. Check whether the other moving piece reaches the open square at row 8, column 14.
- Passe 4 — Check whether the other carrier at row 9, column 14 reaches the open contact at row 8, column 14. Check whether the controlled carrier stays at row 8, column 13. Check whether the controlled carrier at row 8, column 13 keeps the rightward orientation.
- Passe 5 — Check whether the other carrier at row 9, column 14 reaches the open contact at row 8, column 14. Check whether the controlled carrier stays at row 8, column 13 and it keeps the rightward orientation.

**Observed · hérité conservé**

- Hérité — The controlled piece waited. The tracked parts kept their positions. The other moving piece stayed at row 9, column 14.
- Composition identique — 13 pixels changed. The return supported the prediction after Space.

### WA30 L7 A380

Geste local 10 · Preuves 379, 374, 375, 376, 377, 378, 33, 338, 32, 326, 327, 347, 348, 349 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — SIC can wait once more from the same position. The other moving piece is one square from the open contact at row 8, column 14. Wait to see whether it moves there from row 9, column 14. SIC allows up to 2 waits here. This is wait 2.
- Composition identique — The piece at row 9, column 13 occupies the shared site. The other carrier at row 9, column 14 is 1 cell from the contact at row 8, column 14. This turn is the last turn of 2 waiting turns. The controlled carrier stays at row 8, column 13 to check whether the other carrier reaches the contact at row 8, column 14.

**Check · proposé**

- Hérité — Compare the controlled piece’s position and facing after this input. Check whether the other moving piece reaches the open square at row 8, column 14.
- Passe 4 — Check whether the other carrier at row 9, column 14 reaches the open contact at row 8, column 14. Check whether the controlled carrier stays at row 8, column 13. Check whether the controlled carrier at row 8, column 13 keeps the rightward orientation.
- Passe 5 — Check whether the other carrier at row 9, column 14 reaches the open contact at row 8, column 14. Check whether the controlled carrier stays at row 8, column 13 and it keeps the rightward orientation.

**Observed · proposé**

- Hérité — The controlled piece waited. The tracked parts kept their positions. The other moving piece reached row 8, column 14. Its visible outline now supports a contact test.
- Composition identique — The controlled carrier stayed at row 8, column 13. The carrier kept the rightward orientation. The tracked pieces stayed in place. The other carrier moved from row 9, column 14 to row 8, column 14. SIC can test the contact at row 8, column 14.

### WA30 L7 A381

Geste local 11 · Preuves 380, 375, 376, 377, 378, 379, 33, 338, 32, 326, 327, 347, 348, 349 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The other moving piece is directly in front at row 8, column 14. Contact tests whether it can be removed from the delivery route.
- Composition identique — The other carrier at row 8, column 14 is in front of the controlled carrier at row 8, column 13. Check whether Space clears the route of the delivery.

**Check · proposé**

- Hérité — Check whether the other moving piece leaves the contact square while the controlled piece keeps its position and facing.
- Composition identique — Check whether the other carrier leaves the contact at row 8, column 14. Check whether the controlled carrier at row 8, column 13 stays at row 8, column 13. Check whether the controlled carrier at row 8, column 13 has the rightward orientation.

**Observed · hérité conservé**

- Hérité — The other moving piece disappeared after contact at row 8, column 14. Earlier, SIC saw it move a part out of a receiving cell.
- Composition identique — The controlled carrier stayed at row 8, column 13. The carrier kept the rightward orientation. The other carrier disappeared from row 8, column 14 after the contact.

### WA30 L7 A403

Geste local 33 · Preuves 402, 397, 398, 399, 400, 401, 33, 381, 387, 32, 326, 327, 392, 393, 394 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — An earlier move showed an attached part following the controlled piece. Deliver the part with the white border at row 9, column 13 to the receiving cell at row 9, column 4. 10 commands remain on the selected route. This is the only complete route the model found.
- Composition identique — The earlier observation showed that a held piece followed the controlled carrier. The controlled carrier at row 9, column 12 should carry the piece with the white border at row 9, column 13 to the receiver at row 9, column 4. The selected route requires 10 remaining commands. The model found 1 complete route. The carrier should move to row 9, column 11, so the held piece can move to row 9, column 12.

**Check · proposé**

- Hérité — The controlled piece should reach row 9, column 11 facing right. The attached part should follow to row 9, column 12. Parts outside the move should keep their positions and borders.
- Composition identique — Check whether the controlled carrier at row 9, column 12 reaches the position at row 9, column 11. Check whether the controlled carrier at row 9, column 12 has the rightward orientation. Check whether the piece with the white border at row 9, column 13 reaches the position at row 9, column 12. Check whether the held cargo preserves the offset of the controlled carrier at row 9, column 12. Check whether the other pieces preserve the positions and the borders.

**Observed · proposé**

- Hérité — The controlled piece moved to row 9, column 11. The attached part kept the same offset.
- Composition identique — The controlled carrier reached the expected position at row 9, column 11. The held piece moved from row 9, column 13 to row 9, column 12 with the controlled carrier. The piece kept its offset.

### WA30 L8 A451

Geste local 39 · Preuves 450, 445, 446, 447, 448, 449, 33, 381, 32, 326, 327, 392, 393, 394 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — Earlier turns suggest the other moving piece will reach row 14, column 11 in 1 turn. The route reaches row 14, column 10 in time to face it and test contact.
- Composition identique — The controlled carrier must have the rightward orientation at row 14, column 10 to prepare the contact with the other carrier at row 14, column 11. The earlier returns predict the arrival of the other carrier at row 14, column 11 after 1 turn. The controlled carrier at row 14, column 10 rotates in place toward the contact at row 14, column 11 to prepare the test of the contact. Check whether the contact clears the route of the delivery.

**Check · proposé**

- Hérité — The controlled piece should stay at row 14, column 10 facing right. Check whether the other moving piece is visible at the contact square at row 14, column 11 this turn.
- Composition identique — Check whether the controlled carrier at row 14, column 10 stays at row 14, column 10. Check whether the controlled carrier at row 14, column 10 has the rightward orientation. Check whether the other carrier appears on the current turn at row 14, column 11.

**Observed · proposé**

- Hérité — The controlled piece stayed at row 14, column 10 and changed its facing. The other moving piece is visible at row 12, column 11. Its forecast contact square was row 14, column 11.
- Composition identique — The controlled carrier stayed at row 14, column 10. The orientation of the controlled carrier changed from the downward orientation to the rightward orientation. The route predicted the contact at row 14, column 11, but the other carrier appeared at row 12, column 11.

### WA30 L8 A452

Geste local 40 · Preuves 451, 446, 447, 448, 449, 450, 33, 381, 32, 326, 327, 392, 393, 394 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The route ends at row 12, column 10, facing the other moving piece at row 12, column 11. From there SIC can test contact and see whether it clears the delivery route.
- Composition identique — The earlier route expected the other carrier at row 14, column 11. The return of action 451 showed the other carrier at row 12, column 11. The controlled carrier must have the rightward orientation at row 12, column 10 to prepare the contact with the other carrier at row 12, column 11. Check whether the contact clears the route of the delivery.

**Check · proposé**

- Hérité — The controlled piece should reach row 13, column 10 facing up.
- Composition identique — Check whether the controlled carrier at row 14, column 10 reaches the position at row 13, column 10. Check whether the controlled carrier at row 14, column 10 has the upward orientation.

**Observed · proposé**

- Hérité — The controlled piece moved to row 13, column 10.
- Composition identique — The controlled carrier moved from row 14, column 10 to row 13, column 10. The orientation of the controlled carrier changed from the rightward orientation to the upward orientation. The other carrier moved from row 12, column 11 to row 11, column 11.

### WA30 L8 A487

Geste local 75 · Preuves 486, 481, 482, 483, 484, 485, 33, 381, 32, 326, 327, 392, 393, 394 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — Deliver the part with the white border at row 12, column 13 to the receiving cell at row 4, column 12. 24 commands remain on the selected route. It has the fewest commands among 3 routes the model could complete.
- Passe 4 — The controlled carrier at row 12, column 14 should carry the piece with the white border at row 12, column 13 to the receiver at row 4, column 12. The selected route requires 24 remaining commands. The model found 3 complete routes. The selection minimizes the count of the commands. The controlled carrier would need 27 commands to deliver the same piece to the receiver at row 4, column 15. The controlled carrier would need 28 commands to deliver the same piece to the receiver at row 3, column 15. The next move requires the clearance of the site at row 11, column 14 and the site at row 11, column 13.
- Passe 5 — The controlled carrier at row 12, column 14 should carry the piece with the white border at row 12, column 13 to the receiver at row 4, column 12. The selected route requires 24 remaining commands. This route needs the fewest commands among 3 complete routes. SIC would need 27 commands to deliver the same piece to the receiver at row 4, column 15. SIC would need 28 commands to deliver the same piece to the receiver at row 3, column 15. The next move needs space at row 11, column 14 and row 11, column 13.

**Check · proposé**

- Hérité — The controlled piece should reach row 11, column 14 facing left. The attached part should follow to row 11, column 13.
- Composition identique — Check whether the controlled carrier at row 12, column 14 reaches the position at row 11, column 14. Check whether the controlled carrier at row 12, column 14 has the leftward orientation. Check whether the piece with the white border at row 12, column 13 reaches the position at row 11, column 13. Check whether the held cargo preserves the offset of the controlled carrier at row 12, column 14.

**Observed · proposé**

- Hérité — The controlled piece moved to row 11, column 14. The attached part kept the same offset.
- Composition identique — The controlled carrier reached the expected position at row 11, column 14. The held piece moved from row 12, column 13 to row 11, column 13 with the controlled carrier. The piece kept its offset.

### WA30 L8 A512

Geste local 100 · Preuves 510, 505, 506, 507, 508, 509, 33, 381, 32, 326, 327, 392, 393, 394 · Contrôle natif contredit.

**Why · proposé**

- Hérité — Deliver the part at row 4, column 3 to the receiving cell at row 4, column 13. Approach row 5, column 3 to put the part in front for an attachment test. 25 commands remain on the selected route.
- Composition identique — The return of action 511 supported the prediction. Deliver the piece with the dark gray border at row 4, column 3 to the receiver at row 4, column 13. The selected route requires 25 remaining commands. The controlled carrier at row 5, column 13 approaches the position at row 5, column 3 to align the orientation toward the piece with the dark gray border at row 4, column 3 to prepare a test of attachment.

**Check · proposé**

- Hérité — The controlled piece should reach row 5, column 12 facing left. Parts tracked for this route should match their projected positions and borders.
- Composition identique — Check whether the controlled carrier at row 5, column 13 reaches the position at row 5, column 12. Check whether the controlled carrier at row 5, column 13 has the leftward orientation. Check whether no piece occupies the site at row 4, column 13. Check whether the piece at row 4, column 3 has a dark gray border.

**Observed · proposé**

- Hérité — The controlled piece reached row 5, column 12 as predicted. The part at row 4, column 3 showed border color 5. The route expected color 4.
- Composition identique — The controlled carrier reached the expected position at row 5, column 12. The piece at row 4, column 3 had a black border, but the route predicted a dark gray border. No piece occupied row 4, column 13.

### WA30 L8 A513

Geste local 101 · Preuves 512, 507, 508, 509, 510, 511, 33, 381, 32, 326, 327 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — Deliver the part with the dark gray border at row 3, column 2 to the receiving cell at row 4, column 15. Approach row 3, column 3 to put the part in front for an attachment test. 29 commands remain on the selected route. It has the fewest commands among 10 routes the model could complete.
- Passe 4 — The return of action 512 contradicted the projected placement. The earlier route expected a piece with the dark gray border at row 4, column 3. The return of action 512 showed a piece with the black border at row 4, column 3. Deliver the piece with the dark gray border at row 3, column 2 to the receiver at row 4, column 15. The selected route requires 29 remaining commands. The model found 10 complete routes. The selection minimizes the count of the commands. The controlled carrier at row 5, column 12 approaches the position at row 3, column 3 to align the orientation toward the piece with the dark gray border at row 3, column 2 to prepare a test of attachment.
- Passe 5 — The earlier route expected a piece with the dark gray border at row 4, column 3, but the return of action 512 showed a piece with the black border at row 4, column 3. Deliver the piece with the dark gray border at row 3, column 2 to the receiver at row 4, column 15. The selected route requires 29 remaining commands. This route needs the fewest commands among 10 complete routes. The controlled carrier at row 5, column 12 approaches the position at row 3, column 3 to align the orientation toward the piece with the dark gray border at row 3, column 2 to prepare a test of attachment.

**Check · proposé**

- Hérité — The controlled piece should reach row 5, column 11 facing left. Parts tracked for this route should match their projected positions and borders.
- Composition identique — Check whether the controlled carrier at row 5, column 12 reaches the position at row 5, column 11. Check whether the controlled carrier at row 5, column 12 has the leftward orientation. Check whether no piece occupies the site at row 4, column 15. Check whether the piece at row 3, column 2 has a dark gray border.

**Observed · proposé**

- Hérité — The controlled piece moved to row 5, column 11.
- Composition identique — The controlled carrier reached the expected position at row 5, column 11. No piece occupied row 4, column 15. The piece at row 3, column 2 had a dark gray border.

### WA30 L9 A557

Geste local 10 · Preuves 556, 551, 552, 553, 554, 555, 33, 381, 32, 326, 327, 509, 510, 511 · Contrôle natif contredit.

**Why · proposé**

- Hérité — Approach row 9, column 13 to face the part at row 8, column 13 before carrying it to the handoff tile at row 4, column 13. The other piece can then try collecting it from the other side. This leg has 6 moves left. This route uses 10 movement commands, the fewest among 7 projected routes.
- Passe 4 — The controlled carrier at row 5, column 12 approaches the position at row 9, column 13 to align the orientation toward the piece with the dark gray border at row 8, column 13 to prepare a test of attachment. The destination of the piece with the dark gray border at row 8, column 13 is the shared site at row 4, column 13. The placement at row 4, column 13 may allow the other carrier to test the pickup of the same piece from row 3, column 13. The current leg requires 6 remaining moves. The selected route requires 10 commands for movement. The selected route minimizes the count of the commands among 7 compared routes.
- Passe 5 — The controlled carrier at row 5, column 12 approaches the position at row 9, column 13 to align the orientation toward the piece with the dark gray border at row 8, column 13 to prepare a test of attachment. The planned destination is the shared site at row 4, column 13. The placement at row 4, column 13 may allow the other carrier to test the pickup of the same piece from row 3, column 13. The current leg requires 6 remaining moves. This route uses 10 commands for movement. It needs the fewest commands among 7 compared routes.

**Check · proposé**

- Hérité — The controlled piece should reach row 6, column 12 facing down. Parts tracked for this route should match their projected positions and borders.
- Composition identique — Check whether the controlled carrier at row 5, column 12 reaches the position at row 6, column 12. Check whether the controlled carrier at row 5, column 12 has the downward orientation. Check whether no piece occupies the site at row 4, column 13. Check whether the piece at row 8, column 13 has a dark gray border.

**Observed · proposé**

- Hérité — The controlled piece reached row 6, column 12 as predicted. The part at row 4, column 12 showed border color 5. The route expected color 3.
- Composition identique — The controlled carrier reached the expected position at row 6, column 12. The piece at row 4, column 12 had a black border, but the route predicted a gray border. No piece occupied row 4, column 13. The piece at row 8, column 13 had a dark gray border.

### WA30 L9 A558

Geste local 11 · Preuves 557, 552, 553, 554, 555, 556, 33, 381, 32, 326, 327, 509, 510, 511 · Contrôle natif contredit.

**Why · proposé**

- Hérité — Approach row 9, column 13 to face the part at row 8, column 13 before carrying it to the handoff tile at row 4, column 13. The other piece can then try collecting it from the other side. This leg has 5 moves left. This route uses 9 movement commands, the fewest among 7 projected routes.
- Passe 4 — The return of action 557 contradicted the projected placement. The earlier route expected a piece with the gray border at row 4, column 12. The return of action 557 showed a piece with the black border at row 4, column 12. The controlled carrier at row 6, column 12 approaches the position at row 9, column 13 to align the orientation toward the piece with the dark gray border at row 8, column 13 to prepare a test of attachment. The destination of the piece with the dark gray border at row 8, column 13 is the shared site at row 4, column 13. The placement at row 4, column 13 may allow the other carrier to test the pickup of the same piece from row 3, column 13. The current leg requires 5 remaining moves. The selected route requires 9 commands for movement. The selected route minimizes the count of the commands among 7 compared routes.
- Passe 5 — The earlier route expected a piece with the gray border at row 4, column 12, but the return of action 557 showed a piece with the black border at row 4, column 12. The controlled carrier at row 6, column 12 approaches the position at row 9, column 13 to align the orientation toward the piece with the dark gray border at row 8, column 13 to prepare a test of attachment. The planned destination is the shared site at row 4, column 13. The placement at row 4, column 13 may allow the other carrier to test the pickup of the same piece from row 3, column 13. The current leg requires 5 remaining moves. This route uses 9 commands for movement. It needs the fewest commands among 7 compared routes.

**Check · proposé**

- Hérité — The controlled piece should reach row 7, column 12 facing down. Parts tracked for this route should match their projected positions and borders.
- Composition identique — Check whether the controlled carrier at row 6, column 12 reaches the position at row 7, column 12. Check whether the controlled carrier at row 6, column 12 has the downward orientation. Check whether no piece occupies the site at row 4, column 13. Check whether the piece at row 8, column 13 has a dark gray border.

**Observed · proposé**

- Hérité — The controlled piece reached row 7, column 12 as predicted. A part was detected at row 4, column 13, where the route expected none.
- Composition identique — The controlled carrier reached the expected position at row 7, column 12. The route expected no piece at row 4, column 13, but the return showed a piece with a black border. The piece at row 8, column 13 had a dark gray border.

### WA30 L9 A559

Geste local 12 · Preuves 558, 553, 554, 555, 556, 557, 33, 381, 32, 326, 327, 509, 510, 511 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — Approach row 9, column 13 to face the part at row 8, column 13 before carrying it to the handoff tile at row 4, column 12. The other piece can then try collecting it from the other side. This leg has 4 moves left. This route uses 9 movement commands, the fewest among 7 projected routes.
- Passe 4 — The return of action 558 contradicted the projected placement. The earlier route expected no piece at row 4, column 13. The return of action 558 showed a piece with the black border at row 4, column 13. The controlled carrier at row 7, column 12 approaches the position at row 9, column 13 to align the orientation toward the piece with the dark gray border at row 8, column 13 to prepare a test of attachment. The destination of the piece with the dark gray border at row 8, column 13 is the shared site at row 4, column 12. The placement at row 4, column 12 may allow the other carrier to test the pickup of the same piece from row 3, column 12. The current leg requires 4 remaining moves. The selected route requires 9 commands for movement. The selected route minimizes the count of the commands among 7 compared routes.
- Passe 5 — The earlier route expected no piece at row 4, column 13, but the return of action 558 showed a piece with the black border at row 4, column 13. The controlled carrier at row 7, column 12 approaches the position at row 9, column 13 to align the orientation toward the piece with the dark gray border at row 8, column 13 to prepare a test of attachment. The planned destination is the shared site at row 4, column 12. The placement at row 4, column 12 may allow the other carrier to test the pickup of the same piece from row 3, column 12. The current leg requires 4 remaining moves. This route uses 9 commands for movement. It needs the fewest commands among 7 compared routes.

**Check · proposé**

- Hérité — The controlled piece should reach row 8, column 12 facing down. Parts tracked for this route should match their projected positions and borders.
- Composition identique — Check whether the controlled carrier at row 7, column 12 reaches the position at row 8, column 12. Check whether the controlled carrier at row 7, column 12 has the downward orientation. Check whether no piece occupies the site at row 4, column 12. Check whether the piece at row 8, column 13 has a dark gray border.

**Observed · proposé**

- Hérité — The controlled piece moved to row 8, column 12.
- Composition identique — The controlled carrier reached the expected position at row 8, column 12. No piece occupied row 4, column 12. The piece at row 8, column 13 had a dark gray border.

### WA30 L9 A612

Geste local 65 · Preuves 610, 605, 606, 607, 608, 609, 33, 596, 32, 326, 327 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — An earlier turn showed the other piece move the part now at row 8, column 8. Wait to see whether it moves this part farther. Check which of the 5 remaining receiving cells acquire a resting part.
- Passe 4 — The return of action 611 supported the prediction. The earlier observation showed that the other carrier moved the tracked piece to row 8, column 8. The free square allows the clearance of the delivery. The controlled carrier at row 8, column 9 moves to the landing at row 9, column 9 to allow the clearance of the delivery of the other carrier. The earlier observation showed that 5 unfilled receivers needed resting pieces. Check whether the other carrier advances the delivery.
- Passe 5 — The return of action 611 supported the prediction. The earlier observation showed that the other carrier moved the tracked piece to row 8, column 8. The controlled carrier at row 8, column 9 moves to the landing at row 9, column 9 to leave space for the other carrier. The earlier observation showed that 5 unfilled receivers needed resting pieces. Check whether the other carrier advances the delivery.

**Check · hérité conservé**

- Hérité — The controlled piece should reach row 9, column 9 facing down. Watch whether an undelivered part moves.
- Composition identique — Check whether the controlled carrier at row 8, column 9 reaches the position at row 9, column 9. Check whether the controlled carrier at row 8, column 9 has the downward orientation. Check whether the tracked piece with the earlier position at row 8, column 8 moves. Check whether the presence of the resting pieces changes among the tracked receivers at row 5, column 7, row 4, column 8, row 5, column 8, row 6, column 8, and row 7, column 14.

**Observed · proposé**

- Hérité — The controlled piece moved to row 9, column 9. 1 other part moved during this turn. Receiving cells occupied changed from 8 to 9 of 13.
- Composition identique — The controlled carrier moved from row 8, column 9 to row 9, column 9. The carrier kept the downward orientation. A piece moved from row 7, column 8 to row 6, column 8. 8 of 13 receivers were occupied before the move and 9 of 13 receivers are occupied after the move.

### WA30 L9 A613

Geste local 66 · Preuves 610, 605, 606, 607, 608, 609, 33, 596, 32, 326, 327 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — Move to the free square at row 8, column 9 to give the other piece room for its delivery. Check which of the 5 remaining receiving cells acquire a resting part.
- Passe 4 — The return of action 612 supported the prediction. The earlier observation showed that the other carrier moved the tracked piece to row 8, column 8. The free square allows the clearance of the delivery. The controlled carrier at row 9, column 9 moves to the landing at row 10, column 9 to allow the clearance of the delivery of the other carrier. The earlier observation showed that 5 unfilled receivers needed resting pieces. Check whether the other carrier advances the delivery.
- Passe 5 — The return of action 612 supported the prediction. The earlier observation showed that the other carrier moved the tracked piece to row 8, column 8. The controlled carrier at row 9, column 9 moves to the landing at row 10, column 9 to leave space for the other carrier. The earlier observation showed that 5 unfilled receivers needed resting pieces. Check whether the other carrier advances the delivery.

**Check · hérité conservé**

- Hérité — The controlled piece should reach row 10, column 9 facing down. Watch whether an undelivered part moves.
- Composition identique — Check whether the controlled carrier at row 9, column 9 reaches the position at row 10, column 9. Check whether the controlled carrier at row 9, column 9 has the downward orientation. Check whether the tracked piece with the earlier position at row 8, column 8 moves. Check whether the presence of the resting pieces changes among the tracked receivers at row 5, column 7, row 4, column 8, row 5, column 8, row 6, column 8, and row 7, column 14.

**Observed · hérité conservé**

- Hérité — In the winning animation, the receiving cell at row 6, column 8 now shows a resting part. 9 of 13 measured receiving cells show a resting part in this frame. The full winning arrangement remains open. The game recorded another completed level.
- Composition identique — SIC completed level 9.

## GABA

### GABA L6 A346

Geste local 1 · Preuves 345, 241, 242 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The same kind of marker predicted an arrival in an earlier level. This marker points to column 55, row 9. Up produced the earlier arrival and can test whether the marker still works here.
- Passe 4 — Up produced an arrival at pixel (55, 44). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (55, 9). Test Up to check whether the piece at pixel (55, 14) covers the current mark.
- Passe 5 — Up produced an arrival at pixel (55, 44). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (55, 9), so test Up to check whether the piece at pixel (55, 14) covers the current mark.

**Check · proposé**

- Hérité — Check whether the piece at column 55, row 14 covers column 55, row 9 while the matching pieces stay in place.
- Composition identique — Check whether the piece at pixel (55, 14) covers pixel (55, 9).

**Observed · proposé**

- Hérité — The tracked piece was at column 55, row 14 after the command. The marker at column 55, row 9 did not predict a new arrival for it.
- Composition identique — The tracked piece at pixel (55, 14) stayed in place. The mark at pixel (55, 9) did not predict a new arrival.

### GABA L6 A347

Geste local 2 · Preuves 346, 241, 242 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The same kind of marker predicted an arrival in an earlier level. This marker points to column 55, row 9. Up produced the earlier arrival and can test whether the marker still works here.
- Passe 4 — Up produced an arrival at pixel (55, 44). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (55, 9). The last return contradicted the earlier prediction. Up can test an untried pairing of the piece at pixel (55, 14) and the indicator at pixel (55, 9).
- Passe 5 — The last return contradicted the prediction for the piece at pixel (55, 14) and the 5-pixel-wide indicator at pixel (55, 9). Up produced an arrival at pixel (55, 44). Use Up to test an untried pairing between the piece at pixel (55, 14) and the 1-pixel-wide indicator at pixel (55, 9).

**Check · proposé**

- Hérité — Check whether the piece at column 55, row 14 covers column 55, row 9 while the matching pieces stay in place.
- Composition identique — Check whether the piece at pixel (55, 14) covers pixel (55, 9).

**Observed · proposé**

- Hérité — The tracked piece was at column 55, row 14 after the command. The marker at column 55, row 9 did not predict a new arrival for it.
- Composition identique — The tracked piece at pixel (55, 14) stayed in place. The mark at pixel (55, 9) did not predict a new arrival.

### GABA L6 A357

Geste local 12 · Preuves 356, 351, 352, 353, 354, 355, 1, 2 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — Move the attached group onto the receiving cells at row 9, column 2. From row 8, column 2, the controlled piece can release it in place. The approach takes 9 moves. Starting with Right can reach the same arrangement in the same number of moves. Of the complete routes found while comparing placements, this one uses the fewest commands (91). Placing the first group at row 9, column 2 leaves a route to deliver the remaining groups.
- Composition identique — Action 356 showed that 1 of 4 tiles changed color, so SIC revised the plan. The held tile at row 2, column 2 cannot enter the occupied cell at row 3, column 2 with Down. Left should move the controlled piece toward row 1, column 1, and the plan uses Down from row 1, column 1. The controlled piece at row 1, column 2 can carry the held tile at row 2, column 2 onto the receiving cell at row 9, column 2. The controlled piece can release it from row 8, column 2. The approach requires 9 moves when the route begins with Left. The shortest route requires 9 moves to the same position at row 8, column 2 when the route begins with Right. The complete route of 91 commands uses the fewest commands among the compared routes. The modeled placement at row 9, column 2 preserves the route for 4 remaining groups.

**Check · proposé**

- Hérité — The controlled piece should reach row 1, column 1. The attached tile should move with it, keeping the same offset.
- Composition identique — Check that the cyan piece moves from row 1, column 2 to row 1, column 1. Check that the tile moves with the cyan piece to occupy the cell at row 2, column 1. Check that 4 other groups stay in place.

**Observed · proposé**

- Hérité — The controlled piece reached row 1, column 1. The attached tile reached row 2, column 1 at the same offset.
- Composition identique — The cyan piece moved from row 1, column 2 to row 1, column 1. The held tile directly below the cyan piece moved from row 2, column 2 to row 2, column 1. The tile kept its offset.

## GRIL

### GRIL L1 A1

Geste local 1 · Preuves 0 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The background is still unconfirmed, so the 3 visible cards remain possible. This is the first available direction that SIC has yet to try on this view. Changing the view could expose empty space that rules out a card.
- Composition identique — The color of the empty space is unconfirmed. All 3 cards remain the candidates. The test order ranks Left first among 2 untried directions. Left may move the red shape at pixel (21, 17) to expose the empty space for the comparison of the red cards. The empty pixels may exclude a card.

**Check · proposé**

- Hérité — Look for the same catalogue and newly exposed background. Compare which cards still fit.
- Composition identique — Check whether the red shape at pixel (21, 17) moves while the red cards stay unchanged. Check whether Left exposes the empty space. Compare the red cards against the returned view.

**Observed · proposé**

- Hérité — The visible shape and exposed background ruled out 2 cards. Only card 1 from the left still fits.
- Composition identique — The shift exposed the black background. The visible red shape and the exposed background excluded 2 cards. The first red card from the left at pixel (12, 54) remains the unique match.

### GRIL L1 A4

Geste local 4 · Preuves 3, 1, 2 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — 3 cards still fit the visible parts and measured background. This direction produced a comparable view earlier. Changing the view could expose empty space that rules out a card.
- Composition identique — 3 cards fit the retained views. Left changed the view in an earlier test. Left may move the blue shape at pixel (50, 23) to expose the empty space for the comparison of the blue cards. The empty pixels may exclude a card.

**Check · proposé**

- Hérité — Look for the same catalogue and newly exposed background. Compare which cards still fit.
- Composition identique — Check whether the blue shape at pixel (50, 23) moves while the blue cards stay unchanged. Check whether Left exposes the empty space. Compare the blue cards against the returned view.

**Observed · proposé**

- Hérité — The visible shape and exposed background ruled out 2 cards. Only card 3 from the left still fits.
- Composition identique — The shift exposed the black background. The visible blue shape and the exposed background excluded 2 cards. The third blue card from the left at pixel (52, 54) remains the unique match.

### GRIL L2 A6

Geste local 1 · Preuves 5, 0, 1, 3, 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The background is still unconfirmed, so the 4 visible cards remain possible. This direction produced a comparable view earlier. Changing the view could expose empty space that rules out a card.
- Composition identique — The color of the empty space is unconfirmed. All 4 cards remain the candidates. Left changed the view in an earlier test. Left may move the red shape at pixel (23, 14) to expose the empty space for the comparison of the red cards. The empty pixels may exclude a card.

**Check · proposé**

- Hérité — Look for the same catalogue and newly exposed background. Compare which cards still fit.
- Composition identique — Check whether the red shape at pixel (23, 14) moves while the red cards stay unchanged. Check whether Left exposes the empty space. Compare the red cards against the returned view.

**Observed · proposé**

- Hérité — The visible shape and exposed background ruled out 3 cards. Only card 2 from the left still fits.
- Composition identique — The shift exposed the black background. The visible red shape and the exposed background excluded 3 cards. The second red card from the left at pixel (25, 54) remains the unique match.

### GRIL L5 A37

Geste local 11 · Preuves 36, 32, 33, 34, 35 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — 2 cards still fit the visible parts and measured background. This direction produced a comparable view earlier. Changing the view could expose empty space that rules out a card.
- Composition identique — 2 cards fit the retained views. Left changed the view in an earlier test. Left may move the purple shape at pixel (41, 24) to expose the empty space for the comparison of the purple cards. The empty pixels may exclude a card.

**Check · proposé**

- Hérité — Look for the same catalogue and newly exposed background. Compare which cards still fit.
- Composition identique — Check whether the purple shape at pixel (41, 24) moves while the purple cards stay unchanged. Check whether Left exposes the empty space. Compare the purple cards against the returned view.

**Observed · proposé**

- Hérité — The view was compared with the measured background. 2 cards still fit.
- Composition identique — The visible purple shape and the measured background excluded no cards. 2 purple cards fit the new view.

### GRIL L6 A47

Geste local 8 · Preuves 46, 43, 44, 45 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — SIC compares the likely information gained per command. A move to the right is projected to rule out 9 possible arrangements across 3 shapes after one shift.
- Composition identique — Right tests the next shift of the cyan shape at pixel (28, 18). The projected view of the red shape at pixel (15, 13), the blue shape at pixel (23, 25), and the cyan shape at pixel (28, 18) may exclude 9 arrangements after 1 shift. SIC compares the projected reduction with the cost of 1 command. The projected view uses 2 pixels for 1 shift. The size of the shift remains unconfirmed.

**Check · proposé**

- Hérité — Check the shift and compare the newly visible parts against the remaining arrangements.
- Composition identique — Check whether the cyan shape at pixel (28, 18) moves toward the rightmost edge of the field while the other shapes stay in place. Check whether the cyan cards stay unchanged. Measure the displacement of the cyan shape at pixel (28, 18). Compare the exposed pixels against the remaining arrangements.

**Observed · proposé**

- Hérité — The shift ruled out 9 possible arrangements across 3 shapes.
- Composition identique — The selected cyan shape at pixel (28, 18) moved 2 pixels toward the rightmost edge of the field. The other shapes stayed in place. The shift excluded 9 possible arrangements for 3 shapes. The new view excluded 3 red cards, 1 blue card, and 5 cyan cards.

### GRIL L6 A74

Geste local 35 · Preuves 73, 67, 68, 69, 70, 71, 72, 46, 47 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — Only card 5 from the left remains for this shape after comparing the collected views.
- Composition identique — The earlier comparison excluded 5 other cards. The fifth cyan card from the left at pixel (47, 54) remains the unique match for the cyan shape at pixel (27, 18).

**Check · proposé**

- Hérité — Look for a confirmation mark on the card or official level progress.
- Composition identique — Check whether the game marks the fifth cyan card from the left at pixel (47, 54) or SIC completes the level.

**Observed · proposé**

- Hérité — The game advanced after the final submission. The board at submission shows card 5 from the left and the visible parts used to identify it. The game recorded another completed level.
- Passe 4 — SIC selected the fifth cyan card from the left at pixel (47, 54). SIC completed level 6.
- Passe 5 — SIC selected the fifth cyan card from the left at pixel (47, 54). The selected card matched the visible cyan pixels at pixel (27, 18) and pixel (37, 33). SIC completed level 6.

## GARE

### GARE L4 A19

Geste local 1 · Preuves 18, 15, 16, 17 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — After this shift, the prepared route needs one move to uncover a slot. No available shift is projected to fill or uncover a slot in one move.
- Passe 4 — No available shift should fill a slot or expose a slot in 1 move. Use the rail at pixel (20, 54) to move the loaded train at pixel (40, 54) to pixel (30, 54). The model predicts 3 transfers after the current shift. The transfer arm at pixel (20, 9) should move the load from pixel (20, 4) to the receiving position at pixel (20, 14). The transfer arm at pixel (25, 9) should move the load from pixel (25, 4) to the receiving position at pixel (25, 14). The transfer arm at pixel (30, 9) should move the load from pixel (30, 4) to the receiving position at pixel (30, 14). The prepared route requires 1 remaining move to expose the slot. The next move should move the empty train at pixel (20, 44) to pixel (25, 44). The transfer arm at pixel (25, 49) should move the load from pixel (25, 54) to the receiving position at pixel (25, 44) to expose the slot at pixel (25, 54) when the next move is complete.
- Passe 5 — No available shift should fill a slot or expose a slot in 1 move. Use the rail at pixel (20, 54) to move the loaded train at pixel (40, 54) to pixel (30, 54). The transfer arm at pixel (20, 9) should move the load from pixel (20, 4) to the receiving position at pixel (20, 14). The transfer arm at pixel (25, 9) should move the load from pixel (25, 4) to the receiving position at pixel (25, 14). The transfer arm at pixel (30, 9) should move the load from pixel (30, 4) to the receiving position at pixel (30, 14). The prepared route requires 1 remaining move to expose the slot. The next move should move the empty train at pixel (20, 44) to pixel (25, 44). The transfer arm at pixel (25, 49) should move the load from pixel (25, 54) to the receiving position at pixel (25, 44) to expose the slot at pixel (25, 54) when the next move is complete.

**Check · hérité conservé**

- Hérité — Check whether the train moves 2 rail cells to the left, with its rear at row 11, column 4. Look for 3 load transfers, including at the arm at row 2, column 4.
- Composition identique — Check whether the loaded train at pixel (40, 54) completes a leftward shift of 2 rail cells with its rear at pixel (20, 54). Check whether the transfer arm at pixel (20, 9) transfers a load. The model predicts 3 transfers. Check whether the transferred load occupies the receiving position at pixel (20, 14). Check whether the transferred load occupies the receiving position at pixel (25, 14). Check whether the transferred load occupies the receiving position at pixel (30, 14).

**Observed · hérité conservé**

- Hérité — The train and transferred loads reached their projected positions.
- Composition identique — The train moved from pixel (40, 54) to pixel (30, 54). A load occupied the receiving position at pixel (20, 14). A load occupied the receiving position at pixel (25, 14). A load occupied the receiving position at pixel (30, 14).

### GARE L4 A33

Geste local 15 · Preuves 32, 28, 29, 30, 31 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — After this shift, the prepared route needs one move to bring a matching shape to a slot. This continues the prepared route.
- Composition identique — The return of action 32 confirmed the predicted placement. Use the rail at pixel (60, 14) to move the loaded train at pixel (23, 14) to pixel (48, 14). The model predicts 7 transfers after the current shift. The transfer arm at pixel (40, 9) should move the load from pixel (40, 4) to the receiving position at pixel (40, 14). The load at pixel (45, 14) should reach the receiving position at pixel (45, 44) through the transfer arms at pixel (45, 19), pixel (45, 29), and pixel (45, 39). The load at pixel (45, 4) should reach the receiving position at pixel (45, 34) through the transfer arms at pixel (45, 9), pixel (45, 19), and pixel (45, 29). The next move should move the loaded train at pixel (50, 54) to pixel (45, 54). The transfer arm at pixel (45, 49) should move the load from pixel (45, 44) to the matching slot at pixel (45, 54) when the next move is complete. The transfer arm at pixel (45, 39) should move the load from pixel (45, 34) to the receiving position at pixel (45, 44) when the next move is complete.

**Check · hérité conservé**

- Hérité — Check whether the train moves 5 rail cells to the right, with its rear at row 3, column 7. Look for 7 load transfers, including at the arm at row 2, column 8.
- Composition identique — Check whether the loaded train at pixel (23, 14) completes a rightward shift of 5 rail cells with its rear at pixel (35, 14). Check whether the transfer arm at pixel (40, 9) transfers a load. The model predicts 7 transfers. Check whether the transferred load occupies the receiving position at pixel (40, 14). Check whether the transferred load occupies the receiving position at pixel (45, 44). Check whether the transferred load occupies the receiving position at pixel (45, 34).

**Observed · hérité conservé**

- Hérité — The train and transferred loads reached their projected positions.
- Composition identique — The train moved from pixel (23, 14) to pixel (48, 14). A load occupied the receiving position at pixel (40, 14). The position at pixel (45, 14) was empty. A load occupied the receiving position at pixel (45, 34). A load occupied the receiving position at pixel (45, 44).

### GARE L5 A39

Geste local 5 · Preuves 38, 34, 35, 36, 37 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — After this shift, the prepared route needs 4 moves to bring a matching shape to a slot. No available shift is projected to fill or uncover a slot in one move.
- Passe 4 — No available shift should fill a slot or expose a slot in 1 move. Use the rail at pixel (30, 34) to move the empty train at pixel (50, 34) to pixel (40, 34). The current shift aligns the receiving position at pixel (35, 34) with the transfer arm at pixel (35, 29). The next move should bring the load from pixel (55, 14) to pixel (55, 24). 2 moves after this shift, the load should move from pixel (35, 24) to the receiving position at pixel (35, 34). 4 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).
- Passe 5 — No available shift should fill a slot or expose a slot in 1 move. Use the rail at pixel (30, 34) to move the empty train at pixel (50, 34) to pixel (40, 34). The current shift aligns the receiving position at pixel (35, 34) with the transfer arm at pixel (35, 29). The next move should bring the load from pixel (55, 14) to pixel (55, 24). 2 moves after this shift, the same load should move from pixel (35, 24) to the receiving position at pixel (35, 34). 4 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).

**Check · proposé**

- Hérité — Check whether the train moves 2 rail cells to the left, with its rear at row 7, column 6. The loads should stay in their current places on the moving trains.
- Composition identique — Check whether the empty train at pixel (50, 34) completes a leftward shift of 2 rail cells with its rear at pixel (30, 34). Check whether each load keeps its place on its train.

**Observed · proposé**

- Hérité — The train reached its projected position and each load stayed in the same place on its train.
- Composition identique — The train moved from pixel (50, 34) to pixel (40, 34). Each load kept its place on its train. The shift aligned the empty position at pixel (35, 34) with the transfer arm at pixel (35, 29).

### GARE L5 A40

Geste local 6 · Preuves 39, 35, 36, 37, 38 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — After this shift, the prepared route needs 3 moves to bring a matching shape to a slot. This continues the prepared route.
- Passe 4 — The return of action 39 confirmed the predicted placement. Use the rail at pixel (60, 24) to move the empty train at pixel (20, 24) to pixel (50, 24). The transfer arm at pixel (55, 19) should move the load from pixel (55, 14) to the receiving position at pixel (55, 24). The next move should move the loaded train at pixel (50, 24) to pixel (30, 24). The transfer arm at pixel (35, 29) should move the load from pixel (35, 24) to the receiving position at pixel (35, 34) when the next move is complete. 3 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).
- Passe 5 — The return of action 39 confirmed the predicted placement. Use the rail at pixel (60, 24) to move the empty train at pixel (20, 24) to pixel (50, 24). The transfer arm at pixel (55, 19) should move the load from pixel (55, 14) to the receiving position at pixel (55, 24). The next move should shift the loaded train at pixel (50, 24) to pixel (30, 24) to bring the load at pixel (55, 24) to pixel (35, 24). The transfer arm at pixel (35, 29) should move the load from pixel (35, 24) to the receiving position at pixel (35, 34) when the next move is complete. 3 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).

**Check · proposé**

- Hérité — Check whether the train moves 6 rail cells to the right, with its rear at row 5, column 8. Look for one load transfer, including at the arm at row 4, column 11.
- Composition identique — Check whether the empty train at pixel (20, 24) completes a rightward shift of 6 rail cells with its rear at pixel (40, 24). Check whether the transfer arm at pixel (55, 19) transfers a load. Check whether the transferred load occupies the receiving position at pixel (55, 24).

**Observed · proposé**

- Hérité — The train and transferred loads reached their projected positions.
- Composition identique — The train moved from pixel (20, 24) to pixel (50, 24). A load moved from pixel (55, 14) into the receiving position at pixel (55, 24).

### GARE L5 A41

Geste local 7 · Preuves 40, 36, 37, 38, 39 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — After this shift, the prepared route needs 2 moves to bring a matching shape to a slot. This continues the prepared route.
- Composition identique — The return of action 40 confirmed the predicted placement. Use the rail at pixel (20, 24) to move the loaded train at pixel (50, 24) to pixel (30, 24). The transfer arm at pixel (35, 29) should move the load from pixel (35, 24) to the receiving position at pixel (35, 34). The train at pixel (30, 24) should be empty. The next move should move the loaded train at pixel (40, 34) to pixel (45, 34). 2 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).

**Check · proposé**

- Hérité — Check whether the train moves 4 rail cells to the left, with its rear at row 5, column 4. Look for one load transfer, including at the arm at row 6, column 7.
- Composition identique — Check whether the loaded train at pixel (50, 24) completes a leftward shift of 4 rail cells with its rear at pixel (20, 24). Check whether the transfer arm at pixel (35, 29) transfers a load. Check whether the transferred load occupies the receiving position at pixel (35, 34). Check whether the train at pixel (30, 24) is empty.

**Observed · proposé**

- Hérité — The train and transferred loads reached their projected positions.
- Composition identique — The train moved from pixel (50, 24) to pixel (30, 24). The position at pixel (35, 24) was empty. A load moved from pixel (55, 24) into the receiving position at pixel (35, 34).

### GARE L5 A42

Geste local 8 · Preuves 41, 37, 38, 39, 40 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — After this shift, the prepared route needs one move to bring a matching shape to a slot. This continues the prepared route.
- Composition identique — The return of action 41 confirmed the predicted placement. Use the rail at pixel (55, 34) to move the loaded train at pixel (40, 34) to pixel (45, 34). The next move should move the loaded train at pixel (50, 44) to pixel (40, 44). The transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44) when the next move is complete.

**Check · hérité conservé**

- Hérité — Check whether the train moves one rail cell to the right, with its rear at row 7, column 7. The loads should stay in their current places on the moving trains.
- Composition identique — Check whether the loaded train at pixel (40, 34) completes a rightward shift of 1 rail cell with its rear at pixel (35, 34). Check whether each load keeps its place on its train.

**Observed · proposé**

- Hérité — The train reached its projected position and each load stayed in the same place on its train.
- Composition identique — The train moved from pixel (40, 34) to pixel (45, 34). Each load kept its place on its train.

### GARE L5 A43

Geste local 9 · Preuves 42, 38, 39, 40, 41 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The arm at row 8, column 8 is expected to move the load from row 7, column 8 to row 9, column 8, filling its matching slot. This continues the prepared route.
- Composition identique — The return of action 42 confirmed the predicted placement. Use the rail at pixel (30, 44) to move the loaded train at pixel (50, 44) to pixel (40, 44). The transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).

**Check · proposé**

- Hérité — Check whether the train moves 2 rail cells to the left, with its rear at row 9, column 6. Look for one load transfer, including at the arm at row 8, column 8.
- Composition identique — Check whether the loaded train at pixel (50, 44) completes a leftward shift of 2 rail cells with its rear at pixel (30, 44). Check whether the transfer arm at pixel (40, 39) transfers a load. Check whether the transferred load occupies the matching slot at pixel (40, 44).

**Observed · proposé**

- Hérité — The train reached its projected position. A load with the expected shape occupies its matching slot at row 9, column 8.
- Composition identique — The train moved from pixel (50, 44) to pixel (40, 44). A load moved from pixel (40, 34) into the matching slot at pixel (40, 44).

### GARE L5 A44

Geste local 10 · Preuves 43, 39, 40, 41, 42 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — After this shift, the prepared route needs 6 moves to bring a matching shape to a slot. No available shift is projected to fill or uncover a slot in one move.
- Composition identique — No available shift should fill a slot or expose a slot in 1 move. Use the rail at pixel (15, 24) to move the empty train at pixel (30, 24) to pixel (25, 24). The current shift aligns the receiving position at pixel (20, 24) with the transfer arm at pixel (20, 19). The next move should bring the load from pixel (30, 4) to pixel (30, 14). 3 moves after this shift, the load should move from pixel (20, 14) to the receiving position at pixel (20, 24). 6 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).

**Check · proposé**

- Hérité — Check whether the train moves one rail cell to the left, with its rear at row 5, column 3. The loads should stay in their current places on the moving trains.
- Composition identique — Check whether the empty train at pixel (30, 24) completes a leftward shift of 1 rail cell with its rear at pixel (15, 24). Check whether each load keeps its place on its train.

**Observed · proposé**

- Hérité — The train reached its projected position and each load stayed in the same place on its train.
- Composition identique — The train moved from pixel (30, 24) to pixel (25, 24). Each load kept its place on its train. The shift aligned the empty position at pixel (20, 24) with the transfer arm at pixel (20, 19).

### GARE L5 A45

Geste local 11 · Preuves 44, 40, 41, 42, 43 · Contrôle natif satisfait.

**Why · hérité conservé**

- Hérité — After this shift, the prepared route needs 5 moves to bring a matching shape to a slot. This continues the prepared route.
- Composition identique — The return of action 44 confirmed the predicted placement. Use the rail at pixel (35, 14) to move the empty train at pixel (20, 14) to pixel (25, 14). The transfer arm at pixel (30, 9) should move the load from pixel (30, 4) to the receiving position at pixel (30, 14). The next move should move the empty train at pixel (45, 34) to pixel (40, 34). 5 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).

**Check · proposé**

- Hérité — Check whether the train moves one rail cell to the right, with its rear at row 3, column 3. Look for one load transfer, including at the arm at row 2, column 6.
- Composition identique — Check whether the empty train at pixel (20, 14) completes a rightward shift of 1 rail cell with its rear at pixel (15, 14). Check whether the transfer arm at pixel (30, 9) transfers a load. Check whether the transferred load occupies the receiving position at pixel (30, 14).

**Observed · proposé**

- Hérité — The train and transferred loads reached their projected positions.
- Composition identique — The train moved from pixel (20, 14) to pixel (25, 14). A load moved from pixel (30, 4) into the receiving position at pixel (30, 14).

### GARE L5 A46

Geste local 12 · Preuves 45, 41, 42, 43, 44 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — After this shift, the prepared route needs 4 moves to bring a matching shape to a slot. This continues the prepared route.
- Composition identique — The return of action 45 confirmed the predicted placement. Use the rail at pixel (30, 34) to move the empty train at pixel (45, 34) to pixel (40, 34). The current shift aligns the receiving position at pixel (35, 34) with the transfer arm at pixel (35, 29). The next move should bring the load from pixel (20, 14) to pixel (20, 24). 3 moves after this shift, the load should move from pixel (35, 24) to the receiving position at pixel (35, 34). 4 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).

**Check · proposé**

- Hérité — Check whether the train moves one rail cell to the left, with its rear at row 7, column 6. The loads should stay in their current places on the moving trains.
- Composition identique — Check whether the empty train at pixel (45, 34) completes a leftward shift of 1 rail cell with its rear at pixel (30, 34). Check whether each load keeps its place on its train.

**Observed · proposé**

- Hérité — The train reached its projected position and each load stayed in the same place on its train.
- Composition identique — The train moved from pixel (45, 34) to pixel (40, 34). Each load kept its place on its train. The shift aligned the empty position at pixel (35, 34) with the transfer arm at pixel (35, 29).

### GARE L5 A47

Geste local 13 · Preuves 46, 42, 43, 44, 45 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — After this shift, the prepared route needs 3 moves to bring a matching shape to a slot. This continues the prepared route.
- Composition identique — The return of action 46 confirmed the predicted placement. Use the rail at pixel (5, 14) to move the loaded train at pixel (25, 14) to pixel (15, 14). The transfer arm at pixel (20, 19) should move the load from pixel (20, 14) to the receiving position at pixel (20, 24). The train at pixel (15, 14) should be empty. The next move should move the loaded train at pixel (40, 44) to pixel (45, 44). 3 moves after this shift, the transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).

**Check · proposé**

- Hérité — Check whether the train moves 2 rail cells to the left, with its rear at row 3, column 1. Look for one load transfer, including at the arm at row 4, column 4.
- Composition identique — Check whether the loaded train at pixel (25, 14) completes a leftward shift of 2 rail cells with its rear at pixel (5, 14). Check whether the transfer arm at pixel (20, 19) transfers a load. Check whether the transferred load occupies the receiving position at pixel (20, 24). Check whether the train at pixel (15, 14) is empty.

**Observed · proposé**

- Hérité — The train and transferred loads reached their projected positions.
- Composition identique — The train moved from pixel (25, 14) to pixel (15, 14). The position at pixel (20, 14) was empty. A load moved from pixel (30, 14) into the receiving position at pixel (20, 24).

### GARE L6 A52

Geste local 2 · Preuves 51, 48, 49, 50 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — After this shift, the prepared route needs 2 moves to bring a matching shape to a slot. No available shift is projected to fill or uncover a slot in one move.
- Passe 4 — No available shift should fill a slot or expose a slot in 1 move. Use the rail at pixel (50, 44) to move the loaded train at pixel (33, 44) to pixel (38, 44). The current shift aligns the matching slot at pixel (40, 44) with the transfer arm at pixel (40, 39). The next move should use the transfer arms at pixel (20, 29) and pixel (35, 39) to fill the receiving positions at pixel (20, 34) and pixel (35, 34). 2 moves after this shift, the load should move from pixel (40, 34) to the matching slot at pixel (40, 44).
- Passe 5 — No available shift should fill a slot or expose a slot in 1 move. Use the rail at pixel (50, 44) to move the loaded train at pixel (33, 44) to pixel (38, 44). The current shift aligns the matching slot at pixel (40, 44) with the transfer arm at pixel (40, 39). The next move should use the transfer arms at pixel (20, 29) and pixel (35, 39) to bring the loads at pixel (20, 24) and pixel (35, 44) to pixel (20, 34) and pixel (35, 34). 2 moves after this shift, the first load should move from pixel (40, 34) to the matching slot at pixel (40, 44).

**Check · proposé**

- Hérité — Check whether the train moves one rail cell to the right, with its rear at row 9, column 5. The loads should stay in their current places on the moving trains.
- Composition identique — Check whether the loaded train at pixel (33, 44) completes a rightward shift of 1 rail cell with its rear at pixel (25, 44). Check whether each load keeps its place on its train.

**Observed · proposé**

- Hérité — The train reached its projected position and each load stayed in the same place on its train.
- Composition identique — The train moved from pixel (33, 44) to pixel (38, 44). Each load kept its place on its train. The shift aligned the empty slot at pixel (40, 44) with the transfer arm at pixel (40, 39).

### GARE L6 A53

Geste local 3 · Preuves 52, 49, 50, 51 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — After this shift, the prepared route needs one move to bring a matching shape to a slot. This continues the prepared route.
- Passe 4 — The return of action 52 confirmed the predicted placement. Use the rail at pixel (10, 34) to move the loaded train at pixel (35, 34) to pixel (25, 34). The model predicts 2 transfers after the current shift. The transfer arm at pixel (20, 29) should move the load from pixel (20, 24) to the receiving position at pixel (20, 34). The transfer arm at pixel (35, 39) should move the load from pixel (35, 44) to the receiving position at pixel (35, 34). The next move should move the loaded train at pixel (25, 34) to pixel (45, 34). The transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44) when the next move is complete.
- Passe 5 — The return of action 52 confirmed the predicted placement. Use the rail at pixel (10, 34) to move the loaded train at pixel (35, 34) to pixel (25, 34). The transfer arm at pixel (20, 29) should move the load from pixel (20, 24) to the receiving position at pixel (20, 34). The transfer arm at pixel (35, 39) should move the load from pixel (35, 44) to the receiving position at pixel (35, 34). The next move should shift the loaded train at pixel (25, 34) to pixel (45, 34) to bring the load at pixel (20, 34) to pixel (40, 34). The transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44) when the next move is complete.

**Check · hérité conservé**

- Hérité — Check whether the train moves 2 rail cells to the left, with its rear at row 7, column 2. Look for 2 load transfers, including at the arm at row 6, column 4.
- Composition identique — Check whether the loaded train at pixel (35, 34) completes a leftward shift of 2 rail cells with its rear at pixel (10, 34). Check whether the transfer arm at pixel (20, 29) transfers a load. The model predicts 2 transfers. Check whether the transferred load occupies the receiving position at pixel (20, 34). Check whether the transferred load occupies the receiving position at pixel (35, 34).

**Observed · proposé**

- Hérité — The train and transferred loads reached their projected positions.
- Composition identique — The train moved from pixel (35, 34) to pixel (25, 34). A load moved from pixel (20, 24) into the receiving position at pixel (20, 34). A load moved from pixel (35, 44) into the receiving position at pixel (35, 34).

### GARE L6 A54

Geste local 4 · Preuves 53, 49, 50, 51, 52 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The arm at row 8, column 8 is expected to move the load from row 7, column 8 to row 9, column 8, filling its matching slot. This continues the prepared route.
- Composition identique — The return of action 53 confirmed the predicted placement. Use the rail at pixel (60, 34) to move the loaded train at pixel (25, 34) to pixel (45, 34). The transfer arm at pixel (40, 39) should move the load from pixel (40, 34) to the matching slot at pixel (40, 44).

**Check · proposé**

- Hérité — Check whether the train moves 4 rail cells to the right, with its rear at row 7, column 6. Look for one load transfer, including at the arm at row 8, column 8.
- Composition identique — Check whether the loaded train at pixel (25, 34) completes a rightward shift of 4 rail cells with its rear at pixel (30, 34). Check whether the transfer arm at pixel (40, 39) transfers a load. Check whether the transferred load occupies the matching slot at pixel (40, 44).

**Observed · proposé**

- Hérité — The train reached its projected position. A load with the expected shape occupies its matching slot at row 9, column 8.
- Composition identique — The train moved from pixel (25, 34) to pixel (45, 34). The position at pixel (40, 34) was empty. A load moved from pixel (20, 34) into the matching slot at pixel (40, 44).

## SC25

### SC25 L3 A26

Geste local 4 · Preuves 25, 23, 24, 19, 20, 21, 22 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The piece faces the inset at row 24, column 57. The input pattern copies 3 marked squares from the example. Send the effect and check whether it clears the barrier at row 36, column 29.
- Composition identique — SIC uses the mark of the small example at pixel (16, 58) to select the square of the panel at pixel (31, 61). The square of the panel at pixel (31, 61) is the last square of the pattern with the initial color. The click at pixel (31, 61) completes the pattern of 3 marks to test the opening of the closed passage at pixel (29, 36) with the remote effect at the inset at pixel (57, 24). The moving piece at pixel (41, 24) points toward the inset at pixel (57, 24). The color of the mark at pixel (57, 24) matches the color of the closed passage at pixel (29, 36).

**Check · proposé**

- Hérité — Watch the effect travel to the inset and check whether the remote barrier disappears.
- Composition identique — Check whether the appearance of the square of the panel at pixel (31, 61) changes. Check whether the remote effect reaches the inset at pixel (57, 24) during the animation. Check whether the closed passage at pixel (29, 36) opens after the animation.

**Observed · hérité conservé**

- Hérité — The visible effect travelled to the inset at row 24, column 57 before the barrier at row 36, column 29 cleared.
- Composition identique — 63 pixels changed. The return supported the prediction after Click.

### SC25 L6 A152

Geste local 46 · Preuves 151 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — Contact from row 5, column 9 tests whether the part at row 4, column 9 can move to row 3, column 9.
- Passe 4 — The movable object occupies the required landing so check whether the displacement frees the landing. The movable object at row 4, column 9 has the free landing beyond the current position. Use 1 reachable contact from row 5, column 9 to check whether the object moves to row 3, column 9.
- Passe 5 — The object at row 4, column 9 blocks the required landing. Use the reachable contact from row 5, column 9 to check whether the object moves to the free square at row 3, column 9.

**Check · proposé**

- Hérité — Check for the part at row 3, column 9 and the controlled piece at the part’s former position at row 4, column 9.
- Composition identique — Check whether the movable object at row 4, column 9 reaches row 3, column 9. Check whether the controlled piece at row 5, column 9 reaches row 4, column 9.

**Observed · hérité conservé**

- Hérité — The controlled piece reached row 4, column 9. The predicted change to the part at row 3, column 9 remains unconfirmed.
- Composition identique — A pattern moved from pixel (34, 18) to pixel (34, 14).

### SC25 L6 A153

Geste local 47 · Preuves 152, 105, 106 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — This mark matches the color and shape of the one SIC aimed for when an earlier level advanced. SIC is testing whether reaching it advances this level.
- Passe 4 — SIC completed an earlier level when the actor reached the matching mark. The measured route has 1 move.
- Passe 5 — The mark at pixel (35.5, 11) and the earlier mark at pixel (53.5, 13) share the same color and the same shape. SIC completed an earlier level when the projected destination was pixel (53.5, 12.5). Up should move the controlled piece at pixel (35.5, 14.5) to pixel (35.5, 10.5). Check whether this level advances.

**Check · proposé**

- Hérité — Check the new position and whether the level advances.
- Passe 4 — Check whether the controlled piece reaches the matching mark at pixel (35.5, 10.5). Check whether SIC completes the level.
- Passe 5 — Check whether the controlled piece reaches pixel (35.5, 10.5). Check whether SIC completes the level.

**Observed · hérité conservé**

- Hérité — Before the winning action, the piece was one projected move from the visible mark. The contact remains unverified in the return. The final board stayed visible after the winning action. A patch of 16 connected pixels changed between row 14, column 34 and row 17, column 37. The exact winning condition remains open. The game recorded another completed level.
- Composition identique — SIC completed level 6.

## SKBN

### SKBN L1 A1

Geste local 1 · Preuves 0 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — To push the piece at row 3, column 3 toward row 4, column 3, the controlled piece needs to stand behind it at row 2, column 3. This approach takes 4 moves. The route later brings this piece to the marked site at row 2, column 6. Under the current push model, a shortest route to fill all marked sites takes 22 commands from here.
- Passe 4 — The controlled piece should move from row 4, column 3 to row 4, column 4. The controlled piece must reach the square at row 2, column 3 directly above the block at row 3, column 3 to push this block to row 4, column 3. This approach requires 4 moves. The planned destination of this block is the mark at row 2, column 6. The model predicts that the shortest route requires 22 commands to fill the mark.
- Passe 5 — Move from row 4, column 3 to row 4, column 4. Reach the square at row 2, column 3 directly above the block at row 3, column 3 in 4 moves to push this block to row 4, column 3. The route should bring this block to the mark at row 2, column 6. The model predicts that the shortest route requires 22 commands to fill the mark.

**Check · proposé**

- Hérité — Check that the controlled piece reaches row 4, column 4 and the other pieces stay in place.
- Composition identique — Check that the controlled piece reaches row 4, column 4 and the block stays in place.

**Observed · proposé**

- Hérité — The controlled piece reached the planned position and the other bodies stayed in place.
- Composition identique — The controlled piece reached row 4, column 4 and the block stayed in place.

### SKBN L1 A2

Geste local 2 · Preuves 1 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — To push the piece at row 3, column 3 toward row 4, column 3, the controlled piece needs to stand behind it at row 2, column 3. This approach takes 3 moves. The route later brings this piece to the marked site at row 2, column 6. Under the current push model, a shortest route to fill all marked sites takes 21 commands from here.
- Passe 4 — The controlled piece should move from row 4, column 4 to row 3, column 4. The controlled piece must reach the square at row 2, column 3 directly above the block at row 3, column 3 to push this block to row 4, column 3. This approach requires 3 moves. The planned destination of this block is the mark at row 2, column 6. The model predicts that the shortest route requires 21 commands to fill the mark.
- Passe 5 — Move from row 4, column 4 to row 3, column 4. Reach the square at row 2, column 3 directly above the block at row 3, column 3 in 3 moves to push this block to row 4, column 3. The route should bring this block to the mark at row 2, column 6. The model predicts that the shortest route requires 21 commands to fill the mark.

**Check · proposé**

- Hérité — Check that the controlled piece reaches row 3, column 4 and the other pieces stay in place.
- Composition identique — Check that the controlled piece reaches row 3, column 4 and the block stays in place.

**Observed · proposé**

- Hérité — The controlled piece reached the planned position and the other bodies stayed in place.
- Composition identique — The controlled piece reached row 3, column 4 and the block stayed in place.

### SKBN L1 A3

Geste local 3 · Preuves 1 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — To push the piece at row 3, column 3 toward row 4, column 3, the controlled piece needs to stand behind it at row 2, column 3. This approach takes 2 moves. The route later brings this piece to the marked site at row 2, column 6.
- Passe 4 — The return of action 2 supported the prediction. The controlled piece should move from row 3, column 4 to row 2, column 4. The controlled piece must reach the square at row 2, column 3 directly above the block at row 3, column 3 to push this block to row 4, column 3. This approach requires 2 moves. The planned destination of this block is the mark at row 2, column 6. The model predicts that the shortest route requires 20 commands to fill the mark.
- Passe 5 — The return of action 2 supported the prediction. Move from row 3, column 4 to row 2, column 4. Reach the square at row 2, column 3 directly above the block at row 3, column 3 in 2 moves to push this block to row 4, column 3. The route should bring this block to the mark at row 2, column 6. The model predicts that the shortest route requires 20 commands to fill the mark.

**Check · proposé**

- Hérité — Check that the controlled piece reaches row 2, column 4 and the other pieces stay in place.
- Composition identique — Check that the controlled piece reaches row 2, column 4 and the block stays in place.

**Observed · proposé**

- Hérité — The controlled piece reached the planned position and the other bodies stayed in place.
- Composition identique — The controlled piece reached row 2, column 4 and the block stayed in place.

### SKBN L3 A40

Geste local 8 · Preuves 33 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — To push the piece at row 4, column 3 toward row 4, column 4, the controlled piece needs to stand behind it at row 4, column 2. This approach takes 1 move. The route later brings this piece to the marked site at row 3, column 5.
- Composition identique — The return of action 39 supported the prediction. The controlled piece must reach the square at row 4, column 2 directly to the left of the block at row 4, column 3 to push this block to row 4, column 4. This approach requires 1 move. The planned destination of this block is the mark at row 3, column 5. The model predicts that the shortest route requires 12 commands to fill all marks.

**Check · proposé**

- Hérité — Check that the controlled piece reaches row 4, column 2 and the other pieces stay in place.
- Composition identique — Check that the controlled piece reaches row 4, column 2 and the blocks stay in place.

**Observed · proposé**

- Hérité — The controlled piece reached the planned position and the other bodies stayed in place.
- Composition identique — The controlled piece reached row 4, column 2 and the blocks stayed in place. The controlled piece is behind the block at row 4, column 3.

### SKBN L6 A106

Geste local 16 · Preuves 93, 91, 92 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — To push the piece at row 3, column 5 toward row 3, column 6, the controlled piece needs to stand behind it at row 3, column 4. This approach takes 2 moves. The route later brings this piece to the marked site at row 3, column 7.
- Passe 4 — The return of action 105 supported the prediction. The controlled piece should move from row 4, column 3 to row 3, column 3. The controlled piece must reach the square at row 3, column 4 directly to the left of the block at row 3, column 5 to push this block to row 3, column 6. This approach requires 2 moves. The planned destination of this block is the mark at row 3, column 7. The model predicts that the shortest route requires 4 commands to fill all marks.
- Passe 5 — The return of action 105 supported the prediction. Move from row 4, column 3 to row 3, column 3. Reach the square at row 3, column 4 directly to the left of the block at row 3, column 5 in 2 moves to push this block to row 3, column 6. The route should bring this block to the mark at row 3, column 7. The model predicts that the shortest route requires 4 commands to fill all marks.

**Check · proposé**

- Hérité — Check that the controlled piece reaches row 3, column 3 and the other pieces stay in place.
- Composition identique — Check that the controlled piece reaches row 3, column 3 and the blocks stay in place.

**Observed · proposé**

- Hérité — The controlled piece reached the planned position and the other bodies stayed in place.
- Composition identique — The controlled piece reached row 3, column 3 and the blocks stayed in place.

## SERI

### SERI L1 A1

Geste local 1 · Preuves 0 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The color repeats every 2 cards. At the gap it should match card 4. The shape stays the same across the visible cards. Only one of the 3 available cards fits at position 6.
- Composition identique — The color repeats every 2 cards, so match it to the fourth card from the left. The shape stays unchanged among the visible cards. The first option from the left and the second option from the left do not match the color of the fourth card from the left. 1 of 3 options fits the pattern at the sixth position from the left at pixel (58, 6), so select the third option from the left at pixel (42, 55).

**Check · proposé**

- Hérité — The missing space should show the chosen card. The other cards should stay the same.
- Composition identique — Check that the missing space at pixel (58, 6) shows the selected card at pixel (42, 55). Check that the other cards stay unchanged.

**Observed · proposé**

- Hérité — The missing space now shows the chosen card. The other cards stayed the same.
- Composition identique — The selected card at pixel (42, 55) filled the empty space at pixel (58, 6). The other cards stayed unchanged.

### SERI L1 A2

Geste local 2 · Preuves 1 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The color stays the same across the visible cards. The shape repeats every 2 cards. At the gap it should match card 4. Only one of the 3 available cards fits at position 6.
- Composition identique — The color stays unchanged among the visible cards. The shape repeats every 2 cards, so match it to the fourth card from the left. The second option from the left and the third option from the left do not match the shape of the fourth card from the left. 1 of 3 options fits the pattern at the sixth position from the left at pixel (58, 17), so select the first option from the left at pixel (22, 55).

**Check · proposé**

- Hérité — The missing space should show the chosen card. The other cards should stay the same.
- Composition identique — Check that the missing space at pixel (58, 17) shows the selected card at pixel (22, 55). Check that the other cards stay unchanged.

**Observed · proposé**

- Hérité — The missing space now shows the chosen card. The other cards stayed the same.
- Composition identique — The selected card at pixel (22, 55) filled the empty space at pixel (58, 17). The other cards stayed unchanged.

### SERI L2 A5

Geste local 1 · Preuves 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The color repeats every 3 cards. At the gap it should match card 3. The shape stays the same across the visible cards. Only one of the 4 available cards fits at position 6.
- Composition identique — The color repeats every 3 cards, so match it to the third card from the left. The shape stays unchanged among the visible cards. The first option from the left, the second option from the left, and the third option from the left do not match the color of the third card from the left. 1 of 4 options fits the pattern at the sixth position from the left at pixel (58, 6), so select the fourth option from the left at pixel (47, 55).

**Check · proposé**

- Hérité — The missing space should show the chosen card. The other cards should stay the same.
- Composition identique — Check that the missing space at pixel (58, 6) shows the selected card at pixel (47, 55). Check that the other cards stay unchanged.

**Observed · proposé**

- Hérité — The missing space now shows the chosen card. The other cards stayed the same.
- Composition identique — The selected card at pixel (47, 55) filled the empty space at pixel (58, 6). The other cards stayed unchanged.

### SERI L5 A18

Geste local 2 · Preuves 17 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The gray shape repeats every 2 cards. At the gap it should match card 2. The red shape repeats every 3 cards. At the gap it should match card 1. The blue shape repeats every 3 cards. At the gap it should match card 1. The yellow shape repeats every 3 cards. At the gap it should match card 1. Only one of the 6 available cards fits at position 4.
- Composition identique — The gray shape repeats every 2 cards, so match it to the second card from the left. The red shape, the blue shape, and the yellow shape repeat every 3 cards, so match them to the first card from the left. The second option from the left, the third option from the left, and the sixth option from the left do not match the gray shape of the second card from the left. The fourth option from the left and the fifth option from the left do not match the red shape of the first card from the left. 1 of 6 options fits the pattern at the fourth position from the left at pixel (38, 17), so select the first option from the left at pixel (7, 55).

**Check · proposé**

- Hérité — The missing space should show the chosen card. The other cards should stay the same.
- Composition identique — Check that the missing space at pixel (38, 17) shows the selected card at pixel (7, 55). Check that the other cards stay unchanged.

**Observed · proposé**

- Hérité — The missing space now shows the chosen card. The other cards stayed the same.
- Composition identique — The selected card at pixel (7, 55) filled the empty space at pixel (38, 17). The other cards stayed unchanged.

### SERI L6 A21

Geste local 1 · Preuves 20 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — SIC is checking which visible shape, if any, Up can move in this arrangement. This comparison has no recorded tests of Up or Down. The test order breaks the tie by putting Up first. There are 34 other inputs to test on this board.
- Passe 4 — Check whether Up moves a visible shape in this arrangement. Up and Down have no recorded test in this comparison. The test order ranks Up first. This comparison has 34 other inputs to test.
- Passe 5 — Check whether Up moves a visible shape in this arrangement. Up and Down have no recorded test in this comparison. The test order ranks Up first to resolve the tie. This comparison has 34 other inputs to test.

**Check · hérité conservé**

- Hérité — Compare the positions of visible shapes. Check whether the input moves a shape, changes its appearance, or changes the available commands.
- Composition identique — Check whether Up changes the board. Compare the animation with the settled board. Check whether the available commands change.

**Observed · hérité conservé**

- Hérité — A matching white shape appears 33 pixels down from its previous position. Whether this command directly controls the shape remains open.
- Composition identique — A pattern moved from pixel (54, 35) to pixel (54, 2).

### SERI L6 A27

Geste local 7 · Preuves 26 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 17, column 58 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 17, column 58 or Click at row 28, column 38. The test order breaks the tie by putting Click at row 17, column 58 first. There are 33 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (58, 17) or affect a different region. Click at pixel (58, 17) and Click at pixel (38, 28) have no recorded test in this comparison. The test order ranks Click at pixel (58, 17) first. This comparison has 33 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (58, 17) or affect a different region. Click at pixel (58, 17) and Click at pixel (38, 28) have no recorded test in this comparison. The test order ranks Click at pixel (58, 17) first to resolve the tie. This comparison has 33 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (58, 17) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · proposé**

- Hérité — After the click at row 17, column 58 in this arrangement, the final board and available inputs matched those before the test.
- Composition identique — The selected black shape at pixel (58, 17) stayed unchanged in the settled board. The settled board stayed unchanged after Click at pixel (58, 17). The board stayed unchanged in 1 observed frame. All 7 available commands stayed unchanged. This test did not show a visible response in this arrangement. 33 other inputs have no recorded test in this arrangement.

### SERI L6 A28

Geste local 8 · Preuves 27 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 28, column 38 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 28, column 38 or Click at row 39, column 58. The test order breaks the tie by putting Click at row 28, column 38 first. There are 32 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (38, 28) or affect a different region. Click at pixel (38, 28) and Click at pixel (58, 39) have no recorded test in this comparison. The test order ranks Click at pixel (38, 28) first. This comparison has 32 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (38, 28) or affect a different region. Click at pixel (38, 28) and Click at pixel (58, 39) have no recorded test in this comparison. The test order ranks Click at pixel (38, 28) first to resolve the tie. This comparison has 32 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (38, 28) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · hérité conservé**

- Hérité — A patch of 32 connected pixels changed from one color to another between row 13, column 4 and row 21, column 12. 61 other regions changed.
- Composition identique — 532 pixels changed.

### SERI L6 A31

Geste local 11 · Preuves 30 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 17, column 7 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 17, column 7 or Click at row 17, column 17. The test order breaks the tie by putting Click at row 17, column 7 first. There are 33 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (7, 17) or affect a different region. Click at pixel (7, 17) and Click at pixel (17, 17) have no recorded test in this comparison. The test order ranks Click at pixel (7, 17) first. This comparison has 33 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (7, 17) or affect a different region. Click at pixel (7, 17) and Click at pixel (17, 17) have no recorded test in this comparison. The test order ranks Click at pixel (7, 17) first to resolve the tie. This comparison has 33 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (7, 17) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · hérité conservé**

- Hérité — A patch of 32 connected pixels changed from one color to another between row 13, column 4 and row 21, column 12. 79 other regions changed.
- Composition identique — 516 pixels changed.

### SERI L6 A32

Geste local 12 · Preuves 31 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 17, column 17 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 17, column 17 or Click at row 17, column 27. The test order breaks the tie by putting Click at row 17, column 17 first. There are 34 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (17, 17) or affect a different region. Click at pixel (17, 17) and Click at pixel (27, 17) have no recorded test in this comparison. The test order ranks Click at pixel (17, 17) first. This comparison has 34 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (17, 17) or affect a different region. Click at pixel (17, 17) and Click at pixel (27, 17) have no recorded test in this comparison. The test order ranks Click at pixel (17, 17) first to resolve the tie. This comparison has 34 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (17, 17) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · proposé**

- Hérité — After the click at row 17, column 17 in this arrangement, the final board and available inputs matched those before the test.
- Composition identique — The selected black shape at pixel (17, 17) stayed unchanged in the settled board. The settled board stayed unchanged after Click at pixel (17, 17). The board stayed unchanged in 1 observed frame. All 7 available commands stayed unchanged. This test did not show a visible response in this arrangement. 34 other inputs have no recorded test in this arrangement.

### SERI L6 A33

Geste local 13 · Preuves 32 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 17, column 27 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 17, column 27 or Click at row 17, column 37. The test order breaks the tie by putting Click at row 17, column 27 first. There are 33 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (27, 17) or affect a different region. Click at pixel (27, 17) and Click at pixel (37, 17) have no recorded test in this comparison. The test order ranks Click at pixel (27, 17) first. This comparison has 33 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (27, 17) or affect a different region. Click at pixel (27, 17) and Click at pixel (37, 17) have no recorded test in this comparison. The test order ranks Click at pixel (27, 17) first to resolve the tie. This comparison has 33 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (27, 17) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · proposé**

- Hérité — After the click at row 17, column 27 in this arrangement, the final board and available inputs matched those before the test.
- Composition identique — The selected black shape at pixel (27, 17) stayed unchanged in the settled board. The settled board stayed unchanged after Click at pixel (27, 17). The board stayed unchanged in 1 observed frame. All 7 available commands stayed unchanged. This test did not show a visible response in this arrangement. 33 other inputs have no recorded test in this arrangement.

### SERI L6 A34

Geste local 14 · Preuves 33 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 17, column 37 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 17, column 37 or Click at row 17, column 47. The test order breaks the tie by putting Click at row 17, column 37 first. There are 32 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (37, 17) or affect a different region. Click at pixel (37, 17) and Click at pixel (47, 17) have no recorded test in this comparison. The test order ranks Click at pixel (37, 17) first. This comparison has 32 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (37, 17) or affect a different region. Click at pixel (37, 17) and Click at pixel (47, 17) have no recorded test in this comparison. The test order ranks Click at pixel (37, 17) first to resolve the tie. This comparison has 32 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (37, 17) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · proposé**

- Hérité — After the click at row 17, column 37 in this arrangement, the final board and available inputs matched those before the test.
- Composition identique — The selected black shape at pixel (37, 17) stayed unchanged in the settled board. The settled board stayed unchanged after Click at pixel (37, 17). The board stayed unchanged in 1 observed frame. All 7 available commands stayed unchanged. This test did not show a visible response in this arrangement. 32 other inputs have no recorded test in this arrangement.

### SERI L6 A35

Geste local 15 · Preuves 34 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 17, column 47 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 17, column 47 or Click at row 55, column 6. The test order breaks the tie by putting Click at row 17, column 47 first. There are 31 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (47, 17) or affect a different region. Click at pixel (47, 17) and Click at pixel (6, 55) have no recorded test in this comparison. The test order ranks Click at pixel (47, 17) first. This comparison has 31 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (47, 17) or affect a different region. Click at pixel (47, 17) and Click at pixel (6, 55) have no recorded test in this comparison. The test order ranks Click at pixel (47, 17) first to resolve the tie. This comparison has 31 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (47, 17) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · proposé**

- Hérité — After the click at row 17, column 47 in this arrangement, the final board and available inputs matched those before the test.
- Composition identique — The selected black shape at pixel (47, 17) stayed unchanged in the settled board. The settled board stayed unchanged after Click at pixel (47, 17). The board stayed unchanged in 1 observed frame. All 7 available commands stayed unchanged. This test did not show a visible response in this arrangement. 31 other inputs have no recorded test in this arrangement.

### SERI L6 A36

Geste local 16 · Preuves 35 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 55, column 6 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 55, column 6 or Click at row 55, column 16. The test order breaks the tie by putting Click at row 55, column 6 first. There are 30 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (6, 55) or affect a different region. Click at pixel (6, 55) and Click at pixel (16, 55) have no recorded test in this comparison. The test order ranks Click at pixel (6, 55) first. This comparison has 30 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (6, 55) or affect a different region. Click at pixel (6, 55) and Click at pixel (16, 55) have no recorded test in this comparison. The test order ranks Click at pixel (6, 55) first to resolve the tie. This comparison has 30 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (6, 55) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · hérité conservé**

- Hérité — The change in animation frame 1 was temporary. A patch of 32 connected pixels changed from one color to another between row 51, column 3 and row 59, column 11. After the click at row 55, column 6 in this arrangement, the final board and available inputs matched those before the test.
- Composition identique — The selected black shape at pixel (6, 55) stayed unchanged in the settled board. The settled board stayed unchanged after Click at pixel (6, 55). The board changed in 2 of 5 observed frames. All 7 available commands stayed unchanged. This return did not establish direct control of the observed changes.

### SERI L6 A37

Geste local 17 · Preuves 36 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 55, column 16 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 55, column 16 or Click at row 55, column 26. The test order breaks the tie by putting Click at row 55, column 16 first. There are 29 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (16, 55) or affect a different region. Click at pixel (16, 55) and Click at pixel (26, 55) have no recorded test in this comparison. The test order ranks Click at pixel (16, 55) first. This comparison has 29 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (16, 55) or affect a different region. Click at pixel (16, 55) and Click at pixel (26, 55) have no recorded test in this comparison. The test order ranks Click at pixel (16, 55) first to resolve the tie. This comparison has 29 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (16, 55) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · hérité conservé**

- Hérité — A patch of 32 connected pixels changed from one color to another between row 51, column 3 and row 59, column 11. 1 other region changed.
- Composition identique — 64 pixels changed.

### SERI L6 A38

Geste local 18 · Preuves 37 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 55, column 26 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 55, column 26 or Click at row 55, column 36. The test order breaks the tie by putting Click at row 55, column 26 first. There are 34 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (26, 55) or affect a different region. Click at pixel (26, 55) and Click at pixel (36, 55) have no recorded test in this comparison. The test order ranks Click at pixel (26, 55) first. This comparison has 34 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (26, 55) or affect a different region. Click at pixel (26, 55) and Click at pixel (36, 55) have no recorded test in this comparison. The test order ranks Click at pixel (26, 55) first to resolve the tie. This comparison has 34 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (26, 55) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · hérité conservé**

- Hérité — A patch of 32 connected pixels changed from one color to another between row 51, column 13 and row 59, column 21. 1 other region changed.
- Composition identique — 64 pixels changed.

### SERI L6 A39

Geste local 19 · Preuves 38 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 55, column 36 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 55, column 36 or Click at row 55, column 46. The test order breaks the tie by putting Click at row 55, column 36 first. There are 34 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (36, 55) or affect a different region. Click at pixel (36, 55) and Click at pixel (46, 55) have no recorded test in this comparison. The test order ranks Click at pixel (36, 55) first. This comparison has 34 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (36, 55) or affect a different region. Click at pixel (36, 55) and Click at pixel (46, 55) have no recorded test in this comparison. The test order ranks Click at pixel (36, 55) first to resolve the tie. This comparison has 34 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (36, 55) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · hérité conservé**

- Hérité — A patch of 32 connected pixels changed from one color to another between row 51, column 23 and row 59, column 31. 1 other region changed.
- Composition identique — 64 pixels changed.

### SERI L6 A40

Geste local 20 · Preuves 39 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 55, column 46 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 55, column 46 or Click at row 55, column 56. The test order breaks the tie by putting Click at row 55, column 46 first. There are 34 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (46, 55) or affect a different region. Click at pixel (46, 55) and Click at pixel (56, 55) have no recorded test in this comparison. The test order ranks Click at pixel (46, 55) first. This comparison has 34 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (46, 55) or affect a different region. Click at pixel (46, 55) and Click at pixel (56, 55) have no recorded test in this comparison. The test order ranks Click at pixel (46, 55) first to resolve the tie. This comparison has 34 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (46, 55) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · hérité conservé**

- Hérité — A patch of 32 connected pixels changed from one color to another between row 51, column 33 and row 59, column 41. 1 other region changed.
- Composition identique — 64 pixels changed.

### SERI L6 A43

Geste local 23 · Preuves 42 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 6, column 7 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 6, column 7 or Click at row 6, column 39. The test order breaks the tie by putting Click at row 6, column 7 first. There are 34 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (7, 6) or affect a different region. Click at pixel (7, 6) and Click at pixel (39, 6) have no recorded test in this comparison. The test order ranks Click at pixel (7, 6) first. This comparison has 34 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (7, 6) or affect a different region. Click at pixel (7, 6) and Click at pixel (39, 6) have no recorded test in this comparison. The test order ranks Click at pixel (7, 6) first to resolve the tie. This comparison has 34 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (7, 6) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · hérité conservé**

- Hérité — A patch of 52 connected pixels changed between row 51, column 13 and row 59, column 21. 32 other regions changed.
- Composition identique — 179 pixels changed.

### SERI L6 A44

Geste local 24 · Preuves 43 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 6, column 39 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 6, column 39 or Click at row 39, column 8. The test order breaks the tie by putting Click at row 6, column 39 first. There are 34 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (39, 6) or affect a different region. Click at pixel (39, 6) and Click at pixel (8, 39) have no recorded test in this comparison. The test order ranks Click at pixel (39, 6) first. This comparison has 34 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (39, 6) or affect a different region. Click at pixel (39, 6) and Click at pixel (8, 39) have no recorded test in this comparison. The test order ranks Click at pixel (39, 6) first to resolve the tie. This comparison has 34 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (39, 6) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · proposé**

- Hérité — After the click at row 6, column 39 in this arrangement, the final board and available inputs matched those before the test.
- Composition identique — The selected black shape at pixel (39, 6) stayed unchanged in the settled board. The settled board stayed unchanged after Click at pixel (39, 6). The board stayed unchanged in 1 observed frame. All 7 available commands stayed unchanged. This test did not show a visible response in this arrangement. 34 other inputs have no recorded test in this arrangement.

### SERI L6 A45

Geste local 25 · Preuves 44 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 39, column 8 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 39, column 8 or Click at row 39, column 18. The test order breaks the tie by putting Click at row 39, column 8 first. There are 33 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (8, 39) or affect a different region. Click at pixel (8, 39) and Click at pixel (18, 39) have no recorded test in this comparison. The test order ranks Click at pixel (8, 39) first. This comparison has 33 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (8, 39) or affect a different region. Click at pixel (8, 39) and Click at pixel (18, 39) have no recorded test in this comparison. The test order ranks Click at pixel (8, 39) first to resolve the tie. This comparison has 33 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (8, 39) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · hérité conservé**

- Hérité — A patch of 55 connected pixels changed between row 51, column 13 and row 59, column 21. 42 other regions changed.
- Composition identique — 368 pixels changed.

### SERI L6 A46

Geste local 26 · Preuves 45 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 39, column 18 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 39, column 18 or Click at row 39, column 28. The test order breaks the tie by putting Click at row 39, column 18 first. There are 33 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (18, 39) or affect a different region. Click at pixel (18, 39) and Click at pixel (28, 39) have no recorded test in this comparison. The test order ranks Click at pixel (18, 39) first. This comparison has 33 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (18, 39) or affect a different region. Click at pixel (18, 39) and Click at pixel (28, 39) have no recorded test in this comparison. The test order ranks Click at pixel (18, 39) first to resolve the tie. This comparison has 33 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (18, 39) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · proposé**

- Hérité — After the click at row 39, column 18 in this arrangement, the final board and available inputs matched those before the test.
- Composition identique — The selected black shape at pixel (18, 39) stayed unchanged in the settled board. The settled board stayed unchanged after Click at pixel (18, 39). The board stayed unchanged in 1 observed frame. All 7 available commands stayed unchanged. This test did not show a visible response in this arrangement. 33 other inputs have no recorded test in this arrangement.

### SERI L6 A47

Geste local 27 · Preuves 46 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 39, column 28 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 39, column 28 or Click at row 39, column 38. The test order breaks the tie by putting Click at row 39, column 28 first. There are 32 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (28, 39) or affect a different region. Click at pixel (28, 39) and Click at pixel (38, 39) have no recorded test in this comparison. The test order ranks Click at pixel (28, 39) first. This comparison has 32 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (28, 39) or affect a different region. Click at pixel (28, 39) and Click at pixel (38, 39) have no recorded test in this comparison. The test order ranks Click at pixel (28, 39) first to resolve the tie. This comparison has 32 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (28, 39) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · proposé**

- Hérité — After the click at row 39, column 28 in this arrangement, the final board and available inputs matched those before the test.
- Composition identique — The selected black shape at pixel (28, 39) stayed unchanged in the settled board. The settled board stayed unchanged after Click at pixel (28, 39). The board stayed unchanged in 1 observed frame. All 7 available commands stayed unchanged. This test did not show a visible response in this arrangement. 32 other inputs have no recorded test in this arrangement.

### SERI L6 A48

Geste local 28 · Preuves 47 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 39, column 38 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 39, column 38 or Click at row 39, column 48. The test order breaks the tie by putting Click at row 39, column 38 first. There are 31 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (38, 39) or affect a different region. Click at pixel (38, 39) and Click at pixel (48, 39) have no recorded test in this comparison. The test order ranks Click at pixel (38, 39) first. This comparison has 31 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (38, 39) or affect a different region. Click at pixel (38, 39) and Click at pixel (48, 39) have no recorded test in this comparison. The test order ranks Click at pixel (38, 39) first to resolve the tie. This comparison has 31 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (38, 39) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · proposé**

- Hérité — After the click at row 39, column 38 in this arrangement, the final board and available inputs matched those before the test.
- Composition identique — The selected black shape at pixel (38, 39) stayed unchanged in the settled board. The settled board stayed unchanged after Click at pixel (38, 39). The board stayed unchanged in 1 observed frame. All 7 available commands stayed unchanged. This test did not show a visible response in this arrangement. 31 other inputs have no recorded test in this arrangement.

### SERI L6 A49

Geste local 29 · Preuves 48 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 39, column 48 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 39, column 48 or Click at row 55, column 7. The test order breaks the tie by putting Click at row 39, column 48 first. There are 30 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (48, 39) or affect a different region. Click at pixel (48, 39) and Click at pixel (7, 55) have no recorded test in this comparison. The test order ranks Click at pixel (48, 39) first. This comparison has 30 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (48, 39) or affect a different region. Click at pixel (48, 39) and Click at pixel (7, 55) have no recorded test in this comparison. The test order ranks Click at pixel (48, 39) first to resolve the tie. This comparison has 30 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (48, 39) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · proposé**

- Hérité — After the click at row 39, column 48 in this arrangement, the final board and available inputs matched those before the test.
- Composition identique — The selected black shape at pixel (48, 39) stayed unchanged in the settled board. The settled board stayed unchanged after Click at pixel (48, 39). The board stayed unchanged in 1 observed frame. All 7 available commands stayed unchanged. This test did not show a visible response in this arrangement. 30 other inputs have no recorded test in this arrangement.

### SERI L6 A50

Geste local 30 · Preuves 49 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 55, column 7 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 55, column 7 or Click at row 55, column 17. The test order breaks the tie by putting Click at row 55, column 7 first. There are 29 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (7, 55) or affect a different region. Click at pixel (7, 55) and Click at pixel (17, 55) have no recorded test in this comparison. The test order ranks Click at pixel (7, 55) first. This comparison has 29 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (7, 55) or affect a different region. Click at pixel (7, 55) and Click at pixel (17, 55) have no recorded test in this comparison. The test order ranks Click at pixel (7, 55) first to resolve the tie. This comparison has 29 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (7, 55) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · hérité conservé**

- Hérité — The change in animation frame 1 was temporary. A patch of 32 connected pixels changed from one color to another between row 51, column 3 and row 59, column 11. After the click at row 55, column 7 in this arrangement, the final board and available inputs matched those before the test.
- Composition identique — The selected black shape at pixel (7, 55) stayed unchanged in the settled board. The settled board stayed unchanged after Click at pixel (7, 55). The board changed in 2 of 5 observed frames. All 7 available commands stayed unchanged. This return did not establish direct control of the observed changes.

### SERI L6 A51

Geste local 31 · Preuves 50 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 55, column 17 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 55, column 17 or Click at row 55, column 27. The test order breaks the tie by putting Click at row 55, column 17 first. There are 28 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (17, 55) or affect a different region. Click at pixel (17, 55) and Click at pixel (27, 55) have no recorded test in this comparison. The test order ranks Click at pixel (17, 55) first. This comparison has 28 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (17, 55) or affect a different region. Click at pixel (17, 55) and Click at pixel (27, 55) have no recorded test in this comparison. The test order ranks Click at pixel (17, 55) first to resolve the tie. This comparison has 28 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (17, 55) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · hérité conservé**

- Hérité — A patch of 32 connected pixels changed from one color to another between row 51, column 3 and row 59, column 11. 1 other region changed.
- Composition identique — 64 pixels changed.

### SERI L6 A52

Geste local 32 · Preuves 51 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 55, column 27 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 55, column 27 or Click at row 55, column 37. The test order breaks the tie by putting Click at row 55, column 27 first. There are 34 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (27, 55) or affect a different region. Click at pixel (27, 55) and Click at pixel (37, 55) have no recorded test in this comparison. The test order ranks Click at pixel (27, 55) first. This comparison has 34 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (27, 55) or affect a different region. Click at pixel (27, 55) and Click at pixel (37, 55) have no recorded test in this comparison. The test order ranks Click at pixel (27, 55) first to resolve the tie. This comparison has 34 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (27, 55) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · hérité conservé**

- Hérité — A patch of 32 connected pixels changed from one color to another between row 51, column 13 and row 59, column 21. 1 other region changed.
- Composition identique — 64 pixels changed.

### SERI L6 A53

Geste local 33 · Preuves 52 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 55, column 37 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 55, column 37 or Click at row 55, column 47. The test order breaks the tie by putting Click at row 55, column 37 first. There are 34 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (37, 55) or affect a different region. Click at pixel (37, 55) and Click at pixel (47, 55) have no recorded test in this comparison. The test order ranks Click at pixel (37, 55) first. This comparison has 34 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (37, 55) or affect a different region. Click at pixel (37, 55) and Click at pixel (47, 55) have no recorded test in this comparison. The test order ranks Click at pixel (37, 55) first to resolve the tie. This comparison has 34 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (37, 55) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · hérité conservé**

- Hérité — A patch of 32 connected pixels changed from one color to another between row 51, column 23 and row 59, column 31. 1 other region changed.
- Composition identique — 64 pixels changed.

### SERI L6 A54

Geste local 34 · Preuves 53 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — A click on the black shape at row 55, column 47 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 55, column 47 or Click at row 55, column 57. The test order breaks the tie by putting Click at row 55, column 47 first. There are 34 other inputs to test on this board.
- Passe 4 — Check whether Click can change the black shape at pixel (47, 55) or affect a different region. Click at pixel (47, 55) and Click at pixel (57, 55) have no recorded test in this comparison. The test order ranks Click at pixel (47, 55) first. This comparison has 34 other inputs to test.
- Passe 5 — Check whether Click can change the black shape at pixel (47, 55) or affect a different region. Click at pixel (47, 55) and Click at pixel (57, 55) have no recorded test in this comparison. The test order ranks Click at pixel (47, 55) first to resolve the tie. This comparison has 34 other inputs to test.

**Check · proposé**

- Hérité — Compare the clicked area with the rest of the board. Check for a local change, a change elsewhere, or a change in available commands.
- Composition identique — Check whether the black shape at pixel (47, 55) changes or a different region changes. Compare the animation with the settled board. Check whether the available commands change.

**Observed · hérité conservé**

- Hérité — The final board stayed visible after the winning action. A patch of 42 connected pixels changed between row 35, column 54 and row 43, column 62. 11 other regions changed. The exact winning condition remains open. The game recorded another completed level.
- Composition identique — SIC completed level 6.

## PIPE

### PIPE L1 A1

Geste local 1 · Preuves 0 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The tile at row 29, column 17 opens up, right. The connected layout needs openings facing right, down here. This is the first tile in the scan that needs to turn. The click tests which quarter-turn the control applies.
- Passe 4 — Test a quarter turn of the tile at row 2, column 1 with Click at pixel (17, 29). This tile has an upward opening and a rightward opening. The direction of the rotation is unknown. The connected layout needs a rightward opening and a downward opening on this tile. The scan ranks this tile first among 4 unmatched tiles.
- Passe 5 — Test a quarter turn of the tile at row 2, column 1 with Click at pixel (17, 29). This tile has an upward opening and a rightward opening. The direction of the rotation is unknown, so compare the returned openings with both predictions to identify the direction. The connected layout needs a rightward opening and a downward opening on this tile. The scan ranks this tile first among 4 unmatched tiles.

**Check · proposé**

- Hérité — A clockwise quarter-turn gives openings facing right, down. A counterclockwise turn gives openings facing up, left. Compare these with the returned tile.
- Composition identique — The tile at row 2, column 1 would have a rightward opening and a downward opening if it rotates 1 quarter turn in the clockwise direction. The tile at row 2, column 1 would have an upward opening and a leftward opening if it rotates 1 quarter turn in the counterclockwise direction. Compare the returned openings with these predictions. Check that the other tiles keep their openings.

**Observed · proposé**

- Hérité — The selected tile turned clockwise by a quarter-turn. The other tiles kept their openings.
- Composition identique — The tile at row 2, column 1 rotated 1 quarter turn in the clockwise direction. It has a rightward opening and a downward opening. Its openings match the plan. The other tiles kept their openings.

### PIPE L3 A13

Geste local 1 · Preuves 12 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — This visible point is above the gap between a single pair of comparable pieces. Test whether it controls motion between them.
- Composition identique — The unique pair of 2 similar pieces has a gap under the visible point at pixel (21, 17). Test Click at pixel (21, 17) to check whether a piece moves through the gap.

**Check · proposé**

- Hérité — Look for a moving object and track where it starts and ends in the animation.
- Composition identique — Check whether a piece moves during the animation. Follow the moving piece through the animation. Compare its initial position with its final position.

**Observed · hérité conservé**

- Hérité — A patch of 152 connected pixels changed between row 17, column 12 and row 29, column 32.
- Composition identique — 152 pixels changed.

### PIPE L3 A17

Geste local 5 · Preuves 14 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The tile at row 23, column 27 opens up, right, down. It is the first tile in the scan that still needs to turn for the planned layout, which needs openings facing up, right, left here. The measured clockwise turn brings it through openings facing right, down, left on the way to that orientation.
- Composition identique — The return of action 16 supported the prediction. Rotate the tile at row 2, column 2 with Click at pixel (27, 23). The retained plan predicts that this tile has an upward opening, a rightward opening, and a downward opening. The earlier click at pixel (51, 11) confirmed a clockwise rotation, so this turn should supply a rightward opening, a downward opening, and a leftward opening to this tile. The planned layout needs an upward opening, a rightward opening, and a leftward opening on this tile. The planned orientation of this tile requires 3 clicks from the current orientation of this tile. The scan ranks this tile first among 7 unmatched tiles.

**Check · proposé**

- Hérité — Check for openings facing right, down, left on the tile that turns.
- Composition identique — Check that the tile at row 2, column 2 has a rightward opening, a downward opening, and a leftward opening. Check that the other tiles keep their openings.

**Observed · proposé**

- Hérité — The selected tile turned clockwise by a quarter-turn. The other tiles kept their openings.
- Composition identique — The tile at row 2, column 2 rotated 1 quarter turn in the clockwise direction. It has a rightward opening, a downward opening, and a leftward opening. The planned layout needs an upward opening, a rightward opening, and a leftward opening on this tile. The other tiles kept their openings.

### PIPE L6 A61

Geste local 1 · Preuves 60 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The tile at row 9, column 23 opens up, right, left. The connected layout needs openings facing right, down, left here. This is the first tile in the scan that needs to turn. The click tests which quarter-turn the control applies.
- Passe 4 — Test a quarter turn of the tile at row 1, column 2 with Click at pixel (23, 9). This tile has an upward opening, a rightward opening, and a leftward opening. The direction of the rotation is unknown. The connected layout needs a rightward opening, a downward opening, and a leftward opening on this tile. The scan ranks this tile first among 16 unmatched tiles.
- Passe 5 — Test a quarter turn of the tile at row 1, column 2 with Click at pixel (23, 9). This tile has an upward opening, a rightward opening, and a leftward opening. The direction of the rotation is unknown, so compare the returned openings with both predictions to identify the direction. The connected layout needs a rightward opening, a downward opening, and a leftward opening on this tile. The scan ranks this tile first among 16 unmatched tiles.

**Check · proposé**

- Hérité — A clockwise quarter-turn gives openings facing up, right, down. A counterclockwise turn gives openings facing up, down, left. Compare these with the returned tile.
- Composition identique — The tile at row 1, column 2 would have an upward opening, a rightward opening, and a downward opening if it rotates 1 quarter turn in the clockwise direction. The tile at row 1, column 2 would have an upward opening, a downward opening, and a leftward opening if it rotates 1 quarter turn in the counterclockwise direction. Compare the returned openings with these predictions. Check that the other tiles keep their openings.

**Observed · proposé**

- Hérité — The selected tile turned clockwise by a quarter-turn. The other tiles kept their openings.
- Composition identique — The tile at row 1, column 2 rotated 1 quarter turn in the clockwise direction. It has an upward opening, a rightward opening, and a downward opening. The planned layout needs a rightward opening, a downward opening, and a leftward opening on this tile. The other tiles kept their openings.

## HPDL

### HPDL L5 A24

Geste local 1 · Preuves 23 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The projected arrangement covers all 13 units. It needs receiver 1 to use output color cyan.
- Passe 4 — The modeled arrangement requires receiver 1 at pixel (11, 15) to produce blue. Click should change the planned recoloring at pixel (16, 14) from light green to purple. The planned setting requires 1 remaining change after Click to reach blue. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 11 commands includes 1 launch.
- Passe 5 — The modeled arrangement requires receiver 1 at pixel (11, 15) to produce blue. Click should change the planned recoloring at pixel (16, 14) from light green to purple, but the planned setting requires 1 remaining change after Click to reach blue. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 11 commands includes 1 launch.

**Check · proposé**

- Hérité — The output color should change from light gray to purple. The sequence and the other settings should stay in place.
- Composition identique — Check whether the planned recoloring at pixel (16, 14) changes from light green to purple. Check whether the sequence at pixel (32, 8) and the other settings stay unchanged.

**Observed · proposé**

- Hérité — Receiver 1 changed its output color to purple. The sequence and the other settings stayed in place.
- Composition identique — The recoloring of receiver 1 at pixel (16, 14) changed from light green to purple. The sequence and the other settings stayed unchanged.

### HPDL L5 A25

Geste local 2 · Preuves 24 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The projected arrangement covers all 13 units. It needs receiver 1 to use output color cyan.
- Composition identique — The modeled arrangement requires receiver 1 at pixel (11, 15) to produce blue. Click should change the planned recoloring at pixel (16, 14) from purple to blue. The next change should reach the planned setting. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 10 commands includes 1 launch.

**Check · proposé**

- Hérité — The output color should change from purple to cyan. The sequence and the other settings should stay in place.
- Composition identique — Check whether the planned recoloring at pixel (16, 14) changes from purple to blue. Check whether the sequence at pixel (32, 8) and the other settings stay unchanged.

**Observed · proposé**

- Hérité — Receiver 1 changed its output color to cyan. The sequence and the other settings stayed in place.
- Composition identique — The recoloring of receiver 1 at pixel (16, 14) changed from purple to blue. The sequence and the other settings stayed unchanged.

### HPDL L5 A32

Geste local 9 · Preuves 31, 27, 28, 29, 30 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The projected arrangement covers all 13 units. It needs receiver 6 to use output color light gray.
- Passe 4 — The modeled arrangement requires receiver 6 at pixel (55, 31) to produce light green. Click should change the planned recoloring at pixel (60, 30) from blue to red. The planned setting requires 1 remaining change after Click to reach light green. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 3 commands includes 1 launch.
- Passe 5 — The modeled arrangement requires receiver 6 at pixel (55, 31) to produce light green. Click should change the planned recoloring at pixel (60, 30) from blue to red, but the planned setting requires 1 remaining change after Click to reach light green. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 3 commands includes 1 launch.

**Check · proposé**

- Hérité — The output color should change from cyan to red. The sequence and the other settings should stay in place.
- Composition identique — Check whether the planned recoloring at pixel (60, 30) changes from blue to red. Check whether the sequence at pixel (32, 8) and the other settings stay unchanged.

**Observed · proposé**

- Hérité — Receiver 6 changed its output color to red. The sequence and the other settings stayed in place.
- Composition identique — The recoloring of receiver 6 at pixel (60, 30) changed from blue to red. The sequence and the other settings stayed unchanged.

### HPDL L5 A33

Geste local 10 · Preuves 32, 28, 29, 30, 31 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The projected arrangement covers all 13 units. It needs receiver 6 to use output color light gray.
- Composition identique — The modeled arrangement requires receiver 6 at pixel (55, 31) to produce light green. Click should change the planned recoloring at pixel (60, 30) from red to light green. The next change should reach the planned setting. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 2 commands includes 1 launch.

**Check · proposé**

- Hérité — The output color should change from red to light gray. The sequence and the other settings should stay in place.
- Composition identique — Check whether the planned recoloring at pixel (60, 30) changes from red to light green. Check whether the sequence at pixel (32, 8) and the other settings stay unchanged.

**Observed · proposé**

- Hérité — Receiver 6 changed its output color to light gray. The sequence and the other settings stayed in place.
- Composition identique — The recoloring of receiver 6 at pixel (60, 30) changed from red to light green. The sequence and the other settings stayed unchanged.

### HPDL L6 A35

Geste local 1 · Preuves 34 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The projected arrangement covers all 18 units. It needs receiver 1 to use output color purple.
- Passe 4 — The modeled arrangement requires receiver 1 at pixel (11, 15) to produce purple. Click should change the planned recoloring at pixel (16, 14) from blue to yellow. The planned setting requires 1 remaining change after Click to reach purple. The model predicts 6 captures and 2 recolorings for all 18 pieces. The route of 20 commands includes 1 launch.
- Passe 5 — The modeled arrangement requires receiver 1 at pixel (11, 15) to produce purple. Click should change the planned recoloring at pixel (16, 14) from blue to yellow, but the planned setting requires 1 remaining change after Click to reach purple. The model predicts 6 captures and 2 recolorings for all 18 pieces. The route of 20 commands includes 1 launch.

**Check · proposé**

- Hérité — The output color should change from cyan to yellow. The sequence and the other settings should stay in place.
- Composition identique — Check whether the planned recoloring at pixel (16, 14) changes from blue to yellow. Check whether the sequence at pixel (33, 7) and the other settings stay unchanged.

**Observed · proposé**

- Hérité — Receiver 1 changed its output color to yellow. The sequence and the other settings stayed in place.
- Composition identique — The recoloring of receiver 1 at pixel (16, 14) changed from blue to yellow. The sequence and the other settings stayed unchanged.

### HPDL L6 A48

Geste local 14 · Preuves 47, 43, 44, 45, 46 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The projected arrangement covers all 18 units. It needs receiver 6 to use output color yellow.
- Passe 4 — The modeled arrangement requires receiver 6 at pixel (55, 31) to produce yellow. Click should change the planned recoloring at pixel (60, 30) from light green to purple. The planned setting requires 1 remaining change after Click to reach yellow. The model predicts 6 captures and 2 recolorings for all 18 pieces. The route of 7 commands includes 1 launch.
- Passe 5 — The modeled arrangement requires receiver 6 at pixel (55, 31) to produce yellow. Click should change the planned recoloring at pixel (60, 30) from light green to purple, but the planned setting requires 1 remaining change after Click to reach yellow. The model predicts 6 captures and 2 recolorings for all 18 pieces. The route of 7 commands includes 1 launch.

**Check · proposé**

- Hérité — The output color should change from light gray to purple. The sequence and the other settings should stay in place.
- Composition identique — Check whether the planned recoloring at pixel (60, 30) changes from light green to purple. Check whether the sequence at pixel (33, 7) and the other settings stay unchanged.

**Observed · proposé**

- Hérité — Receiver 6 changed its output color to purple. The sequence and the other settings stayed in place.
- Composition identique — The recoloring of receiver 6 at pixel (60, 30) changed from light green to purple. The sequence and the other settings stayed unchanged.

## TICT

### TICT L3 A16

Geste local 1 · Preuves 15, 11, 12, 13, 14 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The earlier board distinguished the clicked mark from the other side’s reply. This layout looks different. One click checks that the two roles still apply before SIC relies on them.
- Composition identique — The active grid at pixel (4, 19) differs from the earlier grid. Check whether the yellow controlled mark at row 3, column 1 and the red opposing mark preserve the earlier roles. 7 possible placements tie under the modeled replies. The cell at row 3, column 1 belongs to 3 possible lines. The cell at row 2, column 1 belongs to 2 possible lines. The placement at row 3, column 1 ranks first among the placement at row 3, column 1, the placement at row 1, column 3, and the placement at row 3, column 3 with the column-then-row order. The comparison uses the modeled reply at row 1, column 3. The completion of the line remains open under the modeled replies. Click at pixel (7, 38) selects the cell at row 3, column 1 in the active grid at pixel (4, 19).

**Check · proposé**

- Hérité — Check the controlled mark at row 3, column 1 and compare the actual reply with the modeled square at row 1, column 3.
- Composition identique — Check whether the yellow controlled mark at row 3, column 1 appears in the active grid at pixel (4, 19). Compare the returned reply with the modeled reply at row 1, column 3. Check whether the yellow controlled mark at row 3, column 1 and the red opposing mark preserve the earlier roles.

**Observed · proposé**

- Hérité — The controlled mark appeared at row 3, column 1. The reply appeared at row 1, column 3.
- Composition identique — The controlled yellow mark appeared at row 3, column 1. The red reply appeared at row 1, column 3.

### TICT L4 A23

Geste local 1 · Preuves 22, 18, 19 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The same kind of marker predicted an arrival in an earlier level. This marker points to column 49, row 43. Click at row 30, column 15 produced the earlier arrival and can test whether the marker still works here.
- Passe 4 — Click at pixel (7, 30) produced an arrival at pixel (49, 30.5). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (49, 43). Test Click at pixel (15, 30) to check whether the piece at pixel (15, 30.5) covers the current mark.
- Passe 5 — Click at pixel (7, 30) produced an arrival at pixel (49, 30.5). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (49, 43), so test Click at pixel (15, 30) to check whether the piece at pixel (15, 30.5) covers the current mark.

**Check · hérité conservé**

- Hérité — Check whether the piece at column 15, row 30.5 covers column 49, row 43 while the matching pieces stay in place.
- Composition identique — Check whether the piece at pixel (15, 30.5) covers pixel (49, 43).

**Observed · hérité conservé**

- Hérité — The tracked piece was at column 15, row 30.5 after the command. The marker at column 49, row 43 did not predict a new arrival for it.
- Composition identique — The tracked piece at pixel (15, 30.5) stayed in place. The mark at pixel (49, 43) did not predict a new arrival.

### TICT L4 A24

Geste local 2 · Preuves 23, 18, 19 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The same kind of marker predicted an arrival in an earlier level. This marker points to column 41, row 22. Click at row 30, column 15 produced the earlier arrival and can test whether the marker still works here.
- Passe 4 — Click at pixel (7, 30) produced an arrival at pixel (49, 30.5). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (41, 22). Test Click at pixel (15, 30) to check whether the piece at pixel (15, 30.5) covers the current mark.
- Passe 5 — Click at pixel (7, 30) produced an arrival at pixel (49, 30.5). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (41, 22), so test Click at pixel (15, 30) to check whether the piece at pixel (15, 30.5) covers the current mark.

**Check · hérité conservé**

- Hérité — Check whether the piece at column 15, row 30.5 covers column 41, row 22 while the matching pieces stay in place.
- Composition identique — Check whether the piece at pixel (15, 30.5) covers pixel (41, 22).

**Observed · hérité conservé**

- Hérité — The tracked piece was at column 15, row 30.5 after the command. The marker at column 41, row 22 did not predict a new arrival for it.
- Composition identique — The tracked piece at pixel (15, 30.5) stayed in place. The mark at pixel (41, 22) did not predict a new arrival.

### TICT L4 A25

Geste local 3 · Preuves 24, 18, 19 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The same kind of marker predicted an arrival in an earlier level. This marker points to column 49, row 22. Click at row 30, column 15 produced the earlier arrival and can test whether the marker still works here.
- Passe 4 — Click at pixel (7, 30) produced an arrival at pixel (49, 30.5). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (49, 22). Test Click at pixel (15, 30) to check whether the piece at pixel (15, 30.5) covers the current mark.
- Passe 5 — Click at pixel (7, 30) produced an arrival at pixel (49, 30.5). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (49, 22), so test Click at pixel (15, 30) to check whether the piece at pixel (15, 30.5) covers the current mark.

**Check · hérité conservé**

- Hérité — Check whether the piece at column 15, row 30.5 covers column 49, row 22 while the matching pieces stay in place.
- Composition identique — Check whether the piece at pixel (15, 30.5) covers pixel (49, 22).

**Observed · hérité conservé**

- Hérité — The tracked piece was at column 15, row 30.5 after the command. The marker at column 49, row 22 did not predict a new arrival for it.
- Composition identique — The tracked piece at pixel (15, 30.5) stayed in place. The mark at pixel (49, 22) did not predict a new arrival.

### TICT L4 A26

Geste local 4 · Preuves 25, 18, 19 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The same kind of marker predicted an arrival in an earlier level. This marker points to column 49, row 22. Click at row 30, column 15 produced the earlier arrival and can test whether the marker still works here.
- Passe 4 — Click at pixel (7, 30) produced an arrival at pixel (49, 30.5). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (49, 22). The last return contradicted the earlier prediction. Click at pixel (15, 30) can test an untried pairing of the piece at pixel (15, 30.5) and the indicator at pixel (49, 22).
- Passe 5 — The last return contradicted the prediction for the piece at pixel (15, 30.5) and the 7-pixel-wide indicator at pixel (49, 22). Click at pixel (7, 30) produced an arrival at pixel (49, 30.5). Use Click at pixel (15, 30) to test an untried pairing between the piece at pixel (15, 30.5) and the 3-pixel-wide indicator at pixel (49, 22).

**Check · hérité conservé**

- Hérité — Check whether the piece at column 15, row 30.5 covers column 49, row 22 while the matching pieces stay in place.
- Composition identique — Check whether the piece at pixel (15, 30.5) covers pixel (49, 22).

**Observed · hérité conservé**

- Hérité — The tracked piece was at column 15, row 30.5 after the command. The marker at column 49, row 22 did not predict a new arrival for it.
- Composition identique — The tracked piece at pixel (15, 30.5) stayed in place. The mark at pixel (49, 22) did not predict a new arrival.

## CN04

### CN04 L2 A31

Geste local 13 · Preuves 30 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — The test order puts Up first among the untried directions. SIC tests which matching piece, if any, moves and where it comes to rest.
- Passe 4 — Up has no recorded test. Up ranks first among 4 unmeasured directions with the order of the input. Up tests the movement of a matching piece to identify the controlled piece and the stop.
- Passe 5 — The test order ranks Up first among 4 untried directions. Test Up to identify the controlled piece and the stop.

**Check · hérité conservé**

- Hérité — Compare the matching pieces before and after the command to identify the one that moved and its stopping point.
- Passe 4 — Compare the matching pieces and the resting positions between the current board and the next return.
- Passe 5 — Check whether a matching piece moves. Compare the initial position and the resting position after Up.

**Observed · hérité conservé**

- Hérité — A matching white shape appears 3 pixels up from its previous position. Whether this command directly controls the shape remains open.
- Passe 4 — A pattern moved from pixel (12, 39) to pixel (12, 36).
- Passe 5 — The white shape at pixel (16, 32) has a match at pixel (16, 29). The direct effect of Up remains unconfirmed.

### CN04 L5 A137

Geste local 1 · Preuves 136, 133, 134, 135 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The separate cell attached to the selected piece is the available local control to test. A shape change could give the piece a different set of connection points to pair.
- Passe 4 — The white cell at row 8, column 9 borders the piece containing the solid cell at row 5, column 9. Click at pixel (28, 25) tests the white cell at row 8, column 9. Check whether this cell changes the shape of the piece containing the solid cell at row 5, column 9. A different shape may allow a new pairing of the connections.
- Passe 5 — The white cell at row 8, column 9 borders the piece containing the solid cell at row 5, column 9. Click at pixel (28, 25) tests the white cell at row 8, column 9. Check whether this cell changes the shape of the piece containing the solid cell at row 5, column 9. A different shape may allow a new pairing of the connections between the pieces.

**Check · proposé**

- Hérité — Compare the selected piece and its connection points while the other pieces keep their positions.
- Composition identique — Compare the shape of the piece containing the solid cell at row 5, column 9 and its connections. Check whether the other pieces keep their positions.

**Observed · proposé**

- Hérité — The selected piece changed shape while the other pieces kept their positions. The clicked cell changed the piece geometry while the other pieces kept their pose.
- Composition identique — The white cell moved from row 8, column 9 to row 9, column 9. The rest of the selected piece changed its shape. It occupied 2 new cells. The other pieces stayed in place.

### CN04 L5 A138

Geste local 2 · Preuves 137, 133, 134, 135 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The separate cell attached to the selected piece is the available local control to test. A shape change could give the piece a different set of connection points to pair.
- Passe 4 — The white cell at row 9, column 9 borders the piece containing the solid cell at row 5, column 9. Click at pixel (28, 28) tests the white cell at row 9, column 9. Check whether this cell changes the shape of the piece containing the solid cell at row 5, column 9. A different shape may allow a new pairing of the connections.
- Passe 5 — The white cell at row 9, column 9 borders the piece containing the solid cell at row 5, column 9. Click at pixel (28, 28) tests the white cell at row 9, column 9. Check whether this cell changes the shape of the piece containing the solid cell at row 5, column 9. A different shape may allow a new pairing of the connections between the pieces.

**Check · proposé**

- Hérité — Compare the selected piece and its connection points while the other pieces keep their positions.
- Composition identique — Compare the shape of the piece containing the solid cell at row 5, column 9 and its connections. Check whether the other pieces keep their positions.

**Observed · proposé**

- Hérité — The selected piece changed shape while the other pieces kept their positions. The clicked cell changed the piece geometry while the other pieces kept their pose.
- Composition identique — The white cell moved from row 9, column 9 to row 10, column 9. The rest of the selected piece changed its shape. It occupied 5 new cells. The other pieces stayed in place.

### CN04 L5 A155

Geste local 19 · Preuves 154, 151, 152, 153 · Contrôle natif sans verdict.

**Why · hérité conservé**

- Hérité — The projected fit pairs this piece at row 11, column 12 and row 9, column 13 once the other pieces also reach their planned positions. The moving piece's top-left corner needs to reach row 9, column 12 on the grid. The measured turn is available to change its orientation toward that fit.
- Composition identique — The projected fit aligns the connections of the piece containing the solid cell at row 16, column 16 with the matching connections at row 11, column 12 and row 9, column 13 when the other pieces reach the planned positions. The top row of this piece and its leftmost column must meet at row 9, column 12. The current orientation of this piece does not match the required orientation. The return of the earlier action showed that the selected piece rotates in the clockwise direction over a quarter turn with Space. The rotation of this piece requires 1 remaining press with Space. Repeat Space to reach the required orientation.

**Check · proposé**

- Hérité — Check for a quarter turn clockwise of the selected piece while the other pieces stay in place.
- Composition identique — Check whether the piece containing the solid cell at row 16, column 16 rotates in the clockwise direction over a quarter turn and the other pieces keep their positions.

**Observed · proposé**

- Hérité — The selected piece made a quarter turn clockwise. The other pieces kept their positions.
- Composition identique — The piece containing the solid cell at row 16, column 16 rotated a quarter turn in the clockwise direction. It reached its planned orientation. The other pieces kept their positions and their orientations.

### CN04 L6 A202

Geste local 11 · Preuves 201, 194, 195, 196 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The separate cell attached to the selected piece is the available local control to test. A shape change could give the piece a different set of connection points to pair.
- Passe 4 — Click at pixel (25, 34) tests the white cell at row 11, column 8. Check whether this cell changes the shape of the piece containing the solid cell at row 8, column 8. A different shape may allow a new pairing of the connections.
- Passe 5 — Click at pixel (25, 34) tests the white cell at row 11, column 8. Check whether this cell changes the shape of the piece containing the solid cell at row 8, column 8. A different shape may allow a new pairing of the connections between the pieces.

**Check · proposé**

- Hérité — Compare the selected piece and its connection points while the other pieces keep their positions.
- Composition identique — Compare the shape of the piece containing the solid cell at row 8, column 8 and its connections. Check whether the other pieces keep their positions.

**Observed · proposé**

- Hérité — The selected piece changed shape while the other pieces kept their positions. The clicked cell changed the piece geometry while the other pieces kept their pose.
- Composition identique — The white cell moved from row 11, column 8 to row 11, column 10. The rest of the selected piece changed its shape. It occupied 3 new cells. The other pieces stayed in place.

### CN04 L6 A203

Geste local 12 · Preuves 202, 195, 196, 201 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The separate cell attached to the selected piece is the available local control to test. A shape change could give the piece a different set of connection points to pair.
- Passe 4 — Click at pixel (31, 34) tests the white cell at row 11, column 10. Check whether this cell changes the shape of the piece containing the solid cell at row 8, column 8. A different shape may allow a new pairing of the connections.
- Passe 5 — Click at pixel (31, 34) tests the white cell at row 11, column 10. Check whether this cell changes the shape of the piece containing the solid cell at row 8, column 8. A different shape may allow a new pairing of the connections between the pieces.

**Check · proposé**

- Hérité — Compare the selected piece and its connection points while the other pieces keep their positions.
- Composition identique — Compare the shape of the piece containing the solid cell at row 8, column 8 and its connections. Check whether the other pieces keep their positions.

**Observed · proposé**

- Hérité — The selected piece changed shape while the other pieces kept their positions. The clicked cell changed the piece geometry while the other pieces kept their pose.
- Composition identique — The white cell moved from row 11, column 10 to row 11, column 12. The rest of the selected piece changed its shape. It occupied 2 new cells. The other pieces stayed in place.

### CN04 L6 A211

Geste local 20 · Preuves 210, 207, 208, 209 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The separate cell attached to the selected piece is the available local control to test. A shape change could give the piece a different set of connection points to pair.
- Passe 4 — Click at pixel (46, 58) tests the white cell at row 19, column 15. Check whether this cell changes the shape of the piece containing the solid cell at row 17, column 11. A different shape may allow a new pairing of the connections.
- Passe 5 — Click at pixel (46, 58) tests the white cell at row 19, column 15. Check whether this cell changes the shape of the piece containing the solid cell at row 17, column 11. A different shape may allow a new pairing of the connections between the pieces.

**Check · proposé**

- Hérité — Compare the selected piece and its connection points while the other pieces keep their positions.
- Composition identique — Compare the shape of the piece containing the solid cell at row 17, column 11 and its connections. Check whether the other pieces keep their positions.

**Observed · proposé**

- Hérité — The selected piece changed shape while the other pieces kept their positions. The clicked cell changed the piece geometry while the other pieces kept their pose.
- Composition identique — The white cell disappeared from row 19, column 15. The rest of the selected piece changed its shape. It occupied 6 new cells. It left 4 cells. The other pieces stayed in place.

## CRAF

### CRAF L1 A7

Geste local 7 · Preuves 6, 2, 3, 4, 5 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The selected symbol matches the hollow request shown by the guide, giving SIC a direct delivery to test.
- Composition identique — The selected green symbol at pixel (5, 22) matches the open request with the green outline at pixel (51, 45). Click at pixel (51, 45) tests the delivery of this symbol.

**Check · proposé**

- Hérité — Look for the request to fill, then check whether the game advances.
- Composition identique — Check whether the green symbol fills the open request with the green outline at pixel (51, 45) and the selection outline disappears. Check whether the game advances.

**Observed · proposé**

- Hérité — The matching request at row 45, column 51 now shows green. The selection outline disappeared.
- Composition identique — The selected green symbol filled the matching request at pixel (51, 45). The selection outline disappeared from the stock. The level did not advance.

### CRAF L1 A9

Geste local 9 · Preuves 8, 4, 5, 6, 7 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The selected symbol matches the hollow request shown by the guide, giving SIC a direct delivery to test.
- Composition identique — The selected cyan symbol at pixel (5, 32) matches the open request with the cyan outline at pixel (51, 51). Click at pixel (51, 51) tests the delivery of this symbol.

**Check · proposé**

- Hérité — Look for the request to fill, then check whether the game advances.
- Composition identique — Check whether the cyan symbol fills the open request with the cyan outline at pixel (51, 51) and the selection outline disappears. Check whether the game advances.

**Observed · proposé**

- Hérité — The board at submission shows the selected symbol alongside its matching request. The game accepted the delivery. The game recorded another completed level.
- Composition identique — The selected cyan symbol matched the request at pixel (51, 51) before the submission. The game accepted the delivery. SIC completed level 1.

### CRAF L2 A11

Geste local 2 · Preuves 10, 3, 6, 8, 2, 4, 5, 7, 9 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The selected pink symbol matches the open request, so it can be delivered without another operation.
- Composition identique — The selected pink symbol matches the open request at pixel (48, 45) so this symbol can satisfy the request without an additional operation.

**Check · proposé**

- Hérité — Look for the request to fill, then check whether the game advances.
- Composition identique — Check whether the pink symbol fills the open request at pixel (48, 45) and the selection outline disappears. Check whether the game advances.

**Observed · proposé**

- Hérité — The matching request at row 45, column 48 now shows pink. The selection outline disappeared.
- Composition identique — The selected pink symbol filled the matching request at pixel (48, 45). The selection outline disappeared from the stock. The level did not advance.

### CRAF L2 A14

Geste local 5 · Preuves 13, 10, 11, 12, 3, 6, 8, 2, 4, 5, 7, 9 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The planned operation needs the magenta symbol currently in stock.
- Passe 4 — The magenta symbol at pixel (5, 27) is in the stock. The visible recipe needs 1 magenta symbol and 1 yellow symbol to produce 1 green symbol. The open request at pixel (54, 45) needs a green symbol.
- Passe 5 — The visible recipe needs 1 magenta symbol and 1 yellow symbol to produce 1 green symbol. The magenta symbol at pixel (5, 27) is in the stock. The open request at pixel (54, 45) needs a green symbol.

**Check · proposé**

- Hérité — Check whether a selection outline appears around the stocked symbol.
- Composition identique — Check whether the selection outline of the magenta symbol appears at pixel (5, 27).

**Observed · proposé**

- Hérité — A selection outline appeared around the stocked symbol at row 27, column 5.
- Composition identique — A selection outline marked the magenta symbol at pixel (5, 27) in the stock.

### CRAF L6 A82

Geste local 3 · Preuves 81, 80, 3, 6, 8, 2, 4, 5, 7, 9 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The planned operation needs the pink symbol currently in stock.
- Passe 4 — The pink symbol at pixel (5, 27) is in the stock. The visible recipe needs 1 pink symbol to produce 2 blue symbols. The open request at pixel (54, 45) needs a blue symbol. A later recipe needs 1 yellow symbol and 1 blue symbol to produce 1 green symbol.
- Passe 5 — The visible recipe needs 1 pink symbol to produce 2 blue symbols. The pink symbol at pixel (5, 27) is in the stock. The open request at pixel (54, 45) needs a blue symbol. A later recipe needs 1 yellow symbol and 1 blue symbol to produce 1 green symbol.

**Check · proposé**

- Hérité — Check whether a selection outline appears around the stocked symbol.
- Composition identique — Check whether the selection outline of the pink symbol appears at pixel (5, 27).

**Observed · proposé**

- Hérité — A selection outline appeared around the stocked symbol at row 27, column 5.
- Composition identique — A selection outline marked the pink symbol at pixel (5, 27) in the stock.

### CRAF L6 A102

Geste local 23 · Preuves 101, 97, 98, 99, 100, 3, 6, 8, 2, 4, 5, 7, 9 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The planned operation needs the green symbol currently in stock.
- Passe 4 — The green symbol at pixel (5, 17) is in the stock. The visible recipe needs 2 green symbols to produce 1 magenta symbol. The open request at pixel (48, 45) needs a magenta symbol.
- Passe 5 — The visible recipe needs 2 green symbols to produce 1 magenta symbol. The green symbol at pixel (5, 17) is in the stock. The open request at pixel (48, 45) needs a magenta symbol.

**Check · proposé**

- Hérité — Check whether a selection outline appears around the stocked symbol.
- Composition identique — Check whether the selection outline of the green symbol appears at pixel (5, 17).

**Observed · proposé**

- Hérité — A selection outline appeared around the stocked symbol at row 17, column 5.
- Composition identique — A selection outline marked the green symbol at pixel (5, 17) in the stock.

## S5I5

### S5I5 L2 A26

Geste local 13 · Preuves 25, 15, 16, 18, 19, 21, 22, 24 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — A shortest route to the target at row 32, column 53 starts by extending the bar at row 40, column 11. The projected movement keeps the bars clear of the divider. 26 presses remain on the route to alignment.
- Composition identique — The orange control at pixel (13, 58) can extend the orange bar at pixel (11, 40). The alignment requires the brown mark at pixel (17, 38) to reach the marked target at pixel (53, 32). The current press can move this brown mark to pixel (20, 38). The retained route would leave this brown mark at pixel (50, 32) if SIC does not issue the current press. The shortest route avoids the separator. The selected route requires 26 remaining presses.

**Check · proposé**

- Hérité — The bar starting at row 40, column 11 turns from vertical to horizontal. The bar starting at row 40, column 13 shifts to row 40, column 16. 2 bars also change. The marker at row 38, column 17 moves to row 38, column 20.
- Composition identique — Check whether the width of the orange bar at pixel (11, 40) changes from 2 pixels to 5 pixels. Check whether the cyan bar at pixel (13, 40) moves to pixel (16, 40). Check whether the yellow bar at pixel (14, 37) moves to pixel (17, 37). Check whether the green bar at pixel (16, 38) moves to pixel (19, 38). Check whether the brown mark at pixel (17, 38) moves to pixel (20, 38).

**Observed · hérité conservé**

- Hérité — The bar starting at row 40, column 11 turns from vertical to horizontal. The bar starting at row 40, column 13 shifts to row 40, column 16. 2 bars also change. The marker at row 38, column 17 moves to row 38, column 20.
- Composition identique — 45 pixels changed. The return supported the prediction after Click.

### S5I5 L2 A27

Geste local 14 · Preuves 26, 15, 16, 18, 19, 21, 22, 24, 25 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — A shortest route to the target at row 32, column 53 starts by extending the bar at row 40, column 11. The projected movement keeps the bars clear of the divider. 25 presses remain on the route to alignment.
- Composition identique — The orange control at pixel (13, 58) can extend the orange bar at pixel (11, 40). The alignment requires the brown mark at pixel (20, 38) to reach the marked target at pixel (53, 32). The current press can move this brown mark to pixel (23, 38). The retained route would leave this brown mark at pixel (50, 32) if SIC does not issue the current press. The shortest route avoids the separator. The selected route requires 25 remaining presses.

**Check · proposé**

- Hérité — The bar starting at row 40, column 11 lengthens from 5 to 8 pixels. The bar starting at row 40, column 16 shifts to row 40, column 19. 2 bars also change. The marker at row 38, column 20 moves to row 38, column 23.
- Composition identique — Check whether the width of the orange bar at pixel (11, 40) changes from 5 pixels to 8 pixels. Check whether the cyan bar at pixel (16, 40) moves to pixel (19, 40). Check whether the yellow bar at pixel (17, 37) moves to pixel (20, 37). Check whether the green bar at pixel (19, 38) moves to pixel (22, 38). Check whether the brown mark at pixel (20, 38) moves to pixel (23, 38).

**Observed · hérité conservé**

- Hérité — The bar starting at row 40, column 11 lengthens from 5 to 8 pixels. The bar starting at row 40, column 16 shifts to row 40, column 19. 2 bars also change. The marker at row 38, column 20 moves to row 38, column 23.
- Composition identique — 44 pixels changed. The return supported the prediction after Click.

### S5I5 L2 A28

Geste local 15 · Preuves 27, 15, 16, 18, 19, 21, 22, 24, 25 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — A shortest route to the target at row 32, column 53 starts by extending the bar at row 40, column 11. The projected movement keeps the bars clear of the divider. 24 presses remain on the route to alignment.
- Composition identique — The orange control at pixel (13, 58) can extend the orange bar at pixel (11, 40). The alignment requires the brown mark at pixel (23, 38) to reach the marked target at pixel (53, 32). The current press can move this brown mark to pixel (26, 38). The retained route would leave this brown mark at pixel (50, 32) if SIC does not issue the current press. The shortest route avoids the separator. The selected route requires 24 remaining presses.

**Check · proposé**

- Hérité — The bar starting at row 40, column 11 lengthens from 8 to 11 pixels. The bar starting at row 40, column 19 shifts to row 40, column 22. 2 bars also change. The marker at row 38, column 23 moves to row 38, column 26.
- Composition identique — Check whether the width of the orange bar at pixel (11, 40) changes from 8 pixels to 11 pixels. Check whether the cyan bar at pixel (19, 40) moves to pixel (22, 40). Check whether the yellow bar at pixel (20, 37) moves to pixel (23, 37). Check whether the green bar at pixel (22, 38) moves to pixel (25, 38). Check whether the brown mark at pixel (23, 38) moves to pixel (26, 38).

**Observed · hérité conservé**

- Hérité — The bar starting at row 40, column 11 lengthens from 8 to 11 pixels. The bar starting at row 40, column 19 shifts to row 40, column 22. 2 bars also change. The marker at row 38, column 23 moves to row 38, column 26.
- Composition identique — 44 pixels changed. The return supported the prediction after Click.

### S5I5 L6 A148

Geste local 2 · Preuves 147, 22, 24, 25, 51, 88, 118, 146 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — Turning at row 11, column 41 puts the linked bars into the orientation needed for the route around the obstacle. 24 presses remain on the route to alignment.
- Passe 4 — The yellow control at pixel (32, 49) can produce a counterclockwise rotation of the yellow bar at pixel (40, 4) around pixel (41, 11). The alignment requires the brown mark at pixel (44, 2) to reach the marked target at pixel (53, 35). The current press can move this brown mark to pixel (32, 8). The quarter turn changes the orientation of the yellow bar at pixel (40, 4). The border of the field would block the modeled route after 10 presses if SIC does not issue the current press. The retained route requires 24 remaining presses.
- Passe 5 — The yellow control at pixel (32, 49) can produce a counterclockwise rotation of the yellow bar at pixel (40, 4) around pixel (41, 11). The alignment requires the brown mark at pixel (44, 2) to reach the marked target at pixel (53, 35). The current press can move this brown mark to pixel (32, 8). The quarter turn changes the orientation of the yellow bar at pixel (40, 4). The border of the field would block the modeled route after 10 presses if SIC skips this press. The retained route requires 24 remaining presses.

**Check · proposé**

- Hérité — The bar starting at row 4, column 40 turns from vertical to horizontal. The bar starting at row 1, column 41 turns from horizontal to vertical. The marker at row 2, column 44 moves to row 8, column 32.
- Composition identique — Check whether the yellow vertical bar at pixel (40, 4) has the width of 8 pixels and the height of 3 pixels at pixel (34, 10). Check whether the blue horizontal bar at pixel (41, 1) has the width of 3 pixels and the height of 5 pixels at pixel (31, 7). Check whether the brown mark at pixel (44, 2) moves to pixel (32, 8). Check whether 1 other bar remains unchanged.

**Observed · proposé**

- Hérité — The bar starting at row 4, column 40 turns from vertical to horizontal. The bar starting at row 1, column 41 turns from horizontal to vertical. The marker at row 2, column 44 moves to row 8, column 32.
- Composition identique — The linked bars rotated a quarter turn around pixel (41, 11). The counterclockwise rotation matched the return. The yellow vertical bar at pixel (40, 4) became horizontal at pixel (34, 10). The blue horizontal bar at pixel (41, 1) became vertical at pixel (31, 7). The brown marker at pixel (44, 2) moved to pixel (32, 8).

### S5I5 L7 A195

Geste local 24 · Preuves 189, 24, 25, 51, 88, 118, 146, 171, 181, 182, 183, 184, 185, 186, 187, 188, 173 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — Turning at row 41, column 14 puts the linked bars into the orientation needed for the route around the obstacle. 22 presses remain on the route to alignment.
- Passe 4 — The return of action 194 supported the prediction. The blue control at pixel (40, 52) can produce a half turn of the blue bar at pixel (13, 41) around pixel (14, 41). A quarter turn would point the blue bar at pixel (13, 41) toward the green bar at pixel (16, 40). The alignment requires the brown mark at pixel (14, 44) to reach the marked target at pixel (26, 17). The current press can move this brown mark to pixel (14, 38). The half turn changes the direction of the next extension. The obstacle would block the modeled route after 1 press if SIC does not issue the current press. The retained route requires 22 remaining presses.
- Passe 5 — The return of action 194 supported the prediction. The blue control at pixel (40, 52) can produce a half turn of the blue bar at pixel (13, 41) around pixel (14, 41). A quarter turn would point the blue bar toward the green bar at pixel (16, 40). The alignment requires the brown mark at pixel (14, 44) to reach the marked target at pixel (26, 17). The current press can move this brown mark to pixel (14, 38). The half turn changes the direction of the next extension. The obstacle would block the modeled route after 1 press if SIC skips this press. The retained route requires 22 remaining presses.

**Check · proposé**

- Hérité — The bar starting at row 41, column 13 shifts to row 40, column 13. The bar starting at row 43, column 13 shifts to row 37, column 14. The marker at row 44, column 14 moves to row 38, column 14.
- Composition identique — Check whether the blue bar at pixel (13, 41) moves to pixel (13, 40). Check whether the orange bar at pixel (13, 43) moves to pixel (14, 37). Check whether the brown mark at pixel (14, 44) moves to pixel (14, 38). Check whether the brown mark at pixel (23, 8) stays in place. Check whether 4 other bars remain unchanged.

**Observed · proposé**

- Hérité — The bar starting at row 41, column 13 shifts to row 40, column 13. The bar starting at row 43, column 13 shifts to row 37, column 14. The marker at row 44, column 14 moves to row 38, column 14.
- Composition identique — The linked bars rotated a half turn around pixel (14, 41). The blue bar at pixel (13, 41) moved to pixel (13, 40). The orange bar at pixel (13, 43) moved to pixel (14, 37). The brown marker at pixel (14, 44) moved to pixel (14, 38). The brown marker at pixel (23, 8) stayed in place.

### S5I5 L8 A236

Geste local 20 · Preuves 234, 25, 51, 88, 118, 146, 171, 216, 226, 227, 228, 229, 230, 231, 232, 233, 218 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — Turning at row 34, column 50 puts the linked bars into the orientation needed for the route around the obstacle. 17 presses remain on the route to alignment.
- Passe 4 — The return of action 235 supported the prediction. The yellow control at pixel (50, 19) can produce a counterclockwise rotation of the blue bar at pixel (53, 33) around the yellow center at pixel (50, 34). The alignment requires the brown mark at pixel (20, 8) to reach the marked target at pixel (20, 44). The quarter turn can move the blue bar at pixel (53, 33) to pixel (49, 27). The obstacle would block the modeled route after 1 press if SIC does not issue the current press. The retained route requires 17 remaining presses.
- Passe 5 — The return of action 235 supported the prediction. The yellow control at pixel (50, 19) can produce a counterclockwise rotation of the blue bar at pixel (53, 33) around the yellow center at pixel (50, 34). The alignment requires the brown mark at pixel (20, 8) to reach the marked target at pixel (20, 44). The quarter turn can move the blue bar at pixel (53, 33) to pixel (49, 27). The obstacle would block the modeled route after 1 press if SIC skips this press. The retained route requires 17 remaining presses.

**Check · proposé**

- Hérité — The bar starting at row 33, column 53 turns from horizontal to vertical. The bar starting at row 37, column 49 turns from horizontal to vertical. 2 bars also change. The markers stay in place.
- Composition identique — Check whether the blue horizontal bar at pixel (53, 33) has the width of 3 pixels and the height of 5 pixels at pixel (49, 27). Check whether the orange horizontal bar at pixel (49, 37) has the width of 2 pixels and the height of 3 pixels at pixel (53, 33). Check whether the red vertical bar at pixel (49, 27) has the width of 5 pixels and the height of 3 pixels at pixel (43, 33). Check whether the green horizontal bar at pixel (43, 33) has the width of 3 pixels and the height of 5 pixels at pixel (49, 37). Check whether the brown mark at pixel (20, 8) stays in place. Check whether 10 other bars remain unchanged.

**Observed · proposé**

- Hérité — The bar starting at row 33, column 53 turns from horizontal to vertical. The bar starting at row 37, column 49 turns from horizontal to vertical. 2 bars also change. The markers stay in place.
- Composition identique — The linked bars rotated a quarter turn around pixel (50, 34). The counterclockwise rotation matched the return. The blue horizontal bar at pixel (53, 33) became vertical at pixel (49, 27). The orange horizontal bar at pixel (49, 37) became vertical at pixel (53, 33). 2 other bars changed. The brown marker at pixel (20, 8) stayed in place.

## ZIPP

### ZIPP L1 A1

Geste local 1 · Preuves 0 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The trace covers 1 of 9 cells. The current passage model rules out the other neighboring clicks. Choosing row 1, column 2 keeps a route through all 8 unvisited cells, with the marked endpoint last.
- Passe 4 — The trace covers 1 of 9 cells. Extend the trace from the cell at row 1, column 1 to the selected cell at row 1, column 2 to preserve the complete route. The selected route should cover 7 unvisited cells before the arrival at row 3, column 3. The current model requires 1 remaining connection from row 1, column 1 to row 1, column 2. A click at row 2, column 1 would require an additional connection. The planned test requires 1 visit at each cell with the last visit at row 3, column 3. The role of the modeled endpoint at row 3, column 3 remains unconfirmed. Check whether the adjacent click extends the trace.
- Passe 5 — The trace covers 1 of 9 cells. Extend the trace from the cell at row 1, column 1 to row 1, column 2. Cover 7 unvisited cells before the modeled endpoint at row 3, column 3. The current model requires 1 remaining connection from row 1, column 1 to row 1, column 2. A click at row 2, column 1 would require an additional connection. The planned test requires 1 visit at each cell with the last visit at the modeled endpoint. The role of the modeled endpoint at row 3, column 3 remains unconfirmed. Check whether the adjacent click extends the trace.

**Check · proposé**

- Hérité — The trace should extend to row 1, column 2 while its earlier links stay visible.
- Composition identique — Check whether the new connection appears between the cell at row 1, column 1 and the cell at row 1, column 2. Check whether the earlier connections stay visible.

**Observed · proposé**

- Hérité — The trace extended to row 1, column 2 and the previous links stayed in place.
- Composition identique — The trace extended from row 1, column 1 to row 1, column 2. The trace connects 2 of 9 cells.

### ZIPP L1 A2

Geste local 2 · Preuves 1 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The trace covers 2 of 9 cells. The current passage model rules out the other neighboring clicks. Choosing row 1, column 3 keeps a route through all 7 unvisited cells, with the marked endpoint last.
- Passe 4 — The trace covers 2 of 9 cells. Extend the trace from the cell at row 1, column 2 to the selected cell at row 1, column 3 to preserve the complete route. The selected route should cover 6 unvisited cells before the arrival at row 3, column 3. The current model excludes the other neighbor at row 2, column 2 with the wider separator. The step of the other neighbor at row 1, column 1 would repeat the earlier visit. The planned test requires 1 visit at each cell with the last visit at row 3, column 3. The role of the modeled endpoint at row 3, column 3 remains unconfirmed. Check whether the adjacent click extends the trace.
- Passe 5 — The trace covers 2 of 9 cells. Extend the trace from the cell at row 1, column 2 to row 1, column 3. Cover 6 unvisited cells before the modeled endpoint at row 3, column 3. The current model excludes the other neighbor at row 2, column 2 with the wider separator. The trace covered the other neighbor at row 1, column 1. The planned test requires 1 visit at each cell with the last visit at the modeled endpoint. The role of the modeled endpoint at row 3, column 3 remains unconfirmed. Check whether the adjacent click extends the trace.

**Check · proposé**

- Hérité — The trace should extend to row 1, column 3 while its earlier links stay visible.
- Composition identique — Check whether the new connection appears between the cell at row 1, column 2 and the cell at row 1, column 3. Check whether the earlier connections stay visible.

**Observed · proposé**

- Hérité — The trace extended to row 1, column 3 and the previous links stayed in place.
- Composition identique — The trace extended from row 1, column 2 to row 1, column 3. 1 earlier connection stayed visible. The trace connects 3 of 9 cells.

### ZIPP L1 A3

Geste local 3 · Preuves 2, 1 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The trace covers 3 of 9 cells. The current passage model rules out the other neighboring clicks. Choosing row 2, column 3 keeps a route through all 6 unvisited cells, with the marked endpoint last.
- Passe 4 — The trace covers 3 of 9 cells. Extend the trace from the cell at row 1, column 3 to the selected cell at row 2, column 3 to preserve the complete route. The selected route should cover 5 unvisited cells before the arrival at row 3, column 3. The step of the other neighbor at row 1, column 2 would repeat the earlier visit. The planned test requires 1 visit at each cell with the last visit at row 3, column 3. 2 earlier returns supported the local extension.
- Passe 5 — The trace covers 3 of 9 cells. Extend the trace from the cell at row 1, column 3 to row 2, column 3. Cover 5 unvisited cells before the modeled endpoint at row 3, column 3. The trace covered the other neighbor at row 1, column 2. The planned test requires 1 visit at each cell with the last visit at the modeled endpoint. 2 earlier returns supported the local extension.

**Check · proposé**

- Hérité — The trace should extend to row 2, column 3 while its earlier links stay visible.
- Composition identique — Check whether the new connection appears between the cell at row 1, column 3 and the cell at row 2, column 3. Check whether the earlier connections stay visible.

**Observed · proposé**

- Hérité — The trace extended to row 2, column 3 and the previous links stayed in place.
- Composition identique — The trace extended from row 1, column 3 to row 2, column 3. 2 earlier connections stayed visible. The trace connects 4 of 9 cells.

### ZIPP L4 A40

Geste local 2 · Preuves 39 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The trace covers 2 of 16 cells. The first complete route found starts at row 4, column 2, visits all 14 unvisited cells and reaches the marked endpoint last. Other neighbors still pass the local checks.
- Passe 4 — The trace covers 2 of 16 cells. Extend the trace from the cell at row 3, column 2 to the selected cell at row 4, column 2 to preserve the complete route. The selected route should cover 13 unvisited cells before the arrival at row 1, column 4. The step of the other neighbor at row 2, column 2 would repeat the earlier visit. The current model excludes the other neighbor at row 3, column 1 with the wider separator. The other neighbor at row 3, column 3 remains among the possible options. The search found the complete route first through the cell at row 4, column 2. The search ranks the neighbors by the count of the remaining connections. The planned test requires 1 visit at each cell with the last visit at row 1, column 4. The role of the modeled endpoint at row 1, column 4 remains unconfirmed. Check whether the adjacent click extends the trace.
- Passe 5 — The trace covers 2 of 16 cells. Extend the trace from the cell at row 3, column 2 to row 4, column 2. Cover 13 unvisited cells before the modeled endpoint at row 1, column 4. The trace covered the other neighbor at row 2, column 2. The current model excludes the other neighbor at row 3, column 1 with the wider separator. The other neighbor at row 3, column 3 remains among the possible options. The search found the complete route first through the cell at row 4, column 2. The search ranks the neighbors by the count of the remaining connections. The planned test requires 1 visit at each cell with the last visit at the modeled endpoint. The role of the modeled endpoint at row 1, column 4 remains unconfirmed. Check whether the adjacent click extends the trace.

**Check · proposé**

- Hérité — The trace should extend to row 4, column 2 while its earlier links stay visible.
- Composition identique — Check whether the new connection appears between the cell at row 3, column 2 and the cell at row 4, column 2. Check whether the earlier connections stay visible.

**Observed · proposé**

- Hérité — The trace extended to row 4, column 2 and the previous links stayed in place.
- Composition identique — The trace extended from row 3, column 2 to row 4, column 2. 1 earlier connection stayed visible. The trace connects 3 of 16 cells.

### ZIPP L4 A48

Geste local 10 · Preuves 40, 39 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The trace covers 10 of 16 cells. The current passage model rules out the other neighboring clicks. Choosing row 3, column 3 keeps a route through all 6 unvisited cells, with the marked endpoint last.
- Passe 4 — The return of action 47 supported the prediction. The trace covers 10 of 16 cells. Extend the trace from the cell at row 2, column 3 to the selected cell at row 3, column 3 to preserve the complete route. The selected route should cover 5 unvisited cells before the arrival at row 1, column 4. The step of the other neighbors at row 1, column 3 and row 2, column 2 would repeat the earlier visit. The step of the other neighbor at row 2, column 4 would leave the remaining cell at row 3, column 3 with 1 remaining connection while the remaining cell at row 3, column 3 needs 2 connections. The visit of the cell at row 3, column 3 requires an entry and an exit. The search ranks the neighbors by the count of the remaining connections. The planned test requires 1 visit at each cell with the last visit at row 1, column 4. 2 earlier returns supported the local extension.
- Passe 5 — The return of action 47 supported the prediction. The trace covers 10 of 16 cells. Extend the trace from the cell at row 2, column 3 to row 3, column 3. Cover 5 unvisited cells before the modeled endpoint at row 1, column 4. The trace covered the other neighbors at row 1, column 3 and row 2, column 2. The step of the other neighbor at row 2, column 4 would leave the remaining cell at row 3, column 3 with 1 remaining connection while this cell needs 2 connections. A visit requires an entry and an exit. The search ranks the neighbors by the count of the remaining connections. The planned test requires 1 visit at each cell with the last visit at the modeled endpoint. 2 earlier returns supported the local extension.

**Check · proposé**

- Hérité — The trace should extend to row 3, column 3 while its earlier links stay visible.
- Composition identique — Check whether the new connection appears between the cell at row 2, column 3 and the cell at row 3, column 3. Check whether the earlier connections stay visible.

**Observed · proposé**

- Hérité — The trace extended to row 3, column 3 and the previous links stayed in place.
- Composition identique — The trace extended from row 2, column 3 to row 3, column 3. 9 earlier connections stayed visible. The trace connects 11 of 16 cells.

### ZIPP L5 A69

Geste local 16 · Preuves 55, 54 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The trace covers 16 of 25 cells. The current passage model rules out the other neighboring clicks. Choosing row 3, column 3 keeps a route through all 9 unvisited cells, with the marked endpoint last.
- Passe 4 — The return of action 68 supported the prediction. The trace covers 16 of 25 cells. Extend the trace from the cell at row 3, column 2 to the selected cell at row 3, column 3 to preserve the complete route. The selected route should cover 8 unvisited cells before the arrival at row 5, column 1. The step of the other neighbors at row 2, column 2 and row 3, column 1 would leave the remaining cell at row 3, column 3 with 1 remaining connection while the remaining cell at row 3, column 3 needs 2 connections. The visit of the cell at row 3, column 3 requires an entry and an exit. The step of the other neighbor at row 4, column 2 would repeat the earlier visit. The search ranks the neighbors by the count of the remaining connections. The planned test requires 1 visit at each cell with the last visit at row 5, column 1. 2 earlier returns supported the local extension.
- Passe 5 — The return of action 68 supported the prediction. The trace covers 16 of 25 cells. Extend the trace from the cell at row 3, column 2 to row 3, column 3. Cover 8 unvisited cells before the modeled endpoint at row 5, column 1. The step of the other neighbors at row 2, column 2 and row 3, column 1 would leave the remaining cell at row 3, column 3 with 1 remaining connection while this cell needs 2 connections. A visit requires an entry and an exit. The trace covered the other neighbor at row 4, column 2. The search ranks the neighbors by the count of the remaining connections. The planned test requires 1 visit at each cell with the last visit at the modeled endpoint. 2 earlier returns supported the local extension.

**Check · proposé**

- Hérité — The trace should extend to row 3, column 3 while its earlier links stay visible.
- Composition identique — Check whether the new connection appears between the cell at row 3, column 2 and the cell at row 3, column 3. Check whether the earlier connections stay visible.

**Observed · proposé**

- Hérité — The trace extended to row 3, column 3 and the previous links stayed in place.
- Composition identique — The trace extended from row 3, column 2 to row 3, column 3. 15 earlier connections stayed visible. The trace connects 17 of 25 cells.

### ZIPP L6 A101

Geste local 24 · Preuves 95, 92, 93, 94 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The trace covers 24 of 25 cells. The marked endpoint is the only remaining cell.
- Passe 4 — The return of action 100 supported the prediction. The trace covers 24 of 25 cells. Extend the trace from the cell at row 5, column 4 to the selected cell at row 5, column 5 to preserve the complete route. The modeled endpoint at row 5, column 5 remains after 24 covered cells. The step of the other neighbors at row 4, column 4 and row 5, column 3 would repeat the earlier visit. The planned test requires 1 visit at each cell with the last visit at row 5, column 5. 18 earlier returns supported the local extension.
- Passe 5 — The return of action 100 supported the prediction. The trace covers 24 of 25 cells. Extend the trace from the cell at row 5, column 4 to row 5, column 5. The modeled endpoint at row 5, column 5 remains after 24 covered cells. The trace covered the other neighbors at row 4, column 4 and row 5, column 3. The planned test requires 1 visit at each cell with the last visit at the modeled endpoint. 18 earlier returns supported the local extension.

**Check · proposé**

- Hérité — The trace should extend to row 5, column 5 while its earlier links stay visible.
- Composition identique — Check whether the new connection appears between the cell at row 5, column 4 and the cell at row 5, column 5. Check whether the earlier connections stay visible. Check whether the field shows 25 connected cells. Check whether the official score confirms the completion.

**Observed · proposé**

- Hérité — The winning animation shows the missing link reaching the marked endpoint. The measured trace now connects all 25 cells in order. The game recorded another completed level.
- Composition identique — The trace extended from row 5, column 4 to the marked endpoint at row 5, column 5. 23 earlier connections stayed visible. The trace connects all 25 cells in frame 1. SIC completed level 6.

## FOGW

### FOGW L5 A73

Geste local 1 · Preuves 72, 68, 69, 70, 71 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — 2 requests still lack a recorded badge change. The shortest route SIC found to the active support at row 11, column 51, which has no recorded receipt, takes 11 commands. Reaching that support lets SIC test which badge changes there.
- Passe 4 — 2 requests lack a recorded change. The shortest route of 11 commands leads to the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 43) should move to pixel (47, 39) to approach the support. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece occupies the support.
- Passe 5 — 2 requests lack a recorded change. The shortest route requires 11 commands to reach the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 43) should move to pixel (47, 39) to approach the support. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece occupies the support.

**Check · proposé**

- Hérité — The controlled piece should reach row 39, column 47.
- Composition identique — Check whether the controlled piece at pixel (47, 43) moves from pixel (47, 43) to pixel (47, 39).

**Observed · proposé**

- Hérité — The controlled piece is at row 39, column 47.
- Composition identique — The controlled piece moved from pixel (47, 43) to pixel (47, 39).

### FOGW L5 A74

Geste local 2 · Preuves 73, 69, 70, 71, 72 · Contrôle natif contredit.

**Why · proposé**

- Hérité — 2 requests still lack a recorded badge change. The shortest route SIC found to the active support at row 11, column 51, which has no recorded receipt, takes 10 commands. Reaching that support lets SIC test which badge changes there.
- Passe 4 — 2 requests lack a recorded change. The shortest route of 10 commands leads to the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 39) should move to pixel (47, 35) to approach the support. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece occupies the support.
- Passe 5 — 2 requests lack a recorded change. The shortest route requires 10 commands to reach the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 39) should move to pixel (47, 35) to approach the support. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece occupies the support.

**Check · proposé**

- Hérité — The controlled piece should reach row 35, column 47.
- Composition identique — Check whether the controlled piece at pixel (47, 39) moves from pixel (47, 39) to pixel (47, 35).

**Observed · proposé**

- Hérité — The board returned to the starting scene. On turn 2, SIC had projected a landing at row 35, column 47. The route search will exclude that position at that turn.
- Composition identique — The board returned to the initial arrangement. The search excludes the projected landing at pixel (47, 35) on turn 2.

### FOGW L5 A75

Geste local 3 · Preuves 74, 70, 71, 72, 73 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — 2 requests still lack a recorded badge change. The shortest route SIC found to the active support at row 11, column 51, which has no recorded receipt, takes 11 commands. Reaching that support lets SIC test which badge changes there.
- Passe 4 — The earlier crossing restored the initial arrangement. The selected route avoids the timing of the earlier crossing at pixel (47, 35). 2 requests lack a recorded change. The shortest route of 11 commands leads to the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 43) should move to pixel (47, 39) to approach the support. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece occupies the support.
- Passe 5 — The earlier crossing restored the initial arrangement. The selected route avoids the timing of the earlier crossing at pixel (47, 35). 2 requests lack a recorded change. The shortest route requires 11 commands to reach the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 43) should move to pixel (47, 39) to approach the support. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece occupies the support.

**Check · proposé**

- Hérité — The controlled piece should reach row 39, column 47.
- Composition identique — Check whether the controlled piece at pixel (47, 43) moves from pixel (47, 43) to pixel (47, 39).

**Observed · proposé**

- Hérité — The controlled piece is at row 39, column 47.
- Composition identique — The controlled piece moved from pixel (47, 43) to pixel (47, 39).

### FOGW L6 A171

Geste local 61 · Preuves 170, 165, 166, 167, 168, 169 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — 1 request still lacks a recorded badge change. The shortest route SIC found to the active support at row 35, column 11, which has no recorded receipt, takes one command. Reaching that support lets SIC test which badge changes there.
- Passe 4 — 1 request lacks a recorded change. The shortest route of 1 command leads to the blue unserved support at pixel (11, 35). The controlled piece at pixel (15, 35) should occupy the support to check whether the request at pixel (32, 58) changes.
- Passe 5 — 1 request lacks a recorded change. The shortest route requires 1 command to reach the blue unserved support at pixel (11, 35). The controlled piece at pixel (15, 35) should occupy the support to check whether the request at pixel (32, 58) changes.

**Check · proposé**

- Hérité — The controlled piece should reach row 35, column 11. The earlier badge changes should stay visible.
- Composition identique — Check whether the controlled piece at pixel (15, 35) moves from pixel (15, 35) to pixel (11, 35). Check whether the earlier change of the request at pixel (25, 58) remains visible.

**Observed · proposé**

- Hérité — The controlled piece is at row 35, column 11.
- Composition identique — The controlled piece moved from pixel (15, 35) to pixel (11, 35).

## MIND

### MIND L1 A2

Geste local 2 · Preuves 1 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — 27 answers fit the current feedback. This tile preserves the chosen trial, which leaves at most 2 possible answers if it is rejected, the smallest worst case among the trials compared.
- Passe 4 — 27 possible answers remain. The green tile at pixel (5, 55) should fill the next slot at pixel (11, 47) to continue the selected trial. The selected trial begins with the red tile at pixel (5, 47). The model predicts at most 2 remaining answers if the positional feedback contradicts the complete trial after the submission. The selected trial minimizes the worst-case count of the answers among the compared trials.
- Passe 5 — 27 possible answers remain. The green tile at pixel (5, 55) should fill the next slot at pixel (11, 47) to continue the selected trial. The selected trial begins with the red tile at pixel (5, 47). The model predicts at most 2 remaining answers if the positional feedback contradicts the complete trial after the submission. This trial minimizes the worst-case count of the answers among the compared trials.

**Check · proposé**

- Hérité — The tile appears in slot 2, with previously entered tiles preserved.
- Composition identique — Check whether the green tile appears in the next slot at pixel (11, 47). Check whether the red tile at pixel (5, 47) stays in place.

**Observed · proposé**

- Hérité — The tile appeared in slot 2, with earlier entries preserved.
- Composition identique — The green tile filled the slot at pixel (11, 47). 1 earlier tile stayed in place. The green tile disappeared from the palette. 2 of 3 slots are filled.

### MIND L3 A20

Geste local 4 · Preuves 19, 14, 15, 16, 17, 18 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — 256 answers fit the current feedback. This tile preserves the chosen trial, which leaves at most 12 possible answers if it is rejected, the smallest worst case among the trials compared.
- Passe 4 — 256 possible answers remain. The magenta tile at pixel (5, 55) should fill the next slot at pixel (23, 47) to continue the selected trial. The selected trial begins with red, green, and blue. The model predicts at most 12 remaining answers if the positional feedback contradicts the complete trial after the submission. The selected trial minimizes the worst-case count of the answers among the compared trials.
- Passe 5 — 256 possible answers remain. The magenta tile at pixel (5, 55) should fill the next slot at pixel (23, 47) to continue the selected trial. The selected trial begins with red, green, and blue. The model predicts at most 12 remaining answers if the positional feedback contradicts the complete trial after the submission. This trial minimizes the worst-case count of the answers among the compared trials.

**Check · proposé**

- Hérité — The tile appears in slot 4, with previously entered tiles preserved.
- Composition identique — Check whether the magenta tile appears in the next slot at pixel (23, 47). Check whether the red tile at pixel (5, 47), the green tile at pixel (11, 47), and the blue tile at pixel (17, 47) stay in place.

**Observed · proposé**

- Hérité — The tile appeared in slot 4, with earlier entries preserved.
- Composition identique — The magenta tile filled the slot at pixel (23, 47). 3 earlier tiles stayed in place. The magenta tile disappeared from the palette. All 4 slots are filled.

### MIND L3 A25

Geste local 9 · Preuves 24, 19, 20, 21, 22, 23 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — 10 answers fit the current feedback. This tile preserves the chosen trial, which leaves at most 2 possible answers if it is rejected, the smallest worst case among the trials compared.
- Passe 4 — 10 answers fit the observed feedback. The red tile at pixel (5, 55) should fill the next slot at pixel (23, 47) to continue the selected trial. The selected trial begins with green, blue, and magenta. The model predicts at most 2 remaining answers if the positional feedback contradicts the complete trial after the submission. The selected trial minimizes the worst-case count of the answers among the compared trials.
- Passe 5 — 10 answers fit the observed feedback. The red tile at pixel (5, 55) should fill the next slot at pixel (23, 47) to continue the selected trial. The selected trial begins with green, blue, and magenta. The model predicts at most 2 remaining answers if the positional feedback contradicts the complete trial after the submission. This trial minimizes the worst-case count of the answers among the compared trials.

**Check · proposé**

- Hérité — The tile appears in slot 4, with previously entered tiles preserved.
- Composition identique — Check whether the red tile appears in the next slot at pixel (23, 47). Check whether the green tile at pixel (5, 47), the blue tile at pixel (11, 47), and the magenta tile at pixel (17, 47) stay in place.

**Observed · proposé**

- Hérité — The tile appeared in slot 4, with earlier entries preserved.
- Composition identique — The red tile filled the slot at pixel (23, 47). 3 earlier tiles stayed in place. The red tile disappeared from the palette. All 4 slots are filled.

### MIND L4 A35

Geste local 4 · Preuves 34, 29, 30, 31, 32, 33 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — 625 answers fit the current feedback. This tile preserves the chosen trial, which leaves at most 23 possible answers if it is rejected, the smallest worst case among the trials compared.
- Passe 4 — 625 possible answers remain. The magenta tile at pixel (23, 55) should fill the next slot at pixel (23, 47) to continue the selected trial. The selected trial begins with red, green, and blue. The model predicts at most 23 remaining answers if the positional feedback contradicts the complete trial after the submission. The selected trial minimizes the worst-case count of the answers among the compared trials.
- Passe 5 — 625 possible answers remain. The magenta tile at pixel (23, 55) should fill the next slot at pixel (23, 47) to continue the selected trial. The selected trial begins with red, green, and blue. The model predicts at most 23 remaining answers if the positional feedback contradicts the complete trial after the submission. This trial minimizes the worst-case count of the answers among the compared trials.

**Check · proposé**

- Hérité — The tile appears in slot 4, with previously entered tiles preserved.
- Composition identique — Check whether the magenta tile appears in the next slot at pixel (23, 47). Check whether the red tile at pixel (5, 47), the green tile at pixel (11, 47), and the blue tile at pixel (17, 47) stay in place.

**Observed · proposé**

- Hérité — The tile appeared in slot 4, with earlier entries preserved.
- Composition identique — The magenta tile filled the slot at pixel (23, 47). 3 earlier tiles stayed in place. All 4 slots are filled.

### MIND L6 A72

Geste local 3 · Preuves 71, 66, 67, 68, 69, 70 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — 7776 answers fit the current feedback. This tile preserves the chosen trial, which leaves at most 155 possible answers if it is rejected, the smallest worst case among the trials compared.
- Passe 4 — 7776 possible answers remain. The blue tile at pixel (17, 55) should fill the next slot at pixel (17, 47) to continue the selected trial. The selected trial begins with the red tile at pixel (5, 47) and the green tile at pixel (11, 47). The model predicts at most 155 remaining answers if the positional feedback contradicts the complete trial after the submission. The selected trial minimizes the worst-case count of the answers among the compared trials.
- Passe 5 — 7776 possible answers remain. The blue tile at pixel (17, 55) should fill the next slot at pixel (17, 47) to continue the selected trial. The selected trial begins with the red tile at pixel (5, 47) and the green tile at pixel (11, 47). The model predicts at most 155 remaining answers if the positional feedback contradicts the complete trial after the submission. This trial minimizes the worst-case count of the answers among the compared trials.

**Check · proposé**

- Hérité — The tile appears in slot 3, with previously entered tiles preserved.
- Composition identique — Check whether the blue tile appears in the next slot at pixel (17, 47). Check whether the red tile at pixel (5, 47) and the green tile at pixel (11, 47) stay in place.

**Observed · proposé**

- Hérité — The tile appeared in slot 3, with earlier entries preserved.
- Composition identique — The blue tile filled the slot at pixel (17, 47). 2 earlier tiles stayed in place. The palette kept the blue tile for an additional selection. 3 of 5 slots are filled.

### MIND L6 A84

Geste local 15 · Preuves 83, 78, 79, 80, 81, 82 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — 12 answers fit the current feedback. This tile preserves the chosen trial, which leaves at most 2 possible answers if it is rejected, the smallest worst case among the trials compared.
- Passe 4 — 12 answers fit the observed feedback. The magenta tile at pixel (23, 55) should fill the next slot at pixel (17, 47) to continue the selected trial. The selected trial begins with the green tile at pixel (5, 47) and the magenta tile at pixel (11, 47). The model predicts at most 2 remaining answers if the positional feedback contradicts the complete trial after the submission. The selected trial minimizes the worst-case count of the answers among the compared trials.
- Passe 5 — 12 answers fit the observed feedback. The magenta tile at pixel (23, 55) should fill the next slot at pixel (17, 47) to continue the selected trial. The selected trial begins with the green tile at pixel (5, 47) and the magenta tile at pixel (11, 47). The model predicts at most 2 remaining answers if the positional feedback contradicts the complete trial after the submission. This trial minimizes the worst-case count of the answers among the compared trials.

**Check · proposé**

- Hérité — The tile appears in slot 3, with previously entered tiles preserved.
- Composition identique — Check whether the magenta tile appears in the next slot at pixel (17, 47). Check whether the green tile at pixel (5, 47) and the magenta tile at pixel (11, 47) stay in place.

**Observed · proposé**

- Hérité — The tile appeared in slot 3, with earlier entries preserved.
- Composition identique — The magenta tile filled the slot at pixel (17, 47). 2 earlier tiles stayed in place. The palette kept the magenta tile for an additional selection. 3 of 5 slots are filled.

### MIND L6 A92

Geste local 23 · Preuves 91, 86, 87, 88, 89, 90 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — 2 answers fit the current feedback. This tile preserves the chosen trial, which leaves at most 1 possible answers if it is rejected, the smallest worst case among the trials compared.
- Passe 4 — 2 answers fit the observed feedback. The orange tile at pixel (29, 55) should fill the next slot at pixel (29, 47) to continue the selected trial. The selected trial begins with pink, red, pink, and blue. The model predicts at most 1 remaining answer if the positional feedback contradicts the complete trial after the submission. The selected trial minimizes the worst-case count of the answers among the compared trials.
- Passe 5 — 2 answers fit the observed feedback. The orange tile at pixel (29, 55) should fill the next slot at pixel (29, 47) to continue the selected trial. The selected trial begins with pink, red, pink, and blue. The model predicts at most 1 remaining answer if the positional feedback contradicts the complete trial after the submission. This trial minimizes the worst-case count of the answers among the compared trials.

**Check · proposé**

- Hérité — The tile appears in slot 5, with previously entered tiles preserved.
- Composition identique — Check whether the orange tile appears in the next slot at pixel (29, 47). Check whether the pink tile at pixel (5, 47), the red tile at pixel (11, 47), the pink tile at pixel (17, 47), and the blue tile at pixel (23, 47) stay in place.

**Observed · proposé**

- Hérité — The tile appeared in slot 5, with earlier entries preserved.
- Composition identique — The orange tile filled the slot at pixel (29, 47). 4 earlier tiles stayed in place. All 5 slots are filled.

## HANO

### HANO L1 A1

Geste local 1 · Preuves 0 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The visible reference marks support 3 as the destination. The plan has 3 transfers left. The exposed piece is 7 pixels wide and support 2 is empty. This exposes the 11-pixel piece on support 1 for the next transfer.
- Passe 4 — The visible reference marks the rightmost support at pixel (50, 52). The plan has 3 remaining transfers to form a stack on the marked support. The central support is empty. SIC selects the 7-pixel-wide green top piece at the leftmost support at pixel (14, 52) to transfer it to the central support at pixel (32, 52). The planned transfer exposes the 11-pixel-wide piece at the leftmost support to enable the following transfer.
- Passe 5 — The central support is empty. SIC selects the 7-pixel-wide green top piece at the leftmost support at pixel (14, 52) to transfer it to the central support at pixel (32, 52). The visible reference marks the rightmost support at pixel (50, 52). The plan has 3 remaining transfers to form a stack on the marked support. The planned transfer exposes the 11-pixel-wide piece at the leftmost support to enable the following transfer.

**Check · proposé**

- Hérité — Select the exposed member on support 1.
- Composition identique — Check whether the click selects the green piece at the top of the stack at the leftmost support at pixel (14, 52).

**Observed · proposé**

- Hérité — The click selected the expected exposed member.
- Composition identique — The click selected the green top piece with a width of 7 pixels on the leftmost support.

### HANO L1 A2

Geste local 2 · Preuves 0 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The visible reference marks support 3 as the destination. The plan has 3 transfers left. The exposed piece is 7 pixels wide and support 2 is empty. This exposes the 11-pixel piece on support 1 for the next transfer.
- Passe 4 — The return of action 1 supported the prediction. The visible reference marks the rightmost support at pixel (50, 52). The plan has 3 remaining transfers to form a stack on the marked support. The central support is empty. SIC can move the 7-pixel-wide selected green piece from the leftmost support at pixel (14, 52) to the central support at pixel (32, 52). The planned transfer exposes the 11-pixel-wide piece at the leftmost support to enable the following transfer.
- Passe 5 — The return of action 1 supported the prediction. The central support is empty. SIC can move the 7-pixel-wide selected green piece from the leftmost support at pixel (14, 52) to the central support at pixel (32, 52). The visible reference marks the rightmost support at pixel (50, 52). The plan has 3 remaining transfers to form a stack on the marked support. The planned transfer exposes the 11-pixel-wide piece at the leftmost support to enable the following transfer.

**Check · proposé**

- Hérité — Find the selected member on support 2, with the resulting order of all stacks matching the forecast.
- Composition identique — Check whether the selected piece reaches the central support at pixel (32, 52). Check whether the leftmost support exposes the 11-pixel-wide piece and the other pieces stay in place.

**Observed · proposé**

- Hérité — The resulting support configuration matched the transfer predicted by SRA.
- Composition identique — The green piece with a width of 7 pixels moved from the leftmost support to the central support. This move exposed the piece with a width of 11 pixels. The arrangement of all stacks matched the forecast.

### HANO L1 A4

Geste local 4 · Preuves 2 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The visible reference marks support 3 as the destination. The plan has 2 transfers left. The exposed piece is 11 pixels wide and support 3 is empty.
- Passe 4 — The return of action 3 supported the prediction. The visible reference marks the rightmost support at pixel (50, 52). The plan has 2 remaining transfers to form a stack on the marked support. The rightmost support is empty. SIC can move the 11-pixel-wide selected yellow piece from the leftmost support at pixel (14, 52) to the rightmost support.
- Passe 5 — The return of action 3 supported the prediction. The rightmost support is empty. SIC can move the 11-pixel-wide selected yellow piece from the leftmost support at pixel (14, 52) to the rightmost support. The visible reference marks the rightmost support at pixel (50, 52). The plan has 2 remaining transfers to form a stack on the marked support.

**Check · proposé**

- Hérité — Find the selected member on support 3, with the resulting order of all stacks matching the forecast.
- Composition identique — Check whether the selected piece reaches the rightmost support at pixel (50, 52). Check whether the leftmost support is empty and the other pieces stay in place.

**Observed · proposé**

- Hérité — The resulting support configuration matched the transfer predicted by SRA.
- Composition identique — The yellow piece with a width of 11 pixels moved from the leftmost support to the rightmost support. The leftmost support is empty. The arrangement of all stacks matched the forecast.

### HANO L1 A6

Geste local 6 · Preuves 4 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The visible reference marks support 3 as the destination. The plan has 1 transfer left. The exposed piece is 7 pixels wide and the exposed piece on support 3 is wider (11 pixels).
- Passe 4 — The return of action 5 supported the prediction. The visible reference marks the rightmost support at pixel (50, 52). The plan has 1 remaining transfer to form a stack on the marked support. The 7-pixel-wide green piece can fit on the 11-pixel-wide piece. SIC can move the selected piece from the central support at pixel (32, 52) to the rightmost support.
- Passe 5 — The return of action 5 supported the prediction. The 7-pixel-wide green piece can fit on the 11-pixel-wide piece. SIC can move the selected piece from the central support at pixel (32, 52) to the rightmost support. The visible reference marks the rightmost support at pixel (50, 52). The plan has 1 remaining transfer to form a stack on the marked support.

**Check · proposé**

- Hérité — Find the selected member on support 3, with the resulting order of all stacks matching the forecast.
- Composition identique — Check whether the selected piece reaches the rightmost support at pixel (50, 52) and the 11-pixel-wide piece is under the selected piece. Check whether the central support is empty and the other pieces stay in place.

**Observed · proposé**

- Hérité — The winning animation shows all 2 pieces stacked from widest to narrowest on the marked support. The game recorded another completed level.
- Composition identique — Frame 1 showed a stack of both pieces on the marked support at pixel (50, 52). The stack narrowed from 11 pixels to 7 pixels. SIC completed level 1.

### HANO L2 A10

Geste local 4 · Preuves 8 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The visible reference marks support 4 as the destination. The plan has 4 transfers left. The exposed piece is 11 pixels wide and support 3 is empty. This exposes the 15-pixel piece on support 1 for the next transfer.
- Passe 4 — The return of action 9 supported the prediction. The visible reference marks the rightmost support at pixel (54, 51). The plan has 4 remaining transfers to form a stack on the marked support. The rightmost support of the central pair is empty. SIC can move the 11-pixel-wide selected yellow piece from the leftmost support at pixel (12, 51) to the rightmost support of the central pair at pixel (40, 51). The planned transfer exposes the 15-pixel-wide piece at the leftmost support to enable the following transfer.
- Passe 5 — The return of action 9 supported the prediction. The rightmost support of the central pair is empty. SIC can move the 11-pixel-wide selected yellow piece from the leftmost support at pixel (12, 51) to the rightmost support of the central pair at pixel (40, 51). The visible reference marks the rightmost support at pixel (54, 51). The plan has 4 remaining transfers to form a stack on the marked support. The planned transfer exposes the 15-pixel-wide piece at the leftmost support to enable the following transfer.

**Check · proposé**

- Hérité — Find the selected member on support 3, with the resulting order of all stacks matching the forecast.
- Composition identique — Check whether the selected piece reaches the rightmost support of the central pair at pixel (40, 51). Check whether the leftmost support exposes the 15-pixel-wide piece and the other pieces stay in place.

**Observed · proposé**

- Hérité — The resulting support configuration matched the transfer predicted by SRA.
- Composition identique — The yellow piece with a width of 11 pixels moved from the leftmost support to the rightmost support of the central pair. This move exposed the piece with a width of 15 pixels. The arrangement of all stacks matched the forecast.

### HANO L4 A60

Geste local 30 · Preuves 58 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The visible reference marks support 3 as the destination. The plan has 1 transfer left. The exposed piece is 7 pixels wide and the exposed piece on support 3 is wider (11 pixels).
- Passe 4 — The return of action 59 supported the prediction. The visible reference marks the rightmost support at pixel (50, 50). The plan has 1 remaining transfer to form a stack on the marked support. The 7-pixel-wide green piece can fit on the 11-pixel-wide piece. SIC can move the selected piece from the central support at pixel (32, 50) to the rightmost support.
- Passe 5 — The return of action 59 supported the prediction. The 7-pixel-wide green piece can fit on the 11-pixel-wide piece. SIC can move the selected piece from the central support at pixel (32, 50) to the rightmost support. The visible reference marks the rightmost support at pixel (50, 50). The plan has 1 remaining transfer to form a stack on the marked support.

**Check · proposé**

- Hérité — Find the selected member on support 3, with the resulting order of all stacks matching the forecast.
- Composition identique — Check whether the selected piece reaches the rightmost support at pixel (50, 50) and the 11-pixel-wide piece is under the selected piece. Check whether the central support is empty and the other pieces stay in place.

**Observed · proposé**

- Hérité — The winning animation shows all 4 pieces stacked from widest to narrowest on the marked support. The game recorded another completed level.
- Composition identique — Frame 1 showed a stack of all 4 pieces on the marked support at pixel (50, 50). The stack narrowed from 19 pixels to 7 pixels. SIC completed level 4.

## PORT

### PORT L1 A1

Geste local 1 · Preuves 0 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The visible floor gives a route to the opening at (23, 15), with the crossing in 5 moves. The openings share a border color, border size, and an inner mark the same color as the moving piece. That suggests a link with (39, 15).
- Passe 4 — The visible floor allows the white moving square at pixel (12, 8) to reach the opening at pixel (24, 16). The next crossing at pixel (24, 16) requires 5 moves. The opening at pixel (24, 16) and the opening at pixel (40, 16) share the red border and the same size. The color of the internal marks matches the color of the white moving square at pixel (12, 8). The matching appearance suggests a connection between the openings. 2 unverified visits remain. The shortest route of the next plan requires 5 moves to reach the unverified passage.
- Passe 5 — The white moving square at pixel (12, 8) can reach the next crossing at pixel (24, 16) along the visible floor in 5 moves. The opening at pixel (24, 16) and the opening at pixel (40, 16) share the red border and the same size. The color of the internal marks matches the color of the white moving square at pixel (12, 8). The matching appearance suggests a connection between the openings. 2 unverified visits remain. The shortest route of the next plan requires 5 moves to reach the unverified passage.

**Check · proposé**

- Hérité — The moving square should advance one cell to (11, 11).
- Composition identique — Check whether the white moving square at pixel (12, 8) advances one cell to pixel (12, 12).

**Observed · proposé**

- Hérité — The moving square reached (11, 11) from (11, 7) along the visible floor.
- Composition identique — The white square moved from pixel (12, 8) along the visible floor to pixel (12, 12).

### PORT L1 A7

Geste local 7 · Preuves 5, 1, 2, 3, 4 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The visible floor gives a route to the opening at (39, 23), with the crossing in 2 moves. The openings share a border color, border size, and an inner mark the same color as the moving piece. That suggests a link with (23, 23).
- Passe 4 — The return of action 6 supported the prediction. The visible floor allows the white moving square at pixel (44, 20) to reach the opening at pixel (40, 24). The next crossing at pixel (40, 24) requires 2 moves. The opening at pixel (40, 24) and the opening at pixel (24, 24) share the blue border and the same size. The color of the internal marks matches the color of the white moving square at pixel (44, 20). The matching appearance suggests a connection between the openings. 1 unverified visit remains. The shortest route of the next plan requires 2 moves to reach the unverified passage.
- Passe 5 — The return of action 6 supported the prediction. The white moving square at pixel (44, 20) can reach the next crossing at pixel (40, 24) along the visible floor in 2 moves. The opening at pixel (40, 24) and the opening at pixel (24, 24) share the blue border and the same size. The color of the internal marks matches the color of the white moving square at pixel (44, 20). The matching appearance suggests a connection between the openings. 1 unverified visit remains. The shortest route of the next plan requires 2 moves to reach the unverified passage.

**Check · proposé**

- Hérité — The moving square should advance one cell to (43, 23).
- Composition identique — Check whether the white moving square at pixel (44, 20) advances one cell to pixel (44, 24).

**Observed · proposé**

- Hérité — The moving square reached (43, 23) from (43, 19) along the visible floor.
- Composition identique — The white square moved from pixel (44, 20) along the visible floor to pixel (44, 24).

### PORT L3 A36

Geste local 2 · Preuves 34, 26, 27, 29 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The visible floor gives a route to the opening at (19, 15), with the crossing in 9 moves. The openings share an interior pattern found on the indicators. That suggests a link with (39, 15).
- Passe 4 — The return of action 35 supported the prediction. The visible floor allows the white moving square at pixel (12, 12) to reach the opening at pixel (20, 16). The next crossing at pixel (20, 16) requires 9 moves. The opening at pixel (20, 16) and the opening at pixel (40, 16) share the internal pattern. The shared pattern appears on the indicators of the passage. The matching appearance suggests a connection between the openings. 4 unverified visits remain. The shortest route of the complete plan requires 25 moves to cover the remaining visits and reach the gray marked exit at pixel (12, 24).
- Passe 5 — The return of action 35 supported the prediction. The white moving square at pixel (12, 12) can reach the next crossing at pixel (20, 16) along the visible floor in 9 moves. The opening at pixel (20, 16) and the opening at pixel (40, 16) share the internal pattern. This pattern appears on the indicators of the passage. The matching appearance suggests a connection between the openings. 4 unverified visits remain. The shortest route of the complete plan requires 25 moves to cover the remaining visits and reach the gray marked exit at pixel (12, 24).

**Check · proposé**

- Hérité — The moving square should advance one cell to (11, 15).
- Composition identique — Check whether the white moving square at pixel (12, 12) advances one cell to pixel (12, 16).

**Observed · proposé**

- Hérité — The moving square reached (11, 15) from (11, 11) along the visible floor.
- Composition identique — The white square moved from pixel (12, 12) along the visible floor to pixel (12, 16).

### PORT L4 A61

Geste local 1 · Preuves 60, 48, 49 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The same kind of marker predicted an arrival in an earlier level. This marker points to column 17, row 9. Up produced the earlier arrival and can test whether the marker still works here.
- Passe 4 — Up produced an arrival at pixel (17, 37). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (17, 9). Test Up to check whether the piece at pixel (13, 9) covers the current mark.
- Passe 5 — Up produced an arrival at pixel (17, 37). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (17, 9), so test Up to check whether the piece at pixel (13, 9) covers the current mark.

**Check · proposé**

- Hérité — Check whether the piece at column 13, row 9 covers column 17, row 9 while the matching pieces stay in place.
- Composition identique — Check whether the piece at pixel (13, 9) covers pixel (17, 9).

**Observed · hérité conservé**

- Hérité — The tracked piece was at column 13, row 9 after the command. The marker at column 17, row 9 did not predict a new arrival for it. The change in animation frame 2 was temporary. A patch of 1149 connected pixels changed between row 3, column 7 and row 54, column 58. 5 other regions changed.
- Composition identique — The tracked piece at pixel (13, 9) stayed in place. The mark at pixel (17, 9) did not predict a new arrival.

### PORT L4 A62

Geste local 2 · Preuves 61, 54, 55 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The same kind of marker predicted an arrival in an earlier level. This marker points to column 17, row 9. Left produced the earlier arrival and can test whether the marker still works here.
- Passe 4 — Left produced an arrival at pixel (37, 37). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (17, 9). Test Left to check whether the piece at pixel (13, 9) covers the current mark.
- Passe 5 — Left produced an arrival at pixel (37, 37). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (17, 9), so test Left to check whether the piece at pixel (13, 9) covers the current mark.

**Check · proposé**

- Hérité — Check whether the piece at column 13, row 9 covers column 17, row 9 while the matching pieces stay in place.
- Composition identique — Check whether the piece at pixel (13, 9) covers pixel (17, 9).

**Observed · hérité conservé**

- Hérité — The tracked piece was at column 13, row 9 after the command. The marker at column 17, row 9 did not predict a new arrival for it. The change in animation frame 2 was temporary. A patch of 1149 connected pixels changed between row 3, column 7 and row 54, column 58. 5 other regions changed.
- Composition identique — The tracked piece at pixel (13, 9) stayed in place. The mark at pixel (17, 9) did not predict a new arrival.

### PORT L5 A80

Geste local 1 · Preuves 79, 69, 70 · Contrôle natif sans verdict.

**Why · proposé**

- Hérité — The same kind of marker predicted an arrival in an earlier level. This marker points to column 17, row 9. Up produced the earlier arrival and can test whether the marker still works here.
- Passe 4 — Up produced an arrival at pixel (21, 17). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (17, 9). Test Up to check whether the piece at pixel (13, 9) covers the current mark.
- Passe 5 — Up produced an arrival at pixel (21, 17). The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (17, 9), so test Up to check whether the piece at pixel (13, 9) covers the current mark.

**Check · proposé**

- Hérité — Check whether the piece at column 13, row 9 covers column 17, row 9 while the matching pieces stay in place.
- Composition identique — Check whether the piece at pixel (13, 9) covers pixel (17, 9).

**Observed · hérité conservé**

- Hérité — The tracked piece was at column 13, row 9 after the command. The marker at column 17, row 9 did not predict a new arrival for it. The change in animation frame 2 was temporary. A patch of 1228 connected pixels changed between row 3, column 7 and row 54, column 58. 5 other regions changed.
- Composition identique — The tracked piece at pixel (13, 9) stayed in place. The mark at pixel (17, 9) did not predict a new arrival.

### PORT L6 A113

Geste local 15 · Preuves 112, 107, 108, 109, 110, 111 · Contrôle natif satisfait.

**Why · proposé**

- Hérité — The opening at (31, 39) and its candidate partner at (43, 39) share the same mark. This crossing tests that transfer.
- Passe 4 — The opening at pixel (32, 40) and the opening at pixel (44, 40) share the internal pattern. The shared pattern appears on the indicators of the passage. Check whether the entry at pixel (32, 40) transfers the white moving square at pixel (28, 40) beyond the opening at pixel (44, 40). 2 unverified visits remain. The shortest route of the complete plan requires 4 moves to cover the remaining visits and reach the gray marked exit at pixel (52, 48).
- Passe 5 — The opening at pixel (32, 40) and the opening at pixel (44, 40) share the internal pattern. This pattern appears on the indicators of the passage. Check whether the entry at pixel (32, 40) transfers the white moving square at pixel (28, 40) beyond the opening at pixel (44, 40). 2 unverified visits remain. The shortest route of the complete plan requires 4 moves to cover the remaining visits and reach the gray marked exit at pixel (52, 48).

**Check · proposé**

- Hérité — Look for the moving square at the planned landing (43, 43) and check whether the passage indicators change.
- Composition identique — Check whether the white moving square at pixel (28, 40) reaches pixel (44, 44) beyond the opening at pixel (44, 40). Check whether the indicators of the passage change.

**Observed · proposé**

- Hérité — A matching square appeared at (43, 43), beyond the opening at (43, 39). The passage indicators also changed.
- Composition identique — The white square entered the opening at pixel (32, 40). It reached pixel (44, 44) beyond the opening at pixel (44, 40). The indicators changed.
