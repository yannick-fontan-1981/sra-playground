# Série05 — correctifs privés après la revue e331

Source gelée par root : **b525faabad37ac45a63c6fc51a8fb4ca7983f799**. Source du dernier reçu validé : **e331b3a0f9923bc8ff1ec095373a72d1e0535d24**, run48474765014. Le nouveau reçu est encore attendu : les aperçus ci-dessous proviennent des faits natifs e331, recomposés localement.

## Résultat sauvegardé

La revue e331 contient exactement 162 actions et 486 jugements séparés. PORT : 39 actions, 16 Why / 34 Check / 0 Observed éligibles, note3,4. S5I5 : 61 actions, 32 / 51 / 1, note3,7. SC25 : 62 actions, 28 / 52 / 0, note3,3. Chaque note et ses cinq axes sont limités aux séquences listées dans le fichier de revue ; ces notes ne sont pas attribuées à b525.

Les trois modules propres et leur fichier de tests changent. Aucun choix de commande, calcul de trajet, état appris, contrat commun, grammaire, rendu ou registre de qualification ne change. Les textes éligibles restent une proposition éditoriale pour l’intégration commune.

## Validation et fichiers

TypeScript : succès. Tests causaux : 17/17. La composition locale de tous les faits propres a conservé des certificats valides. Elle ne constitue pas un rejeu natif. Les journaux restent dans les artefacts.

| Chemin | Blob |
|---|---|
| src/sic/choice-paired-passage-rationale.ts | `e4794d95ce8623b6e4c2e0a61c483e89b5557d15` |
| src/sic/choice-gauge-rationale.ts | `98777d702e9db73eaed569030435a54dfc2b9a63` |
| src/sic/choice-cue-rationale.ts | `4e3d0251d347c043c7f1c9ff1106f31b8dbf3260` |
| tests/sic-choice-lot4-series5.test.ts | `42a2f866d208de7a35589dcbe5b16418fb8d3c85` |

## Défauts corrigés

PORT: flatten the coverage purpose through the existing and relation; make matching marks an explicit hypothesis; retain indicator pattern evidence; clarify floor access and animated terminal occupancy.
S5I5: one Check scopes both unknown-turn predictions; identify the same marker or bar in both alternatives. Preserve compared-button counts, first-test uncertainty, prior measured marker displacement and target role.
SC25: explain example mark to panel-square selection without equating absolute positions; reserve gauge increase for contact; restore measurement and heading checks and the available-move qualifier.

## Exemples exacts : héritage → e331 → aperçu du correctif

### PORT niveau1, action globale1

Faits : actor, route[].crossing.from, route[].crossing.to, neutral. Référence de décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:3e7e40321ad15433`. Offsets et valeurs exactes sont conservés dans le JSON.

**Why, hérité :** The visible floor gives a route to the opening at (23, 15), with the crossing in 5 moves. The openings share a border color, border size, and an inner mark the same color as the moving piece. That suggests a link with (39, 15).

**e331 :** The visible floor gives the access of the opening at pixel (24, 16). The next crossing at pixel (24, 16) requires 5 moves. The opening at pixel (24, 16) and the opening at pixel (40, 16) share the red border and the same size. The color of the internal mark of the opening at pixel (24, 16) and the opening at pixel (40, 16) matches the color of the white moving square at pixel (12, 8). 2 unverified visits remain. The shortest route of the next plan requires 5 moves to reach the unverified passage.

**Aperçu du correctif :** The visible floor gives the access to the opening at pixel (24, 16). The next crossing at pixel (24, 16) requires 5 moves. The opening at pixel (24, 16) and the opening at pixel (40, 16) share the red border and the same size. The color of the internal marks matches the color of the white moving square at pixel (12, 8). The matching appearance suggests a connection between the openings. 2 unverified visits remain. The shortest route of the next plan requires 5 moves to reach the unverified passage.

**Check, hérité :** The moving square should advance one cell to (11, 11).

**e331 :** Check whether the white moving square at pixel (12, 8) reaches pixel (12, 12).

**Aperçu du correctif :** Check whether the white moving square at pixel (12, 8) advances one cell to pixel (12, 12).

### PORT niveau6, action globale105

Faits : neutral, markings.flags, remainingVisits, routeLength, completeCoverage, goal. Référence de décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:105:frame:f711e28c4639c9c4`. Offsets et valeurs exactes sont conservés dans le JSON.

**Why, hérité :** The opening at (31, 15) and its candidate partner at (19, 19) share the same mark. This crossing tests that transfer.

**e331 :** The opening at pixel (32, 16) and the opening at pixel (20, 20) share the internal pattern. Check whether the entry at pixel (32, 16) transfers the white moving square at pixel (36, 16) beyond the opening at pixel (20, 20). 6 unverified visits remain. The shortest route of the complete plan requires 12 moves to Cover the remaining visits. Reach the gray marked exit at pixel (52, 48).

**Aperçu du correctif :** The opening at pixel (32, 16) and the opening at pixel (20, 20) share the internal pattern. The shared pattern appears on the indicators of the passage. Check whether the entry at pixel (32, 16) transfers the white moving square at pixel (36, 16) beyond the opening at pixel (20, 20). 6 unverified visits remain. The shortest route of the complete plan requires 12 moves to cover the remaining visits and reach the gray marked exit at pixel (52, 48).

### PORT niveau6, action globale116

Faits : route[0].point, goal, actor. Référence de décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:116:frame:92a11557ef496bbd`. Offsets et valeurs exactes sont conservés dans le JSON.

**Why, hérité :** The confirmed visits allow a final move into the marked exit.

**e331 :** The earlier returns confirmed the required visits. The shortest route of the white marked exit at pixel (52, 48) requires 1 move. The selected route preserves the current connections.

**Aperçu du correctif :** The earlier returns confirmed the required visits. The shortest route requires 1 move to reach the white marked exit at pixel (52, 48). The selected route preserves the current connections.

**Check, hérité :** Check whether the square occupies the exit and the game advances.

**e331 :** Check whether the white moving square at pixel (48, 48) reaches pixel (52, 48). Check whether the game advances the level. Distinguish the arrival at the animation and the final position of the white moving square at pixel (48, 48).

**Aperçu du correctif :** Check whether the white moving square at pixel (48, 48) occupies the white marked exit at pixel (52, 48) during the animation. Check whether the game advances the level.

### S5I5 niveau2, action globale16

Faits : pending.shift, before.markers, selectedControl. Référence de décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:16:frame:eb1566329197039d`. Offsets et valeurs exactes sont conservés dans le JSON.

**Why, hérité :** The previous press extended the bar and moved the marker. Test its companion button before planning to use that motion in reverse.

**e331 :** The earlier press extended the orange bar at pixel (11, 40). SIC tests the orange control at pixel (7, 58) to verify the reverse movement.

**Aperçu du correctif :** The earlier press extended the orange bar at pixel (11, 40). The earlier press moved the brown mark at pixel (17, 38) to pixel (20, 38). SIC tests the orange control at pixel (7, 58) to verify the reverse movement for a later route.

### S5I5 niveau3, action globale52

Faits : alternatives[].kind, remaining, retained. Référence de décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:52:frame:8b18d12738a8b0f1`. Offsets et valeurs exactes sont conservés dans le JSON.

**Why, hérité :** The marked bars need a clear path. This press first changes the bar starting at row 19, column 28 to make room along the route. SIC searches by number of presses and starts with the first complete route it finds. 37 presses remain on the route to alignment. 7 of the 11 other buttons give a clear immediate move. 4 would take a bar outside its measured limits.

**e331 :** The red control at pixel (11, 49) can shorten the red bar at pixel (28, 19). The projected movement gives the clearance to the route of the marked bars. The selected route requires 37 remaining presses. The search found the complete route first.

**Aperçu du correctif :** The red control at pixel (11, 49) can shorten the red bar at pixel (28, 19). The projected movement gives the clearance to the route of the marked bars. The selected route requires 37 remaining presses. The search ranks the routes by the count of the presses. The search found the complete route first. 7 of 11 other controls give a clear move. 4 other controls would move a bar outside the measured limits.

### S5I5 niveau6, action globale147

Faits : directionKnown, before.parts[].pivot, expected.markers, opposite.markers. Référence de décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:147:frame:0e72a0283de6ef87`. Offsets et valeurs exactes sont conservés dans le JSON.

**Why, hérité :** The route requires a turn at the pivot at row 11, column 41. Its direction is still unknown.

**e331 :** The modeled route requires the rotation of the yellow bar at pixel (41, 10) at pixel (41, 11). The press of the yellow control at pixel (32, 49) distinguishes the clockwise rotation and the counterclockwise rotation.

**Aperçu du correctif :** The modeled route requires the rotation of the yellow bar at pixel (41, 10) at pixel (41, 11). The direction of the rotation is unknown. The press of the yellow control at pixel (32, 49) distinguishes the clockwise rotation and the counterclockwise rotation.

**Check, hérité :** Compare the bars around the pivot at row 11, column 41. The moving marker would finish at row 2, column 44 in one direction or at row 20, column 38 in the reverse direction.

**e331 :** Check whether the yellow bar at pixel (41, 10) has the width of 3 pixels and the height of 8 pixels at pixel (40, 4). Check whether the blue bar at pixel (49, 11) has the width of 5 pixels and the height of 3 pixels at pixel (41, 1). Check whether the brown mark at pixel (50, 14) moves to pixel (44, 2). Check whether 1 other bar remains unchanged or Check whether the yellow bar at pixel (41, 10) has the width of 3 pixels and the height of 8 pixels at pixel (40, 11). Check whether the blue bar at pixel (49, 11) has the width of 5 pixels and the height of 3 pixels at pixel (37, 19). Check whether the brown mark at pixel (50, 14) moves to pixel (38, 20). Check whether 1 other bar remains unchanged.

**Aperçu du correctif :** Compare the bars around the center of the rotation at pixel (41, 11). Check whether the brown mark at pixel (50, 14) reaches pixel (44, 2) or the brown mark at pixel (50, 14) reaches pixel (38, 20).

### S5I5 niveau8, action globale218

Faits : before.parts, expected.parts, opposite.parts. Référence de décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:8:revision:218:frame:45392e0b43687fa1`. Offsets et valeurs exactes sont conservés dans le JSON.

**Why, hérité :** The route requires a turn at the pivot at row 34, column 50. Its direction is still unknown.

**e331 :** The modeled route requires the rotation of the yellow bar at pixel (49, 33) at pixel (50, 34). The press of the yellow control at pixel (50, 19) distinguishes the clockwise rotation and the counterclockwise rotation.

**Aperçu du correctif :** The modeled route requires the rotation of the yellow bar at pixel (49, 33) at pixel (50, 34). The direction of the rotation is unknown. The press of the yellow control at pixel (50, 19) distinguishes the clockwise rotation and the counterclockwise rotation.

**Check, hérité :** Compare the bars around the pivot at row 34, column 50. The same bar would occupy 3 × 2 pixels starting at row 30, column 49 in one direction or 3 × 2 pixels starting at row 37, column 49 in the reverse direction.

**e331 :** Check whether the blue bar at pixel (53, 33) has the width of 3 pixels and the height of 2 pixels at pixel (49, 30). Check whether the orange bar at pixel (49, 37) has the width of 2 pixels and the height of 3 pixels at pixel (53, 33). Check whether the red bar at pixel (49, 30) has the width of 2 pixels and the height of 3 pixels at pixel (46, 33). Check whether the green bar at pixel (43, 33) has the width of 3 pixels and the height of 5 pixels at pixel (49, 37). Check whether the brown mark at pixel (20, 8) stays in place. Check whether 10 other bars remain unchanged or Check whether the blue bar at pixel (53, 33) has the width of 3 pixels and the height of 2 pixels at pixel (49, 37). Check whether the orange bar at pixel (49, 37) has the width of 2 pixels and the height of 3 pixels at pixel (46, 33). Check whether the red bar at pixel (49, 30) has the width of 2 pixels and the height of 3 pixels at pixel (53, 33). Check whether the green bar at pixel (43, 33) has the width of 3 pixels and the height of 5 pixels at pixel (49, 27). Check whether the brown mark at pixel (20, 8) stays in place. Check whether 10 other bars remain unchanged.

**Aperçu du correctif :** Compare the bars around the center of the rotation at pixel (50, 34). Check whether the blue bar at pixel (53, 33) has the width of 3 pixels and the height of 2 pixels at pixel (49, 30) or the blue bar at pixel (53, 33) has the width of 3 pixels and the height of 2 pixels at pixel (49, 37).

### S5I5 niveau8, action globale252

Faits : expected.markers, targets[].target. Référence de décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:8:revision:252:frame:b87dc79f38fece6e`. Offsets et valeurs exactes sont conservés dans le JSON.

**Check, hérité :** The bar starting at row 5, column 19 lengthens from 38 to 41 pixels. The bar starting at row 37, column 49 lengthens from 38 to 41 pixels. The marker at row 41, column 20 moves to its target at row 44, column 20.

**e331 :** Check whether the green bar at pixel (19, 5) has the width of 3 pixels and the height of 41 pixels at pixel (19, 5). Check whether the green bar at pixel (49, 37) has the width of 3 pixels and the height of 41 pixels at pixel (49, 37). Check whether the brown mark at pixel (20, 41) moves to pixel (20, 44). Check whether 12 other bars remain unchanged.

**Aperçu du correctif :** Check whether the green bar at pixel (19, 5) has the width of 3 pixels and the height of 41 pixels at pixel (19, 5). Check whether the green bar at pixel (49, 37) has the width of 3 pixels and the height of 41 pixels at pixel (49, 37). Check whether the brown mark at pixel (20, 41) moves to the marked target at pixel (20, 44). Check whether 12 other bars remain unchanged.

### SC25 niveau1, action globale1

Faits : kind, landmarks.panel. Référence de décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:518653148c1631c7`. Offsets et valeurs exactes sont conservés dans le JSON.

**Check, hérité :** Check which input squares change during the return and whether they keep that appearance after the animation.

**e331 :** Identify the changed squares of the panel at pixel (31, 56) during the animation. Check whether the appearance of the squares remains unchanged after the animation.

**Aperçu du correctif :** Identify the changed squares of the panel at pixel (31, 56) during the animation. Check whether the changed squares of the panel at pixel (31, 56) keep the highlighted appearance after the animation.

### SC25 niveau1, action globale6

Faits : learnedMotion, landmarks.piece, landmarks.goal. Référence de décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:6:frame:fa32590518a215e9`. Offsets et valeurs exactes sont conservés dans le JSON.

**Check, hérité :** Compare its new position with the matching region and record the displacement.

**e331 :** Identify the new position of the moving piece at pixel (40, 20).

**Aperçu du correctif :** Identify the new position of the moving piece at pixel (40, 20). Measure the displacement of the moving piece at pixel (40, 20). Compare the new position of the moving piece at pixel (40, 20) and the matching region at pixel (15, 20).

### SC25 niveau4, action globale35

Faits : variant, work, source.resized, nextUse. Référence de décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:35:frame:c819728bb5b54e34`. Offsets et valeurs exactes sont conservés dans le JSON.

**Why, hérité :** The current footprint is too wide for the planned alignment. This input pattern is linked to the smaller footprint.

**e331 :** SIC selects the example at pixel (5, 5) to prepare the smaller footprint for the next route. The earlier return supported the resize.

**Aperçu du correctif :** SIC selects the example at pixel (5, 5) to prepare the smaller footprint for the planned alignment. The earlier return supported the resize. The planned alignment requires the narrow footprint.

### SC25 niveau4, action globale50

Faits : landmarks.projected, landmarks.recovery, landmarks.gauge. Référence de décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:50:frame:1281d9446243d90e`. Offsets et valeurs exactes sont conservés dans le JSON.

**Why, hérité :** The displayed reserve needs replenishing. The route approaches the piece associated with the same reserve gauge.

**e331 :** The remaining route needs the additional reserve. The moving piece at pixel (34, 30) approaches the piece at pixel (45, 29) to check whether the contact restores the reserve.

**Aperçu du correctif :** The remaining route needs the additional reserve. The moving piece at pixel (34, 30) approaches the piece at pixel (45, 29) to check whether the contact restores the reserve of the gauge at pixel (63, 32).

**Check, hérité :** Compare the gauge before and after contact.

**e331 :** Check whether the center of the moving piece at pixel (34, 30) reaches pixel (36, 30). Check whether the moving piece at pixel (34, 30) has the heading of the rightward direction. Check whether the gauge at pixel (63, 32) increases.

**Aperçu du correctif :** Check whether the center of the moving piece at pixel (34, 30) reaches pixel (36, 30). Check whether the moving piece at pixel (34, 30) has the heading of the rightward direction. Check whether the gauge at pixel (63, 32) increases after the contact with the piece at pixel (45, 29).

### SC25 niveau6, action globale116

Faits : landmarks.alignment, landmarks.candidateCount. Référence de décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:116:frame:64805d4f3a1be698`. Offsets et valeurs exactes sont conservés dans le JSON.

**Why, hérité :** The inset at row 35, column 19 is linked to the barrier at row 39, column 44. The approach takes 3 moves. From row 40, column 18, facing up, the piece will have a clear line to the inset. This is the only pending inset with a reachable aiming position within the available moves.

**e331 :** The color of the mark at pixel (19, 35) matches the color of the closed passage at pixel (44, 39). The selected move prepares the clear line of the inset at pixel (19, 35) to test the opening of the closed passage at pixel (44, 39). The approach of the position of the alignment at pixel (18, 40) requires 3 moves. The route predicts that the moving piece at pixel (14, 42) has the heading of the upward direction at pixel (18, 40). The inset at pixel (19, 35) is the unique target with the reachable route.

**Aperçu du correctif :** The color of the mark at pixel (19, 35) matches the color of the closed passage at pixel (44, 39). The selected move prepares the clear line of the inset at pixel (19, 35) to test the opening of the closed passage at pixel (44, 39). The approach of the position of the alignment at pixel (18, 40) requires 3 moves. The route predicts that the moving piece at pixel (14, 42) has the heading of the upward direction at pixel (18, 40). The inset at pixel (19, 35) is the unique target with the reachable route within the available moves.

### SC25 niveau6, action globale122

Faits : landmarks.sample, landmarks.cell, remainingMarks, landmarks.inset, landmarks.barrier. Référence de décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:122:frame:133480df37b06916`. Offsets et valeurs exactes sont conservés dans le JSON.

**Why, hérité :** The marked cells are set and the moving piece is aimed at the inset linked to the barrier.

**e331 :** The position of the square of the panel at pixel (31, 61) matches the position of the mark of the small example at pixel (5, 30). The square of the panel at pixel (31, 61) is the last square of the pattern with the initial color. The click at pixel (31, 61) completes the pattern of 3 marks to test the opening of the closed passage at pixel (44, 39) with the remote effect at the inset at pixel (19, 35). The moving piece at pixel (18, 40) points toward the inset at pixel (19, 35). The color of the mark at pixel (19, 35) matches the color of the closed passage at pixel (44, 39).

**Aperçu du correctif :** SIC uses the mark of the small example at pixel (5, 30) to select the square of the panel at pixel (31, 61). The square of the panel at pixel (31, 61) is the last square of the pattern with the initial color. The click at pixel (31, 61) completes the pattern of 3 marks to test the opening of the closed passage at pixel (44, 39) with the remote effect at the inset at pixel (19, 35). The moving piece at pixel (18, 40) points toward the inset at pixel (19, 35). The color of the mark at pixel (19, 35) matches the color of the closed passage at pixel (44, 39).

### SC25 niveau6, action globale123

Faits : landmarks.projected, landmarks.recovery, landmarks.gauge. Référence de décision : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:123:frame:cc74965c6c540a23`. Offsets et valeurs exactes sont conservés dans le JSON.

**Why, hérité :** The remaining route needs more reserve. The observed refill is on the receiving platform.

**e331 :** The remaining route needs the additional reserve. The moving piece at pixel (18, 40) approaches the piece at pixel (18, 34) to check whether the contact restores the reserve.

**Aperçu du correctif :** The remaining route needs the additional reserve. The moving piece at pixel (18, 40) approaches the piece at pixel (18, 34) to check whether the contact restores the reserve of the gauge at pixel (63, 32).

**Check, hérité :** Check the landing and whether the reserve increases after contact.

**e331 :** Check whether the center of the moving piece at pixel (18, 40) reaches pixel (18, 38). Check whether the moving piece at pixel (18, 40) has the heading of the upward direction. Check whether the gauge at pixel (63, 32) increases.

**Aperçu du correctif :** Check whether the center of the moving piece at pixel (18, 40) reaches pixel (18, 38). Check whether the moving piece at pixel (18, 40) has the heading of the upward direction. Check whether the gauge at pixel (63, 32) increases after the contact with the piece at pixel (18, 34).

## Limites et intégration commune

**PORT/S5I5/SC25 Observed — shared resolution-reasoning.ts.** An explicit typed reader must preserve actual return geometry, animation vs settled position, indicators and uncertainty. A predicted expected position must never become an observed contact merely because the level advanced.

**PORT A114 — shared coordinate contract.** The same raw [43,47] point must not render as pixel(44,48) in Why/Check and pixel(43,47) in Observed. Establish one user-facing convention and verify all three fields on the same receipt.

**PORT A61/62/80/81/99/100 and SC25 A152/153 — shared prepared rationale.** Keep the origin of transferred hypotheses explicit; peers=[] must not create a fixed pair. A153 earlier official completion cannot assert measured physical contact; supply a separate Check.

## Prochaine action exacte

Read the native receipt for b525faabad37ac45a63c6fc51a8fb4ca7983f799, verify L1 trace/effect/prefix/budget identity, then compare changed Why/Check in chronological order on the same 39/61/62 actions. Reuse Observed judgments only after exact text and evidence identity. Save the new limited notes separately from e331.

Ancres supplémentaires utiles : S5I5 niveau6 A147 puis niveau8 A218 ; SC25 niveau4 A50 puis niveau6 A123/A140 ; PORT niveau6 A104→105 puis A114→116. Les numéros sont les séquences globales du journal SIC.
