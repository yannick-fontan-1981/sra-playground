# Pourquoi le texte change sur les 22 jeux du lot 2

Chaque exemple est extrait du même tour de jeu. Les notes sont des estimations éditoriales provisoires sur les passages examinés, dans la continuité de la campagne 2. Elles expriment la facilité de lecture, la fidélité, la continuité entre les gestes, l’utilité des preuves et la couverture des moments décisifs. Ces lectures ciblées ne recalculent pas la note publique de Playground. Le passage au blanc et les compteurs de texte sont évalués séparément.

Les exemples sont classés dans l’ordre des cinq séries. Les fiches JSON permettent de retrouver chaque avis avec le texte hérité, la composition précédente, le texte retenu et les ancrages temporels. Le repère A désigne l’action depuis le début du jeu, L le niveau. Pour les coordonnées en pixels, la première valeur est la colonne et la seconde la ligne.

## SS07 · 2,5 → 3,3 sur 5

A7 distingue le retrait de la pièce et le mouvement incertain de l’objet. A320 et A390 précisent quel pas libère le but. A446 explique pourquoi la pièce verte tient le contrôle pendant que l’orange rejoint sa position de poussée. A498 teste la transformation des trois charges en appuis.

**L8 A446 · Why**

| Version | Phrase |
|---|---|
| Héritée | The control at row 11, column 5 keeps the temporary crossing available. Use that time to position the weights before releasing it. |
| Composition précédente | The return of action 445 supported the prediction. The marked control at row 11, column 5 can keep the crossing open while the marked control at row 11, column 5 stays occupied. The selected model requires the simultaneous occupancy of 2 matching destinations. The displacement of 1 movable object requires the contact of the selected orange piece at row 6, column 12. The projected contact may prepare the clearance of the crossing. The selected plan ranks first among 8 eligible options with the retained priority. |
| Retenue | The return of action 445 supported the prediction. The green piece must hold the control at row 11, column 5 to keep the temporary crossing open. The orange piece must reach row 6, column 12 to push the load at row 6, column 11. |

**À approfondir**

Il reste 457 Why orange. À A43 et A221, la priorité de sélection ne suffit pas. À A445, le choix et son contrôle ont encore besoin de deux preuves différentes. Décrire l’effet d’une réflexion avant le transfert qui en dépend.

[Comparaisons et preuves](reviews/SS07.json) · [Note de lecture](ss07-cwse-final.md) · [Reçu 530ad61c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16452492956)

## BP35 · 3,3 → 3,8 sur 5

À A237, les quatre supports apparus et la case d’arrivée permettent de contester l’inversion prévue. A242 et A274 distinguent le mouvement de la pièce du déplacement de la vue.

**L8 A237 · Observed**

| Version | Phrase |
|---|---|
| Héritée | The center cleared and new material appeared in adjacent cells. The piece’s landing is consistent with the existing fall direction. The center cleared and material appeared in adjacent cells without a reversal of gravity. |
| Composition précédente | 175 pixels changed. |
| Retenue | The tile at row 4, column 3 opened. New supports at row 3, column 3, row 4, column 2, row 4, column 4, and row 5, column 3 appeared. The landing at row 7, column 4 did not confirm the predicted inversion. |

**À approfondir**

Relier chaque choix de support au blocage évité et au prochain arrêt. À A184, récupérer les cellules déjà cartographiées. À A397, aligner le terrain et la sortie avant la transition.

[Comparaisons et preuves](reviews/BP35.json) · [Note de lecture](gravity.md) · [Reçu 01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16450184376)

## M0R0 · 2,6 → 3,3 sur 5

A3 s’appuie sur Down pour mesurer le mouvement relatif avec Left. A181 relie le départ de la plaque à la fermeture. A198 explique pourquoi la seconde pièce atteint la plaque alors que la première reste bloquée. Le passage projeté dix gestes plus tard reste une prévision.

**L6 A198 · Why**

| Version | Phrase |
|---|---|
| Héritée | The obstacle at column 6, row 7 holds the piece at column 5, row 7 while the other advances. The plan projects a meeting at column 5, row 11 in 13 commands, including this one. |
| Composition précédente | The movable obstacle at row 7, column 6 blocks the projected move of the first piece at row 7, column 5. The second piece at row 11, column 6 can move to row 11, column 5 with Right. The selected route projects the meeting at row 11, column 5 over 13 remaining commands. |
| Retenue | The obstacle at row 7, column 6 blocks the first piece at row 7, column 5. The second piece at row 11, column 6 can reach the plate at row 11, column 5 with Right. This move can open the passage from row 8, column 4 to row 8, column 6. The first piece can cross the passage on step 10 at row 8, column 5. The selected route projects the meeting at row 11, column 5 over 13 remaining commands. |

**À approfondir**

Le lecteur perd encore le fil du trajet entre deux changements de mécanisme. Expliciter le chemin concurrent, les autres commandes et la révision à A190.

[Comparaisons et preuves](reviews/M0R0.json) · [Note de lecture](motifs.md) · [Reçu 01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451980242)

## RE86 · 4,4 → 4,5 sur 5

À A419, le contour se déplace de (42,36) à (42,33) et reste de 22 × 4 pixels. SIC attendait du cyan. Le vert observé interrompt la route. Les avis d’A411–412, A420, A430, A448–452, A458–466, A494–496 et A533 restent en place.

**L8 A419 · Observed**

| Version | Phrase |
|---|---|
| Héritée | The returned positions, outline or selection differ from the projection. SIC stops the route and checks the new arrangement. The return identifies which source supplied the color, while the contour matches the projection. |
| Composition précédente | The center of the selected outline moved from pixel (42, 36) to pixel (42, 33). SIC predicted cyan, but the contact changed the outline from orange to green. The outline showed green at pixel (32, 31). SIC stopped the route. The other outline stayed in place. |
| Retenue | The center of the selected outline moved from pixel (42, 36) to pixel (42, 33). The outline kept its width of 22 pixels and its height of 4 pixels. SIC predicted cyan, but the contact changed the outline from orange to green. The outline showed green at pixel (32, 31). SIC stopped the route. The other outline stayed in place. |

**À approfondir**

Sur les premières séquences, identifier l’objet et l’origine de la couleur avant d’attribuer une transformation. Les retours génériques de A407–408, A482 et de la fin ne passent pas.

[Comparaisons et preuves](reviews/RE86.json) · [Note de lecture](physical.md) · [Reçu 01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451580747)

## SK48 · 4,0 → 4,2 sur 5

Après A12, le support est localisé et les trois pièces ont parcouru six pixels ensemble. A13 cite cette contradiction et utilise le déplacement couplé pour réviser le geste. A161 et A170 distinguent changement de marque et déplacement.

**L1 A12 · Observed**

| Version | Phrase |
|---|---|
| Héritée | The measured support or pieces differ from the projection. SIC ended this route and will reassess from the return. Contact moved a chain of pieces together. The next route accounts for the coupled movement. |
| Composition précédente | 240 pixels changed. |
| Retenue | The horizontal support moved from pixel (14, 21) to pixel (14, 27). Its endpoint reached pixel (47, 27). 3 pieces moved together by 6 pixels. The movement contradicted the prediction. SIC stopped the route. |

**À approfondir**

Expliquer quel décalage rend la prévision précédente impossible. Les positions intermédiaires et l’ordre de contact des chaînes complexes, dont A261, restent incomplets.

[Comparaisons et preuves](reviews/SK48.json) · [Note de lecture](physical.md) · [Reçu 530ad61c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16453675695)

## CWSE · 3,9 → 4,3 sur 5

A8 sépare le changement de couleur du contact attendu. De A39 à A42, le nombre de récepteurs assortis passe par 3, 2, 2 puis 3. Le lecteur peut suivre la perte temporaire et le rétablissement de l’accord.

**L3 A40 · Observed**

| Version | Phrase |
|---|---|
| Héritée | The cursor reached row 5, column 6. A piece occupies row 6, column 6. The receiver at row 7, column 6 lost its match. 2 of the 4 receivers match in position and color. |
| Composition précédente | 35 pixels changed. |
| Retenue | The cursor moved from row 6, column 6 to row 5, column 6. The purple piece moved from row 7, column 6 to row 6, column 6. The receiver at row 7, column 6 lost its match. 2 of 4 receivers hold matching pieces. |

**À approfondir**

A58, A73 et A132 admettent aussi une suite sans ce geste. Il faut retrouver la préférence réelle. À A195, prouver les huit accords simultanés dans l’animation. A120 et A174 restent longs.

[Comparaisons et preuves](reviews/CWSE.json) · [Note de lecture](ss07-cwse-final.md) · [Reçu 530ad61c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16451794644)

## AR25 · 4,3 → 4,5 sur 5

La baisse de 8 à 4 cellules couvertes sur 52 à A149 est visible, tout comme le gain de 24 à 28 à A170. A209 distingue les deux cellules révélées des cellules couvertes. A225–226 restent acquises.

**L6 A149 · Observed**

| Version | Phrase |
|---|---|
| Héritée | The selected piece reached its predicted position. The measured layout accounts for 4 of 52 marked cells under pieces or reflections. |
| Composition précédente | The selected piece moved from pixel (8, 32) to pixel (8, 35). The pieces and the reflections covered 4 of 52 marked cells. |
| Retenue | The selected piece moved from pixel (8, 32) to pixel (8, 35). The coverage changed from 8 of 52 marked cells to 4 of 52 marked cells. |

**À approfondir**

Relier les pertes provisoires à la prochaine réflexion utile. Les motifs non identifiés et les fins de niveau sans image de couverture restent orange.

[Comparaisons et preuves](reviews/AR25.json) · [Note de lecture](physical.md) · [Reçu 01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451580747)

## CGWL · 3,6 → 3,8 sur 5

A83, A114 et A156 situent les objets avant et après la prise. Les dépôts retenus distinguent le côté de réception, la case d’arrivée et l’état du transporteur.

**L5 A83 · Observed**

| Version | Phrase |
|---|---|
| Héritée | The green passenger left its waiting position and appeared beside the controlled piece at row 32, column 9. |
| Composition précédente | 74 pixels changed. |
| Retenue | The green object left its waiting position at pixel (13, 45). The carrier at pixel (17, 41) held the green object at pixel (9, 32). |

**À approfondir**

Préciser ce qui est transporté, ce qui attend et ce qui est simplement proche. À A105, A113, A128, A147 et A155, cette distinction reste ambiguë. Les essais à A76, A93, A106, A125, A129 et A167 demandent encore une mesure.

[Comparaisons et preuves](reviews/CGWL.json) · [Note de lecture](probes.md) · [Reçu 530ad61c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16453675695)

## CATR · 3,6 → 3,7 sur 5

A52 montre que cinq cadres occupés ne suffisent pas. A54 précise la bascule et les quatre témoins stables. A55 situe le cadre redevenu vide. Un sixième apparaît à A71 et la partie continue même après le remplissage à A74.

**L5 A54 · Observed**

| Version | Phrase |
|---|---|
| Héritée | The return shows cyan at column 11, row 48. The other tracked sites keep their colors. The planned combination is now visible. |
| Composition précédente | SIC expected cyan at pixel (11, 48). The targeted site at pixel (11, 48) became cyan. The other sites kept their colors. |
| Retenue | The site at pixel (11, 48) changed from orange to cyan. 4 tracked sites kept their colors. The planned combination is visible. |

**À approfondir**

La recherche donne une route minimale parmi les routes évaluées. Le Why proposé à A54 perd cette restriction. Ne pas inférer une condition cachée à partir de la seule absence de progression.

[Comparaisons et preuves](reviews/CATR.json) · [Note de lecture](motifs.md) · [Reçu 01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451980242)

## SNAR · 4,2 → 4,5 sur 5

A1 révèle 25 cellules et dépense une impulsion. A59 distingue l’entrée refusée de la position effective. À A121–122 et A124–125, une patrouille occupe encore la traversée. À A126, elle la quitte. A139 distingue l’ouverture du passage du mouvement de la pièce.

**L5 A121 · Observed**

| Version | Phrase |
|---|---|
| Héritée | The controlled piece stayed in place as the scene changed. |
| Composition précédente | 44 pixels changed. |
| Retenue | The board changed, but the controlled piece stayed at row 8, column 14. The crossing at row 7, column 14 remained occupied. |

**À approfondir**

Seize Observed restent orange, dont six sorties. Il faut identifier la pièce dans la dernière image pertinente et préserver les mécanismes de glissement et de changement de vue.

[Comparaisons et preuves](reviews/SNAR.json) · [Note de lecture](physical.md) · [Reçu 6766a502](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48638017193/artifacts/16453532025)

## COLM · 3,6 → 3,8 sur 5

À A68, le groupe passe de la colonne 4 à 3 sans changer son ordre. La colonne 2 reste l’objectif. À A38 et A55, la mesure sépare les deux éléments et leurs positions.

**L4 A68 · Observed**

| Version | Phrase |
|---|---|
| Héritée | The group moved 1 column left without changing order. The settled cells stayed in place. |
| Composition précédente | A pattern moved from pixel (18, 3) to pixel (13, 3). |
| Retenue | The group of 3 cells moved 1 column left from column 4 to column 3. The order of the cells stayed unchanged. The settled cells stayed in place. |

**À approfondir**

Comparer les moyennes lorsque les minima sont à égalité. Le Why de A68 perd cette nuance. À A39–42, la correspondance visuelle entre les deux éléments reste incertaine.

[Comparaisons et preuves](reviews/COLM.json) · [Note de lecture](colm-comb.md) · [Reçu 530ad61c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16453775272)

## SELE · 3,8 → 4,1 sur 5

De A44 à A46, la sélection change, l’orientation reste inconnue puis l’apparence devient reconnaissable. À A82, deux segments sur quatre ont été vus. Le récepteur change à l’image 18 et le jeu valide le niveau.

**L4 A82 · Observed**

| Version | Phrase |
|---|---|
| Héritée | The animation shows the receiver change appearance on the same board after launch. The signal can be followed along 2 of the 4 planned relay legs. The game recorded another completed level. |
| Composition précédente | SIC completed level 4. |
| Retenue | The receiver at pixel (58, 24) changed its appearance in frame 18. The signal was visible along 2 of 4 planned relay legs. SIC completed level 4. |

**À approfondir**

Distinguer plus tôt le choix du contrôle de l’hypothèse sur sa fonction. L’ordre technique des essais ne suffit pas pour A1.

[Comparaisons et preuves](reviews/SELE.json) · [Note de lecture](routes.md) · [Reçu 5ac1cee0](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48639498092/artifacts/16451449081)

## DNOI · 2,8 → 4,1 sur 5

A42 situe la cellule verte parmi six réparations à égalité, indique l’ordre de départage et sépare le retour de A41 des exemples disponibles à l’engagement. A59 confirme le changement bleu vers cyan avant la transition.

**L5 A42 · Why**

| Version | Phrase |
|---|---|
| Héritée | The supported patterns agree that the cell at (24, 18) should be red. The corresponding cells include (8, 18) and (8, 34), which have that color. An earlier click showed that a cell could change in place. |
| Composition précédente | The return of action 41 supported the prediction. The cell at pixel (25, 19) is green. 1 retained model predicts red at pixel (25, 19). The corresponding cell at pixel (9, 19) is red. The corresponding cell at pixel (9, 35) is red. 6 corresponding cells show red. The selected repair has 6 corresponding sources. 6 eligible repairs have equal support. The column-then-row order ranks the selected repair first among 6 tied repairs. 3 independent returns supported the local cell rewrite from green. 2 of 3 independent returns showed red. Use the observed cell rewrite to restore the correspondence at the cell at pixel (25, 19). The next prediction uses the unchanged cells of the source without the edited cells. |
| Retenue | The return of action 41 supported the prediction. The pattern predicts red for the green cell at pixel (25, 19). 6 red matching cells include the unchanged cells at pixel (9, 19) and pixel (9, 35). Column-then-row order ranks this cell first among 6 tied repairs. 3 earlier clicks changed green cells in place. 2 of 3 independent returns showed red. |

**À approfondir**

Deux Why, A2 et A3, attendent encore une justification. Pour neuf continuations, préciser que le nombre d’essais correspond aux preuves retenues lors de l’engagement du plan.

[Comparaisons et preuves](reviews/DNOI.json) · [Note de lecture](motifs.md) · [Reçu 01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451980242)

## CONN · 3,3 → 3,7 sur 5

A35 distingue le point de chute et la réponse adverse. À A44, l’image 8 montre les quatre pièces jaunes en diagonale. À A66, elle confirme une verticale. Les cinq Check révisés dénombrent les autres témoins inchangés.

**L3 A44 · Observed**

| Version | Phrase |
|---|---|
| Héritée | The winning animation shows the new piece complete a line of at least 4 matching pieces. The game recorded another completed level. |
| Composition précédente | SIC completed level 3. |
| Retenue | The yellow piece reached row 3, column 3. Frame 8 shows that 4 yellow pieces form a line at row 3, column 3, row 4, column 4, row 5, column 5, and row 6, column 6. SIC completed level 3. |

**À approfondir**

La majeure partie des Why ne compare pas encore le gain du coup avec le risque de la réponse adverse. Le lecteur doit comprendre la colonne choisie avant la chute.

[Comparaisons et preuves](reviews/CONN.json) · [Note de lecture](measurements.md) · [Reçu 01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451770647)

## RECR · 3,7 → 4,0 sur 5

A1 puis A2 montrent les réserves et le renfort ajouté en fin de file. À A3, l’image 12 montre que la file adverse est vide et que le violet subsiste. Les avis de A73, A83, A86 et A88 précisent les sites témoins.

**L1 A3 · Observed**

| Version | Phrase |
|---|---|
| Héritée | The winning animation shows the opposing queue empty. The controlled survivors read purple from front to back. This matches the projected order. The game recorded another completed level. |
| Composition précédente | SIC completed level 1. |
| Retenue | Frame 12 shows that the opposing queue was empty. The controlled queue shows purple from front to back. The observed order matches the forecast for the room at pixel (43, 21). SIC completed level 1. |

**À approfondir**

À A12, le contrôle des six formes comparables et le choix entre deux clics se perdent encore. Distinguer une file réellement observée de la file attendue au prochain affrontement.

[Comparaisons et preuves](reviews/RECR.json) · [Note de lecture](routes.md) · [Reçu 5ac1cee0](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48639498092/artifacts/16451449081)

## COMB · 3,7 → 4,1 sur 5

A9 explique le passage du premier au deuxième échantillon, la stabilité des autres contrôles et la visite supplémentaire. À A89, 26 cartes sur 27 ont été visitées.

**L2 A9 · Observed**

| Version | Phrase |
|---|---|
| Héritée | Control 1 reached swatch 2. The other controls kept their values. The visited count rose from 1 to 2 of 8. |
| Composition précédente | 97 pixels changed. |
| Retenue | Control 1 changed from swatch 1 to swatch 2. The other controls kept their values. An unvisited card became active. The count of the visited cards increased from 1 card to 2 of 8 cards. |

**À approfondir**

A1 et A3 demandent de conserver les déplacements de 10 et 20 pixels de la forme blanche. La dernière visite et les changements de scène restent à justifier séparément.

[Comparaisons et preuves](reviews/COMB.json) · [Note de lecture](colm-comb.md) · [Reçu 530ad61c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16453775272)

## CATL · 3,9 → 4,1 sur 5

À A17, la règle vérifie exactement deux symboles cyan. À A41, les extrémités différentes invalident la conjonction malgré l’unique jaune. Les deux règles compatibles choisissent l’orange. Les seize Why attendus sont admis.

**L6 A41 · Why**

| Version | Phrase |
|---|---|
| Héritée | All 2 tested rules that fit the 20 examples place this sequence in the orange group. One of those rules checks whether (the first and last symbols have the same color) and (the sequence contains exactly 1 yellow symbol). In this sequence, the first and last symbols have different colors and there is 1 yellow symbol. The condition does not hold, which gives the predicted group under that rule. |
| Composition précédente | 2 compatible rules fit all 20 examples. A compatible rule selects the purple label when the first symbol and the last symbol have the same color and the count of the yellow symbols equals 1 symbol. The first symbol and the last symbol have different colors. This sequence contains 1 yellow symbol. This condition does not hold, so this rule selects the orange label at pixel (57, 53). Both rules agree on the orange label. |
| Retenue | 2 compatible rules fit all 20 examples. A compatible rule selects the purple label when the first symbol and the last symbol have the same color and the sequence contains exactly 1 yellow symbol. The first symbol and the last symbol have different colors. This sequence contains 1 yellow symbol. This condition does not hold, so this rule selects the orange label at pixel (57, 53). Both rules agree on the orange label. |

**À approfondir**

Les 48 Observed manquent encore. Lire l’index du témoin qui se remplit, sa couleur et la séquence suivante, puis capturer le dernier témoin avant changement de niveau.

[Comparaisons et preuves](reviews/CATL.json) · [Note de lecture](measurements.md) · [Reçu 07a60099](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48630514247/artifacts/16448086377)

## MEMO · 4,0 → 4,3 sur 5

A2 distingue la règle candidate et son premier succès. À A32, aucune pièce ne reprend à la fois la forme et la couleur attendues. Le témoin avance pourtant. Chaque dixième témoin devient blanc dans l’image 2.

**L4 A32 · Observed**

| Version | Phrase |
|---|---|
| Héritée | Segment 2 from the left changed color. The other progress segments stayed the same. This click counts against matching the shape and color of a figure on the previous board. That rule found no matching figure on this board. |
| Composition précédente | 83 pixels changed. |
| Retenue | Indicator 2 from the left changed from gray to green at pixel (11, 3). 9 other indicators kept their colors. No piece matched the shape and the color of a piece of the earlier board, but the sequence advanced. |

**À approfondir**

Raccourcir les références aux pièces des écrans précédents. L’explication de la règle écartée reste parfois moins facile à retenir que la description du témoin.

[Comparaisons et preuves](reviews/MEMO.json) · [Note de lecture](memo.md) · [Reçu 01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451073699)

## UPST · 3,5 → 3,8 sur 5

A25 et A28 séparent accès et alimentation. Après les mesures de A38–40, l’image 5 à A41 montre le passage ouvert et une pièce rouge plus grande. A72 conserve l’incertitude sur le contact final.

**L4 A41 · Observed**

| Version | Phrase |
|---|---|
| Héritée | The winning animation shows a larger piece of the growth color and the earlier reference piece is no longer visible in the connected area. The game recorded another completed level. |
| Composition précédente | SIC completed level 4. |
| Retenue | The passage at pixel (50, 42) opened in frame 5. A larger red piece appeared. The purple piece was not visible in the connected region. SIC completed level 4. |

**À approfondir**

Justifier pourquoi l’attente ou le passage préparatoire est préférable maintenant. Les essais A20, A22 et A23 gardent leur formulation héritée.

[Comparaisons et preuves](reviews/UPST.json) · [Note de lecture](probes.md) · [Reçu 530ad61c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16453775272)

## LOGI · 4,0 → 4,3 sur 5

À A14, les trois entrées modifiées sont repérables et le centre du témoin final reste gris. À A19 et A20 les bascules se font en sens opposés. Les images de fin restent celles du niveau quitté.

**L4 A14 · Observed**

| Version | Phrase |
|---|---|
| Héritée | Signal inputs changed color at row 33, column 8 and row 33, column 23 and 1 more. The final indicator at row 5, column 9 kept its color. |
| Composition précédente | 157 pixels changed. |
| Retenue | The control at pixel (6, 51) changed from green to gray. The inputs at pixel (8, 33), pixel (23, 33), and pixel (54, 33) changed. The final indicator at pixel (11, 6) remained gray. |

**À approfondir**

Raccourcir les listes de coordonnées en mettant d’abord en valeur l’entrée discriminante. Le centre du témoin et son coin ne doivent pas être confondus.

[Comparaisons et preuves](reviews/LOGI.json) · [Note de lecture](physical.md) · [Reçu 01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451073699)

## SEQN · 4,4 → 4,6 sur 5

A2 diffère Down après le changement produit par Up. À A3, l’effet de Left fait reporter Right et l’absence d’essai de Down départage les options. À A4, les deux images vertes et la réussite laissent la condition exacte ouverte.

**L1 A3 · Why**

| Version | Phrase |
|---|---|
| Héritée | SIC is checking which visible shape, if any, Down can move in this arrangement. This comparison has counted fewer tests of Down than Up (0 vs 1). |
| Composition précédente | The effect of Down is unknown in this arrangement. Down ranks first before Up because 0 tests are less than 1 test. This comparison has 3 other inputs to test. |
| Retenue | Left changed the board, so the search defers Right as the opposite direction. Up has 1 recorded test, but Down has no recorded test. Check whether Down moves a visible shape. |

**À approfondir**

Plusieurs Check voisins répètent la même comparaison. Rendre plus immédiate la distinction entre une région de pixels qui change et une forme dont on maîtrise le déplacement.

[Comparaisons et preuves](reviews/SEQN.json) · [Note de lecture](probes.md) · [Reçu 530ad61c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48637482168/artifacts/16453775272)

## R11L · 4,2 → 4,5 sur 5

A3 explique le milieu des marqueurs et la cible pointillée. A42–44 passent ensemble de 1 751 à 1 470 caractères en conservant l’arrondi, la position refusée et le nouveau calcul. À A52, neuf marques changent et le recouvrement projeté n’en touche que quatre. Le contact et la position finale restent incertains.

**L4 A52 · Observed**

| Version | Phrase |
|---|---|
| Héritée | The plan projected column 49, row 13 on the way to column 51, row 13. The level advanced early. In the animation, 9 destination marks change. The 2 earlier contacts keep their shades. The projected footprint covers 4 destination marks before the centers line up, so early contact is possible. The final position remains unverified. The game recorded another completed level. |
| Composition précédente | SIC completed level 4. |
| Retenue | 9 marks changed color in frame 4 at the destination at pixel (51, 13). 2 earlier contacts stayed unchanged. The projected footprint at pixel (49, 13) would cover 4 marks. The game advanced before the projected alignment. The contact remains unconfirmed. SIC completed level 4, but the final position of the central piece remains unknown. |

**À approfondir**

Même raccourci, le Why de A43 enchaîne encore beaucoup de coordonnées. Commencer par la contrainte décisive et rendre le calcul détaillé plus facile à consulter.

[Comparaisons et preuves](reviews/R11L.json) · [Note de lecture](measurements.md) · [Reçu 01422dd5](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634502982/artifacts/16451073699)
