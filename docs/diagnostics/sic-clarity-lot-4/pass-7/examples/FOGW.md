# FOGW

### FOGW L5 A73 · geste 1 du niveau

Critère `support.shortest_unserved_receiver` · preuves 72, 68, 69, 70, 71 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The shortest route SIC found to the active support at row 11, column 51, which has no recorded receipt, takes 11 commands. Reaching that support lets SIC test which badge changes there. | 2 requests lack a recorded change. The shortest route requires 11 commands to reach the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 43) should move to pixel (47, 39) to follow this route. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece reaches the blue support. | 2 requests lack a recorded change. The shortest route requires 11 commands to reach the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 43) should move to pixel (47, 39) to follow this route. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece reaches the blue support. | Proposé · orange |
| Check | The controlled piece should reach row 39, column 47. | Check whether the controlled piece at pixel (47, 43) moves from pixel (47, 43) to pixel (47, 39). | Check whether the controlled piece at pixel (47, 43) moves from pixel (47, 43) to pixel (47, 39). | Proposé · orange |
| Observed | The controlled piece is at row 39, column 47. | The controlled piece moved from pixel (47, 43) to pixel (47, 39). | The controlled piece moved from pixel (47, 43) to pixel (47, 39). | Proposé · orange |

### FOGW L5 A74 · geste 2 du niveau

Critère `support.shortest_unserved_receiver` · preuves 73, 69, 70, 71, 72 · verdict natif False · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The shortest route SIC found to the active support at row 11, column 51, which has no recorded receipt, takes 10 commands. Reaching that support lets SIC test which badge changes there. | 2 requests lack a recorded change. The shortest route requires 10 commands to reach the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 39) should move to pixel (47, 35) to follow this route. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece reaches the blue support. | 2 requests lack a recorded change. The shortest route requires 10 commands to reach the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 39) should move to pixel (47, 35) to follow this route. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece reaches the blue support. | Proposé · orange |
| Check | The controlled piece should reach row 35, column 47. | Check whether the controlled piece at pixel (47, 39) moves from pixel (47, 39) to pixel (47, 35). | Check whether the controlled piece at pixel (47, 39) moves from pixel (47, 39) to pixel (47, 35). | Proposé · orange |
| Observed | The board returned to the starting scene. On turn 2, SIC had projected a landing at row 35, column 47. The route search will exclude that position at that turn. | The board returned to the initial arrangement. The search excludes the projected landing at pixel (47, 35) on turn 2. | The board returned to the initial arrangement. The search excludes the projected landing at pixel (47, 35) on turn 2. | Proposé · orange |

### FOGW L5 A75 · geste 3 du niveau

Critère `support.shortest_unserved_receiver` · preuves 74, 70, 71, 72, 73 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The shortest route SIC found to the active support at row 11, column 51, which has no recorded receipt, takes 11 commands. Reaching that support lets SIC test which badge changes there. | The earlier crossing restored the initial arrangement. The selected route avoids the timing of the earlier crossing at pixel (47, 35). 2 requests lack a recorded change. The shortest route requires 11 commands to reach the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 43) should move to pixel (47, 39) to follow this route. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece reaches the blue support. | The earlier crossing restored the initial arrangement. The selected route avoids the timing of the earlier crossing at pixel (47, 35). 2 requests lack a recorded change. The shortest route requires 11 commands to reach the blue unserved support at pixel (51, 11). The controlled piece at pixel (47, 43) should move to pixel (47, 39) to follow this route. Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes when the piece reaches the blue support. | Proposé · orange |
| Check | The controlled piece should reach row 39, column 47. | Check whether the controlled piece at pixel (47, 43) moves from pixel (47, 43) to pixel (47, 39). | Check whether the controlled piece at pixel (47, 43) moves from pixel (47, 43) to pixel (47, 39). | Proposé · orange |
| Observed | The controlled piece is at row 39, column 47. | The controlled piece moved from pixel (47, 43) to pixel (47, 39). | The controlled piece moved from pixel (47, 43) to pixel (47, 39). | Proposé · orange |

### FOGW L5 A86 · geste 14 du niveau

Critère `support.observe_outstanding_request` · preuves 85, 80, 81, 82, 83, 84 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The controlled piece is already on the active support at row 11, column 51. This input should keep it there so SIC can check for a badge change. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Check | The piece should stay at row 11, column 51. Look for a badge to change while it occupies the support. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed on the support at row 11, column 51 for another turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 additional turn. 2 pending badges remained unchanged. | Proposé · orange |

### FOGW L5 A87 · geste 15 du niveau

Critère `support.observe_outstanding_request` · preuves 86, 81, 82, 83, 84, 85 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The controlled piece is already on the active support at row 11, column 51. This input should keep it there so SIC can check for a badge change. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Check | The piece should stay at row 11, column 51. Look for a badge to change while it occupies the support. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed on the support at row 11, column 51 for another turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 additional turn. 2 pending badges remained unchanged. | Proposé · orange |

### FOGW L5 A88 · geste 16 du niveau

Critère `support.observe_outstanding_request` · preuves 87, 82, 83, 84, 85, 86 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The controlled piece is already on the active support at row 11, column 51. This input should keep it there so SIC can check for a badge change. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Check | The piece should stay at row 11, column 51. Look for a badge to change while it occupies the support. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed on the support at row 11, column 51 for another turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 additional turn. 2 pending badges remained unchanged. | Proposé · orange |

### FOGW L5 A89 · geste 17 du niveau

Critère `support.observe_outstanding_request` · preuves 88, 83, 84, 85, 86, 87 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The controlled piece is already on the active support at row 11, column 51. This input should keep it there so SIC can check for a badge change. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Check | The piece should stay at row 11, column 51. Look for a badge to change while it occupies the support. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed on the support at row 11, column 51 for another turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 additional turn. 2 pending badges remained unchanged. | Proposé · orange |

### FOGW L5 A90 · geste 18 du niveau

Critère `support.observe_outstanding_request` · preuves 89, 84, 85, 86, 87, 88 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The controlled piece is already on the active support at row 11, column 51. This input should keep it there so SIC can check for a badge change. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Check | The piece should stay at row 11, column 51. Look for a badge to change while it occupies the support. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed on the support at row 11, column 51 for another turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 additional turn. 2 pending badges remained unchanged. | Proposé · orange |

### FOGW L5 A91 · geste 19 du niveau

Critère `support.observe_outstanding_request` · preuves 90, 85, 86, 87, 88, 89 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The controlled piece is already on the active support at row 11, column 51. This input should keep it there so SIC can check for a badge change. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Check | The piece should stay at row 11, column 51. Look for a badge to change while it occupies the support. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed on the support at row 11, column 51 for another turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 additional turn. 2 pending badges remained unchanged. | Proposé · orange |

### FOGW L5 A93 · geste 21 du niveau

Critère `support.shortest_unserved_receiver` · preuves 92, 87, 88, 89, 90, 91 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 1 request still lacks a recorded badge change. The shortest route SIC found to the active support at row 35, column 11, which has no recorded receipt, takes 16 commands. Reaching that support lets SIC test which badge changes there. | 1 request lacks a recorded change. The shortest route requires 16 commands to reach the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 11) should move to pixel (51, 15) to follow this route. Check whether the request at pixel (32, 58) changes when the piece reaches the blue support. | 1 request lacks a recorded change. The shortest route requires 16 commands to reach the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 11) should move to pixel (51, 15) to follow this route. Check whether the request at pixel (32, 58) changes when the piece reaches the blue support. | Proposé · orange |
| Check | The controlled piece should reach row 15, column 51. The earlier badge changes should stay visible. | Check whether the controlled piece at pixel (51, 11) moves from pixel (51, 11) to pixel (51, 15). Check whether the earlier change of the request at pixel (25, 58) remains visible. | Check whether the controlled piece at pixel (51, 11) moves from pixel (51, 11) to pixel (51, 15). Check whether the earlier change of the request at pixel (25, 58) remains visible. | Proposé · orange |
| Observed | The controlled piece is at row 15, column 51. The changed request badge persisted after the next command. | The controlled piece moved from pixel (51, 11) to pixel (51, 15). The change of the badge at pixel (25, 58) remained visible. | The controlled piece moved from pixel (51, 11) to pixel (51, 15). The change of the badge at pixel (25, 58) remained visible. | Proposé · orange |

### FOGW L5 A109 · geste 37 du niveau

Critère `support.observe_outstanding_request` · preuves 108, 103, 104, 105, 106, 107 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 1 request still lacks a recorded badge change. The controlled piece is already on the active support at row 35, column 11. This input should keep it there so SIC can check for a badge change. | 1 request lacks a recorded change. The controlled piece at pixel (11, 35) should stay on the blue support at pixel (11, 35) to check whether the request at pixel (32, 58) changes. | 1 request lacks a recorded change. The controlled piece at pixel (11, 35) should stay on the blue support at pixel (11, 35) to check whether the request at pixel (32, 58) changes. | Proposé · orange |
| Check | The piece should stay at row 35, column 11. Look for a badge to change while it occupies the support. The earlier badge changes should stay visible. | Check whether the controlled piece at pixel (11, 35) stays at pixel (11, 35). Check whether the request at pixel (32, 58) changes. Check whether the earlier change of the request at pixel (25, 58) remains visible. | Check whether the controlled piece at pixel (11, 35) stays at pixel (11, 35). Check whether the request at pixel (32, 58) changes. Check whether the earlier change of the request at pixel (25, 58) remains visible. | Proposé · orange |
| Observed | The controlled piece stayed on the support at row 35, column 11 for another turn. | The controlled piece stayed on the support at pixel (11, 35) over 1 turn. | The controlled piece stayed on the support at pixel (11, 35) over 1 additional turn. 1 pending badge remained unchanged. | Proposé · orange |

### FOGW L6 A132 · geste 22 du niveau

Critère `support.observe_outstanding_request` · preuves 131, 126, 127, 128, 129, 130 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The controlled piece is already on the active support at row 11, column 51. This input should keep it there so SIC can check for a badge change. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Check | The piece should stay at row 11, column 51. Look for a badge to change while it occupies the support. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed on the support at row 11, column 51 for another turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 additional turn. 2 pending badges remained unchanged. | Proposé · orange |

### FOGW L6 A133 · geste 23 du niveau

Critère `support.observe_outstanding_request` · preuves 132, 127, 128, 129, 130, 131 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The controlled piece is already on the active support at row 11, column 51. This input should keep it there so SIC can check for a badge change. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Check | The piece should stay at row 11, column 51. Look for a badge to change while it occupies the support. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed on the support at row 11, column 51 for another turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 additional turn. 2 pending badges remained unchanged. | Proposé · orange |

### FOGW L6 A134 · geste 24 du niveau

Critère `support.observe_outstanding_request` · preuves 133, 128, 129, 130, 131, 132 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The controlled piece is already on the active support at row 11, column 51. This input should keep it there so SIC can check for a badge change. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Check | The piece should stay at row 11, column 51. Look for a badge to change while it occupies the support. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed on the support at row 11, column 51 for another turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 additional turn. 2 pending badges remained unchanged. | Proposé · orange |

### FOGW L6 A135 · geste 25 du niveau

Critère `support.observe_outstanding_request` · preuves 134, 129, 130, 131, 132, 133 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The controlled piece is already on the active support at row 11, column 51. This input should keep it there so SIC can check for a badge change. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Check | The piece should stay at row 11, column 51. Look for a badge to change while it occupies the support. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed on the support at row 11, column 51 for another turn. One request badge changed while the controlled piece occupied the support. | The controlled piece stayed on the support at pixel (51, 11) over 1 turn. The badge at pixel (25, 58) changed. | The controlled piece stayed on the support at pixel (51, 11) over 1 additional turn. The badge at pixel (25, 58) changed. | Proposé · orange |

### FOGW L6 A136 · geste 26 du niveau

Critère `support.shortest_unserved_receiver` · preuves 135, 130, 131, 132, 133, 134 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 1 request still lacks a recorded badge change. The shortest route SIC found to the active support at row 35, column 11, which has no recorded receipt, takes 16 commands. Reaching that support lets SIC test which badge changes there. | 1 request lacks a recorded change. The shortest route requires 16 commands to reach the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 11) should move to pixel (51, 15) to follow this route. Check whether the request at pixel (32, 58) changes when the piece reaches the blue support. | 1 request lacks a recorded change. The shortest route requires 16 commands to reach the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 11) should move to pixel (51, 15) to follow this route. Check whether the request at pixel (32, 58) changes when the piece reaches the blue support. | Proposé · orange |
| Check | The controlled piece should reach row 15, column 51. The earlier badge changes should stay visible. | Check whether the controlled piece at pixel (51, 11) moves from pixel (51, 11) to pixel (51, 15). Check whether the earlier change of the request at pixel (25, 58) remains visible. | Check whether the controlled piece at pixel (51, 11) moves from pixel (51, 11) to pixel (51, 15). Check whether the earlier change of the request at pixel (25, 58) remains visible. | Proposé · orange |
| Observed | The controlled piece is at row 15, column 51. The changed request badge persisted after the next command. | The controlled piece moved from pixel (51, 11) to pixel (51, 15). The change of the badge at pixel (25, 58) remained visible. | The controlled piece moved from pixel (51, 11) to pixel (51, 15). The change of the badge at pixel (25, 58) remained visible. | Proposé · orange |

### FOGW L6 A137 · geste 27 du niveau

Critère `support.shortest_unserved_receiver` · preuves 136, 131, 132, 133, 134, 135 · verdict natif False · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 1 request still lacks a recorded badge change. The shortest route SIC found to the active support at row 35, column 11, which has no recorded receipt, takes 15 commands. Reaching that support lets SIC test which badge changes there. | 1 request lacks a recorded change. The shortest route requires 15 commands to reach the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 15) should move to pixel (51, 19) to follow this route. Check whether the request at pixel (32, 58) changes when the piece reaches the blue support. | 1 request lacks a recorded change. The shortest route requires 15 commands to reach the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 15) should move to pixel (51, 19) to follow this route. Check whether the request at pixel (32, 58) changes when the piece reaches the blue support. | Proposé · orange |
| Check | The controlled piece should reach row 19, column 51. The earlier badge changes should stay visible. | Check whether the controlled piece at pixel (51, 15) moves from pixel (51, 15) to pixel (51, 19). Check whether the earlier change of the request at pixel (25, 58) remains visible. | Check whether the controlled piece at pixel (51, 15) moves from pixel (51, 15) to pixel (51, 19). Check whether the earlier change of the request at pixel (25, 58) remains visible. | Proposé · orange |
| Observed | The board returned to the starting scene. On turn 17, SIC had projected a landing at row 19, column 51. The route search will exclude that position at that turn. | The board returned to the initial arrangement. The change of the badge at pixel (25, 58) disappeared. The search excludes the projected landing at pixel (51, 19) on turn 17. | The board returned to the initial arrangement. The change of the badge at pixel (25, 58) disappeared. The search excludes the projected landing at pixel (51, 19) on turn 17. | Proposé · orange |

### FOGW L6 A138 · geste 28 du niveau

Critère `support.approach_activation` · preuves 137, 132, 133, 134, 135, 136, 110 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | The candidate landing sites started red. The earlier successful site was blue. SIC approaches the enclosed mark at row 43, column 43 to test whether contact changes that cue. | The earlier crossing restored the initial arrangement. The earlier change of the request at pixel (25, 58) did not remain visible. The red color of the candidate supports differs from the blue color of the successful support. Check whether the enclosed mark at pixel (43, 43) moves or a candidate support changes to the blue color. The cyan controlled piece at pixel (35, 43) approaches the enclosed mark at pixel (43, 43) to test the activation of a candidate support. | The earlier crossing restored the initial arrangement. The earlier change of the request at pixel (25, 58) did not remain visible. The red color of the candidate supports differs from the blue color of the successful support. Check whether the enclosed mark at pixel (43, 43) moves or a candidate support changes to the blue color. The cyan controlled piece at pixel (35, 43) approaches the enclosed mark at pixel (43, 43) to test the activation of a candidate support. | Proposé · orange |
| Check | Check whether the controlled piece moves one square closer to the enclosed mark. | Check whether the cyan controlled piece at pixel (35, 43) moves from pixel (35, 43) to pixel (39, 43). | Check whether the cyan controlled piece at pixel (35, 43) moves from pixel (35, 43) to pixel (39, 43). | Proposé · orange |
| Observed | The controlled piece moved one square closer to the enclosed mark. | The controlled piece moved 1 square from pixel (35, 43) to pixel (39, 43) to approach the enclosed mark at pixel (43, 43). | The controlled piece moved 1 square from pixel (35, 43) to pixel (39, 43) to approach the enclosed mark at pixel (43, 43). | Proposé · orange |

### FOGW L6 A152 · geste 42 du niveau

Critère `support.observe_outstanding_request` · preuves 151, 146, 147, 148, 149, 150 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The controlled piece is already on the active support at row 11, column 51. This input should keep it there so SIC can check for a badge change. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Check | The piece should stay at row 11, column 51. Look for a badge to change while it occupies the support. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed on the support at row 11, column 51 for another turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 additional turn. 2 pending badges remained unchanged. | Proposé · orange |

### FOGW L6 A153 · geste 43 du niveau

Critère `support.observe_outstanding_request` · preuves 152, 147, 148, 149, 150, 151 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The controlled piece is already on the active support at row 11, column 51. This input should keep it there so SIC can check for a badge change. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Check | The piece should stay at row 11, column 51. Look for a badge to change while it occupies the support. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed on the support at row 11, column 51 for another turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 additional turn. 2 pending badges remained unchanged. | Proposé · orange |

### FOGW L6 A154 · geste 44 du niveau

Critère `support.observe_outstanding_request` · preuves 153, 148, 149, 150, 151, 152 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 2 requests still lack a recorded badge change. The controlled piece is already on the active support at row 11, column 51. This input should keep it there so SIC can check for a badge change. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | 2 requests lack a recorded change. The controlled piece at pixel (51, 11) should stay on the blue support at pixel (51, 11) to check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Check | The piece should stay at row 11, column 51. Look for a badge to change while it occupies the support. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Check whether the controlled piece at pixel (51, 11) stays at pixel (51, 11). Check whether the request at pixel (25, 58) changes or the request at pixel (32, 58) changes. | Proposé · orange |
| Observed | The controlled piece stayed on the support at row 11, column 51 for another turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 turn. | The controlled piece stayed on the support at pixel (51, 11) over 1 additional turn. 2 pending badges remained unchanged. | Proposé · orange |

### FOGW L6 A156 · geste 46 du niveau

Critère `support.shortest_unserved_receiver` · preuves 155, 150, 151, 152, 153, 154, 137 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 1 request still lacks a recorded badge change. The shortest route SIC found to the active support at row 35, column 11, which has no recorded receipt, takes 16 commands. Reaching that support lets SIC test which badge changes there. | The selected route avoids the timing of the earlier crossing at pixel (51, 19). 1 request lacks a recorded change. The shortest route requires 16 commands to reach the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 11) should move to pixel (51, 15) to follow this route. Check whether the request at pixel (32, 58) changes when the piece reaches the blue support. | The selected route avoids the timing of the earlier crossing at pixel (51, 19). 1 request lacks a recorded change. The shortest route requires 16 commands to reach the blue unserved support at pixel (11, 35). The controlled piece at pixel (51, 11) should move to pixel (51, 15) to follow this route. Check whether the request at pixel (32, 58) changes when the piece reaches the blue support. | Proposé · orange |
| Check | The controlled piece should reach row 15, column 51. The earlier badge changes should stay visible. | Check whether the controlled piece at pixel (51, 11) moves from pixel (51, 11) to pixel (51, 15). Check whether the earlier change of the request at pixel (25, 58) remains visible. | Check whether the controlled piece at pixel (51, 11) moves from pixel (51, 11) to pixel (51, 15). Check whether the earlier change of the request at pixel (25, 58) remains visible. | Proposé · orange |
| Observed | The controlled piece is at row 15, column 51. The changed request badge persisted after the next command. | The controlled piece moved from pixel (51, 11) to pixel (51, 15). The change of the badge at pixel (25, 58) remained visible. | The controlled piece moved from pixel (51, 11) to pixel (51, 15). The change of the badge at pixel (25, 58) remained visible. | Proposé · orange |

### FOGW L6 A172 · geste 62 du niveau

Critère `support.observe_outstanding_request` · preuves 171, 166, 167, 168, 169, 170 · verdict natif True · [rejeu](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48704722495/job/149712933205)

| Champ | Hérité | Passe 6 | Passe 7 | Décision et affichage |
|---|---|---|---|---|
| Why | 1 request still lacks a recorded badge change. The controlled piece is already on the active support at row 35, column 11. This input should keep it there so SIC can check for a badge change. | 1 request lacks a recorded change. The controlled piece at pixel (11, 35) should stay on the blue support at pixel (11, 35) to check whether the request at pixel (32, 58) changes. | 1 request lacks a recorded change. The controlled piece at pixel (11, 35) should stay on the blue support at pixel (11, 35) to check whether the request at pixel (32, 58) changes. | Proposé · orange |
| Check | The piece should stay at row 35, column 11. Look for a badge to change while it occupies the support. The earlier badge changes should stay visible. | Check whether the controlled piece at pixel (11, 35) stays at pixel (11, 35). Check whether the request at pixel (32, 58) changes. Check whether the earlier change of the request at pixel (25, 58) remains visible. | Check whether the controlled piece at pixel (11, 35) stays at pixel (11, 35). Check whether the request at pixel (32, 58) changes. Check whether the earlier change of the request at pixel (25, 58) remains visible. | Proposé · orange |
| Observed | The controlled piece stayed on the support at row 35, column 11 for another turn. | The controlled piece stayed on the support at pixel (11, 35) over 1 turn. | The controlled piece stayed on the support at pixel (11, 35) over 1 additional turn. 1 pending badge remained unchanged. | Proposé · orange |
