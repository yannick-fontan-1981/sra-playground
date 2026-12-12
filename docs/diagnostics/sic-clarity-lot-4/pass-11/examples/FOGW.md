# FOGW

### FOGW L1 A1 · geste 1 du niveau

Critère `support.nominal_direction_toward_receiver` · preuves 0 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | A symbol below the field matched a shape inside it. The distinct support at (50, 26) is the candidate destination. The corner pattern identifies one piece. Using ordinary arrow directions, this untried input has the closest projected landing to the support. | The shape at pixel (15, 27) matches the request at pixel (25, 58). Up lacks the measured displacement. The nominal direction of Up ranks first among the unmeasured directions of Up, Right, Down, and Left to minimize the distance of the cyan controlled piece at pixel (31, 43) to the support at pixel (51, 27). Check whether the return identifies the controlled piece. | The shape at pixel (15, 27) matches the request at pixel (25, 58). Up lacks the measured displacement. The nominal direction of Up ranks first among the unmeasured directions of Up, Right, Down, and Left to minimize the distance of the cyan controlled piece at pixel (31, 43) to the support at pixel (51, 27). Check whether the return identifies the controlled piece. | Réservé · orange |
| Check | Check whether the piece moves one square from (30, 42), stays there, or can no longer be identified by its corners. | Check whether the cyan controlled piece at pixel (31, 43) moves from pixel (31, 43) over 1 cell or the cyan controlled piece at pixel (31, 43) stays at pixel (31, 43) or the return does not identify the unique piece. | Check whether the cyan controlled piece at pixel (31, 43) moves from pixel (31, 43) over 1 cell or the cyan controlled piece at pixel (31, 43) stays at pixel (31, 43) or the return does not identify the unique piece. | Réservé · orange |
| Observed | No visible shape matched the corner pattern used to track the controlled piece. The position of the controlled piece remains unverified. | 31 pixels changed. 5 connected pixels changed between pixel (15, 27) and pixel (17, 29). 10 other regions changed. | 31 pixels changed. 5 connected pixels changed between pixel (15, 27) and pixel (17, 29). 10 other regions changed. | Réservé · orange |

### FOGW L1 A2 · geste 2 du niveau

Critère `support.locate_after_ambiguous_return` · preuves 1 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The last return gives no unique match for the corner pattern. Try the opposite direction to see whether it identifies one piece. | The shape at pixel (19, 27) matches the request at pixel (25, 58). The earlier return did not identify the unique piece. The nominal direction of Down reverses the nominal direction of Up. Check whether Down restores the identification. | The shape at pixel (19, 27) matches the request at pixel (25, 58). The earlier return did not identify the unique piece. The nominal direction of Down reverses the nominal direction of Up. Check whether Down restores the identification. | Réservé · orange |
| Check | Check whether the return identifies a single piece with the corner pattern. | Check whether the return identifies the unique piece. | Check whether the return identifies the unique piece. | Réservé · orange |
| Observed | Exactly one visible shape matches the corner pattern at (30, 42). SIC has a unique position to track. | 33 pixels changed. 5 connected pixels changed between pixel (19, 27) and pixel (21, 29). 10 other regions changed. The return supported the prediction after Down. | 33 pixels changed. 5 connected pixels changed between pixel (19, 27) and pixel (21, 29). 10 other regions changed. The return supported the prediction after Down. | Réservé · orange |

### FOGW L1 A3 · geste 3 du niveau

Critère `support.nominal_direction_toward_receiver` · preuves 2, 1 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | A symbol below the field matched a shape inside it. The distinct support at (50, 26) is the candidate destination. The corner pattern identifies one piece. Using ordinary arrow directions, this untried input has the closest projected landing to the support. | The shape at pixel (19, 27) matches the request at pixel (25, 58). Right lacks the measured displacement. The nominal direction of Right ranks first among the unmeasured directions of Right, Down, and Left to minimize the distance of the cyan controlled piece at pixel (31, 43) to the support at pixel (51, 27). Check whether the return identifies the controlled piece. | The shape at pixel (19, 27) matches the request at pixel (25, 58). Right lacks the measured displacement. The nominal direction of Right ranks first among the unmeasured directions of Right, Down, and Left to minimize the distance of the cyan controlled piece at pixel (31, 43) to the support at pixel (51, 27). Check whether the return identifies the controlled piece. | Réservé · orange |
| Check | Check whether the piece moves one square from (30, 42), stays there, or can no longer be identified by its corners. | Check whether the cyan controlled piece at pixel (31, 43) moves from pixel (31, 43) over 1 cell or the cyan controlled piece at pixel (31, 43) stays at pixel (31, 43) or the return does not identify the unique piece. | Check whether the cyan controlled piece at pixel (31, 43) moves from pixel (31, 43) over 1 cell or the cyan controlled piece at pixel (31, 43) stays at pixel (31, 43) or the return does not identify the unique piece. | Réservé · orange |
| Observed | The controlled piece is visible at (34, 42). | The controlled piece moved from pixel (31, 43) to pixel (35, 43). | The controlled piece moved from pixel (31, 43) to pixel (35, 43). | Proposé · orange |

### FOGW L1 A8 · geste 8 du niveau

Critère `support.nominal_direction_toward_receiver` · preuves 7, 3, 4, 5, 6 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | A symbol below the field matched a shape inside it. The distinct support at (50, 26) is the candidate destination. The corner pattern identifies one piece. Using ordinary arrow directions, this untried input has the closest projected landing to the support. | The shape at pixel (43, 27) matches the request at pixel (25, 58). Up lacks the measured displacement. The nominal direction of Up ranks first among the unmeasured directions of Up, Down, and Left to minimize the distance of the cyan controlled piece at pixel (51, 43) to the support at pixel (51, 27). Check whether the return identifies the controlled piece. | The shape at pixel (43, 27) matches the request at pixel (25, 58). Up lacks the measured displacement. The nominal direction of Up ranks first among the unmeasured directions of Up, Down, and Left to minimize the distance of the cyan controlled piece at pixel (51, 43) to the support at pixel (51, 27). Check whether the return identifies the controlled piece. | Proposé · orange |
| Check | Check whether the piece moves one square from (50, 42), stays there, or can no longer be identified by its corners. | Check whether the cyan controlled piece at pixel (51, 43) moves from pixel (51, 43) over 1 cell or the cyan controlled piece at pixel (51, 43) stays at pixel (51, 43) or the return does not identify the unique piece. | Check whether the cyan controlled piece at pixel (51, 43) moves from pixel (51, 43) over 1 cell or the cyan controlled piece at pixel (51, 43) stays at pixel (51, 43) or the return does not identify the unique piece. | Réservé · orange |
| Observed | The controlled piece is visible at (50, 38). | The controlled piece moved from pixel (51, 43) to pixel (51, 39). | The controlled piece moved from pixel (51, 43) to pixel (51, 39). | Proposé · orange |

### FOGW L3 A37 · geste 12 du niveau

Critère `support.hold_without_leaving_receiver` · preuves 36, 32, 33, 34, 35 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The controlled piece already occupies (50, 10). The measured movement for this input points outside the field, so SIC tests whether the request changes while the piece stays there. | The white controlled piece at pixel (51, 11) occupies the support at pixel (51, 11). The measured direction of Right points outside the field. Check whether the request changes during the occupancy of the support at pixel (51, 11). | The white controlled piece at pixel (51, 11) occupies the support at pixel (51, 11). The measured direction of Right points outside the field. Check whether the request changes during the occupancy of the support at pixel (51, 11). | Proposé · orange |
| Check | Watch for the piece to stay on the support and for a visible change in the request. | Check whether the white controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes. | Check whether the white controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed at (50, 10). | 29 pixels changed. 4 connected pixels changed between pixel (7, 58) and pixel (8, 59). 10 other regions changed. The return supported the prediction after Right. | 29 pixels changed. 4 connected pixels changed between pixel (7, 58) and pixel (8, 59). 10 other regions changed. The return supported the prediction after Right. | Réservé · orange |

### FOGW L3 A38 · geste 13 du niveau

Critère `support.hold_without_leaving_receiver` · preuves 37, 33, 34, 35, 36 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The controlled piece already occupies (50, 10). The measured movement for this input points outside the field, so SIC tests whether the request changes while the piece stays there. | The white controlled piece at pixel (51, 11) occupies the support at pixel (51, 11). The measured direction of Right points outside the field. Check whether the request changes during the occupancy of the support at pixel (51, 11). | The white controlled piece at pixel (51, 11) occupies the support at pixel (51, 11). The measured direction of Right points outside the field. Check whether the request changes during the occupancy of the support at pixel (51, 11). | Proposé · orange |
| Check | Watch for the piece to stay on the support and for a visible change in the request. | Check whether the white controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes. | Check whether the white controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed at (50, 10). | 38 pixels changed. 5 connected pixels changed between pixel (19, 35) and pixel (20, 37). 12 other regions changed. The return supported the prediction after Right. | 38 pixels changed. 5 connected pixels changed between pixel (19, 35) and pixel (20, 37). 12 other regions changed. The return supported the prediction after Right. | Réservé · orange |

### FOGW L3 A39 · geste 14 du niveau

Critère `support.hold_without_leaving_receiver` · preuves 38, 34, 35, 36, 37 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The controlled piece already occupies (50, 10). The measured movement for this input points outside the field, so SIC tests whether the request changes while the piece stays there. | The white controlled piece at pixel (51, 11) occupies the support at pixel (51, 11). The measured direction of Right points outside the field. Check whether the request changes during the occupancy of the support at pixel (51, 11). | The white controlled piece at pixel (51, 11) occupies the support at pixel (51, 11). The measured direction of Right points outside the field. Check whether the request changes during the occupancy of the support at pixel (51, 11). | Proposé · orange |
| Check | Watch for the piece to stay on the support and for a visible change in the request. | Check whether the white controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes. | Check whether the white controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed at (50, 10). | 44 pixels changed. 5 connected pixels changed between pixel (43, 11) and pixel (45, 13). 12 other regions changed. The return supported the prediction after Right. | 44 pixels changed. 5 connected pixels changed between pixel (43, 11) and pixel (45, 13). 12 other regions changed. The return supported the prediction after Right. | Réservé · orange |

### FOGW L3 A40 · geste 15 du niveau

Critère `support.hold_without_leaving_receiver` · preuves 39, 35, 36, 37, 38 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The controlled piece already occupies (50, 10). The measured movement for this input points outside the field, so SIC tests whether the request changes while the piece stays there. | The white controlled piece at pixel (51, 11) occupies the support at pixel (51, 11). The measured direction of Right points outside the field. Check whether the request changes during the occupancy of the support at pixel (51, 11). | The white controlled piece at pixel (51, 11) occupies the support at pixel (51, 11). The measured direction of Right points outside the field. Check whether the request changes during the occupancy of the support at pixel (51, 11). | Proposé · orange |
| Check | Watch for the piece to stay on the support and for a visible change in the request. | Check whether the white controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes. | Check whether the white controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed at (50, 10). | 26 pixels changed. 4 connected pixels changed between pixel (3, 58) and pixel (4, 59). 9 other regions changed. The return supported the prediction after Right. | 26 pixels changed. 4 connected pixels changed between pixel (3, 58) and pixel (4, 59). 9 other regions changed. The return supported the prediction after Right. | Réservé · orange |

### FOGW L3 A41 · geste 16 du niveau

Critère `support.hold_without_leaving_receiver` · preuves 40, 36, 37, 38, 39 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The controlled piece already occupies (50, 10). The measured movement for this input points outside the field, so SIC tests whether the request changes while the piece stays there. | The white controlled piece at pixel (51, 11) occupies the support at pixel (51, 11). The measured direction of Right points outside the field. Check whether the request changes during the occupancy of the support at pixel (51, 11). | The white controlled piece at pixel (51, 11) occupies the support at pixel (51, 11). The measured direction of Right points outside the field. Check whether the request changes during the occupancy of the support at pixel (51, 11). | Proposé · orange |
| Check | Watch for the piece to stay on the support and for a visible change in the request. | Check whether the white controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes. | Check whether the white controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed at (50, 10). | 47 pixels changed. 5 connected pixels changed between pixel (43, 11) and pixel (45, 13). 13 other regions changed. The return supported the prediction after Right. | 47 pixels changed. 5 connected pixels changed between pixel (43, 11) and pixel (45, 13). 13 other regions changed. The return supported the prediction after Right. | Réservé · orange |

### FOGW L3 A42 · geste 17 du niveau

Critère `support.hold_without_leaving_receiver` · preuves 41, 37, 38, 39, 40 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The controlled piece already occupies (50, 10). The measured movement for this input points outside the field, so SIC tests whether the request changes while the piece stays there. | The white controlled piece at pixel (51, 11) occupies the support at pixel (51, 11). The measured direction of Right points outside the field. Check whether the request changes during the occupancy of the support at pixel (51, 11). | The white controlled piece at pixel (51, 11) occupies the support at pixel (51, 11). The measured direction of Right points outside the field. Check whether the request changes during the occupancy of the support at pixel (51, 11). | Proposé · orange |
| Check | Watch for the piece to stay on the support and for a visible change in the request. | Check whether the white controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes. | Check whether the white controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed at (50, 10). | 42 pixels changed. 5 connected pixels changed between pixel (19, 35) and pixel (20, 37). 12 other regions changed. The return supported the prediction after Right. | 42 pixels changed. 5 connected pixels changed between pixel (19, 35) and pixel (20, 37). 12 other regions changed. The return supported the prediction after Right. | Réservé · orange |

### FOGW L4 A48 · geste 5 du niveau

Critère `support.route_activation` · preuves 47, 42, 43, 44, 45, 46 · verdict natif False · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The landing site at row 11, column 51 took on the blue marking of the earlier successful site. Reaching it tests whether it can receive the moving piece. | The mark of the blue support at pixel (51, 11) matched the earlier mark of the successful support. The cyan controlled piece at pixel (47, 39) should reach the support to check whether the support receives the moving piece. | The mark of the blue support at pixel (51, 11) matched the earlier mark of the successful support. The cyan controlled piece at pixel (47, 39) should reach the support to check whether the support receives the moving piece. | Proposé · orange |
| Check | Check the next square on the route to the landing site. Watch for a return to the starting board. | Check whether the cyan controlled piece at pixel (47, 39) moves from pixel (47, 39) to pixel (47, 35). Check whether the crossing restores the initial arrangement. | Check whether the cyan controlled piece at pixel (47, 39) moves from pixel (47, 39) to pixel (47, 35). Check whether the crossing restores the initial arrangement. | Proposé · orange |
| Observed | The attempted crossing restored the starting scene. Change the route or the time of arrival. | 76 pixels changed. 14 connected pixels changed between pixel (43, 43) and pixel (46, 46). 23 other regions changed. The return contradicted the prediction after Up. | 76 pixels changed. 14 connected pixels changed between pixel (43, 43) and pixel (46, 46). 23 other regions changed. The return contradicted the prediction after Up. | Réservé · orange |

### FOGW L4 A54 · geste 11 du niveau

Critère `support.route_activation` · preuves 53, 48, 49, 50, 51, 52 · verdict natif False · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The landing site at row 11, column 51 took on the blue marking of the earlier successful site. Reaching it tests whether it can receive the moving piece. | The selected route avoids the timing of the earlier crossing at pixel (47, 35). The mark of the blue support at pixel (51, 11) matched the earlier mark of the successful support. The cyan controlled piece at pixel (43, 39) should reach the support to check whether the support receives the moving piece. | The selected route avoids the timing of the earlier crossing at pixel (47, 35). The mark of the blue support at pixel (51, 11) matched the earlier mark of the successful support. The cyan controlled piece at pixel (43, 39) should reach the support to check whether the support receives the moving piece. | Proposé · orange |
| Check | Check the next square on the route to the landing site. Watch for a return to the starting board. | Check whether the cyan controlled piece at pixel (43, 39) moves from pixel (43, 39) to pixel (43, 35). Check whether the crossing restores the initial arrangement. | Check whether the cyan controlled piece at pixel (43, 39) moves from pixel (43, 39) to pixel (43, 35). Check whether the crossing restores the initial arrangement. | Proposé · orange |
| Observed | The attempted crossing restored the starting scene. Change the route or the time of arrival. | 79 pixels changed. 16 connected pixels changed between pixel (43, 42) and pixel (46, 46). 22 other regions changed. The return contradicted the prediction after Up. | 79 pixels changed. 16 connected pixels changed between pixel (43, 42) and pixel (46, 46). 22 other regions changed. The return contradicted the prediction after Up. | Réservé · orange |

### FOGW L4 A60 · geste 17 du niveau

Critère `support.route_activation` · preuves 59, 54, 55, 56, 57, 58, 48 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The landing site at row 11, column 51 took on the blue marking of the earlier successful site. Reaching it tests whether it can receive the moving piece. | The selected route avoids turn 5 at pixel (47, 35) and turn 6 at pixel (43, 35). Up tests the crossing at pixel (47, 35) on turn 6. The mark of the blue support at pixel (51, 11) matched the earlier mark of the successful support. The cyan controlled piece at pixel (47, 39) should reach the support to check whether the support receives the moving piece. | The selected route avoids turn 5 at pixel (47, 35) and turn 6 at pixel (43, 35). Up tests the crossing at pixel (47, 35) on turn 6. The mark of the blue support at pixel (51, 11) matched the earlier mark of the successful support. The cyan controlled piece at pixel (47, 39) should reach the support to check whether the support receives the moving piece. | Proposé · orange |
| Check | Check the next square on the route to the landing site. Watch for a return to the starting board. | Check whether the cyan controlled piece at pixel (47, 39) moves from pixel (47, 39) to pixel (47, 35). Check whether the crossing restores the initial arrangement. | Check whether the cyan controlled piece at pixel (47, 39) moves from pixel (47, 39) to pixel (47, 35). Check whether the crossing restores the initial arrangement. | Proposé · orange |
| Observed | The controlled piece reached row 35, column 47. | 52 pixels changed. 6 connected pixels changed between pixel (47, 35) and pixel (49, 37). 18 other regions changed. The return supported the prediction after Up. | 52 pixels changed. 6 connected pixels changed between pixel (47, 35) and pixel (49, 37). 18 other regions changed. The return supported the prediction after Up. | Réservé · orange |

### FOGW L5 A73 · geste 1 du niveau

Critère `support.shortest_unserved_receiver` · preuves 72, 68, 69, 70, 71 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The shortest route SIC found to the active support at row 11, column 51, which has no recorded receipt, takes 11 commands. Reaching that support lets SIC test which badge changes there. | 2 requests lack a recorded change. The shortest route requires 11 commands to reach the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 43) should move to pixel (47, 39) to follow this route. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece reaches the blue support. | 2 requests lack a recorded change. The shortest route requires 11 commands to reach the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 43) should move to pixel (47, 39) to follow this route. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece reaches the blue support. | Proposé · orange |
| Check | The controlled piece should reach row 39, column 47. | Check whether the controlled piece at pixel (47, 43) moves from pixel (47, 43) to pixel (47, 39). | Check whether the controlled piece at pixel (47, 43) moves from pixel (47, 43) to pixel (47, 39). | Proposé · orange |
| Observed | The controlled piece is at row 39, column 47. | The controlled piece moved from pixel (47, 43) to pixel (47, 39). | The controlled piece moved from pixel (47, 43) to pixel (47, 39). | Proposé · orange |

### FOGW L5 A74 · geste 2 du niveau

Critère `support.shortest_unserved_receiver` · preuves 73, 69, 70, 71, 72 · verdict natif False · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The shortest route SIC found to the active support at row 11, column 51, which has no recorded receipt, takes 10 commands. Reaching that support lets SIC test which badge changes there. | 2 requests lack a recorded change. The shortest route requires 10 commands to reach the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 39) should move to pixel (47, 35) to follow this route. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece reaches the blue support. | 2 requests lack a recorded change. The shortest route requires 10 commands to reach the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 39) should move to pixel (47, 35) to follow this route. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece reaches the blue support. | Proposé · orange |
| Check | The controlled piece should reach row 35, column 47. | Check whether the controlled piece at pixel (47, 39) moves from pixel (47, 39) to pixel (47, 35). | Check whether the controlled piece at pixel (47, 39) moves from pixel (47, 39) to pixel (47, 35). | Proposé · orange |
| Observed | The board returned to the starting scene. On turn 2, SIC had projected a landing at row 35, column 47. The route search will exclude that position at that turn. | The board returned to the initial arrangement. The search excludes the projected landing at pixel (47, 35) on turn 2. | The board returned to the initial arrangement. The search excludes the projected landing at pixel (47, 35) on turn 2. | Proposé · orange |

### FOGW L5 A75 · geste 3 du niveau

Critère `support.shortest_unserved_receiver` · preuves 74, 70, 71, 72, 73 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The shortest route SIC found to the active support at row 11, column 51, which has no recorded receipt, takes 11 commands. Reaching that support lets SIC test which badge changes there. | The earlier crossing restored the initial arrangement. The selected route avoids the timing of the earlier crossing at pixel (47, 35). 2 requests lack a recorded change. The shortest route requires 11 commands to reach the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 43) should move to pixel (47, 39) to follow this route. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece reaches the blue support. | The earlier crossing restored the initial arrangement. The selected route avoids the timing of the earlier crossing at pixel (47, 35). 2 requests lack a recorded change. The shortest route requires 11 commands to reach the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 43) should move to pixel (47, 39) to follow this route. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece reaches the blue support. | Proposé · orange |
| Check | The controlled piece should reach row 39, column 47. | Check whether the controlled piece at pixel (47, 43) moves from pixel (47, 43) to pixel (47, 39). | Check whether the controlled piece at pixel (47, 43) moves from pixel (47, 43) to pixel (47, 39). | Proposé · orange |
| Observed | The controlled piece is at row 39, column 47. | The controlled piece moved from pixel (47, 43) to pixel (47, 39). | The controlled piece moved from pixel (47, 43) to pixel (47, 39). | Proposé · orange |

### FOGW L5 A86 · geste 14 du niveau

Critère `support.observe_outstanding_request` · preuves 85, 80, 81, 82, 83, 84 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The controlled piece is already on the active support at row 11, column 51. This input should keep it there so SIC can check for a badge change. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Check | The piece should stay at row 11, column 51. Look for a badge to change while it occupies the support. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed on the support at row 11, column 51 for another turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 additional turn. 2 pending badges remained unchanged. | The controlled piece stayed on the support at pixel (51, 11) over 1 additional turn. 2 pending badges remained unchanged. | Proposé · orange |

### FOGW L5 A93 · geste 21 du niveau

Critère `support.shortest_unserved_receiver` · preuves 92, 87, 88, 89, 90, 91 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | 1 request still lacks a recorded badge change. The shortest route SIC found to the active support at row 35, column 11, which has no recorded receipt, takes 16 commands. Reaching that support lets SIC test which badge changes there. | 1 request lacks a recorded change. The shortest route requires 16 commands to reach the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 11) should move to pixel (51, 15) to follow this route. Check whether the request at pixel (32, 58) changes when the piece reaches the blue support. | 1 request lacks a recorded change. The shortest route requires 16 commands to reach the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 11) should move to pixel (51, 15) to follow this route. Check whether the request at pixel (32, 58) changes when the piece reaches the blue support. | Proposé · orange |
| Check | The controlled piece should reach row 15, column 51. The earlier badge changes should stay visible. | Check whether the controlled piece at pixel (51, 11) moves from pixel (51, 11) to pixel (51, 15). Check whether the earlier change of the request at pixel (25, 58) remains visible. | Check whether the controlled piece at pixel (51, 11) moves from pixel (51, 11) to pixel (51, 15). Check whether the earlier change of the request at pixel (25, 58) remains visible. | Proposé · orange |
| Observed | The controlled piece is at row 15, column 51. The changed request badge persisted after the next command. | The controlled piece moved from pixel (51, 11) to pixel (51, 15). The change of the badge at pixel (25, 58) remained visible. | The controlled piece moved from pixel (51, 11) to pixel (51, 15). The change of the badge at pixel (25, 58) remained visible. | Proposé · orange |

### FOGW L6 A135 · geste 25 du niveau

Critère `support.observe_outstanding_request` · preuves 134, 129, 130, 131, 132, 133 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The controlled piece is already on the active support at row 11, column 51. This input should keep it there so SIC can check for a badge change. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Check | The piece should stay at row 11, column 51. Look for a badge to change while it occupies the support. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed on the support at row 11, column 51 for another turn. One request badge changed while the controlled piece occupied the support. | The controlled piece stayed on the support at pixel (51, 11) over 1 additional turn. The badge at pixel (25, 58) changed. | The controlled piece stayed on the support at pixel (51, 11) over 1 additional turn. The badge at pixel (25, 58) changed. | Proposé · orange |

### FOGW L6 A136 · geste 26 du niveau

Critère `support.shortest_unserved_receiver` · preuves 135, 130, 131, 132, 133, 134 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | 1 request still lacks a recorded badge change. The shortest route SIC found to the active support at row 35, column 11, which has no recorded receipt, takes 16 commands. Reaching that support lets SIC test which badge changes there. | 1 request lacks a recorded change. The shortest route requires 16 commands to reach the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 11) should move to pixel (51, 15) to follow this route. Check whether the request at pixel (32, 58) changes when the piece reaches the blue support. | 1 request lacks a recorded change. The shortest route requires 16 commands to reach the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 11) should move to pixel (51, 15) to follow this route. Check whether the request at pixel (32, 58) changes when the piece reaches the blue support. | Proposé · orange |
| Check | The controlled piece should reach row 15, column 51. The earlier badge changes should stay visible. | Check whether the controlled piece at pixel (51, 11) moves from pixel (51, 11) to pixel (51, 15). Check whether the earlier change of the request at pixel (25, 58) remains visible. | Check whether the controlled piece at pixel (51, 11) moves from pixel (51, 11) to pixel (51, 15). Check whether the earlier change of the request at pixel (25, 58) remains visible. | Proposé · orange |
| Observed | The controlled piece is at row 15, column 51. The changed request badge persisted after the next command. | The controlled piece moved from pixel (51, 11) to pixel (51, 15). The change of the badge at pixel (25, 58) remained visible. | The controlled piece moved from pixel (51, 11) to pixel (51, 15). The change of the badge at pixel (25, 58) remained visible. | Proposé · orange |

### FOGW L6 A137 · geste 27 du niveau

Critère `support.shortest_unserved_receiver` · preuves 136, 131, 132, 133, 134, 135 · verdict natif False · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | 1 request still lacks a recorded badge change. The shortest route SIC found to the active support at row 35, column 11, which has no recorded receipt, takes 15 commands. Reaching that support lets SIC test which badge changes there. | 1 request lacks a recorded change. The shortest route requires 15 commands to reach the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 15) should move to pixel (51, 19) to follow this route. Check whether the request at pixel (32, 58) changes when the piece reaches the blue support. | 1 request lacks a recorded change. The shortest route requires 15 commands to reach the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 15) should move to pixel (51, 19) to follow this route. Check whether the request at pixel (32, 58) changes when the piece reaches the blue support. | Proposé · orange |
| Check | The controlled piece should reach row 19, column 51. The earlier badge changes should stay visible. | Check whether the controlled piece at pixel (51, 15) moves from pixel (51, 15) to pixel (51, 19). Check whether the earlier change of the request at pixel (25, 58) remains visible. | Check whether the controlled piece at pixel (51, 15) moves from pixel (51, 15) to pixel (51, 19). Check whether the earlier change of the request at pixel (25, 58) remains visible. | Proposé · orange |
| Observed | The board returned to the starting scene. On turn 17, SIC had projected a landing at row 19, column 51. The route search will exclude that position at that turn. | The board returned to the initial arrangement. The change of the badge at pixel (25, 58) disappeared. The search excludes the projected landing at pixel (51, 19) on turn 17. | The board returned to the initial arrangement. The change of the badge at pixel (25, 58) disappeared. The search excludes the projected landing at pixel (51, 19) on turn 17. | Proposé · orange |

### FOGW L6 A138 · geste 28 du niveau

Critère `support.approach_activation` · preuves 137, 132, 133, 134, 135, 136, 110 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The candidate landing sites started red. The earlier successful site was blue. SIC approaches the enclosed mark at row 43, column 43 to test whether contact changes that cue. | The earlier crossing restored the initial arrangement. The earlier change of the request at pixel (25, 58) did not remain visible. The red color of the candidate supports differs from the blue color of the successful support. Check whether the enclosed mark at pixel (43, 43) moves or a candidate support changes to the blue color. The cyan controlled piece at pixel (35, 43) approaches the enclosed mark at pixel (43, 43) to test the activation of a candidate support. | The earlier crossing restored the initial arrangement. The earlier change of the request at pixel (25, 58) did not remain visible. The red color of the candidate supports differs from the blue color of the successful support. Check whether the enclosed mark at pixel (43, 43) moves or a candidate support changes to the blue color. The cyan controlled piece at pixel (35, 43) approaches the enclosed mark at pixel (43, 43) to test the activation of a candidate support. | Proposé · orange |
| Check | Check whether the controlled piece moves one square closer to the enclosed mark. | Check whether the cyan controlled piece at pixel (35, 43) moves from pixel (35, 43) to pixel (39, 43). | Check whether the cyan controlled piece at pixel (35, 43) moves from pixel (35, 43) to pixel (39, 43). | Proposé · orange |
| Observed | The controlled piece moved one square closer to the enclosed mark. | The controlled piece moved 1 square from pixel (35, 43) to pixel (39, 43) to approach the enclosed mark at pixel (43, 43). | The controlled piece moved 1 square from pixel (35, 43) to pixel (39, 43) to approach the enclosed mark at pixel (43, 43). | Proposé · orange |

### FOGW L6 A156 · geste 46 du niveau

Critère `support.shortest_unserved_receiver` · preuves 155, 150, 151, 152, 153, 154, 137 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | 1 request still lacks a recorded badge change. The shortest route SIC found to the active support at row 35, column 11, which has no recorded receipt, takes 16 commands. Reaching that support lets SIC test which badge changes there. | The selected route avoids the timing of the earlier crossing at pixel (51, 19). 1 request lacks a recorded change. The shortest route requires 16 commands to reach the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 11) should move to pixel (51, 15) to follow this route. Check whether the request at pixel (32, 58) changes when the piece reaches the blue support. | The selected route avoids the timing of the earlier crossing at pixel (51, 19). 1 request lacks a recorded change. The shortest route requires 16 commands to reach the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 11) should move to pixel (51, 15) to follow this route. Check whether the request at pixel (32, 58) changes when the piece reaches the blue support. | Proposé · orange |
| Check | The controlled piece should reach row 15, column 51. The earlier badge changes should stay visible. | Check whether the controlled piece at pixel (51, 11) moves from pixel (51, 11) to pixel (51, 15). Check whether the earlier change of the request at pixel (25, 58) remains visible. | Check whether the controlled piece at pixel (51, 11) moves from pixel (51, 11) to pixel (51, 15). Check whether the earlier change of the request at pixel (25, 58) remains visible. | Proposé · orange |
| Observed | The controlled piece is at row 15, column 51. The changed request badge persisted after the next command. | The controlled piece moved from pixel (51, 11) to pixel (51, 15). The change of the badge at pixel (25, 58) remained visible. | The controlled piece moved from pixel (51, 11) to pixel (51, 15). The change of the badge at pixel (25, 58) remained visible. | Proposé · orange |
