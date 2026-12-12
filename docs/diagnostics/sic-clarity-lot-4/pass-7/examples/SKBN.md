# SKBN

### SKBN L2 A23 · geste 1 du niveau

Critère `transport-contact.push-stance-and-joint-occupation.v1` · preuves 22 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933122)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | The push is projected to fill the marked site at row 2, column 4, bringing the total to 1 of 2. Under the current push model, a shortest route to fill all marked sites takes 10 commands from here. | The controlled piece at row 4, column 4 should push the block at row 3, column 4 onto the mark at row 2, column 4. 1 of 2 marks should be occupied after this push. The model predicts that the shortest route requires 10 commands to fill all marks. | The controlled piece at row 4, column 4 should push the block at row 3, column 4 onto the mark at row 2, column 4. 1 of 2 marks should be occupied after this push. The model predicts that the shortest route requires 10 commands to fill all marks. | Proposé · orange |
| Check | Check the controlled piece at row 3, column 4 and the pushed piece at row 2, column 4. | Check that the controlled piece reaches row 3, column 4 and the block at row 3, column 4 moves onto the mark at row 2, column 4. Check that the other block stays in place. | Check that the controlled piece reaches row 3, column 4 and the block at row 3, column 4 moves onto the mark at row 2, column 4. Check that the other block stays in place. | Proposé · orange |
| Observed | The push moved the piece from row 3, column 4 to row 2, column 4. The number of occupied marks rose from 0 to 1 of 2. | The block moved from row 3, column 4 onto the mark at row 2, column 4. The controlled piece reached row 3, column 4. 0 of 2 marks were occupied before the push and 1 of 2 marks is occupied after the push. | The block moved from row 3, column 4 onto the mark at row 2, column 4. The controlled piece reached row 3, column 4. 0 of 2 marks were occupied before the push and 1 of 2 marks is occupied after the push. | Proposé · orange |

### SKBN L2 A24 · geste 2 du niveau

Critère `transport-contact.push-stance-and-joint-occupation.v1` · preuves 23 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933122)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | To push the piece at row 3, column 3 toward row 3, column 4, the controlled piece needs to stand behind it at row 3, column 2. This approach takes 4 moves. The route later brings this piece to the marked site at row 2, column 5. Under the current push model, a shortest route to fill all marked sites takes 9 commands from here. | Move from row 3, column 4 to row 4, column 4. Reach the square at row 3, column 2 directly to the left of the block at row 3, column 3 in 4 moves to push this block to row 3, column 4. The route should bring this block to the mark at row 2, column 5. The model predicts that the shortest route requires 9 commands to fill all marks. | Move from row 3, column 4 to row 4, column 4. Reach the square at row 3, column 2 directly to the left of the block at row 3, column 3 in 4 moves to push this block to row 3, column 4. The route should bring this block to the mark at row 2, column 5. The model predicts that the shortest route requires 9 commands to fill all marks. | Proposé · orange |
| Check | Check that the controlled piece reaches row 4, column 4 and the other pieces stay in place. | Check that the controlled piece reaches row 4, column 4 and the blocks stay in place. | Check that the controlled piece reaches row 4, column 4 and the blocks stay in place. | Proposé · orange |
| Observed | The controlled piece reached the planned position and the other bodies stayed in place. | The controlled piece reached row 4, column 4 and the blocks stayed in place. | The controlled piece reached row 4, column 4 and the blocks stayed in place. The mark at row 2, column 4 remained occupied. | Proposé · orange |

### SKBN L2 A25 · geste 3 du niveau

Critère `transport-contact.push-stance-and-joint-occupation.v1` · preuves 23 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933122)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | To push the piece at row 3, column 3 toward row 3, column 4, the controlled piece needs to stand behind it at row 3, column 2. This approach takes 3 moves. The route later brings this piece to the marked site at row 2, column 5. | The return of action 24 supported the prediction. Move from row 4, column 4 to row 4, column 3. Reach the square at row 3, column 2 directly to the left of the block at row 3, column 3 in 3 moves to push this block to row 3, column 4. The route should bring this block to the mark at row 2, column 5. The model predicts that the shortest route requires 8 commands to fill all marks. | The return of action 24 supported the prediction. Move from row 4, column 4 to row 4, column 3. Reach the square at row 3, column 2 directly to the left of the block at row 3, column 3 in 3 moves to push this block to row 3, column 4. The route should bring this block to the mark at row 2, column 5. The model predicts that the shortest route requires 8 commands to fill all marks. | Proposé · orange |
| Check | Check that the controlled piece reaches row 4, column 3 and the other pieces stay in place. | Check that the controlled piece reaches row 4, column 3 and the blocks stay in place. | Check that the controlled piece reaches row 4, column 3 and the blocks stay in place. | Proposé · orange |
| Observed | The controlled piece reached the planned position and the other bodies stayed in place. | The controlled piece reached row 4, column 3 and the blocks stayed in place. | The controlled piece reached row 4, column 3 and the blocks stayed in place. The mark at row 2, column 4 remained occupied. | Proposé · orange |

### SKBN L2 A26 · geste 4 du niveau

Critère `transport-contact.push-stance-and-joint-occupation.v1` · preuves 23 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933122)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | To push the piece at row 3, column 3 toward row 3, column 4, the controlled piece needs to stand behind it at row 3, column 2. This approach takes 2 moves. The route later brings this piece to the marked site at row 2, column 5. | The return of action 25 supported the prediction. Move from row 4, column 3 to row 4, column 2. Reach the square at row 3, column 2 directly to the left of the block at row 3, column 3 in 2 moves to push this block to row 3, column 4. The route should bring this block to the mark at row 2, column 5. The model predicts that the shortest route requires 7 commands to fill all marks. | The return of action 25 supported the prediction. Move from row 4, column 3 to row 4, column 2. Reach the square at row 3, column 2 directly to the left of the block at row 3, column 3 in 2 moves to push this block to row 3, column 4. The route should bring this block to the mark at row 2, column 5. The model predicts that the shortest route requires 7 commands to fill all marks. | Proposé · orange |
| Check | Check that the controlled piece reaches row 4, column 2 and the other pieces stay in place. | Check that the controlled piece reaches row 4, column 2 and the blocks stay in place. | Check that the controlled piece reaches row 4, column 2 and the blocks stay in place. | Proposé · orange |
| Observed | The controlled piece reached the planned position and the other bodies stayed in place. | The controlled piece reached row 4, column 2 and the blocks stayed in place. | The controlled piece reached row 4, column 2 and the blocks stayed in place. The mark at row 2, column 4 remained occupied. | Proposé · orange |

### SKBN L2 A27 · geste 5 du niveau

Critère `transport-contact.push-stance-and-joint-occupation.v1` · preuves 23 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933122)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | To push the piece at row 3, column 3 toward row 3, column 4, the controlled piece needs to stand behind it at row 3, column 2. This approach takes 1 move. The route later brings this piece to the marked site at row 2, column 5. | The return of action 26 supported the prediction. The controlled piece must reach the square at row 3, column 2 directly to the left of the block at row 3, column 3 to push this block to row 3, column 4. This approach requires 1 move. The planned destination of this block is the mark at row 2, column 5. The model predicts that the shortest route requires 6 commands to fill all marks. | The return of action 26 supported the prediction. The controlled piece must reach the square at row 3, column 2 directly to the left of the block at row 3, column 3 to push this block to row 3, column 4. This approach requires 1 move. The planned destination of this block is the mark at row 2, column 5. The model predicts that the shortest route requires 6 commands to fill all marks. | Proposé · orange |
| Check | Check that the controlled piece reaches row 3, column 2 and the other pieces stay in place. | Check that the controlled piece reaches row 3, column 2 and the blocks stay in place. | Check that the controlled piece reaches row 3, column 2 and the blocks stay in place. | Proposé · orange |
| Observed | The controlled piece reached the planned position and the other bodies stayed in place. | The controlled piece reached row 3, column 2 and the blocks stayed in place. The controlled piece is behind the block at row 3, column 3. | The controlled piece reached row 3, column 2 and the blocks stayed in place. The mark at row 2, column 4 remained occupied. The controlled piece is behind the block at row 3, column 3. | Proposé · orange |

### SKBN L2 A28 · geste 6 du niveau

Critère `transport-contact.push-stance-and-joint-occupation.v1` · preuves 23 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933122)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | The push is projected to move the piece at row 3, column 3 to row 3, column 4. The route later brings this piece to the marked site at row 2, column 5. | The return of action 27 supported the prediction. The controlled piece at row 3, column 2 should push the block at row 3, column 3 to row 3, column 4. The planned destination of this block is the mark at row 2, column 5. The model predicts that the shortest route requires 5 commands to fill all marks. | The return of action 27 supported the prediction. The controlled piece at row 3, column 2 should push the block at row 3, column 3 to row 3, column 4. The planned destination of this block is the mark at row 2, column 5. The model predicts that the shortest route requires 5 commands to fill all marks. | Proposé · orange |
| Check | Check the controlled piece at row 3, column 3 and the pushed piece at row 3, column 4. | Check that the controlled piece reaches row 3, column 3 and the block at row 3, column 3 moves to row 3, column 4. Check that the other block stays in place. | Check that the controlled piece reaches row 3, column 3 and the block at row 3, column 3 moves to row 3, column 4. Check that the other block stays in place. | Proposé · orange |
| Observed | The controlled piece and the body moved into the projected positions. | The block moved from row 3, column 3 to row 3, column 4. The controlled piece reached row 3, column 3. 1 of 2 marks remained occupied. | The block moved from row 3, column 3 to row 3, column 4. The controlled piece reached row 3, column 3. 1 of 2 marks remained occupied. | Proposé · orange |

### SKBN L2 A32 · geste 10 du niveau

Critère `transport-contact.push-stance-and-joint-occupation.v1` · preuves 23 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933122)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | The push is projected to fill the marked site at row 2, column 5, bringing the total to 2 of 2. | The return of action 31 supported the prediction. The controlled piece at row 4, column 5 should push the block at row 3, column 5 onto the mark at row 2, column 5. Both marks should be occupied after this push. The model predicts that the shortest route requires 1 command to fill all marks. | The return of action 31 supported the prediction. The controlled piece at row 4, column 5 should push the block at row 3, column 5 onto the mark at row 2, column 5. Both marks should be occupied after this push. The model predicts that the shortest route requires 1 command to fill all marks. | Proposé · orange |
| Check | Check the controlled piece at row 3, column 5 and the pushed piece at row 2, column 5. | Check that the controlled piece reaches row 3, column 5 and the block at row 3, column 5 moves onto the mark at row 2, column 5. Check that the other block stays in place. Check whether both marks are occupied after the push. | Check that the controlled piece reaches row 3, column 5 and the block at row 3, column 5 moves onto the mark at row 2, column 5. Check that the other block stays in place. Check whether both marks are occupied after the push. | Proposé · orange |
| Observed | The only returned image shows the next level. Before the push, 1 of 2 marked sites were occupied. The piece at row 3, column 5 was lined up with the empty mark at row 2, column 5. An earlier push visibly filled a mark on this level. The return leaves the last mark’s occupancy unverified. The game recorded another completed level. | SIC completed level 2. | SIC completed level 2. | Réservé · orange |

### SKBN L5 A89 · geste 20 du niveau

Critère `transport-contact.push-stance-and-joint-occupation.v1` · preuves 88, 87, 70, 72, 71, 79, 77 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933122)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | To push the piece at row 4, column 4 toward row 4, column 3, the controlled piece needs to stand behind it at row 4, column 5. This approach takes 1 move. | The controlled piece must reach the square at row 4, column 5 directly to the right of the block at row 4, column 4 to push this block onto the mark at row 4, column 3. This approach requires 1 move. | The controlled piece must reach the square at row 4, column 5 directly to the right of the block at row 4, column 4 to push this block onto the mark at row 4, column 3. This approach requires 1 move. | Proposé · orange |
| Check | Check that the controlled piece reaches row 4, column 5 and the other pieces stay in place. | Check that the controlled piece reaches row 4, column 5 and the blocks stay in place. | Check that the controlled piece reaches row 4, column 5 and the blocks stay in place. | Proposé · orange |
| Observed | The controlled piece reached the planned position and the other bodies stayed in place. | The controlled piece reached row 4, column 5 and the blocks stayed in place. The controlled piece is behind the block at row 4, column 4. | The controlled piece reached row 4, column 5 and the blocks stayed in place. The controlled piece is behind the block at row 4, column 4. | Proposé · orange |

### SKBN L5 A90 · geste 21 du niveau

Critère `transport-contact.push-stance-and-joint-occupation.v1` · preuves 89, 88, 70, 72, 71, 79, 77 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933122)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | The push is projected to fill the marked site at row 4, column 3, bringing the total to 3 of 3. | The controlled piece at row 4, column 5 should push the block at row 4, column 4 onto the mark at row 4, column 3. All 3 marks should be occupied after this push. | The controlled piece at row 4, column 5 should push the block at row 4, column 4 onto the mark at row 4, column 3. All 3 marks should be occupied after this push. | Proposé · orange |
| Check | Check the controlled piece at row 4, column 4 and the pushed piece at row 4, column 3. | Check that the controlled piece reaches row 4, column 4 and the block at row 4, column 4 moves onto the mark at row 4, column 3. Check that the other blocks stay in place. Check whether all 3 marks are occupied after the push. | Check that the controlled piece reaches row 4, column 4 and the block at row 4, column 4 moves onto the mark at row 4, column 3. Check that the other blocks stay in place. Check whether all 3 marks are occupied after the push. | Proposé · orange |
| Observed | The only returned image shows the next level. Before the push, 2 of 3 marked sites were occupied. The piece at row 4, column 4 was lined up with the empty mark at row 4, column 3. An earlier push visibly filled a mark on this level. The return leaves the last mark’s occupancy unverified. The game recorded another completed level. | SIC completed level 5. | SIC completed level 5. | Réservé · orange |

### SKBN L6 A109 · geste 19 du niveau

Critère `transport-contact.push-stance-and-joint-occupation.v1` · preuves 93, 91, 92 · verdict natif None · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933122)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | The push is projected to fill the marked site at row 3, column 7, bringing the total to 4 of 4. | The return of action 108 supported the prediction. The controlled piece at row 3, column 5 should push the block at row 3, column 6 onto the mark at row 3, column 7. All 4 marks should be occupied after this push. The model predicts that the shortest route requires 1 command to fill all marks. | The return of action 108 supported the prediction. The controlled piece at row 3, column 5 should push the block at row 3, column 6 onto the mark at row 3, column 7. All 4 marks should be occupied after this push. The model predicts that the shortest route requires 1 command to fill all marks. | Proposé · orange |
| Check | Check the controlled piece at row 3, column 6 and the pushed piece at row 3, column 7. | Check that the controlled piece reaches row 3, column 6 and the block at row 3, column 6 moves onto the mark at row 3, column 7. Check that the other blocks stay in place. Check whether all 4 marks are occupied after the push. | Check that the controlled piece reaches row 3, column 6 and the block at row 3, column 6 moves onto the mark at row 3, column 7. Check that the other blocks stay in place. Check whether all 4 marks are occupied after the push. | Proposé · orange |
| Observed | The winning animation shows every marked site occupied after the last push. The game recorded another completed level. | Frame 1 shows that all 4 marks are occupied after the push. SIC completed level 6. | Frame 1 shows that all 4 marks are occupied after the push. SIC completed level 6. | Proposé · orange |
