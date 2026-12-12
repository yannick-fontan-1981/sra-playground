# GRIL

### GRIL L1 A2 · geste 2 du niveau

Critère `catalogue.single.test_unique_catalogue_match` · preuves 1 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | Only card 1 from the left fits every visible part of the shape without extending into the measured empty background. | The leftmost red card at pixel (12, 54) is the unique match for the red shape at pixel (16, 17). The compatible placement of the leftmost red card at pixel (12, 54) covers all 117 visible red pixels. This placement does not cover the empty pixels. No other card fits the retained views. | The leftmost red card at pixel (12, 54) is the unique match for the red shape at pixel (16, 17). The compatible placement of the leftmost red card at pixel (12, 54) covers all 117 visible red pixels. This placement does not cover the empty pixels. No other card fits the retained views. | Proposé · orange |
| Check | Check whether the game accepts this card and advances or leaves another shape to identify. | Check whether the game marks the leftmost red card at pixel (12, 54) or SIC completes the level. Check whether the blue shape at pixel (50, 23) needs the comparison of the blue cards. | Check whether the game marks the leftmost red card at pixel (12, 54) or SIC completes the level. Check whether the blue shape at pixel (50, 23) needs the comparison of the blue cards. | Proposé · orange |
| Observed | SIC submitted the matching card. The game has yet to record level completion. | 63 pixels changed. | 63 pixels changed. 60 connected pixels changed between pixel (3, 49) and pixel (22, 60). 1 other region changed. | Réservé · orange |

### GRIL L2 A7 · geste 2 du niveau

Critère `catalogue.single.test_unique_catalogue_match` · preuves 6, 1, 3, 4, 5 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | Only card 2 from the left fits every visible part of the shape without extending into the measured empty background. | The second red card from the left at pixel (25, 54) is the unique match for the red shape at pixel (21, 14). The compatible placement of the second red card from the left at pixel (25, 54) covers all 107 visible red pixels. This placement does not cover the empty pixels. No other card fits the retained views. | The second red card from the left at pixel (25, 54) is the unique match for the red shape at pixel (21, 14). The compatible placement of the second red card from the left at pixel (25, 54) covers all 107 visible red pixels. This placement does not cover the empty pixels. No other card fits the retained views. | Proposé · orange |
| Check | Check whether the game accepts this card and advances or leaves another shape to identify. | Check whether the game marks the second red card from the left at pixel (25, 54) or SIC completes the level. Check whether the blue shape at pixel (34, 24) needs the comparison of the blue cards. | Check whether the game marks the second red card from the left at pixel (25, 54) or SIC completes the level. Check whether the blue shape at pixel (34, 24) needs the comparison of the blue cards. | Proposé · orange |
| Observed | SIC submitted the matching card. The game has yet to record level completion. | 53 pixels changed. | 53 pixels changed. 50 connected pixels changed between pixel (18, 49) and pixel (32, 60). 1 other region changed. | Réservé · orange |

### GRIL L3 A12 · geste 2 du niveau

Critère `catalogue.single.test_unique_catalogue_match` · preuves 11, 5, 6, 9, 10 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | Only card 4 from the left fits every visible part of the shape without extending into the measured empty background. | The rightmost red card at pixel (55, 54) is the unique match for the red shape at pixel (18, 14). The compatible placement of the rightmost red card at pixel (55, 54) covers all 77 visible red pixels. This placement does not cover the empty pixels. No other card fits the retained views. | The rightmost red card at pixel (55, 54) is the unique match for the red shape at pixel (18, 14). The compatible placement of the rightmost red card at pixel (55, 54) covers all 77 visible red pixels. This placement does not cover the empty pixels. No other card fits the retained views. | Proposé · orange |
| Check | Check whether the game accepts this card and advances or leaves another shape to identify. | Check whether the game marks the rightmost red card at pixel (55, 54) or SIC completes the level. Check whether the blue shape at pixel (25, 24) needs the comparison of the blue cards. Check whether the yellow shape at pixel (43, 14) needs the comparison of the yellow cards. | Check whether the game marks the rightmost red card at pixel (55, 54) or SIC completes the level. Check whether the blue shape at pixel (25, 24) needs the comparison of the blue cards. Check whether the yellow shape at pixel (43, 14) needs the comparison of the yellow cards. | Proposé · orange |
| Observed | SIC submitted the matching card. The game has yet to record level completion. | 53 pixels changed. | 53 pixels changed. 50 connected pixels changed between pixel (48, 49) and pixel (62, 60). 1 other region changed. | Réservé · orange |

### GRIL L3 A18 · geste 8 du niveau

Critère `catalogue.single.test_unique_catalogue_match` · preuves 17, 13, 14, 15, 16 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | Only card 2 from the left fits every visible part of the shape without extending into the measured empty background. | The second yellow card from the left at pixel (25, 54) is the unique match for the yellow shape at pixel (43, 14). The compatible placement of the second yellow card from the left at pixel (25, 54) covers all 78 visible yellow pixels. This placement does not cover the empty pixels. No other card fits the retained views. | The second yellow card from the left at pixel (25, 54) is the unique match for the yellow shape at pixel (43, 14). The compatible placement of the second yellow card from the left at pixel (25, 54) covers all 78 visible yellow pixels. This placement does not cover the empty pixels. No other card fits the retained views. | Proposé · orange |
| Check | Check whether the game accepts this card and advances or leaves another shape to identify. | Check whether the game marks the second yellow card from the left at pixel (25, 54) or SIC completes the level. | Check whether the game marks the second yellow card from the left at pixel (25, 54) or SIC completes the level. | Réservé · orange |
| Observed | The game advanced after SIC submitted card 2 from the left. The board at submission shows that card and the visible parts it matched. The game recorded another completed level. | SIC completed level 3. | SIC completed level 3. | Réservé · orange |

### GRIL L4 A20 · geste 2 du niveau

Critère `catalogue.single.test_unique_catalogue_match` · preuves 19, 11, 16, 17, 18 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | Only card 5 from the left fits every visible part of the shape without extending into the measured empty background. | The rightmost red card at pixel (56, 54) is the unique match for the red shape at pixel (12, 14). The compatible placement of the rightmost red card at pixel (56, 54) covers all 72 visible red pixels. This placement does not cover the empty pixels. No other card fits the retained views. | The rightmost red card at pixel (56, 54) is the unique match for the red shape at pixel (12, 14). The compatible placement of the rightmost red card at pixel (56, 54) covers all 72 visible red pixels. This placement does not cover the empty pixels. No other card fits the retained views. | Proposé · orange |
| Check | Check whether the game accepts this card and advances or leaves another shape to identify. | Check whether the game marks the rightmost red card at pixel (56, 54) or SIC completes the level. Check whether the blue shape at pixel (28, 24) needs the comparison of the blue cards. Check whether the yellow shape at pixel (43, 15) needs the comparison of the yellow cards. | Check whether the game marks the rightmost red card at pixel (56, 54) or SIC completes the level. Check whether the blue shape at pixel (28, 24) needs the comparison of the blue cards. Check whether the yellow shape at pixel (43, 15) needs the comparison of the yellow cards. | Proposé · orange |
| Observed | SIC submitted the matching card. The game has yet to record level completion. | 47 pixels changed. | 47 pixels changed. 44 connected pixels changed between pixel (51, 49) and pixel (62, 60). 1 other region changed. | Réservé · orange |

### GRIL L4 A26 · geste 8 du niveau

Critère `catalogue.single.test_unique_catalogue_match` · preuves 25, 21, 22, 23, 24 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | Only card 4 from the left fits every visible part of the shape without extending into the measured empty background. | The fourth yellow card from the left at pixel (44, 54) is the unique match for the yellow shape at pixel (41, 15). The compatible placement of the fourth yellow card from the left at pixel (44, 54) covers all 118 visible yellow pixels. This placement does not cover the empty pixels. No other card fits the retained views. | The fourth yellow card from the left at pixel (44, 54) is the unique match for the yellow shape at pixel (41, 15). The compatible placement of the fourth yellow card from the left at pixel (44, 54) covers all 118 visible yellow pixels. This placement does not cover the empty pixels. No other card fits the retained views. | Proposé · orange |
| Check | Check whether the game accepts this card and advances or leaves another shape to identify. | Check whether the game marks the fourth yellow card from the left at pixel (44, 54) or SIC completes the level. | Check whether the game marks the fourth yellow card from the left at pixel (44, 54) or SIC completes the level. | Réservé · orange |
| Observed | The game advanced after SIC submitted card 4 from the left. The board at submission shows that card and the visible parts it matched. The game recorded another completed level. | SIC completed level 4. | SIC completed level 4. | Réservé · orange |

### GRIL L5 A28 · geste 2 du niveau

Critère `catalogue.single.test_unique_catalogue_match` · preuves 27, 19, 24, 25, 26 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | Only card 2 from the left fits every visible part of the shape without extending into the measured empty background. | The second red card from the left at pixel (20, 54) is the unique match for the red shape at pixel (13, 13). The compatible placement of the second red card from the left at pixel (20, 54) covers all 108 visible red pixels. This placement does not cover the empty pixels. No other card fits the retained views. | The second red card from the left at pixel (20, 54) is the unique match for the red shape at pixel (13, 13). The compatible placement of the second red card from the left at pixel (20, 54) covers all 108 visible red pixels. This placement does not cover the empty pixels. No other card fits the retained views. | Proposé · orange |
| Check | Check whether the game accepts this card and advances or leaves another shape to identify. | Check whether the game marks the second red card from the left at pixel (20, 54) or SIC completes the level. Check whether the blue shape at pixel (35, 25) needs the comparison of the blue cards. Check whether the yellow shape at pixel (31, 13) needs the comparison of the yellow cards. Check whether the purple shape at pixel (41, 24) needs the comparison of the purple cards. | Check whether the game marks the second red card from the left at pixel (20, 54) or SIC completes the level. Check whether the blue shape at pixel (35, 25) needs the comparison of the blue cards. Check whether the yellow shape at pixel (31, 13) needs the comparison of the yellow cards. Check whether the purple shape at pixel (41, 24) needs the comparison of the purple cards. | Proposé · orange |
| Observed | SIC submitted the matching card. The game has yet to record level completion. | 47 pixels changed. | 47 pixels changed. 44 connected pixels changed between pixel (15, 49) and pixel (26, 60). 1 other region changed. | Réservé · orange |

### GRIL L5 A29 · geste 3 du niveau

Critère `catalogue.single.change_catalogue_subject` · preuves 28, 24, 25, 26, 27 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | The previous shape’s card has been submitted. This selector opens the first unsubmitted shape’s catalogue for comparison. | SIC recorded the submission of the red card. The blue shape at pixel (35, 25) needs the comparison of the blue cards. The order of the controls ranks the blue control at pixel (27, 5) first among 3 remaining controls. Click at pixel (27, 5) can open the blue cards. | SIC recorded the submission of the red card. The blue shape at pixel (35, 25) needs the comparison of the blue cards. The order of the controls ranks the blue control at pixel (27, 5) first among 3 remaining controls. Click at pixel (27, 5) can open the blue cards. | Réservé · orange |
| Check | The selector should switch the displayed cards to that shape’s color. | Check whether the blue button at pixel (27, 5) shows the blue cards while the visible shapes stay in place. | Check whether the blue button at pixel (27, 5) shows the blue cards while the visible shapes stay in place. | Proposé · orange |
| Observed | The intended shape’s catalogue is now visible and can be compared with that shape. | The white outline moved from the red button to the blue button at pixel (27, 5). All 5 lower cards became blue. The central field stayed unchanged. | The white outline moved from the red button to the blue button at pixel (27, 5). All 5 lower cards became blue. The central field stayed unchanged. | Proposé · orange |

### GRIL L5 A32 · geste 6 du niveau

Critère `catalogue.single.change_catalogue_subject` · preuves 31, 27, 28, 29, 30 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | The previous shape’s card has been submitted. This selector opens the first unsubmitted shape’s catalogue for comparison. | SIC recorded the submission of the blue card. The yellow shape at pixel (31, 13) needs the comparison of the yellow cards. The order of the controls ranks the yellow control at pixel (37, 5) first among 2 remaining controls. Click at pixel (37, 5) can open the yellow cards. | SIC recorded the submission of the blue card. The yellow shape at pixel (31, 13) needs the comparison of the yellow cards. The order of the controls ranks the yellow control at pixel (37, 5) first among 2 remaining controls. Click at pixel (37, 5) can open the yellow cards. | Réservé · orange |
| Check | The selector should switch the displayed cards to that shape’s color. | Check whether the yellow button at pixel (37, 5) shows the yellow cards while the visible shapes stay in place. | Check whether the yellow button at pixel (37, 5) shows the yellow cards while the visible shapes stay in place. | Proposé · orange |
| Observed | The intended shape’s catalogue is now visible and can be compared with that shape. | The white outline moved from the blue button to the yellow button at pixel (37, 5). All 5 lower cards became yellow. The central field stayed unchanged. | The white outline moved from the blue button to the yellow button at pixel (37, 5). All 5 lower cards became yellow. The central field stayed unchanged. | Proposé · orange |

### GRIL L5 A34 · geste 8 du niveau

Critère `catalogue.single.test_unique_catalogue_match` · preuves 33, 29, 30, 31, 32 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | Only card 1 from the left fits every visible part of the shape without extending into the measured empty background. | The leftmost yellow card at pixel (8, 54) is the unique match for the yellow shape at pixel (29, 13). The compatible placement of the leftmost yellow card at pixel (8, 54) covers all 87 visible yellow pixels. This placement does not cover the empty pixels. No other card fits the retained views. | The leftmost yellow card at pixel (8, 54) is the unique match for the yellow shape at pixel (29, 13). The compatible placement of the leftmost yellow card at pixel (8, 54) covers all 87 visible yellow pixels. This placement does not cover the empty pixels. No other card fits the retained views. | Proposé · orange |
| Check | Check whether the game accepts this card and advances or leaves another shape to identify. | Check whether the game marks the leftmost yellow card at pixel (8, 54) or SIC completes the level. Check whether the purple shape at pixel (41, 24) needs the comparison of the purple cards. | Check whether the game marks the leftmost yellow card at pixel (8, 54) or SIC completes the level. Check whether the purple shape at pixel (41, 24) needs the comparison of the purple cards. | Proposé · orange |
| Observed | SIC submitted the matching card. The game has yet to record level completion. | 47 pixels changed. | 47 pixels changed. 44 connected pixels changed between pixel (3, 49) and pixel (14, 60). 1 other region changed. | Réservé · orange |

### GRIL L5 A35 · geste 9 du niveau

Critère `catalogue.single.change_catalogue_subject` · preuves 34, 30, 31, 32, 33 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | The previous shape’s card has been submitted. This selector opens the first unsubmitted shape’s catalogue for comparison. | SIC recorded the submission of the yellow card. The purple shape at pixel (41, 24) needs the comparison of the purple cards. The order of the controls ranks the purple control at pixel (47, 5) first among 1 remaining control. Click at pixel (47, 5) can open the purple cards. | SIC recorded the submission of the yellow card. The purple shape at pixel (41, 24) needs the comparison of the purple cards. The order of the controls ranks the purple control at pixel (47, 5) first among 1 remaining control. Click at pixel (47, 5) can open the purple cards. | Réservé · orange |
| Check | The selector should switch the displayed cards to that shape’s color. | Check whether the purple button at pixel (47, 5) shows the purple cards while the visible shapes stay in place. | Check whether the purple button at pixel (47, 5) shows the purple cards while the visible shapes stay in place. | Proposé · orange |
| Observed | The intended shape’s catalogue is now visible and can be compared with that shape. | The white outline moved from the yellow button to the purple button at pixel (47, 5). All 5 lower cards became purple. The central field stayed unchanged. | The white outline moved from the yellow button to the purple button at pixel (47, 5). All 5 lower cards became purple. The central field stayed unchanged. | Proposé · orange |

### GRIL L5 A37 · geste 11 du niveau

Critère `catalogue.single.seek_distinguishing_view` · preuves 36, 32, 33, 34, 35 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 cards still fit the visible parts and measured background. This direction produced a comparable view earlier. Changing the view could expose empty space that rules out a card. | 2 cards fit the retained views. Left changed the view in an earlier test. Left may move the purple shape at pixel (41, 24) to expose the empty space for the comparison of the purple cards. The empty pixels may exclude a card. | 2 cards fit the retained views. Left changed the view in an earlier test. Left may move the purple shape at pixel (41, 24) to expose the empty space for the comparison of the purple cards. The empty pixels may exclude a card. | Proposé · orange |
| Check | Look for the same catalogue and newly exposed background. Compare which cards still fit. | Check whether the purple shape at pixel (41, 24) moves while the purple cards stay unchanged. Check whether Left exposes the empty space. Compare the purple cards against the returned view. | Check whether the purple shape at pixel (41, 24) moves while the purple cards stay unchanged. Check whether Left exposes the empty space. Compare the purple cards against the returned view. | Proposé · orange |
| Observed | The view was compared with the measured background. 2 cards still fit. | The visible purple shape and the measured background excluded no cards. 2 purple cards fit the new view. The third purple card from the left at pixel (32, 54) and the fourth purple card from the left at pixel (44, 54) remain possible matches. | The visible purple shape and the measured background excluded no cards. 2 purple cards fit the new view. The third purple card from the left at pixel (32, 54) and the fourth purple card from the left at pixel (44, 54) remain possible matches. | Proposé · orange |

### GRIL L5 A39 · geste 13 du niveau

Critère `catalogue.single.test_unique_catalogue_match` · preuves 38, 34, 35, 36, 37 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | Only card 3 from the left fits every visible part of the shape without extending into the measured empty background. | The third purple card from the left at pixel (32, 54) is the unique match for the purple shape at pixel (35, 24). The compatible placement of the third purple card from the left at pixel (32, 54) covers all 96 visible purple pixels. This placement does not cover the empty pixels. No other card fits the retained views. | The third purple card from the left at pixel (32, 54) is the unique match for the purple shape at pixel (35, 24). The compatible placement of the third purple card from the left at pixel (32, 54) covers all 96 visible purple pixels. This placement does not cover the empty pixels. No other card fits the retained views. | Proposé · orange |
| Check | Check whether the game accepts this card and advances or leaves another shape to identify. | Check whether the game marks the third purple card from the left at pixel (32, 54) or SIC completes the level. | Check whether the game marks the third purple card from the left at pixel (32, 54) or SIC completes the level. | Réservé · orange |
| Observed | The game advanced after SIC submitted card 3 from the left. The board at submission shows that card and the visible parts it matched. The game recorded another completed level. | SIC completed level 5. | SIC completed level 5. | Réservé · orange |

### GRIL L6 A40 · geste 1 du niveau

Critère `prepared.recheck_witnessed_preview` · preuves 39, 28, 29 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | The same kind of marker predicted an arrival in an earlier level. This marker points to column 22, row 5. Click at row 5, column 22 produced the earlier arrival and can test whether the marker still works here. | The earlier click at pixel (27, 5) moved the white outline onto the blue button. SIC tests the same rule with the blue button at pixel (22, 5). | The earlier click at pixel (27, 5) moved the white outline onto the blue button. SIC tests the same rule with the blue button at pixel (22, 5). | Proposé · orange |
| Check | Check whether the piece at column 12, row 5 covers column 22, row 5 while the matching pieces stay in place. | Check whether the white outline moves from the red button at pixel (12, 5) to the blue button at pixel (22, 5) while the central field stays unchanged. | Check whether the white outline moves from the red button at pixel (12, 5) to the blue button at pixel (22, 5) while the central field stays unchanged. | Proposé · orange |
| Observed | The predicted piece moved and covered the indicated position at column 22, row 5. The matching pieces kept their positions. | The white outline moved from the red button to the blue button at pixel (22, 5). All 6 lower cards became blue. The central field stayed unchanged. | The white outline moved from the red button to the blue button at pixel (22, 5). All 6 lower cards became blue. The central field stayed unchanged. | Proposé · orange |

### GRIL L6 A41 · geste 2 du niveau

Critère `prepared.recheck_witnessed_preview` · preuves 40, 31, 32 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | The same kind of marker predicted an arrival in an earlier level. This marker points to column 32, row 5. Click at row 5, column 32 produced the earlier arrival and can test whether the marker still works here. | The earlier click at pixel (37, 5) moved the white outline onto the yellow button. SIC tests the same rule with the yellow button at pixel (32, 5). | The earlier click at pixel (37, 5) moved the white outline onto the yellow button. SIC tests the same rule with the yellow button at pixel (32, 5). | Proposé · orange |
| Check | Check whether the piece at column 22, row 5 covers column 32, row 5 while the matching pieces stay in place. | Check whether the white outline moves from the blue button at pixel (22, 5) to the yellow button at pixel (32, 5) while the central field stays unchanged. | Check whether the white outline moves from the blue button at pixel (22, 5) to the yellow button at pixel (32, 5) while the central field stays unchanged. | Proposé · orange |
| Observed | The predicted piece moved and covered the indicated position at column 32, row 5. The matching pieces kept their positions. | The white outline moved from the blue button to the yellow button at pixel (32, 5). All 6 lower cards became yellow. The central field stayed unchanged. | The white outline moved from the blue button to the yellow button at pixel (32, 5). All 6 lower cards became yellow. The central field stayed unchanged. | Proposé · orange |

### GRIL L6 A42 · geste 3 du niveau

Critère `prepared.recheck_witnessed_preview` · preuves 41, 34, 35 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | The same kind of marker predicted an arrival in an earlier level. This marker points to column 42, row 5. Click at row 5, column 42 produced the earlier arrival and can test whether the marker still works here. | The earlier click at pixel (47, 5) moved the white outline onto the purple button. SIC tests the same rule with the purple button at pixel (42, 5). | The earlier click at pixel (47, 5) moved the white outline onto the purple button. SIC tests the same rule with the purple button at pixel (42, 5). | Proposé · orange |
| Check | Check whether the piece at column 32, row 5 covers column 42, row 5 while the matching pieces stay in place. | Check whether the white outline moves from the yellow button at pixel (32, 5) to the purple button at pixel (42, 5) while the central field stays unchanged. | Check whether the white outline moves from the yellow button at pixel (32, 5) to the purple button at pixel (42, 5) while the central field stays unchanged. | Proposé · orange |
| Observed | The predicted piece moved and covered the indicated position at column 42, row 5. The matching pieces kept their positions. | The white outline moved from the yellow button to the purple button at pixel (42, 5). All 6 lower cards became purple. The central field stayed unchanged. | The white outline moved from the yellow button to the purple button at pixel (42, 5). All 6 lower cards became purple. The central field stayed unchanged. | Proposé · orange |

### GRIL L6 A43 · geste 4 du niveau

Critère `catalogue.joint.read_unseen_cards` · preuves 42 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | SIC needs to see this shape’s cards before it can compare the possible arrangements of the overlapping shapes. | SIC did not compare the red cards. The red button at pixel (12, 5) can open the red cards to compare the possible arrangements of the visible shapes. | SIC did not compare the red cards. The red button at pixel (12, 5) can open the red cards to compare the possible arrangements of the visible shapes. | Proposé · orange |
| Check | The visible field should stay fixed while this shape’s catalogue opens. | Check whether the red button at pixel (12, 5) shows the red cards while the visible shapes stay in place. | Check whether the red button at pixel (12, 5) shows the red cards while the visible shapes stay in place. | Proposé · orange |
| Observed | The intended catalogue opened while the visible field stayed fixed. | The white outline moved from the purple button to the red button at pixel (12, 5). All 6 lower cards became red. The central field stayed unchanged. | The white outline moved from the purple button to the red button at pixel (12, 5). All 6 lower cards became red. The central field stayed unchanged. | Proposé · orange |

### GRIL L6 A47 · geste 8 du niveau

Critère `catalogue.joint.test_projected_shift` · preuves 46, 43, 44, 45 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | SIC compares the likely information gained per command. A move to the right is projected to rule out 9 possible arrangements across 3 shapes after one shift. | Right tests the next shift of the cyan shape at pixel (28, 18). The projected view of the red shape at pixel (15, 13), the blue shape at pixel (23, 25), and the cyan shape at pixel (28, 18) may exclude 9 arrangements after 1 shift. SIC compares the projected reduction with the cost of 1 command. The projected view uses 2 pixels for 1 shift. The size of the shift remains unconfirmed. | Right tests the next shift of the cyan shape at pixel (28, 18). The projected view of the red shape at pixel (15, 13), the blue shape at pixel (23, 25), and the cyan shape at pixel (28, 18) may exclude 9 arrangements after 1 shift. SIC compares the projected reduction with the cost of 1 command. The projected view uses 2 pixels for 1 shift. The size of the shift remains unconfirmed. | Réservé · orange |
| Check | Check the shift and compare the newly visible parts against the remaining arrangements. | Check whether the cyan shape at pixel (28, 18) moves toward the rightmost edge of the field while the other shapes stay in place. Check whether the cyan cards stay unchanged. Measure the displacement of the cyan shape at pixel (28, 18). Compare the exposed pixels against the remaining arrangements. | Check whether the cyan shape at pixel (28, 18) moves toward the rightmost edge of the field while the other shapes stay in place. Check whether the cyan cards stay unchanged. Measure the displacement of the cyan shape at pixel (28, 18). Compare the exposed pixels against the remaining arrangements. | Proposé · orange |
| Observed | The shift ruled out 9 possible arrangements across 3 shapes. | The selected cyan shape at pixel (28, 18) moved 2 pixels toward the rightmost edge of the field. The other shapes stayed in place. The shift excluded 9 possible arrangements for 3 shapes. The new view excluded 3 red cards, 1 blue card, and 5 cyan cards. 3 red cards, 5 blue cards, and 1 cyan card fit the new view. | The selected cyan shape at pixel (28, 18) moved 2 pixels toward the rightmost edge of the field. The other shapes stayed in place. The shift excluded 9 possible arrangements for 3 shapes. The new view excluded 3 red cards, 1 blue card, and 5 cyan cards. 3 red cards, 5 blue cards, and 1 cyan card fit the new view. The fifth cyan card from the left at pixel (47, 54) is the unique match. | Proposé · orange |

### GRIL L6 A57 · geste 18 du niveau

Critère `catalogue.joint.test_projected_shift` · preuves 56, 50, 51, 52, 53, 54, 55 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | SIC compares the likely information gained per command. A move to the left is projected to rule out 2 possible arrangements across 2 shapes after 2 shifts. | Left tests the next shift of the cyan shape at pixel (30, 18). The projected view of the blue shape at pixel (18, 25) and the yellow shape at pixel (38, 13) may exclude 2 arrangements after 2 shifts. SIC compares the projected reduction with the cost of 2 commands. The projected view requires 2 shifts. This command tests 1 shift. | Left tests the next shift of the cyan shape at pixel (30, 18). The projected view of the blue shape at pixel (18, 25) and the yellow shape at pixel (38, 13) may exclude 2 arrangements after 2 shifts. SIC compares the projected reduction with the cost of 2 commands. The projected view requires 2 shifts. This command tests 1 shift. | Proposé · orange |
| Check | Check the first shift. The proposed view needs further shifts. | Check whether the cyan shape at pixel (30, 18) moves 2 pixels toward the leftmost edge of the field while the other shapes stay in place. Check whether the cyan cards stay unchanged. The projected view requires 2 shifts. This command tests 1 shift. Compare the exposed pixels against the remaining arrangements. | Check whether the cyan shape at pixel (30, 18) moves 2 pixels toward the leftmost edge of the field while the other shapes stay in place. Check whether the cyan cards stay unchanged. The projected view requires 2 shifts. This command tests 1 shift. Compare the exposed pixels against the remaining arrangements. | Proposé · orange |
| Observed | The immediate shift was confirmed. All previous arrangements still fit. The projected distinction remains open. | The selected cyan shape at pixel (30, 18) moved 2 pixels toward the leftmost edge of the field. The other shapes stayed in place. All arrangements fit the new view. The projected view requires 1 additional shift. | The selected cyan shape at pixel (30, 18) moved 2 pixels toward the leftmost edge of the field. The other shapes stayed in place. All arrangements fit the new view. The projected view requires 1 additional shift. | Proposé · orange |

### GRIL L6 A58 · geste 19 du niveau

Critère `catalogue.joint.test_projected_shift` · preuves 57, 51, 52, 53, 54, 55, 56 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | SIC compares the likely information gained per command. A move to the left is projected to rule out 2 possible arrangements across 2 shapes after one shift. | Left tests the next shift of the cyan shape at pixel (28, 18). The projected view of the blue shape at pixel (18, 25) and the yellow shape at pixel (38, 13) may exclude 2 arrangements after 1 shift. SIC compares the projected reduction with the cost of 1 command. | Left tests the next shift of the cyan shape at pixel (28, 18). The projected view of the blue shape at pixel (18, 25) and the yellow shape at pixel (38, 13) may exclude 2 arrangements after 1 shift. SIC compares the projected reduction with the cost of 1 command. | Proposé · orange |
| Check | Check the shift and compare the newly visible parts against the remaining arrangements. | Check whether the cyan shape at pixel (28, 18) moves 2 pixels toward the leftmost edge of the field while the other shapes stay in place. Check whether the cyan cards stay unchanged. Compare the exposed pixels against the remaining arrangements. | Check whether the cyan shape at pixel (28, 18) moves 2 pixels toward the leftmost edge of the field while the other shapes stay in place. Check whether the cyan cards stay unchanged. Compare the exposed pixels against the remaining arrangements. | Proposé · orange |
| Observed | The shift ruled out 2 possible arrangements across 2 shapes. | The selected cyan shape at pixel (28, 18) moved 2 pixels toward the leftmost edge of the field. The other shapes stayed in place. The shift excluded 2 possible arrangements for 2 shapes. The new view excluded 1 blue card and 1 yellow card. 2 blue cards and 2 yellow cards fit the new view. | The selected cyan shape at pixel (28, 18) moved 2 pixels toward the leftmost edge of the field. The other shapes stayed in place. The shift excluded 2 possible arrangements for 2 shapes. The new view excluded 1 blue card and 1 yellow card. 2 blue cards and 2 yellow cards fit the new view. | Proposé · orange |

### GRIL L6 A60 · geste 21 du niveau

Critère `catalogue.joint.test_projected_shift` · preuves 59, 53, 54, 55, 56, 57, 58 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | SIC compares the likely information gained per command. A move to the right is projected to rule out 1 possible arrangement across one shape after 2 shifts. | Right tests the next shift of the yellow shape at pixel (38, 13). The projected view of the yellow shape at pixel (38, 13) may exclude 1 arrangement after 2 shifts. SIC compares the projected reduction with the cost of 2 commands. The projected view requires 2 shifts. This command tests 1 shift. | Right tests the next shift of the yellow shape at pixel (38, 13). The projected view of the yellow shape at pixel (38, 13) may exclude 1 arrangement after 2 shifts. SIC compares the projected reduction with the cost of 2 commands. The projected view requires 2 shifts. This command tests 1 shift. | Proposé · orange |
| Check | Check the first shift. The proposed view needs further shifts. | Check whether the yellow shape at pixel (38, 13) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the yellow cards stay unchanged. The projected view requires 2 shifts. This command tests 1 shift. Compare the exposed pixels against the remaining arrangements. | Check whether the yellow shape at pixel (38, 13) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the yellow cards stay unchanged. The projected view requires 2 shifts. This command tests 1 shift. Compare the exposed pixels against the remaining arrangements. | Proposé · orange |
| Observed | The immediate shift was confirmed. All previous arrangements still fit. The projected distinction remains open. | The selected yellow shape at pixel (38, 13) moved 2 pixels toward the rightmost edge of the field. The other shapes stayed in place. All arrangements fit the new view. The projected view requires 1 additional shift. | The selected yellow shape at pixel (38, 13) moved 2 pixels toward the rightmost edge of the field. The other shapes stayed in place. All arrangements fit the new view. The projected view requires 1 additional shift. | Proposé · orange |

### GRIL L6 A61 · geste 22 du niveau

Critère `catalogue.joint.test_projected_shift` · preuves 60, 54, 55, 56, 57, 58, 59 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | SIC compares the likely information gained per command. A move to the right is projected to rule out 1 possible arrangement across one shape after one shift. | Right tests the next shift of the yellow shape at pixel (38, 13). The projected view of the yellow shape at pixel (38, 13) may exclude 1 arrangement after 1 shift. SIC compares the projected reduction with the cost of 1 command. | Right tests the next shift of the yellow shape at pixel (38, 13). The projected view of the yellow shape at pixel (38, 13) may exclude 1 arrangement after 1 shift. SIC compares the projected reduction with the cost of 1 command. | Proposé · orange |
| Check | Check the shift and compare the newly visible parts against the remaining arrangements. | Check whether the yellow shape at pixel (38, 13) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the yellow cards stay unchanged. Compare the exposed pixels against the remaining arrangements. | Check whether the yellow shape at pixel (38, 13) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the yellow cards stay unchanged. Compare the exposed pixels against the remaining arrangements. | Proposé · orange |
| Observed | The shift ruled out 1 possible arrangement across 1 shape. | The selected yellow shape at pixel (38, 13) moved 2 pixels toward the rightmost edge of the field. The other shapes stayed in place. The new view excluded 1 yellow card. | The selected yellow shape at pixel (38, 13) moved 2 pixels toward the rightmost edge of the field. The other shapes stayed in place. The new view excluded 1 yellow card. The sixth yellow card from the left at pixel (57, 54) is the unique match. | Proposé · orange |

### GRIL L6 A63 · geste 24 du niveau

Critère `catalogue.joint.test_projected_shift` · preuves 62, 56, 57, 58, 59, 60, 61 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | SIC compares the likely information gained per command. A move to the right is projected to rule out 1 possible arrangement across one shape after 3 shifts. | Right tests the next shift of the blue shape at pixel (18, 25). The projected view of the blue shape at pixel (18, 25) may exclude 1 arrangement after 3 shifts. SIC compares the projected reduction with the cost of 3 commands. The projected view requires 3 shifts. This command tests 1 shift. | Right tests the next shift of the blue shape at pixel (18, 25). The projected view of the blue shape at pixel (18, 25) may exclude 1 arrangement after 3 shifts. SIC compares the projected reduction with the cost of 3 commands. The projected view requires 3 shifts. This command tests 1 shift. | Proposé · orange |
| Check | Check the first shift. The proposed view needs further shifts. | Check whether the blue shape at pixel (18, 25) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the blue cards stay unchanged. The projected view requires 3 shifts. This command tests 1 shift. Compare the exposed pixels against the remaining arrangements. | Check whether the blue shape at pixel (18, 25) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the blue cards stay unchanged. The projected view requires 3 shifts. This command tests 1 shift. Compare the exposed pixels against the remaining arrangements. | Proposé · orange |
| Observed | The immediate shift was confirmed. All previous arrangements still fit. The projected distinction remains open. | The selected blue shape at pixel (18, 25) moved 2 pixels toward the rightmost edge of the field. The other shapes stayed in place. All arrangements fit the new view. The projected view requires 2 additional shifts. | The selected blue shape at pixel (18, 25) moved 2 pixels toward the rightmost edge of the field. The other shapes stayed in place. All arrangements fit the new view. The projected view requires 2 additional shifts. | Proposé · orange |

### GRIL L6 A64 · geste 25 du niveau

Critère `catalogue.joint.test_projected_shift` · preuves 63, 57, 58, 59, 60, 61, 62 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | SIC compares the likely information gained per command. A move to the right is projected to rule out 1 possible arrangement across one shape after 2 shifts. | Right tests the next shift of the blue shape at pixel (23, 30). The projected view of the blue shape at pixel (23, 30) may exclude 1 arrangement after 2 shifts. SIC compares the projected reduction with the cost of 2 commands. The projected view requires 2 shifts. This command tests 1 shift. | Right tests the next shift of the blue shape at pixel (23, 30). The projected view of the blue shape at pixel (23, 30) may exclude 1 arrangement after 2 shifts. SIC compares the projected reduction with the cost of 2 commands. The projected view requires 2 shifts. This command tests 1 shift. | Proposé · orange |
| Check | Check the first shift. The proposed view needs further shifts. | Check whether the blue shape at pixel (23, 30) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the blue cards stay unchanged. The projected view requires 2 shifts. This command tests 1 shift. Compare the exposed pixels against the remaining arrangements. | Check whether the blue shape at pixel (23, 30) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the blue cards stay unchanged. The projected view requires 2 shifts. This command tests 1 shift. Compare the exposed pixels against the remaining arrangements. | Proposé · orange |
| Observed | The immediate shift was confirmed. All previous arrangements still fit. The projected distinction remains open. | The selected blue shape at pixel (23, 30) moved 2 pixels toward the rightmost edge of the field. The other shapes stayed in place. All arrangements fit the new view. The projected view requires 1 additional shift. | The selected blue shape at pixel (23, 30) moved 2 pixels toward the rightmost edge of the field. The other shapes stayed in place. All arrangements fit the new view. The projected view requires 1 additional shift. | Proposé · orange |

### GRIL L6 A65 · geste 26 du niveau

Critère `catalogue.joint.test_projected_shift` · preuves 64, 58, 59, 60, 61, 62, 63 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | SIC compares the likely information gained per command. A move to the right is projected to rule out 1 possible arrangement across one shape after one shift. | Right tests the next shift of the blue shape at pixel (37, 25). The projected view of the blue shape at pixel (37, 25) may exclude 1 arrangement after 1 shift. SIC compares the projected reduction with the cost of 1 command. | Right tests the next shift of the blue shape at pixel (37, 25). The projected view of the blue shape at pixel (37, 25) may exclude 1 arrangement after 1 shift. SIC compares the projected reduction with the cost of 1 command. | Proposé · orange |
| Check | Check the shift and compare the newly visible parts against the remaining arrangements. | Check whether the blue shape at pixel (37, 25) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the blue cards stay unchanged. Compare the exposed pixels against the remaining arrangements. | Check whether the blue shape at pixel (37, 25) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the blue cards stay unchanged. Compare the exposed pixels against the remaining arrangements. | Proposé · orange |
| Observed | The shift ruled out 1 possible arrangement across 1 shape. | The selected blue shape at pixel (37, 25) moved 2 pixels toward the rightmost edge of the field. The other shapes stayed in place. The new view excluded 1 blue card. | The selected blue shape at pixel (37, 25) moved 2 pixels toward the rightmost edge of the field. The other shapes stayed in place. The new view excluded 1 blue card. The first blue card from the left at pixel (7, 54) is the unique match. | Proposé · orange |

### GRIL L6 A72 · geste 33 du niveau

Critère `catalogue.joint.submit_unique_card` · preuves 71, 65, 66, 67, 68, 69, 70, 60, 61 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | Only card 6 from the left remains for this shape after comparing the collected views. | The earlier comparison excluded the fifth yellow card from the left. The sixth yellow card from the left at pixel (57, 54) remains the unique match for the yellow shape at pixel (42, 13). | The earlier comparison excluded the fifth yellow card from the left. The sixth yellow card from the left at pixel (57, 54) remains the unique match for the yellow shape at pixel (42, 13). | Proposé · orange |
| Check | Look for a confirmation mark on the card or official level progress. | Check whether the game marks the rightmost yellow card at pixel (57, 54) or SIC completes the level. Check whether the cyan shape at pixel (27, 18) needs the comparison of the cyan cards. | Check whether the game marks the rightmost yellow card at pixel (57, 54) or SIC completes the level. Check whether the cyan shape at pixel (27, 18) needs the comparison of the cyan cards. | Proposé · orange |
| Observed | The returned catalogue marked the submitted card. | The game marked the rightmost yellow card at pixel (57, 54). | The game marked the rightmost yellow card at pixel (57, 54). | Proposé · orange |

### GRIL L6 A74 · geste 35 du niveau

Critère `catalogue.joint.submit_unique_card` · preuves 73, 67, 68, 69, 70, 71, 72, 46, 47 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933254)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | Only card 5 from the left remains for this shape after comparing the collected views. | The earlier comparison excluded 5 other cards. The fifth cyan card from the left at pixel (47, 54) remains the unique match for the cyan shape at pixel (27, 18). | The earlier comparison excluded 5 other cards. The fifth cyan card from the left at pixel (47, 54) remains the unique match for the cyan shape at pixel (27, 18). | Proposé · orange |
| Check | Look for a confirmation mark on the card or official level progress. | Check whether the game marks the fifth cyan card from the left at pixel (47, 54) or SIC completes the level. | Check whether the game marks the fifth cyan card from the left at pixel (47, 54) or SIC completes the level. | Proposé · orange |
| Observed | The game advanced after the final submission. The board at submission shows card 5 from the left and the visible parts used to identify it. The game recorded another completed level. | SIC selected the fifth cyan card from the left at pixel (47, 54). The selected card matched the visible cyan pixels at pixel (27, 18) and pixel (37, 33). SIC completed level 6. | SIC selected the fifth cyan card from the left at pixel (47, 54). The selected card matched the visible cyan pixels at pixel (27, 18) and pixel (37, 33). SIC completed level 6. | Proposé · orange |
