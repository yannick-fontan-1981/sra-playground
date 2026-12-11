# Lire les choix et les refus dans leur contexte

Sélection de comparaisons dans leur anglais exact. « Blanc » indique une admission du viewer du lot. « Orange » garde la phrase héritée. Les [catalogues complets](reviews) associent chaque champ aux références natives. Pour le reset indépendant, ouvrir [les trois décisions](decisions-03.json) et les trois entrées de récupération de [SS04](reviews/SS04.json).

## SP80 · A82 · Observed · Blanc

| Hérité | Candidat |
| --- | --- |
| The piece at row 6, column 14 moved to row 7, column 14. The other tracked pieces stayed in place. | The vertical bar moved from row 6, column 14 to its predicted position at row 7, column 14. 3 other pieces stayed in place. The plan requires 11 additional moves to reach row 9, column 5. |

La barre atteint la case prévue. Le nombre de gestes encore nécessaires appartient au plan. Les trois autres pièces sont mesurées à la même position.

## SP80 · A110 · Observed · Blanc

| Hérité | Candidat |
| --- | --- |
| The winning animation shows flow enter and fill all 4 receiving openings. The game recorded another completed level. | The flow filled all 4 openings by frame 22. The game confirmed level completion. |

Le retour valide le remplissage des quatre ouvertures sur une image datée.

## SS03 · A343 · Observed · Blanc

| Hérité | Candidat |
| --- | --- |
| The controlled piece reached row 8, column 7. A movable piece now occupies row 9, column 7. The marked control at row 10, column 7 became free. The barrier at row 10, column 9 opened. The barrier at row 6, column 12 closed. | The controlled piece reached row 8, column 7. A movable piece moved from the control at row 10, column 7 to row 9, column 7. The control at row 10, column 7 became empty in frame 3. The passage at row 6, column 12 closed in frame 4. The passage at row 10, column 9 opened in frame 4. The control at row 11, column 12 remained held. |

L’image 3 établit la libération. Les passages changent à l’image suivante. Le deuxième appui reste tenu.

## SS04 · A95 · Observed · Orange

| Hérité | Candidat |
| --- | --- |
| The controlled piece reached the square at (44,38). The movable piece stayed at row 12, column 15. The passage at (23,35) opened. | The controlled piece moved from pixel (42, 39) onto the control at pixel (45, 39). The movable piece stayed at pixel (45, 36). |

On perd l’ouverture effective du passage.

## SS04 · A130 · Observed · Blanc

| Hérité | Candidat |
| --- | --- |
| The game reported game over after this action. | Frame 3 showed the pattern from pixel (18, 18) at pixel (24, 18) with a quarter turn. The final frame showed a different pattern at pixel (24, 18). SIC lost this trial after Right. |

La rotation transitoire précède la perte. Le retour du reset est traité à part.

## SS04 · A131 · Observed · Blanc

| Hérité | Candidat |
| --- | --- |
| The controlled piece reached the square at (14,17). The movable pieces kept their positions. | The controlled piece moved from pixel (15, 15) to pixel (15, 18). The movable pieces stayed in place. |

La position de départ est celle du plateau restauré.

## SS04 · A443 · Observed · Blanc

| Hérité | Candidat |
| --- | --- |
| The winning animation shows the controlled piece at the previously identified exit after the last move. The game recorded another completed level. | The controlled piece moved from pixel (51, 45) to the exit at pixel (51, 48). The game confirmed level completion. |

Le déplacement arrive à la sortie identifiée.

## SWCH · A160 · Observed · Blanc

| Hérité | Candidat |
| --- | --- |
| The piece entered the dark tile at column 20, row 33. SIC can now use that tile in a route. | Down moved the controlled piece from pixel (20, 28) onto the unlit tile at pixel (20, 33). SIC can use this tile in a route. |

Le contact démontre la possibilité de marcher sur cette case.

## THER · A47 · Why · Blanc

| Hérité | Candidat |
| --- | --- |
| The row and column marks leave one set of tube lengths. The first tube still out of place has 0 filled cells and needs 4. This click extends it to that length using the edit observed earlier. | The marks of the rows and the columns allow 1 arrangement. An earlier trial showed that a click can extend the fill in a tube. 6 of 7 tubes match their required lengths. A click at row 4, column 5 can fill all 4 missing cells in the empty tube at row 2, column 4. The next cell at row 3, column 5 would push its row and its column beyond their required counts. |

La décision cite le précédent et les deux contraintes de quantité.

## THER · A47 · Check · Blanc

| Hérité | Candidat |
| --- | --- |
| If the click behaves as measured, every row and column count should match its marks. | Check whether the selected tube at row 2, column 4 has 4 filled cells. Check whether the counts of the rows and the counts of the columns match the required marks. |

La vérification distingue la longueur locale de l’ensemble des décomptes.

## THER · A47 · Observed · Blanc

| Hérité | Candidat |
| --- | --- |
| The winning animation shows the predicted tube lengths and the same row and column marks. The filled cells now match every marked count. The game recorded another completed level. | The click at row 4, column 5 filled 4 cells in the empty tube at row 2, column 4. Frame 1 confirmed the predicted lengths of all 7 tubes. All 5 rows and all 5 columns matched their initial marks. The game confirmed level completion. |

L’image de retour valide séparément les longueurs et les décomptes.

## TU93 · A162 · Why · Blanc

| Hérité | Candidat |
| --- | --- |
| Follow the route that keeps the pursuing piece behind and opens the passage. The selected tile can be checked against the projected movement of the other pieces. | Left can move the controlled piece from pixel (39, 33) to pixel (33, 33) to open the passage at pixel (39, 21). The guard at pixel (39, 21) should move from the passage at pixel (39, 21) to pixel (39, 27). |

La sonde prépare l’ouverture. La projection justifie le détour avant son exécution.

## TU93 · A175 · Why · Orange

| Hérité | Candidat |
| --- | --- |
| Follow the route that keeps the pursuing piece behind and opens the passage. The selected tile can be checked against the projected movement of the other pieces. | Left can move the controlled piece from pixel (39, 15) to pixel (33, 15). The guard at pixel (39, 27) should reach the passage at pixel (39, 21). |

La position prédite du garde est corrigée. La direction de la retraite demeure insuffisamment motivée.

## TU93 · A175 · Check · Blanc

| Hérité | Candidat |
| --- | --- |
| Check the controlled piece at (32, 14) and compare the positions and markings of the other pieces on their turn. | Check whether the controlled piece at pixel (39, 15) reaches the tile at pixel (33, 15). Check whether the guard at pixel (39, 27) moves to pixel (39, 21). |

Le contrôle désigne les deux trajectoires à comparer au même tour.

## TU93 · A205 · Why · Blanc

| Hérité | Candidat |
| --- | --- |
| The route uses (33, 40) because the tracked patrols and the pursuer are projected clear of that tile when this command runs. | Right can move the controlled piece from pixel (28, 41) onto the target at pixel (34, 41) because SIC predicts that both patrols and the following guard end this step elsewhere. |

La décision utilise les trois positions prédites.

## TU93 · A205 · Observed · Blanc

| Hérité | Candidat |
| --- | --- |
| The controlled piece reached the planned tile and vacated its previous tile. The game recorded another completed level. | Frame 12 showed the controlled piece at pixel (34, 41), a patrol at pixel (22, 17), a patrol at pixel (46, 17), and the following guard at pixel (28, 47). The controlled piece moved from pixel (28, 41) to the target. The game confirmed level completion. |

L’image de retour vérifie les positions simultanées.

## DC22 · A569 · Why · Blanc

| Hérité | Candidat |
| --- | --- |
| The attached support is positioned for another step toward the crossing. The tool and support previously moved together under this control. | The tool and the support moved together in an earlier trial. The projected crossing requires the support at row 11, column 23. A click at pixel (51, 33) can move the support to an intermediate position at row 15, column 23. |

La prochaine étape et la position indispensable à la traversée sont différentes.

## DC22 · A569 · Observed · Blanc

| Hérité | Candidat |
| --- | --- |
| The tool reached row 15, column 23 and the attached support reached row 15, column 23. The tool and its support moved by the same measured displacement. | The tool and the support moved together from row 19, column 23 to row 15, column 23. |

La mesure confirme la position intermédiaire.

## DC22 · A570 · Why · Blanc

| Hérité | Candidat |
| --- | --- |
| The attached support is positioned for another step toward the crossing. The tool and support previously moved together under this control. | The tool and the support moved together in an earlier trial. The projected crossing requires the support at row 11, column 23. A click at pixel (51, 33) can move the support to the required position at row 11, column 23. |

L’appui peut maintenant atteindre la ligne nécessaire.

## CD82 · A21 · Observed · Blanc

| Hérité | Candidat |
| --- | --- |
| The winning animation shows all 100 pixels of the copy matching the reference beside it. The game recorded another completed level. | Frame 9 shows that the surface at pixel (32, 39) matches the reference at pixel (8, 8) in all 100 pixels. 55 remaining mismatches disappeared. SIC completed level 2. |

La position du modèle est distincte de celle de la copie.

## FUIT · A174 · Why · Orange

| Hérité | Candidat |
| --- | --- |
| The selected route goes through board position (18, 47) while accounting for the targets’ projected positions. The projected distance to the nearest target goes from 12 to 11 squares. In 14 more commands, the plan picks up the movable obstacle at board position (33, 22). | The return of action 173 supported the prediction. Right can move the controlled piece to pixel (19, 48). This step can reduce the projected gap from 12 squares to 11 squares. The model predicts a pickup of the movable obstacle at pixel (34, 23) after 14 additional commands. |

Le rapprochement chiffré ne nomme plus la cible la plus proche.

## FUIT · A188 · Observed · Blanc

| Hérité | Candidat |
| --- | --- |
| The obstacle at board position (33, 22) took on the carried appearance. | The obstacle at pixel (34, 23) changed from its free appearance to its held appearance. The controlled piece stayed at pixel (34, 18). The board showed 2 moving targets at pixel (34, 8) and pixel (34, 13). |

La prise est observée avant le transport.

## FUIT · A189 · Observed · Blanc

| Hérité | Candidat |
| --- | --- |
| The controlled piece reached board position (33, 12). The carried obstacle is at board position (33, 17). The board shows one moving target at board position (33, 7). | The controlled piece moved from pixel (34, 18) to pixel (34, 13). The held obstacle moved from pixel (34, 23) to pixel (34, 18). The board showed 1 moving target at pixel (34, 8). |

Le transport conserve la prise.

## KLOT · A62 · Observed · Blanc

| Hérité | Candidat |
| --- | --- |
| The piece still spans the board and the entrance. The level continues. | The piece with 3 cells moved from row 4, column 2 to the planned position at row 5, column 2. 2 of 3 cells are in the opening. 1 cell remains on the board. The piece needs 1 downward move to fit its complete outline into the opening. |

Le masque indique quelle partie de la pièce est encore engagée.

## ETAG · A131 · Why · Blanc

| Hérité | Candidat |
| --- | --- |
| Follow the mapped cells toward the untested opening at row 4, column 5, 5 moves away including the crossing. Earlier crossings with mapped floor immediately beyond the opening revealed another exit or the destination. SIC gives this kind of approach priority. This is the only reachable crossing with that approach. | The return of action 130 supported the prediction. Right follows the route to the untested opening at row 4, column 5. 4 moves remain before the crossing. The mapped floor continues beyond this opening. The earlier crossing with the same approach at level 2 revealed a new exit or revealed the destination. 1 of 2 reachable openings matches this approach. |

Le précédent est l’essai de L2 à A8. Le niveau figure dans la phrase et les deux références natives sont conservées. Il faut encore quatre déplacements avant l’essai.

## ETAG · A135 · Why · Blanc

| Hérité | Candidat |
| --- | --- |
| Earlier crossings with mapped floor immediately beyond the opening revealed another exit or the destination. SIC gives this kind of approach priority. This is the only reachable crossing with that approach. Test the opening at row 4, column 5 to find where it leads. | The return of action 134 supported the prediction. Down tests the opening at row 4, column 5 to identify the next surface. The mapped floor continues beyond this opening. The earlier crossing with the same approach at level 2 revealed a new exit or revealed the destination. 1 of 2 reachable openings matches this approach. |

Le déplacement est devenu le test lui-même.

## ETAG · A170 · Why · Blanc

| Hérité | Candidat |
| --- | --- |
| Follow the mapped cells toward the untested opening at row 9, column 4, 6 moves away including the crossing. The projected route to the destination uses an opening at row 9, column 4 with an opposite-facing counterpart at the same position on a mapped surface. The crossing is still a hypothesis. | Up follows the route to the untested opening at row 9, column 4. 5 moves remain before the crossing. A different surface has an opposite opening at the same position. The projected route depends on this unconfirmed connection to reach the destination. |

La correspondance spatiale suggère une connexion qui reste à tester.

## ETAG · A196 · Why · Orange

| Hérité | Candidat |
| --- | --- |
| Follow the mapped cells toward the untested opening at row 9, column 4, 6 moves away including the crossing. Earlier crossings with mapped floor immediately beyond the opening revealed another exit or the destination. SIC gives this kind of approach priority. This is the only untested crossing reachable on the map. | Up follows the route to the untested opening at row 9, column 4. 5 moves remain before the crossing. The mapped floor continues beyond this opening. The earlier crossing with the same approach at level 2 revealed a new exit or revealed the destination. The reachable opening matches this approach. |

La phrase omet qu’une seule ouverture non testée est accessible.

## G50T · A57 · Observed · Orange

| Hérité | Candidat |
| --- | --- |
| The controlled piece reached row 21, column 15. Replay step 13 shows a recorded piece at the contact at row 27, column 39 and a recorded piece at the contact at row 39, column 15. | The controlled piece moved from pixel (9, 21) to pixel (15, 21). |

La marche seule perd les deux contacts maintenus.
