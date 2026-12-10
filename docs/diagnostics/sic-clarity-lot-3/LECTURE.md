# Neuf enchaînements à relire dans l’ordre

Ces extraits comparent le texte anglais de deux versions pour un même geste. Le lecteur peut partir de la question, suivre les gestes et constater ce qui justifie la suite. Les phrases sont reprises telles quelles des chronologies. Une proposition attend la validation commune. Un champ maintenu en orange garde son texte hérité.

Les valeurs publiques sont comptées à partir de 1. Un couple de pixels indique la colonne puis la ligne. Une case écrite en anglais avec « row » et « column » nomme la ligne en premier. Les numéros d’image repartent de 1 à chaque commande.

## WEAV · Pourquoi repartir si les neuf couleurs sont déjà justes ?

À la fin du geste 16, regarder la dernière case de la ligne verte, puis le compteur de progression de la première colonne. Le jeu a-t-il validé le niveau ?

| Geste et champ | Hérité | Composé | Décision de lecture |
| --- | --- | --- | --- |
| L1 A16 · Observed | The advance of row 3 reached row 3, column 3. Its visible color matches the reference. | The green row reached row 3, column 3. All 9 centers matched the reference, but the level remained open. | Proposé |
| L1 A17 · Why | The next unfinished line is column 1. Select it because its next square at row 2, column 1 still needs a contribution. | All 9 centers match the reference colors, but the level remains open. The unfinished column has 2 remaining squares. The next square is at row 2, column 1. Use the cyan control at pixel (21, 16) to select this column. | Proposé |
| L1 A17 · Check | Use the next direction to verify that column 1 responds. | Check whether the next direction advances the cyan column to row 2, column 1. | Proposé |
| L1 A17 · Observed | The appearance at row 2, column 1 changed after the click. The next direction will test whether the selected line advances. | The center at row 2, column 1 changed from cyan to white. Check whether the next direction advances the cyan column. | Proposé |
| L1 A18 · Observed | The advance of column 1 reached row 2, column 1. Its visible color matches the reference. | The cyan column reached row 2, column 1. Cyan matched the reference. | Proposé |
| L1 A27 · Observed | The finished grid shows all 9 square centers matching the corresponding reference colors in the same animation frame. The game recorded another completed level. | The crossing at row 3, column 3 showed green from the row. All 9 centers matched the reference in frame 1. SIC completed level 1. | Proposé |

À A17 le clic modifie une couleur. Il faut encore une commande de direction pour vérifier la ligne active. Les séquences A19–20 et A23–24 renouvellent le test pour les deux autres colonnes. La validation à A27 permet de clore le niveau. Elle ne suffit pas à établir que toute grille serait régie par cette même condition.

[Verdicts et empreintes](series-08-WEAV-review.json) · [Chronologie](series-08-WEAV-timeline.json.gz) · [Exécution 6b8cfd8d](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48601499493)

## TN36 · Quand le trajet direct devient-il insuffisant ?

À A50 et A98, suivre le bord bleu des boutons. À partir de A103, suivre la pièce sur le plateau et dater le premier obstacle.

| Geste et champ | Hérité | Composé | Décision de lecture |
| --- | --- | --- | --- |
| L5 A50 · Observed | The predicted piece moved and covered the indicated position at column 26, row 59. The matching pieces kept their positions. | The blue selection outline moved from pixel (6, 59) to pixel (26, 59). The symbols of both buttons stayed in place. | Proposé |
| L5 A67 · Check | Setting 3 from the top turns on in instruction 6. The other settings and the piece stay in place. | Count 3 settings from the top at step 6. Check that the next switch at row 40, column 60 becomes active while the other settings and the piece stay unchanged. | Proposé |
| L7 A98 · Observed | The predicted piece moved and covered the indicated position at column 16, row 59. The matching pieces kept their positions. | The blue selection outline moved from pixel (6, 59) to pixel (16, 59). The symbols of both buttons stayed in place. | Proposé |
| L7 A103 · Observed | The piece stayed in place through each highlighted stage. | The piece at row 30, column 43 stayed in place through all 6 highlighted steps. SIC can use the pattern with no active settings as a pause. | Proposé |
| L7 A114 · Observed | The change in animation frame 1 was temporary. A patch of 69 connected pixels changed from one color to another between row 55, column 54 and row 63, column 62. SIC measured these instruction effects in order: move 1 cell up, then move 1 cell up. | The piece reached row 22, column 43 after 2 upward moves. A band covered the predicted landing at row 18, column 43 from step 3 through step 6. The piece returned to row 30, column 43. | Proposé |
| L7 A115 · Why | Instruction 1 needs setting 2 on to move 1 cell right on the route to the marked continuation tile. The first difference is at row 37, column 35. This setting is off. The route also avoids the cells blocked at the measured stages. | The band covered 4 cells from step 3 through step 6. The new route avoids the band. The plan requires 3 runs to reach the target at row 10, column 43. Step 1 requires a rightward move to reach the marked tile at row 26, column 55. Switch 2 must be active at step 1. Activate the switch at row 37, column 35 to prepare this instruction. | Proposé |
| L7 A124 · Observed | The program left the piece on the marked tile, which is now the next starting position. | The piece stayed on the marked tile at row 26, column 55 while the program stayed unchanged. The next run can begin at row 26, column 55. | Proposé |
| L7 A125 · Why | Instruction 1 needs settings 1 and 6 on to move 1 cell up on the route to the marked continuation tile. The first difference is at row 34, column 35. This setting is off. The route also avoids the cells blocked at the measured stages. | The next run begins at the retained tile at row 26, column 55. The band covered 4 cells from step 3 through step 6. The piece should cross row 18, column 55 at step 2. The plan requires 2 runs to reach the target at row 10, column 43. Step 1 requires an upward move to reach the marked tile at row 10, column 55. Switch 1 and switch 6 must be active at step 1. Activate the switch at row 34, column 35 to prepare this instruction. | Proposé |

Le programme vide fournit une pause. La bande empêche ensuite l’arrivée prévue. Le relais conservé au geste 124 déplace le départ du prochain essai. La trajectoire suivante prévoit de traverser à l’étape 2, avant l’apparition de la bande à l’étape 3.

[Verdicts et empreintes](series-16-TN36-review.json) · [Chronologie](series-16-TN36-timeline.json.gz) · [Exécution a6e4699b](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48617406350)

## SYME · Une couleur attendue est-elle déjà un effet connu ?

Comparer la couleur du motif de référence avec les transformations que les clics antérieurs ont réellement produites.

| Geste et champ | Hérité | Composé | Décision de lecture |
| --- | --- | --- | --- |
| L3 A26 · Why | The supported patterns agree that the cell at (16, 22) should be red. The corresponding cell at (44, 34) has that color. An earlier click showed that a cell could change in place. | The return of action 25 supported the prediction. The plan predicted orange at pixel (17, 7). The unchanged cell at pixel (45, 35) is red. The yellow cell at pixel (17, 23) should match it. Column-then-row order ranks this cell first among 11 tied repairs. Before this repair plan, 2 clicks changed yellow cells to red. Use the measured change to restore the pattern. | Proposé |
| L3 A26 · Observed | The selected cell at (16, 22) turned red as predicted. The rest of the pattern stayed unchanged. The area outside the pattern also changed. | Frame 2 confirmed that the cell at pixel (17, 23) changed from yellow to red. The rest of the pattern stayed unchanged. 3 pixels changed outside the pattern. | Proposé |
| L3 A27 · Why | The supported patterns agree that the cell at (16, 30) should be blue. The corresponding cell at (44, 26) has that color. An earlier click showed that a cell could change in place. | The return of action 26 supported the prediction. The plan predicted red at pixel (17, 23). The unchanged cell at pixel (45, 27) is blue. The yellow cell at pixel (17, 31) should match it. Column-then-row order ranks this cell first among 10 tied repairs. Before this repair plan, 2 clicks changed yellow cells to red. This click tests the predicted change in place. | Proposé |
| L3 A27 · Check | Check that the cell changes from yellow to blue and the rest of the pattern stays unchanged. | Check whether the cell at pixel (17, 31) changes in place from yellow to blue and the rest of the pattern stays unchanged. | Proposé |
| L3 A27 · Observed | The selected cell at (16, 30) turned blue as predicted. The rest of the pattern stayed unchanged. The area outside the pattern also changed. | Frame 2 confirmed that the cell at pixel (17, 31) changed from yellow to blue. The rest of the pattern stayed unchanged. 3 pixels changed outside the pattern. | Proposé |

La preuve jaune vers rouge justifie la transformation de A26. Elle ne garantit aucune transformation jaune vers bleu. À A27, la correspondance avec la référence motive un essai. Le retour de ce clic fournit ensuite la preuve du changement.

[Verdicts et empreintes](series-13-SYME-review.json) · [Chronologie](series-13-SYME-timeline.json.gz) · [Exécution e3ecfceb](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48609832821)

## SS01 · Quelle pièce doit rester immobile ?

Le centre attendu de la case et la position mesurée de la pièce sont deux repères différents. Une commande garde son propre contrôle et son propre verdict de retour.

| Geste et champ | Hérité | Composé | Décision de lecture |
| --- | --- | --- | --- |
| L2 A41 · Check | Check whether the controlled piece reaches the cell centered at column 36.5, row 16 and the part stays in its current cell. | Check whether Down brings the center of the controlled piece into the planned cell at pixel (36.5, 16) while the movable piece stays at pixel (33.5, 15.5). | Proposé |
| L2 A41 · Observed | The controlled piece moved from column 36.5, row 13 to column 37, row 15.5. Its measured center is within the planned cell centered at column 36.5, row 16. | 27 pixels changed. The return supported the prediction after Down. | Orange |
| L2 A56 · Check | Check whether the controlled piece reaches the cell centered at column 21.5, row 43 and the part stays in its current cell. | Check whether Left brings the center of the controlled piece into the planned cell at pixel (21.5, 43) while the movable piece stays at pixel (21.5, 39.5). | Proposé |
| L2 A56 · Observed | The controlled piece moved 3 pixels left to column 22.5, row 43. Its measured center is within the planned cell centered at column 21.5, row 43. | 38 pixels changed. The return supported the prediction after Left. | Orange |
| L8 A434 · Check | Look for the selection to move to row 9, column 16 while both pieces stay in place. | Check whether the selection moves from row 15, column 14 to row 9, column 16 while both pieces stay in place. | Proposé |
| L8 A435 · Check | Check that the controlled piece reaches row 10, column 16 and the object stays in place for this step. | Check whether Down moves the controlled piece from row 9, column 16 to row 10, column 16 and no other piece moves. | Orange |
| L8 A438 · Check | Check the controlled piece at row 9, column 14 and the moved object at row 8, column 14. | Check whether Up moves the object at row 9, column 14 to row 8, column 14 and the controlled piece reaches row 9, column 14. Check whether the piece at row 15, column 14 stays in place. | Proposé |
| L8 A439 · Check | Check the controlled piece at row 8, column 14 and the moved object at row 7, column 14. | Check whether Up moves the object at row 8, column 14 to row 7, column 14 and the controlled piece reaches row 8, column 14. Check whether the piece at row 15, column 14 stays in place. | Proposé |
| L8 A440 · Check | Check the controlled piece at row 7, column 14 and the moved object at row 6, column 14. | Check whether Up moves the object at row 7, column 14 to row 6, column 14 and the controlled piece reaches row 7, column 14. Check whether the piece at row 15, column 14 stays in place. | Proposé |

Le déplacement mesuré à A56 place le centre en (22.5,43), dans la case centrée en (21.5,43). Le nombre de pixels modifiés ne restitue ni cette position ni la distinction entre le centre de la pièce et celui de la case. À A434, la sélection change de pièce. A435 laisse indécis le rôle de l’objet. De A438 à A440, suivre en colonne 14 l’objet qui avance, la pièce contrôlée qui prend sa place et la pièce qui reste en ligne 15.

[Verdicts et empreintes](series-16-SS01-review.json) · [Chronologie](series-16-SS01-timeline.json.gz) · [Exécution a6e4699b](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48617406350)

## POLA · Quelle pièce traverse la cible et laquelle y reste ?

Comparer le franchissement de la cible par la pièce sélectionnée à A23 avec celui d’une autre pièce à A38. Lire ensuite le clic et la rotation séparément.

| Geste et champ | Hérité | Composé | Décision de lecture |
| --- | --- | --- | --- |
| L5 A23 · Observed | The returned face orientations identify a quarter-turn clockwise. Pieces occupy 2 new cells. The marked cell stays empty. | The selected piece at row 5, column 5 rotated clockwise by a quarter turn. It occupied the marked cell at row 5, column 6 in frame 2. This piece stopped at row 5, column 7. The marked cell was empty in frame 4. The pieces occupied 2 new cells at row 5, column 2 and row 5, column 7. | Proposé |
| L6 A38 · Why | Continue the projected route because the visible arrangement matches its last check. Turn the marked faces of the selected piece at row 2, column 8. Its new orientation changes which other pieces it can move with. | The visible arrangement matches the earlier prediction. Right should rotate the selected piece at row 2, column 8 clockwise by a quarter turn. The unselected piece at row 8, column 8 should cross the marked cell at row 6, column 8 before its projected stop at row 5, column 8. | Proposé |
| L6 A38 · Observed | The returned face orientations identify a quarter-turn clockwise. Pieces occupy 2 new cells. The marked cell stays empty. | The selected piece at row 2, column 8 rotated clockwise by a quarter turn. A different piece occupied the marked cell at row 6, column 8 in frame 3. This piece stopped at row 5, column 8. The marked cell was empty in frame 5. The pieces occupied 2 new cells at row 4, column 8 and row 5, column 8. | Proposé |
| L6 A39 · Check | This piece should gain the selection mark. Every piece should stay in its cell. | Check whether the selection mark appears on the piece at row 8, column 8. Check whether all pieces keep their positions and their orientations. | Proposé |
| L6 A40 · Observed | The returned face orientations identify a quarter-turn clockwise. A piece occupies the marked cell. The game recorded another completed level. | The selected piece at row 8, column 8 rotated clockwise by a quarter turn. It occupied the marked cell at row 6, column 8 from frame 3 through frame 5. The selected piece, the piece at row 4, column 8, and the piece at row 5, column 8 shared the same orientation. The other pieces kept their positions and their orientations. SIC completed level 6. | Proposé |

À A38 la pièce qui passe sur la cible termine sa course en ligne 5. Une troisième pièce, initialement en colonne 7, prend en ligne 8 la place de celle qui est partie. Cette précision manque encore à la transition vers A39. À A40, la cible est occupée sur plusieurs images et le jeu valide le niveau.

[Verdicts et empreintes](series-14-POLA-review.json) · [Chronologie](series-14-POLA-timeline.json.gz) · [Exécution 1249f740](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48612403068)

## SU15 · Que reste-t-il après la combinaison ?

Identifier les deux motifs roses sélectionnés et vérifier séparément le devenir du troisième avant de lire A98.

| Geste et champ | Hérité | Composé | Décision de lecture |
| --- | --- | --- | --- |
| L8 A97 · Check | The two inputs should give way to a new shape, and the other pieces should stay available. | Check whether the pink patterns at pixel (38, 28) and pixel (42, 43) form a new pattern. Check whether the click preserves 2 squares and 1 other pattern. | Proposé |
| L8 A97 · Observed | The two inputs gave way to the requested shape. The selected pair produced the requested glyph and the unselected mobile remained in play. | The pink patterns at pixel (38, 28) and pixel (42, 43) formed a green pattern. The board showed 1 green pattern at pixel (44, 34). The green pattern matched the request at pixel (47, 6). The unselected piece with a pink pattern moved from pixel (24, 56) to pixel (20, 56). Both squares remained visible at pixel (24, 28) and pixel (8, 56). | Proposé |
| L8 A98 · Why | The available square is one color step above the request. Contact with the remaining mobile offers a way to test the lower color. | The rank of the available square differs from the rank of the request so check whether the contact changes the rank of the square. The selected click minimizes the distance to the planned destination. The modeled radius excludes 3 other pieces. | Orange |
| L8 A107 · Check | Look for the requested square inside the receiver. | Check whether the orange square at pixel (56, 54) enters the receiver at pixel (57, 56). | Orange |

Le troisième motif arrive en (20,56). Ce repère devient utile au geste suivant. À A107, les 25 pixels sont déjà dans la zone. Une entrée et un recentrage sont deux hypothèses différentes.

[Verdicts et empreintes](series-15-SU15-review.json) · [Chronologie](series-15-SU15-timeline.json.gz) · [Exécution e8319a47](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48613611251)

## STCK · Quel lancement réduit effectivement la pile ?

Comparer les couches du programme à celles de la pile voisine. Elles peuvent évoluer à des moments différents.

| Geste et champ | Hérité | Composé | Décision de lecture |
| --- | --- | --- | --- |
| L2 A8 · Observed | The instruction display now has 5 layers. The controlled stack stayed at its editing position at row 24, column 33. | A red instruction appeared at pixel (5, 27). The displayed sequence changed from 4 layers to 5 layers. The controlled stack stayed at pixel (33, 24). | Proposé |
| L2 A9 · Observed | SIC found the controlled stack at its projected stop and 2 layers left on the other stack. | Frame 26 showed the controlled stack at pixel (45, 22). The neighboring stack at pixel (49, 28) kept both layers. | Proposé |
| L2 A10 · Observed | SIC found the controlled stack at its projected stop. No targeted stack remained at its original position. The game recorded another completed level. | The neighboring stack at pixel (49, 28) had 1 layer in frame 14. The last layer disappeared in frame 18. Frame 18 showed the controlled stack at pixel (49, 24). SIC completed level 2. | Proposé |

La première exécution rapproche la pile sans enlever de couche à la voisine. Les images 14 et 18 du second lancement montrent successivement une couche, puis la disparition de la dernière.

[Verdicts et empreintes](series-11-STCK-review.json) · [Chronologie](series-11-STCK-timeline.json.gz) · [Exécution 0d2bc0fc](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48605302427)

## SS05 · Que sait-on une fois les motifs disparus ?

Repérer le contact en ligne 7, puis observer ce qui reste visible sur les deux cases.

| Geste et champ | Hérité | Composé | Décision de lecture |
| --- | --- | --- | --- |
| L2 A90 · Check | Check the outlined piece at row 12, column 15 and the moved piece at row 10, column 13. | Check whether the piece with the outline moves from row 13, column 15 to row 12, column 15. Check whether the movable piece at row 11, column 13 reaches row 10, column 13. Check whether the movable piece at row 12, column 13 reaches row 11, column 13. | Proposé |
| L3 A139 · Why | Earlier moves put these two pieces in contact range. This step tests whether combining them has a joint effect. | The return of action 138 supported the prediction. SIC found no route to the exit. Up would move the outline to row 9, column 16. Up may bring 2 pieces into contact at row 7, column 15 and row 7, column 16. The effect of this contact remains unknown. | Proposé |
| L3 A139 · Observed | After contact, the two pieces were no longer visible as separate pieces in the tested arrangement. | The piece with the outline reached row 9, column 16. The pattern moved from row 8, column 16 to row 7, column 16. The matching patterns touched in frame 3 at row 7, column 15 and row 7, column 16. Both patterns disappeared from these cells by frame 8. | Proposé |
| L3 A140 · Why | The measured local movements give the outlined piece a route to the exit. SIC found 13 commands to reach this objective. | The measured model found the route of 13 commands to the destination at pixel (15, 21). The projected landing has the measured support. | Orange |
| L3 A140 · Check | Check that the outlined piece reaches row 8, column 16 and the movable pieces keep their positions. | Check whether the piece with the outline moves from row 9, column 16 to row 8, column 16. | Proposé |

À A90 deux motifs se déplacent en chaîne même si une seule nouvelle case est occupée. À A139 le retour date le contact et la disparition des motifs. Le trajet suivant passe par les cases libérées. Le modèle de A140 ne suit plus de pièce mobile à garder en place. Un trajet devenu possible dans cet essai ne démontre pas une règle générale de disparition.

[Verdicts et empreintes](series-16-SS05-review.json) · [Chronologie](series-16-SS05-timeline.json.gz) · [Exécution a6e4699b](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48617406350)

## SMLP · Comment départager deux essais ?

Comparer le nombre d’essais sur les deux commandes et le rôle de la surface visible. Vérifier ensuite si la prévision d’arrivée conserve les pauses mesurées.

| Geste et champ | Hérité | Composé | Décision de lecture |
| --- | --- | --- | --- |
| L2 A5 · Why | A click on the black shape at row 8, column 32 tests whether that spot responds on its own or affects another part of the board. This comparison has no recorded tests of Click at row 8, column 32 or Click at row 36, column 40. The test order puts the larger visible shape first (652 versus 141 pixels). There are 30 other inputs to test on this board. | The arrangement changed after Space. SIC uses this click to check whether the black shape at pixel (32, 8) responds or the board changes elsewhere. This shape precedes the dark gray shape at pixel (40, 36) in the test order because 652 pixels exceed 141 pixels. This comparison has no recorded test of either click. SIC has 30 other inputs to test in this arrangement. | Proposé |
| L2 A31 · Why | The effect of Space is still open on this board. SIC checks for a response to this input. This comparison has counted the same number of tests for Space and Click at row 8, column 32 (1 each). The test order breaks the tie by putting Space first. There are 23 other inputs to test on this board. | The arrangement changed after Click at pixel (44, 39). SIC uses Space to check whether the board responds. Space and Click at pixel (32, 8) tie at 1 recorded test, so the test order ranks Space first. This comparison has 23 other inputs to test. | Proposé |
| L3 A34 · Why | 8 of 12 route orders compatible with the animation predict a shared arrival after 3 control changes. The projected arrival is at motion step 18 after launch, including measured pauses. With the gates as they are now, 0 of those orders predict a shared arrival. The search favors more matching orders, then fewer changes. | Action 33 closed the passage at pixel (50, 19). No compatible model predicts a shared arrival with the current settings. 8 of 12 compatible models predict a shared arrival at step 18 after 3 changes. Close the passage at pixel (23, 22) to synchronize all 3 pieces at the receiver at pixel (35, 16). | Orange |

À A34 le nouveau motif situe utilement le passage à fermer. Il omet le rôle des pauses mesurées et la priorité donnée aux prévisions concordantes. Le texte hérité est maintenu.

[Verdicts et empreintes](series-14-SMLP-review.json) · [Chronologie](series-14-SMLP-timeline.json.gz) · [Exécution 1249f740](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48612403068)
