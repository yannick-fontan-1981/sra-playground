# HPDL

### HPDL L1 A1 · geste 1 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 0 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The projected arrangement covers all 4 units. It needs receiver 1 to use capacity 2. | The modeled arrangement requires 2 slots at the selected receiver at pixel (15, 29). Click should change the capacity at pixel (15, 31) from 1 slot to 2 slots. The next change should reach the planned setting. The model predicts 2 captures for all 4 pieces. The route of 3 commands includes 1 launch. | The modeled arrangement requires 2 slots at the selected receiver at pixel (15, 29). Click should change the capacity at pixel (15, 31) from 1 slot to 2 slots. The next change should reach the planned setting. The model predicts 2 captures for all 4 pieces. The route of 3 commands includes 1 launch. | Proposé · orange |
| Check | The capacity should change from 1 to 2. The sequence and the other settings should stay in place. | Check whether the capacity at pixel (15, 31) changes from 1 slot to 2 slots. Check whether the sequence at pixel (14, 8) and the other settings stay unchanged. | Check whether the capacity at pixel (15, 31) changes from 1 slot to 2 slots. Check whether the sequence at pixel (14, 8) and the other settings stay unchanged. | Proposé · orange |
| Observed | Receiver 1 changed its capacity to 2. The sequence and the other settings stayed in place. | The capacity of receiver 1 at pixel (15, 31) changed from 1 slot to 2 slots. The new capacity matches the planned setting. The sequence and the other settings stayed unchanged. | The capacity of receiver 1 at pixel (15, 31) changed from 1 slot to 2 slots. The new capacity matches the planned setting. The sequence and the other settings stayed unchanged. | Proposé · orange |

### HPDL L1 A3 · geste 3 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 2, 1 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The model covers all 4 units with 2 captures using the current settings. Launch tests that prediction. | The current settings match the modeled arrangement. The model predicts 2 captures for all 4 pieces. The launch with Space tests the prediction. | The current settings match the modeled arrangement. The model predicts 2 captures for all 4 pieces. The launch with Space tests the prediction. | Proposé · blanc |
| Check | Watch whether the sequence is processed completely and whether the level advances. | Check whether the receivers process all 4 pieces. Check whether the level advances. | Check whether the receivers process all 4 pieces. Check whether the level advances. | Proposé · blanc |
| Observed | In the winning animation the strip fills as the sequence indicators change. The last frame of that measurement shows all 4 units marked and the strip full. The game recorded another completed level. | SIC completed level 1. | SIC completed level 1. | Réservé · orange |

### HPDL L2 A9 · geste 6 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 8, 4, 5, 6, 7 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The model covers all 8 units with 3 captures using the current settings. Launch tests that prediction. | The current settings match the modeled arrangement. The model predicts 3 captures for all 8 pieces. The launch with Space tests the prediction. | The current settings match the modeled arrangement. The model predicts 3 captures for all 8 pieces. The launch with Space tests the prediction. | Proposé · blanc |
| Check | Watch whether the sequence is processed completely and whether the level advances. | Check whether the receivers process all 8 pieces. Check whether the level advances. | Check whether the receivers process all 8 pieces. Check whether the level advances. | Proposé · blanc |
| Observed | In the winning animation the strip fills as the sequence indicators change. The last frame of that measurement shows all 8 units marked and the strip full. The game recorded another completed level. | SIC completed level 2. | SIC completed level 2. | Réservé · orange |

### HPDL L3 A10 · geste 1 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The projected arrangement covers all 9 units. It needs receiver 1 to use output color cyan. | The modeled arrangement requires receiver 1 at pixel (11, 21) to produce blue. Click should change the planned recoloring at pixel (16, 20) from light green to blue. The next change should reach the planned setting. The model predicts 3 captures and 1 recoloring for all 9 pieces. The route of 7 commands includes 1 launch. | The modeled arrangement requires receiver 1 at pixel (11, 21) to produce blue. Click should change the planned recoloring at pixel (16, 20) from light green to blue. The next change should reach the planned setting. The model predicts 3 captures and 1 recoloring for all 9 pieces. The route of 7 commands includes 1 launch. | Proposé · orange |
| Check | The output color should change from light gray to cyan. The sequence and the other settings should stay in place. | Check whether the planned recoloring at pixel (16, 20) changes from light green to blue. Check whether the sequence at pixel (24, 8) and the other settings stay unchanged. | Check whether the planned recoloring at pixel (16, 20) changes from light green to blue. Check whether the sequence at pixel (24, 8) and the other settings stay unchanged. | Proposé · orange |
| Observed | Receiver 1 changed its output color to cyan. The sequence and the other settings stayed in place. | The recoloring of receiver 1 at pixel (16, 20) changed from light green to blue. The new color matches the planned setting. The sequence and the other settings stayed unchanged. | The recoloring of receiver 1 at pixel (16, 20) changed from light green to blue. The new color matches the planned setting. The sequence and the other settings stayed unchanged. | Proposé · orange |

### HPDL L3 A16 · geste 7 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 15, 11, 12, 13, 14 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The model covers all 9 units with 3 captures and 1 color change using the current settings. Launch tests that prediction. | The current settings match the modeled arrangement. The model predicts 3 captures and 1 recoloring for all 9 pieces. The launch with Space tests the prediction. | The current settings match the modeled arrangement. The model predicts 3 captures and 1 recoloring for all 9 pieces. The launch with Space tests the prediction. | Proposé · blanc |
| Check | Watch whether the sequence is processed completely and whether the level advances. | Check whether the receivers process all 9 pieces. Check whether the level advances. | Check whether the receivers process all 9 pieces. Check whether the level advances. | Proposé · blanc |
| Observed | In the winning animation the strip fills as the sequence indicators change. The last frame of that measurement shows all 9 units marked and the strip full. The game recorded another completed level. | SIC completed level 3. | SIC completed level 3. | Réservé · orange |

### HPDL L4 A23 · geste 7 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 22, 18, 19, 20, 21 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The model covers all 10 units with 4 captures using the current settings. Launch tests that prediction. | The current settings match the modeled arrangement. The model predicts 4 captures for all 10 pieces. The launch with Space tests the prediction. | The current settings match the modeled arrangement. The model predicts 4 captures for all 10 pieces. The launch with Space tests the prediction. | Proposé · blanc |
| Check | Watch whether the sequence is processed completely and whether the level advances. | Check whether the receivers process all 10 pieces. Check whether the level advances. | Check whether the receivers process all 10 pieces. Check whether the level advances. | Proposé · blanc |
| Observed | In the winning animation the strip fills as the sequence indicators change. The last frame of that measurement shows all 10 units marked and the strip full. The game recorded another completed level. | SIC completed level 4. | SIC completed level 4. | Réservé · orange |

### HPDL L5 A24 · geste 1 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 23 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The projected arrangement covers all 13 units. It needs receiver 1 to use output color cyan. | The modeled arrangement requires receiver 1 at pixel (11, 15) to produce blue. Click should change the planned recoloring at pixel (16, 14) from light green to purple, but the planned setting requires 1 remaining change after Click to reach blue. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 11 commands includes 1 launch. | The modeled arrangement requires receiver 1 at pixel (11, 15) to produce blue. Click should change the planned recoloring at pixel (16, 14) from light green to purple, but the planned setting requires 1 remaining change after Click to reach blue. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 11 commands includes 1 launch. | Proposé · orange |
| Check | The output color should change from light gray to purple. The sequence and the other settings should stay in place. | Check whether the planned recoloring at pixel (16, 14) changes from light green to purple. Check whether the sequence at pixel (32, 8) and the other settings stay unchanged. | Check whether the planned recoloring at pixel (16, 14) changes from light green to purple. Check whether the sequence at pixel (32, 8) and the other settings stay unchanged. | Proposé · orange |
| Observed | Receiver 1 changed its output color to purple. The sequence and the other settings stayed in place. | The recoloring of receiver 1 at pixel (16, 14) changed from light green to purple. The plan requires 1 additional change to reach blue. The sequence and the other settings stayed unchanged. | The recoloring of receiver 1 at pixel (16, 14) changed from light green to purple. The plan requires 1 additional change to reach blue. The sequence and the other settings stayed unchanged. | Proposé · orange |

### HPDL L5 A25 · geste 2 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 24 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The projected arrangement covers all 13 units. It needs receiver 1 to use output color cyan. | The modeled arrangement requires receiver 1 at pixel (11, 15) to produce blue. Click should change the planned recoloring at pixel (16, 14) from purple to blue. The next change should reach the planned setting. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 10 commands includes 1 launch. | The modeled arrangement requires receiver 1 at pixel (11, 15) to produce blue. Click should change the planned recoloring at pixel (16, 14) from purple to blue. The next change should reach the planned setting. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 10 commands includes 1 launch. | Proposé · orange |
| Check | The output color should change from purple to cyan. The sequence and the other settings should stay in place. | Check whether the planned recoloring at pixel (16, 14) changes from purple to blue. Check whether the sequence at pixel (32, 8) and the other settings stay unchanged. | Check whether the planned recoloring at pixel (16, 14) changes from purple to blue. Check whether the sequence at pixel (32, 8) and the other settings stay unchanged. | Proposé · orange |
| Observed | Receiver 1 changed its output color to cyan. The sequence and the other settings stayed in place. | The recoloring of receiver 1 at pixel (16, 14) changed from purple to blue. The new color matches the planned setting. The sequence and the other settings stayed unchanged. | The recoloring of receiver 1 at pixel (16, 14) changed from purple to blue. The new color matches the planned setting. The sequence and the other settings stayed unchanged. | Proposé · orange |

### HPDL L5 A26 · geste 3 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 25, 24 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The projected arrangement covers all 13 units. It needs receiver 2 to use capacity 3. | The modeled arrangement requires 3 slots at the selected receiver at pixel (31, 15). Click should change the capacity at pixel (31, 17) from 1 slot to 2 slots. The planned setting requires 1 remaining change after Click. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 9 commands includes 1 launch. | The modeled arrangement requires 3 slots at the selected receiver at pixel (31, 15). Click should change the capacity at pixel (31, 17) from 1 slot to 2 slots. The planned setting requires 1 remaining change after Click. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 9 commands includes 1 launch. | Proposé · orange |
| Check | The capacity should change from 1 to 2. The sequence and the other settings should stay in place. | Check whether the capacity at pixel (31, 17) changes from 1 slot to 2 slots. Check whether the sequence at pixel (32, 8) and the other settings stay unchanged. | Check whether the capacity at pixel (31, 17) changes from 1 slot to 2 slots. Check whether the sequence at pixel (32, 8) and the other settings stay unchanged. | Proposé · orange |
| Observed | Receiver 2 changed its capacity to 2. The sequence and the other settings stayed in place. | The capacity of receiver 2 at pixel (31, 17) changed from 1 slot to 2 slots. The plan requires 1 additional change to reach 3 slots. The sequence and the other settings stayed unchanged. | The capacity of receiver 2 at pixel (31, 17) changed from 1 slot to 2 slots. The plan requires 1 additional change to reach 3 slots. The sequence and the other settings stayed unchanged. | Proposé · orange |

### HPDL L5 A32 · geste 9 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 31, 27, 28, 29, 30 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The projected arrangement covers all 13 units. It needs receiver 6 to use output color light gray. | The modeled arrangement requires receiver 6 at pixel (55, 31) to produce light green. Click should change the planned recoloring at pixel (60, 30) from blue to red, but the planned setting requires 1 remaining change after Click to reach light green. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 3 commands includes 1 launch. | The modeled arrangement requires receiver 6 at pixel (55, 31) to produce light green. Click should change the planned recoloring at pixel (60, 30) from blue to red, but the planned setting requires 1 remaining change after Click to reach light green. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 3 commands includes 1 launch. | Proposé · orange |
| Check | The output color should change from cyan to red. The sequence and the other settings should stay in place. | Check whether the planned recoloring at pixel (60, 30) changes from blue to red. Check whether the sequence at pixel (32, 8) and the other settings stay unchanged. | Check whether the planned recoloring at pixel (60, 30) changes from blue to red. Check whether the sequence at pixel (32, 8) and the other settings stay unchanged. | Proposé · orange |
| Observed | Receiver 6 changed its output color to red. The sequence and the other settings stayed in place. | The recoloring of receiver 6 at pixel (60, 30) changed from blue to red. The plan requires 1 additional change to reach light green. The sequence and the other settings stayed unchanged. | The recoloring of receiver 6 at pixel (60, 30) changed from blue to red. The plan requires 1 additional change to reach light green. The sequence and the other settings stayed unchanged. | Proposé · orange |

### HPDL L5 A33 · geste 10 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 32, 28, 29, 30, 31 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The projected arrangement covers all 13 units. It needs receiver 6 to use output color light gray. | The modeled arrangement requires receiver 6 at pixel (55, 31) to produce light green. Click should change the planned recoloring at pixel (60, 30) from red to light green. The next change should reach the planned setting. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 2 commands includes 1 launch. | The modeled arrangement requires receiver 6 at pixel (55, 31) to produce light green. Click should change the planned recoloring at pixel (60, 30) from red to light green. The next change should reach the planned setting. The model predicts 4 captures and 2 recolorings for all 13 pieces. The route of 2 commands includes 1 launch. | Proposé · orange |
| Check | The output color should change from red to light gray. The sequence and the other settings should stay in place. | Check whether the planned recoloring at pixel (60, 30) changes from red to light green. Check whether the sequence at pixel (32, 8) and the other settings stay unchanged. | Check whether the planned recoloring at pixel (60, 30) changes from red to light green. Check whether the sequence at pixel (32, 8) and the other settings stay unchanged. | Proposé · orange |
| Observed | Receiver 6 changed its output color to light gray. The sequence and the other settings stayed in place. | The recoloring of receiver 6 at pixel (60, 30) changed from red to light green. The new color matches the planned setting. The sequence and the other settings stayed unchanged. | The recoloring of receiver 6 at pixel (60, 30) changed from red to light green. The new color matches the planned setting. The sequence and the other settings stayed unchanged. | Proposé · orange |

### HPDL L5 A34 · geste 11 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 33, 29, 30, 31, 32 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The model covers all 13 units with 4 captures and 2 color changes using the current settings. Launch tests that prediction. | The current settings match the modeled arrangement. The model predicts 4 captures and 2 recolorings for all 13 pieces. The launch with Space tests the prediction. | The current settings match the modeled arrangement. The model predicts 4 captures and 2 recolorings for all 13 pieces. The launch with Space tests the prediction. | Proposé · blanc |
| Check | Watch whether the sequence is processed completely and whether the level advances. | Check whether the receivers process all 13 pieces. Check whether the level advances. | Check whether the receivers process all 13 pieces. Check whether the level advances. | Proposé · blanc |
| Observed | In the winning animation the strip fills as the sequence indicators change. The last frame of that measurement shows all 13 units marked and the strip full. The game recorded another completed level. | SIC completed level 5. | SIC completed level 5. | Réservé · orange |

### HPDL L6 A35 · geste 1 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 34 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The projected arrangement covers all 18 units. It needs receiver 1 to use output color purple. | The modeled arrangement requires receiver 1 at pixel (11, 15) to produce purple. Click should change the planned recoloring at pixel (16, 14) from blue to yellow, but the planned setting requires 1 remaining change after Click to reach purple. The model predicts 6 captures and 2 recolorings for all 18 pieces. The route of 20 commands includes 1 launch. | The modeled arrangement requires receiver 1 at pixel (11, 15) to produce purple. Click should change the planned recoloring at pixel (16, 14) from blue to yellow, but the planned setting requires 1 remaining change after Click to reach purple. The model predicts 6 captures and 2 recolorings for all 18 pieces. The route of 20 commands includes 1 launch. | Proposé · orange |
| Check | The output color should change from cyan to yellow. The sequence and the other settings should stay in place. | Check whether the planned recoloring at pixel (16, 14) changes from blue to yellow. Check whether the sequence at pixel (33, 7) and the other settings stay unchanged. | Check whether the planned recoloring at pixel (16, 14) changes from blue to yellow. Check whether the sequence at pixel (33, 7) and the other settings stay unchanged. | Proposé · orange |
| Observed | Receiver 1 changed its output color to yellow. The sequence and the other settings stayed in place. | The recoloring of receiver 1 at pixel (16, 14) changed from blue to yellow. The plan requires 1 additional change to reach purple. The sequence and the other settings stayed unchanged. | The recoloring of receiver 1 at pixel (16, 14) changed from blue to yellow. The plan requires 1 additional change to reach purple. The sequence and the other settings stayed unchanged. | Proposé · orange |

### HPDL L6 A36 · geste 2 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 35 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The projected arrangement covers all 18 units. It needs receiver 1 to use output color purple. | The modeled arrangement requires receiver 1 at pixel (11, 15) to produce purple. Click should change the planned recoloring at pixel (16, 14) from yellow to purple. The next change should reach the planned setting. The model predicts 6 captures and 2 recolorings for all 18 pieces. The route of 19 commands includes 1 launch. | The modeled arrangement requires receiver 1 at pixel (11, 15) to produce purple. Click should change the planned recoloring at pixel (16, 14) from yellow to purple. The next change should reach the planned setting. The model predicts 6 captures and 2 recolorings for all 18 pieces. The route of 19 commands includes 1 launch. | Proposé · orange |
| Check | The output color should change from yellow to purple. The sequence and the other settings should stay in place. | Check whether the planned recoloring at pixel (16, 14) changes from yellow to purple. Check whether the sequence at pixel (33, 7) and the other settings stay unchanged. | Check whether the planned recoloring at pixel (16, 14) changes from yellow to purple. Check whether the sequence at pixel (33, 7) and the other settings stay unchanged. | Proposé · orange |
| Observed | Receiver 1 changed its output color to purple. The sequence and the other settings stayed in place. | The recoloring of receiver 1 at pixel (16, 14) changed from yellow to purple. The new color matches the planned setting. The sequence and the other settings stayed unchanged. | The recoloring of receiver 1 at pixel (16, 14) changed from yellow to purple. The new color matches the planned setting. The sequence and the other settings stayed unchanged. | Proposé · orange |

### HPDL L6 A44 · geste 10 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 43, 39, 40, 41, 42 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The projected arrangement covers all 18 units. It needs receiver 4 to use color filter cyan. | The modeled arrangement requires the cyan filter of the selected receiver at pixel (15, 31). Click should change the filter at pixel (10, 30) from purple to blue. The planned setting requires 1 remaining change after Click. The model predicts 6 captures and 2 recolorings for all 18 pieces. The route of 11 commands includes 1 launch. | The modeled arrangement requires the cyan filter of the selected receiver at pixel (15, 31). Click should change the filter at pixel (10, 30) from purple to blue. The planned setting requires 1 remaining change after Click. The model predicts 6 captures and 2 recolorings for all 18 pieces. The route of 11 commands includes 1 launch. | Proposé · orange |
| Check | The color filter should change from purple to cyan. The sequence and the other settings should stay in place. | Check whether the filter at pixel (10, 30) changes from purple to blue. Check whether the sequence at pixel (33, 7) and the other settings stay unchanged. | Check whether the filter at pixel (10, 30) changes from purple to blue. Check whether the sequence at pixel (33, 7) and the other settings stay unchanged. | Proposé · orange |
| Observed | Receiver 4 changed its color filter to cyan. The sequence and the other settings stayed in place. | The filter of receiver 4 at pixel (10, 30) changed from purple to blue. The plan requires 1 additional change to reach cyan. The sequence and the other settings stayed unchanged. | The filter of receiver 4 at pixel (10, 30) changed from purple to blue. The plan requires 1 additional change to reach cyan. The sequence and the other settings stayed unchanged. | Proposé · orange |

### HPDL L6 A45 · geste 11 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 44, 40, 41, 42, 43 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The projected arrangement covers all 18 units. It needs receiver 4 to use color filter cyan. | The modeled arrangement requires the cyan filter of the selected receiver at pixel (15, 31). Click should change the filter at pixel (10, 30) from blue to cyan. The next change should reach the planned setting. The model predicts 6 captures and 2 recolorings for all 18 pieces. The route of 10 commands includes 1 launch. | The modeled arrangement requires the cyan filter of the selected receiver at pixel (15, 31). Click should change the filter at pixel (10, 30) from blue to cyan. The next change should reach the planned setting. The model predicts 6 captures and 2 recolorings for all 18 pieces. The route of 10 commands includes 1 launch. | Proposé · orange |
| Check | The color filter should change from cyan to cyan. The sequence and the other settings should stay in place. | Check whether the filter at pixel (10, 30) changes from blue to cyan. Check whether the sequence at pixel (33, 7) and the other settings stay unchanged. | Check whether the filter at pixel (10, 30) changes from blue to cyan. Check whether the sequence at pixel (33, 7) and the other settings stay unchanged. | Proposé · orange |
| Observed | Receiver 4 changed its color filter to cyan. The sequence and the other settings stayed in place. | The filter of receiver 4 at pixel (10, 30) changed from blue to cyan. The new filter matches the planned setting. The sequence and the other settings stayed unchanged. | The filter of receiver 4 at pixel (10, 30) changed from blue to cyan. The new filter matches the planned setting. The sequence and the other settings stayed unchanged. | Proposé · orange |

### HPDL L6 A48 · geste 14 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 47, 43, 44, 45, 46 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The projected arrangement covers all 18 units. It needs receiver 6 to use output color yellow. | The modeled arrangement requires receiver 6 at pixel (55, 31) to produce yellow. Click should change the planned recoloring at pixel (60, 30) from light green to purple, but the planned setting requires 1 remaining change after Click to reach yellow. The model predicts 6 captures and 2 recolorings for all 18 pieces. The route of 7 commands includes 1 launch. | The modeled arrangement requires receiver 6 at pixel (55, 31) to produce yellow. Click should change the planned recoloring at pixel (60, 30) from light green to purple, but the planned setting requires 1 remaining change after Click to reach yellow. The model predicts 6 captures and 2 recolorings for all 18 pieces. The route of 7 commands includes 1 launch. | Proposé · orange |
| Check | The output color should change from light gray to purple. The sequence and the other settings should stay in place. | Check whether the planned recoloring at pixel (60, 30) changes from light green to purple. Check whether the sequence at pixel (33, 7) and the other settings stay unchanged. | Check whether the planned recoloring at pixel (60, 30) changes from light green to purple. Check whether the sequence at pixel (33, 7) and the other settings stay unchanged. | Proposé · orange |
| Observed | Receiver 6 changed its output color to purple. The sequence and the other settings stayed in place. | The recoloring of receiver 6 at pixel (60, 30) changed from light green to purple. The plan requires 1 additional change to reach yellow. The sequence and the other settings stayed unchanged. | The recoloring of receiver 6 at pixel (60, 30) changed from light green to purple. The plan requires 1 additional change to reach yellow. The sequence and the other settings stayed unchanged. | Proposé · orange |

### HPDL L6 A49 · geste 15 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 48, 44, 45, 46, 47 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The projected arrangement covers all 18 units. It needs receiver 6 to use output color yellow. | The modeled arrangement requires receiver 6 at pixel (55, 31) to produce yellow. Click should change the planned recoloring at pixel (60, 30) from purple to yellow. The next change should reach the planned setting. The model predicts 6 captures and 2 recolorings for all 18 pieces. The route of 6 commands includes 1 launch. | The modeled arrangement requires receiver 6 at pixel (55, 31) to produce yellow. Click should change the planned recoloring at pixel (60, 30) from purple to yellow. The next change should reach the planned setting. The model predicts 6 captures and 2 recolorings for all 18 pieces. The route of 6 commands includes 1 launch. | Proposé · orange |
| Check | The output color should change from purple to yellow. The sequence and the other settings should stay in place. | Check whether the planned recoloring at pixel (60, 30) changes from purple to yellow. Check whether the sequence at pixel (33, 7) and the other settings stay unchanged. | Check whether the planned recoloring at pixel (60, 30) changes from purple to yellow. Check whether the sequence at pixel (33, 7) and the other settings stay unchanged. | Proposé · orange |
| Observed | Receiver 6 changed its output color to yellow. The sequence and the other settings stayed in place. | The recoloring of receiver 6 at pixel (60, 30) changed from purple to yellow. The new color matches the planned setting. The sequence and the other settings stayed unchanged. | The recoloring of receiver 6 at pixel (60, 30) changed from purple to yellow. The new color matches the planned setting. The sequence and the other settings stayed unchanged. | Proposé · orange |

### HPDL L6 A54 · geste 20 du niveau

Critère `window-coverage.covering-configuration.v1` · preuves 53, 49, 50, 51, 52 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230101)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The model covers all 18 units with 6 captures and 2 color changes using the current settings. Launch tests that prediction. | The current settings match the modeled arrangement. The model predicts 6 captures and 2 recolorings for all 18 pieces. The launch with Space tests the prediction. | The current settings match the modeled arrangement. The model predicts 6 captures and 2 recolorings for all 18 pieces. The launch with Space tests the prediction. | Proposé · blanc |
| Check | Watch whether the sequence is processed completely and whether the level advances. | Check whether the receivers process all 18 pieces. Check whether the level advances. | Check whether the receivers process all 18 pieces. Check whether the level advances. | Proposé · blanc |
| Observed | In the winning animation the strip fills as the sequence indicators change. The last frame of that measurement shows all 18 units marked and the strip full. The game recorded another completed level. | SIC completed level 6. | SIC completed level 6. | Réservé · orange |
