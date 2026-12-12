# CRAF

### CRAF L1 A1 · geste 1 du niveau

Critère `symbols.select_indicated_symbol` · preuves 0 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The guide points to the solid yellow symbol. The workspace needs a selection before SIC can try using it. | The guide marks the yellow solid symbol at pixel (5, 12). SIC must select this symbol to use it. | The guide marks the yellow solid symbol at pixel (5, 12). SIC must select this symbol to use it. | Proposé · orange |
| Check | Check whether a selection outline appears around the stocked symbol. | Check whether the selection outline of the yellow solid symbol appears at pixel (5, 12). | Check whether the selection outline of the yellow solid symbol appears at pixel (5, 12). | Proposé · orange |
| Observed | A selection outline appeared around the stocked symbol at row 12, column 5. | A selection outline marked the yellow symbol at pixel (5, 12) in the stock. | A selection outline marked the yellow symbol at pixel (5, 12) in the stock. | Proposé · orange |

### CRAF L1 A2 · geste 2 du niveau

Critère `symbols.load_indicated_operand` · preuves 1 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The indicated position needs an input for the operation. A symbol is already selected, so SIC can test placing it there. | The indicated operation needs an input. The selected yellow symbol at pixel (5, 12) may fill the slot of the operand at pixel (47, 15). | The indicated operation needs an input. The selected yellow symbol at pixel (5, 12) may fill the slot of the operand at pixel (47, 15). | Proposé · orange |
| Check | Check whether the symbol appears in the operand slot and the selection outline goes away. | Check whether the yellow symbol appears in the slot of the operand at pixel (47, 15). Check whether the selection outline disappears. | Check whether the yellow symbol appears in the slot of the operand at pixel (47, 15). Check whether the selection outline disappears. | Proposé · orange |
| Observed | The input slot at row 15, column 47 now shows yellow. The selection outline disappeared. | The selected yellow symbol filled the indicated slot at pixel (47, 15). The selection outline disappeared from the stock. | The selected yellow symbol filled the indicated slot at pixel (47, 15). The selection outline disappeared from the stock. | Proposé · orange |

### CRAF L1 A5 · geste 5 du niveau

Critère `symbols.apply_indicated_transformation` · preuves 4, 1, 2, 3 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The loaded inputs match those shown on one side of the diagram. Applying the operation tests the output shown on the other side. | 1 yellow symbol and 1 blue symbol match the inputs of the visible recipe. The operation at pixel (49, 22) may produce 1 green symbol. | 1 yellow symbol and 1 blue symbol match the inputs of the visible recipe. The operation at pixel (49, 22) may produce 1 green symbol. | Proposé · blanc |
| Check | Compare the emptied input slots and the symbols returned to stock with the output side of the diagram. | Check whether the operation at pixel (49, 22) clears the slots of the inputs. Check whether 1 green symbol appears in the stock. | Check whether the operation at pixel (49, 22) clears the slots of the inputs. Check whether 1 green symbol appears in the stock. | Proposé · blanc |
| Observed | Both input positions changed together. The new symbols included the colors and quantities shown in the recipe. | Both loaded positions changed at pixel (47, 15) and pixel (55, 15). The result of the recipe included 1 green symbol. | Both loaded positions changed at pixel (47, 15) and pixel (55, 15). The result of the recipe included 1 green symbol. | Proposé · orange |

### CRAF L1 A7 · geste 7 du niveau

Critère `symbols.deliver_matching_symbol` · preuves 6, 2, 3, 4, 5 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The selected symbol matches the hollow request shown by the guide, giving SIC a direct delivery to test. | The selected green symbol at pixel (5, 22) matches the open request with the green outline at pixel (51, 45). Click at pixel (51, 45) tests the delivery of this symbol. | The selected green symbol at pixel (5, 22) matches the open request with the green outline at pixel (51, 45). Click at pixel (51, 45) tests the delivery of this symbol. | Proposé · orange |
| Check | Look for the request to fill, then check whether the game advances. | Check whether the green symbol fills the open request with the green outline at pixel (51, 45) and the selection outline disappears. Check whether the game advances. | Check whether the green symbol fills the open request with the green outline at pixel (51, 45) and the selection outline disappears. Check whether the game advances. | Proposé · orange |
| Observed | The matching request at row 45, column 51 now shows green. The selection outline disappeared. | The selected green symbol filled the matching request at pixel (51, 45). The selection outline disappeared from the stock. The level did not advance. | The selected green symbol filled the matching request at pixel (51, 45). The selection outline disappeared from the stock. The level did not advance. | Proposé · orange |

### CRAF L1 A9 · geste 9 du niveau

Critère `symbols.deliver_matching_symbol` · preuves 8, 4, 5, 6, 7 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The selected symbol matches the hollow request shown by the guide, giving SIC a direct delivery to test. | The selected cyan symbol at pixel (5, 32) matches the open request with the cyan outline at pixel (51, 51). Click at pixel (51, 51) tests the delivery of this symbol. | The selected cyan symbol at pixel (5, 32) matches the open request with the cyan outline at pixel (51, 51). Click at pixel (51, 51) tests the delivery of this symbol. | Proposé · orange |
| Check | Look for the request to fill, then check whether the game advances. | Check whether the cyan symbol fills the open request with the cyan outline at pixel (51, 51) and the selection outline disappears. Check whether the game advances. | Check whether the cyan symbol fills the open request with the cyan outline at pixel (51, 51) and the selection outline disappears. Check whether the game advances. | Proposé · orange |
| Observed | The board at submission shows the selected symbol alongside its matching request. The game accepted the delivery. The game recorded another completed level. | The selected cyan symbol matched the request at pixel (51, 51) before the submission. The game accepted the delivery. SIC completed level 1. | The selected cyan symbol matched the request at pixel (51, 51) before the submission. The game accepted the delivery. SIC completed level 1. | Proposé · orange |

### CRAF L2 A11 · geste 2 du niveau

Critère `symbols.deliver_matching_symbol` · preuves 10, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The selected pink symbol matches the open request, so it can be delivered without another operation. | The selected pink symbol matches the open request at pixel (48, 45) so this symbol can satisfy the request without an additional operation. | The selected pink symbol matches the open request at pixel (48, 45) so this symbol can satisfy the request without an additional operation. | Proposé · orange |
| Check | Look for the request to fill, then check whether the game advances. | Check whether the pink symbol fills the open request at pixel (48, 45) and the selection outline disappears. Check whether the game advances. | Check whether the pink symbol fills the open request at pixel (48, 45) and the selection outline disappears. Check whether the game advances. | Proposé · orange |
| Observed | The matching request at row 45, column 48 now shows pink. The selection outline disappeared. | The selected pink symbol filled the matching request at pixel (48, 45). The selection outline disappeared from the stock. The level did not advance. | The selected pink symbol filled the matching request at pixel (48, 45). The selection outline disappeared from the stock. The level did not advance. | Proposé · orange |

### CRAF L2 A13 · geste 4 du niveau

Critère `symbols.deliver_matching_symbol` · preuves 12, 10, 11, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The selected cyan symbol matches the open request, so it can be delivered without another operation. | The selected cyan symbol matches the open request at pixel (48, 51) so this symbol can satisfy the request without an additional operation. | The selected cyan symbol matches the open request at pixel (48, 51) so this symbol can satisfy the request without an additional operation. | Proposé · orange |
| Check | Look for the request to fill, then check whether the game advances. | Check whether the cyan symbol fills the open request at pixel (48, 51) and the selection outline disappears. Check whether the game advances. | Check whether the cyan symbol fills the open request at pixel (48, 51) and the selection outline disappears. Check whether the game advances. | Proposé · orange |
| Observed | The matching request at row 51, column 48 now shows cyan. The selection outline disappeared. | The selected cyan symbol filled the matching request at pixel (48, 51). The selection outline disappeared from the stock. The level did not advance. | The selected cyan symbol filled the matching request at pixel (48, 51). The selection outline disappeared from the stock. The level did not advance. | Proposé · orange |

### CRAF L2 A14 · geste 5 du niveau

Critère `symbols.select_indicated_symbol` · preuves 13, 10, 11, 12, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The planned operation needs the magenta symbol currently in stock. | The visible recipe needs 1 magenta symbol and 1 yellow symbol to produce 1 green symbol. Select the magenta symbol at pixel (5, 27) from the stock to supply a required input. The open request at pixel (54, 45) needs a green symbol. | The visible recipe needs 1 magenta symbol and 1 yellow symbol to produce 1 green symbol. Select the magenta symbol at pixel (5, 27) from the stock to supply a required input. The open request at pixel (54, 45) needs a green symbol. | Proposé · orange |
| Check | Check whether a selection outline appears around the stocked symbol. | Check whether the selection outline of the magenta symbol appears at pixel (5, 27). | Check whether the selection outline of the magenta symbol appears at pixel (5, 27). | Proposé · orange |
| Observed | A selection outline appeared around the stocked symbol at row 27, column 5. | A selection outline marked the magenta symbol at pixel (5, 27) in the stock. | A selection outline marked the magenta symbol at pixel (5, 27) in the stock. | Proposé · orange |

### CRAF L3 A22 · geste 2 du niveau

Critère `symbols.deliver_matching_symbol` · preuves 21, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The selected cyan symbol matches the open request, so it can be delivered without another operation. | The selected cyan symbol matches the open request at pixel (48, 51) so this symbol can satisfy the request without an additional operation. | The selected cyan symbol matches the open request at pixel (48, 51) so this symbol can satisfy the request without an additional operation. | Proposé · orange |
| Check | Look for the request to fill, then check whether the game advances. | Check whether the cyan symbol fills the open request at pixel (48, 51) and the selection outline disappears. Check whether the game advances. | Check whether the cyan symbol fills the open request at pixel (48, 51) and the selection outline disappears. Check whether the game advances. | Proposé · orange |
| Observed | The matching request at row 51, column 48 now shows cyan. The selection outline disappeared. | The selected cyan symbol filled the matching request at pixel (48, 51). The selection outline disappeared from the stock. The level did not advance. | The selected cyan symbol filled the matching request at pixel (48, 51). The selection outline disappeared from the stock. The level did not advance. | Proposé · orange |

### CRAF L3 A32 · geste 12 du niveau

Critère `symbols.apply_indicated_transformation` · preuves 31, 27, 28, 29, 30, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The loaded inputs match those shown on one side of the diagram. Applying the operation tests the output shown on the other side. | 1 pink symbol and 1 blue symbol match the inputs of the visible recipe. The operation at pixel (49, 22) may produce 1 green symbol and 1 magenta symbol. The open request at pixel (48, 45) needs a green symbol. | 1 pink symbol and 1 blue symbol match the inputs of the visible recipe. The operation at pixel (49, 22) may produce 1 green symbol and 1 magenta symbol. The open request at pixel (48, 45) needs a green symbol. | Proposé · blanc |
| Check | Compare the emptied input slots and the symbols returned to stock with the output side of the diagram. | Check whether the operation at pixel (49, 22) clears the slots of the inputs. Check whether 1 green symbol and 1 magenta symbol appear in the stock. | Check whether the operation at pixel (49, 22) clears the slots of the inputs. Check whether 1 green symbol and 1 magenta symbol appear in the stock. | Proposé · blanc |
| Observed | The input slots cleared. The new symbols included the colors and quantities shown in the recipe. | Both loaded slots cleared. The stock received 1 green symbol and 1 magenta symbol from the recipe. | Both loaded slots cleared. The stock received 1 green symbol and 1 magenta symbol from the recipe. | Proposé · orange |

### CRAF L3 A34 · geste 14 du niveau

Critère `symbols.deliver_matching_symbol` · preuves 33, 29, 30, 31, 32, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The selected green symbol matches the open request, so it can be delivered without another operation. | The selected green symbol matches the open request at pixel (48, 45) so this symbol can satisfy the request without an additional operation. | The selected green symbol matches the open request at pixel (48, 45) so this symbol can satisfy the request without an additional operation. | Proposé · orange |
| Check | Look for the request to fill, then check whether the game advances. | Check whether the green symbol fills the open request at pixel (48, 45) and the selection outline disappears. Check whether the game advances. | Check whether the green symbol fills the open request at pixel (48, 45) and the selection outline disappears. Check whether the game advances. | Proposé · orange |
| Observed | The matching request at row 45, column 48 now shows green. The selection outline disappeared. | The selected green symbol filled the matching request at pixel (48, 45). The selection outline disappeared from the stock. The level did not advance. | The selected green symbol filled the matching request at pixel (48, 45). The selection outline disappeared from the stock. The level did not advance. | Proposé · orange |

### CRAF L4 A38 · geste 2 du niveau

Critère `symbols.deliver_matching_symbol` · preuves 37, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The selected blue symbol matches the open request, so it can be delivered without another operation. | The selected blue symbol matches the open request at pixel (54, 45) so this symbol can satisfy the request without an additional operation. | The selected blue symbol matches the open request at pixel (54, 45) so this symbol can satisfy the request without an additional operation. | Proposé · orange |
| Check | Look for the request to fill, then check whether the game advances. | Check whether the blue symbol fills the open request at pixel (54, 45) and the selection outline disappears. Check whether the game advances. | Check whether the blue symbol fills the open request at pixel (54, 45) and the selection outline disappears. Check whether the game advances. | Proposé · orange |
| Observed | The matching request at row 45, column 54 now shows blue. The selection outline disappeared. | The selected blue symbol filled the matching request at pixel (54, 45). The selection outline disappeared from the stock. The level did not advance. | The selected blue symbol filled the matching request at pixel (54, 45). The selection outline disappeared from the stock. The level did not advance. | Proposé · orange |

### CRAF L4 A40 · geste 4 du niveau

Critère `symbols.deliver_matching_symbol` · preuves 39, 37, 38, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The selected cyan symbol matches the open request, so it can be delivered without another operation. | The selected cyan symbol matches the open request at pixel (48, 51) so this symbol can satisfy the request without an additional operation. | The selected cyan symbol matches the open request at pixel (48, 51) so this symbol can satisfy the request without an additional operation. | Proposé · orange |
| Check | Look for the request to fill, then check whether the game advances. | Check whether the cyan symbol fills the open request at pixel (48, 51) and the selection outline disappears. Check whether the game advances. | Check whether the cyan symbol fills the open request at pixel (48, 51) and the selection outline disappears. Check whether the game advances. | Proposé · orange |
| Observed | The matching request at row 51, column 48 now shows cyan. The selection outline disappeared. | The selected cyan symbol filled the matching request at pixel (48, 51). The selection outline disappeared from the stock. The level did not advance. | The selected cyan symbol filled the matching request at pixel (48, 51). The selection outline disappeared from the stock. The level did not advance. | Proposé · orange |

### CRAF L4 A48 · geste 12 du niveau

Critère `symbols.apply_indicated_transformation` · preuves 47, 43, 44, 45, 46, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | A later recipe needs the symbol this operation can produce. The loaded inputs match the diagram. | 1 pink symbol matches the input of the visible recipe. The operation at pixel (53, 22) may produce 2 blue symbols. A later recipe needs 1 green symbol and 1 blue symbol to produce 1 magenta symbol. | 1 pink symbol matches the input of the visible recipe. The operation at pixel (53, 22) may produce 2 blue symbols. A later recipe needs 1 green symbol and 1 blue symbol to produce 1 magenta symbol. | Proposé · blanc |
| Check | Compare the emptied input slots and the symbols returned to stock with the output side of the diagram. | Check whether the operation at pixel (53, 22) clears the slot of the input. Check whether 2 blue symbols appear in the stock. | Check whether the operation at pixel (53, 22) clears the slot of the input. Check whether 2 blue symbols appear in the stock. | Proposé · blanc |
| Observed | The input slots cleared. The new symbols included the colors and quantities shown in the recipe. | The loaded slot cleared. The stock received 2 blue symbols from the recipe. | The loaded slot cleared. The stock received 2 blue symbols from the recipe. | Proposé · orange |

### CRAF L5 A57 · geste 2 du niveau

Critère `symbols.deliver_matching_symbol` · preuves 56, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The selected cyan symbol matches the open request, so it can be delivered without another operation. | The selected cyan symbol matches the open request at pixel (48, 51) so this symbol can satisfy the request without an additional operation. | The selected cyan symbol matches the open request at pixel (48, 51) so this symbol can satisfy the request without an additional operation. | Proposé · orange |
| Check | Look for the request to fill, then check whether the game advances. | Check whether the cyan symbol fills the open request at pixel (48, 51) and the selection outline disappears. Check whether the game advances. | Check whether the cyan symbol fills the open request at pixel (48, 51) and the selection outline disappears. Check whether the game advances. | Proposé · orange |
| Observed | The matching request at row 51, column 48 now shows cyan. The selection outline disappeared. | The selected cyan symbol filled the matching request at pixel (48, 51). The selection outline disappeared from the stock. The level did not advance. | The selected cyan symbol filled the matching request at pixel (48, 51). The selection outline disappeared from the stock. The level did not advance. | Proposé · orange |

### CRAF L5 A67 · geste 12 du niveau

Critère `symbols.deliver_matching_symbol` · preuves 66, 62, 63, 64, 65, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The selected green symbol matches the open request, so it can be delivered without another operation. | The selected green symbol matches the open request at pixel (48, 45) so this symbol can satisfy the request without an additional operation. | The selected green symbol matches the open request at pixel (48, 45) so this symbol can satisfy the request without an additional operation. | Proposé · orange |
| Check | Look for the request to fill, then check whether the game advances. | Check whether the green symbol fills the open request at pixel (48, 45) and the selection outline disappears. Check whether the game advances. | Check whether the green symbol fills the open request at pixel (48, 45) and the selection outline disappears. Check whether the game advances. | Proposé · orange |
| Observed | The matching request at row 45, column 48 now shows green. The selection outline disappeared. | The selected green symbol filled the matching request at pixel (48, 45). The selection outline disappeared from the stock. The level did not advance. | The selected green symbol filled the matching request at pixel (48, 45). The selection outline disappeared from the stock. The level did not advance. | Proposé · orange |

### CRAF L6 A81 · geste 2 du niveau

Critère `symbols.deliver_matching_symbol` · preuves 80, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The selected cyan symbol matches the open request, so it can be delivered without another operation. | The selected cyan symbol matches the open request at pixel (48, 51) so this symbol can satisfy the request without an additional operation. | The selected cyan symbol matches the open request at pixel (48, 51) so this symbol can satisfy the request without an additional operation. | Proposé · orange |
| Check | Look for the request to fill, then check whether the game advances. | Check whether the cyan symbol fills the open request at pixel (48, 51) and the selection outline disappears. Check whether the game advances. | Check whether the cyan symbol fills the open request at pixel (48, 51) and the selection outline disappears. Check whether the game advances. | Proposé · orange |
| Observed | The matching request at row 51, column 48 now shows cyan. The selection outline disappeared. | The selected cyan symbol filled the matching request at pixel (48, 51). The selection outline disappeared from the stock. The level did not advance. | The selected cyan symbol filled the matching request at pixel (48, 51). The selection outline disappeared from the stock. The level did not advance. | Proposé · orange |

### CRAF L6 A82 · geste 3 du niveau

Critère `symbols.select_indicated_symbol` · preuves 81, 80, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The planned operation needs the pink symbol currently in stock. | The visible recipe needs 1 pink symbol to produce 2 blue symbols. Select the pink symbol at pixel (5, 27) from the stock to supply a required input. The open request at pixel (54, 45) needs a blue symbol. The visible recipe can supply the open request and a later recipe. A later recipe needs 1 yellow symbol and 1 blue symbol to produce 1 green symbol. | The visible recipe needs 1 pink symbol to produce 2 blue symbols. Select the pink symbol at pixel (5, 27) from the stock to supply a required input. The open request at pixel (54, 45) needs a blue symbol. The visible recipe can supply the open request and a later recipe. A later recipe needs 1 yellow symbol and 1 blue symbol to produce 1 green symbol. | Proposé · orange |
| Check | Check whether a selection outline appears around the stocked symbol. | Check whether the selection outline of the pink symbol appears at pixel (5, 27). | Check whether the selection outline of the pink symbol appears at pixel (5, 27). | Proposé · orange |
| Observed | A selection outline appeared around the stocked symbol at row 27, column 5. | A selection outline marked the pink symbol at pixel (5, 27) in the stock. | A selection outline marked the pink symbol at pixel (5, 27) in the stock. | Proposé · orange |

### CRAF L6 A83 · geste 4 du niveau

Critère `symbols.load_indicated_operand` · preuves 82, 80, 81, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The selected pink symbol is the next input shown by the recipe. Its operand slot is empty. | The selected pink symbol matches the next input of the visible recipe. The slot of the operand at pixel (51, 30) is empty. | The selected pink symbol matches the next input of the visible recipe. The slot of the operand at pixel (51, 30) is empty. | Proposé · blanc |
| Check | Check whether the symbol appears in the operand slot and the selection outline goes away. | Check whether the pink symbol appears in the slot of the operand at pixel (51, 30). Check whether the selection outline disappears. | Check whether the pink symbol appears in the slot of the operand at pixel (51, 30). Check whether the selection outline disappears. | Proposé · blanc |
| Observed | The input slot at row 30, column 51 now shows pink. The selection outline disappeared. | The selected pink symbol filled the indicated slot at pixel (51, 30). The selection outline disappeared from the stock. | The selected pink symbol filled the indicated slot at pixel (51, 30). The selection outline disappeared from the stock. | Proposé · orange |

### CRAF L6 A84 · geste 5 du niveau

Critère `symbols.apply_indicated_transformation` · preuves 83, 80, 81, 82, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The loaded inputs match those shown on one side of the diagram. Applying the operation tests the output shown on the other side. | 1 pink symbol matches the input of the visible recipe. The operation at pixel (53, 22) may produce 2 blue symbols. The open request at pixel (54, 45) needs a blue symbol. 2 blue symbols can supply the open request and a later recipe. | 1 pink symbol matches the input of the visible recipe. The operation at pixel (53, 22) may produce 2 blue symbols. The open request at pixel (54, 45) needs a blue symbol. 2 blue symbols can supply the open request and a later recipe. | Proposé · orange |
| Check | Compare the emptied input slots and the symbols returned to stock with the output side of the diagram. | Check whether the operation at pixel (53, 22) clears the slot of the input. Check whether 2 blue symbols appear in the stock. | Check whether the operation at pixel (53, 22) clears the slot of the input. Check whether 2 blue symbols appear in the stock. | Proposé · orange |
| Observed | The input slots cleared. The new symbols included the colors and quantities shown in the recipe. | The loaded slot cleared. The stock received 2 blue symbols from the recipe. | The loaded slot cleared. The stock received 2 blue symbols from the recipe. | Proposé · orange |

### CRAF L6 A85 · geste 6 du niveau

Critère `symbols.select_indicated_symbol` · preuves 84, 80, 81, 82, 83, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The open request needs the blue symbol currently in stock. | The blue symbol at pixel (5, 17) is in the stock. The open request at pixel (54, 45) needs this symbol. | The blue symbol at pixel (5, 17) is in the stock. The open request at pixel (54, 45) needs this symbol. | Proposé · blanc |
| Check | Check whether a selection outline appears around the stocked symbol. | Check whether the selection outline of the blue symbol appears at pixel (5, 17). | Check whether the selection outline of the blue symbol appears at pixel (5, 17). | Proposé · blanc |
| Observed | A selection outline appeared around the stocked symbol at row 17, column 5. | A selection outline marked the blue symbol at pixel (5, 17) in the stock. | A selection outline marked the blue symbol at pixel (5, 17) in the stock. | Proposé · orange |

### CRAF L6 A86 · geste 7 du niveau

Critère `symbols.deliver_matching_symbol` · preuves 85, 81, 82, 83, 84, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The selected blue symbol matches the open request, so it can be delivered without another operation. | The selected blue symbol matches the open request at pixel (54, 45) so this symbol can satisfy the request without an additional operation. | The selected blue symbol matches the open request at pixel (54, 45) so this symbol can satisfy the request without an additional operation. | Proposé · orange |
| Check | Look for the request to fill, then check whether the game advances. | Check whether the blue symbol fills the open request at pixel (54, 45) and the selection outline disappears. Check whether the game advances. | Check whether the blue symbol fills the open request at pixel (54, 45) and the selection outline disappears. Check whether the game advances. | Proposé · orange |
| Observed | The matching request at row 45, column 54 now shows blue. The selection outline disappeared. | The selected blue symbol filled the matching request at pixel (54, 45). The selection outline disappeared from the stock. The level did not advance. | The selected blue symbol filled the matching request at pixel (54, 45). The selection outline disappeared from the stock. The level did not advance. | Proposé · orange |

### CRAF L6 A87 · geste 8 du niveau

Critère `symbols.select_indicated_symbol` · preuves 86, 82, 83, 84, 85, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The planned operation needs the yellow symbol currently in stock. | The visible recipe needs 1 yellow symbol and 1 blue symbol to produce 1 green symbol. Select the yellow symbol at pixel (5, 12) from the stock to supply a required input. A later recipe needs 2 green symbols to produce 1 magenta symbol. | The visible recipe needs 1 yellow symbol and 1 blue symbol to produce 1 green symbol. Select the yellow symbol at pixel (5, 12) from the stock to supply a required input. A later recipe needs 2 green symbols to produce 1 magenta symbol. | Proposé · orange |
| Check | Check whether a selection outline appears around the stocked symbol. | Check whether the selection outline of the yellow symbol appears at pixel (5, 12). | Check whether the selection outline of the yellow symbol appears at pixel (5, 12). | Proposé · orange |
| Observed | A selection outline appeared around the stocked symbol at row 12, column 5. | A selection outline marked the yellow symbol at pixel (5, 12) in the stock. | A selection outline marked the yellow symbol at pixel (5, 12) in the stock. | Proposé · orange |

### CRAF L6 A88 · geste 9 du niveau

Critère `symbols.load_indicated_operand` · preuves 87, 83, 84, 85, 86, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The selected yellow symbol is the next input shown by the recipe. Its operand slot is empty. | The selected yellow symbol matches the next input of the visible recipe. The slot of the operand at pixel (47, 15) is empty. | The selected yellow symbol matches the next input of the visible recipe. The slot of the operand at pixel (47, 15) is empty. | Proposé · blanc |
| Check | Check whether the symbol appears in the operand slot and the selection outline goes away. | Check whether the yellow symbol appears in the slot of the operand at pixel (47, 15). Check whether the selection outline disappears. | Check whether the yellow symbol appears in the slot of the operand at pixel (47, 15). Check whether the selection outline disappears. | Proposé · blanc |
| Observed | The input slot at row 15, column 47 now shows yellow. The selection outline disappeared. | The selected yellow symbol filled the indicated slot at pixel (47, 15). The selection outline disappeared from the stock. | The selected yellow symbol filled the indicated slot at pixel (47, 15). The selection outline disappeared from the stock. | Proposé · orange |

### CRAF L6 A89 · geste 10 du niveau

Critère `symbols.select_indicated_symbol` · preuves 88, 84, 85, 86, 87, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The planned operation needs the blue symbol currently in stock. | The visible recipe needs 1 yellow symbol and 1 blue symbol to produce 1 green symbol. Select the blue symbol at pixel (5, 17) from the stock to supply a required input. A later recipe needs 2 green symbols to produce 1 magenta symbol. | The visible recipe needs 1 yellow symbol and 1 blue symbol to produce 1 green symbol. Select the blue symbol at pixel (5, 17) from the stock to supply a required input. A later recipe needs 2 green symbols to produce 1 magenta symbol. | Proposé · orange |
| Check | Check whether a selection outline appears around the stocked symbol. | Check whether the selection outline of the blue symbol appears at pixel (5, 17). | Check whether the selection outline of the blue symbol appears at pixel (5, 17). | Proposé · orange |
| Observed | A selection outline appeared around the stocked symbol at row 17, column 5. | A selection outline marked the blue symbol at pixel (5, 17) in the stock. | A selection outline marked the blue symbol at pixel (5, 17) in the stock. | Proposé · orange |

### CRAF L6 A90 · geste 11 du niveau

Critère `symbols.load_indicated_operand` · preuves 89, 85, 86, 87, 88, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The selected blue symbol is the next input shown by the recipe. Its operand slot is empty. | The selected blue symbol matches the next input of the visible recipe. The slot of the operand at pixel (55, 15) is empty. | The selected blue symbol matches the next input of the visible recipe. The slot of the operand at pixel (55, 15) is empty. | Proposé · blanc |
| Check | Check whether the symbol appears in the operand slot and the selection outline goes away. | Check whether the blue symbol appears in the slot of the operand at pixel (55, 15). Check whether the selection outline disappears. | Check whether the blue symbol appears in the slot of the operand at pixel (55, 15). Check whether the selection outline disappears. | Proposé · blanc |
| Observed | The input slot at row 15, column 55 now shows blue. The selection outline disappeared. | The selected blue symbol filled the indicated slot at pixel (55, 15). The selection outline disappeared from the stock. | The selected blue symbol filled the indicated slot at pixel (55, 15). The selection outline disappeared from the stock. | Proposé · orange |

### CRAF L6 A91 · geste 12 du niveau

Critère `symbols.apply_indicated_transformation` · preuves 90, 86, 87, 88, 89, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | A later recipe needs the symbol this operation can produce. The loaded inputs match the diagram. | 1 yellow symbol and 1 blue symbol match the inputs of the visible recipe. The operation at pixel (49, 22) may produce 1 green symbol. A later recipe needs 2 green symbols to produce 1 magenta symbol. | 1 yellow symbol and 1 blue symbol match the inputs of the visible recipe. The operation at pixel (49, 22) may produce 1 green symbol. A later recipe needs 2 green symbols to produce 1 magenta symbol. | Proposé · blanc |
| Check | Compare the emptied input slots and the symbols returned to stock with the output side of the diagram. | Check whether the operation at pixel (49, 22) clears the slots of the inputs. Check whether 1 green symbol appears in the stock. | Check whether the operation at pixel (49, 22) clears the slots of the inputs. Check whether 1 green symbol appears in the stock. | Proposé · blanc |
| Observed | The input slots cleared. The new symbols included the colors and quantities shown in the recipe. | Both loaded slots cleared. The stock received 1 green symbol from the recipe. | Both loaded slots cleared. The stock received 1 green symbol from the recipe. | Proposé · orange |

### CRAF L6 A94 · geste 15 du niveau

Critère `symbols.apply_indicated_transformation` · preuves 93, 89, 90, 91, 92, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | A later recipe needs the symbol this operation can produce. The loaded inputs match the diagram. | 1 pink symbol matches the input of the visible recipe. The operation at pixel (53, 22) may produce 2 blue symbols. A later recipe needs 1 yellow symbol and 1 blue symbol to produce 1 green symbol. | 1 pink symbol matches the input of the visible recipe. The operation at pixel (53, 22) may produce 2 blue symbols. A later recipe needs 1 yellow symbol and 1 blue symbol to produce 1 green symbol. | Proposé · blanc |
| Check | Compare the emptied input slots and the symbols returned to stock with the output side of the diagram. | Check whether the operation at pixel (53, 22) clears the slot of the input. Check whether 2 blue symbols appear in the stock. | Check whether the operation at pixel (53, 22) clears the slot of the input. Check whether 2 blue symbols appear in the stock. | Proposé · blanc |
| Observed | The input slots cleared. The new symbols included the colors and quantities shown in the recipe. | The loaded slot cleared. The stock received 2 blue symbols from the recipe. | The loaded slot cleared. The stock received 2 blue symbols from the recipe. | Proposé · orange |

### CRAF L6 A99 · geste 20 du niveau

Critère `symbols.apply_indicated_transformation` · preuves 98, 94, 95, 96, 97, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | A later recipe needs the symbol this operation can produce. The loaded inputs match the diagram. | 1 yellow symbol and 1 blue symbol match the inputs of the visible recipe. The operation at pixel (49, 22) may produce 1 green symbol. A later recipe needs 2 green symbols to produce 1 magenta symbol. | 1 yellow symbol and 1 blue symbol match the inputs of the visible recipe. The operation at pixel (49, 22) may produce 1 green symbol. A later recipe needs 2 green symbols to produce 1 magenta symbol. | Proposé · blanc |
| Check | Compare the emptied input slots and the symbols returned to stock with the output side of the diagram. | Check whether the operation at pixel (49, 22) clears the slots of the inputs. Check whether 1 green symbol appears in the stock. | Check whether the operation at pixel (49, 22) clears the slots of the inputs. Check whether 1 green symbol appears in the stock. | Proposé · blanc |
| Observed | The input slots cleared. The new symbols included the colors and quantities shown in the recipe. | Both loaded slots cleared. The stock received 1 green symbol from the recipe. | Both loaded slots cleared. The stock received 1 green symbol from the recipe. | Proposé · orange |

### CRAF L6 A104 · geste 25 du niveau

Critère `symbols.apply_indicated_transformation` · preuves 103, 99, 100, 101, 102, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The loaded inputs match those shown on one side of the diagram. Applying the operation tests the output shown on the other side. | 2 green symbols match the inputs of the visible recipe. The operation at pixel (49, 22) may produce 1 magenta symbol. The open request at pixel (48, 45) needs a magenta symbol. | 2 green symbols match the inputs of the visible recipe. The operation at pixel (49, 22) may produce 1 magenta symbol. The open request at pixel (48, 45) needs a magenta symbol. | Proposé · blanc |
| Check | Compare the emptied input slots and the symbols returned to stock with the output side of the diagram. | Check whether the operation at pixel (49, 22) clears the slots of the inputs. Check whether 1 magenta symbol appears in the stock. | Check whether the operation at pixel (49, 22) clears the slots of the inputs. Check whether 1 magenta symbol appears in the stock. | Proposé · blanc |
| Observed | The input slots cleared. The new symbols included the colors and quantities shown in the recipe. | Both loaded slots cleared. The stock received 1 magenta symbol from the recipe. | Both loaded slots cleared. The stock received 1 magenta symbol from the recipe. | Proposé · orange |

### CRAF L6 A106 · geste 27 du niveau

Critère `symbols.deliver_matching_symbol` · preuves 105, 101, 102, 103, 104, 3, 6, 8, 2, 4, 5, 7, 9 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48809284440/job/150068230187)

| Champ | Hérité | Passe 10 | Passe 11 | Décision et affichage |
|---|---|---|---|---|
| Why | The selected magenta symbol matches the open request, so it can be delivered without another operation. | The selected magenta symbol matches the open request at pixel (48, 45) so this symbol can satisfy the request without an additional operation. | The selected magenta symbol matches the open request at pixel (48, 45) so this symbol can satisfy the request without an additional operation. | Proposé · orange |
| Check | Look for the request to fill, then check whether the game advances. | Check whether the magenta symbol fills the open request at pixel (48, 45) and the selection outline disappears. Check whether the game advances. | Check whether the magenta symbol fills the open request at pixel (48, 45) and the selection outline disappears. Check whether the game advances. | Proposé · orange |
| Observed | The animation shows the requested symbol fill its matching place. The selection outline over stock disappears. The game recorded another completed level. | The selected magenta symbol filled the matching request at pixel (48, 45) in frame 5. The selection outline disappeared from the stock. SIC completed level 6. | The selected magenta symbol filled the matching request at pixel (48, 45) in frame 5. The selection outline disappeared from the stock. SIC completed level 6. | Proposé · orange |
