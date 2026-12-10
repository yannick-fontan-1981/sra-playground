# WA30 — revue préalable à la correction propre

Source F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`. **70/613 actions, 210 champs** ; niveaux complets relus : 9. Note **1.9/5**, limitée à ce périmètre. Why, Check et Observed sont jugés séparément ; tous gardent ici le texte hérité. Cette revue précède les nouveaux correctifs : elle ne leur attribue aucune preuve F.

Actions globales : [1, 360, 361, 362, 548, 549, 550, 551, 552, 553, 554, 555, 556, 557, 558, 559, 560, 561, 562, 563, 564, 565, 566, 567, 568, 569, 570, 571, 572, 573, 574, 575, 576, 577, 578, 579, 580, 581, 582, 583, 584, 585, 586, 587, 588, 589, 590, 591, 592, 593, 594, 595, 596, 597, 598, 599, 600, 601, 602, 603, 604, 605, 606, 607, 608, 609, 610, 611, 612, 613]. Images inspectées : [557, 613]. Les archives ont été vérifiées, puis18/25/12 reçus natifs (TICT/WA30/ZIPP) ont été extraits avec contrôle de leur empreinte. Les autres lignes conservent leurs offsets et SHA.

## Appartenance

Le comptage des109compacts attribue lines.* àTICT, delivery.* àWA30 et trace-coverage.* àZIPP seulement. Leur cohabitation dans des fichiers choice-* ne les rend pas transverses. Les fonctions propres seront isolées ; les producteurs prepared et le rendu Observed restent communs.

## W1 — Whole route cost repeated as if current

Actions : [360, 361, 362, 570, 571, 572, 578, 579, 580, 581, 582, 583, 584, 585, 586].

delivery.actions is the original selected cost and index is the consumed prefix. A361 retains11 and index1:10commands remain; route.remaining9 concerns the movement leg, not the whole delivery. A586 retains25 and index8:17remain.

**Correction / test proposé :** Use the actual total-minus-index distinction and state original comparison only where applicable. Test continued prefix, new plan index0 and attachment/release commands.

Exemple A360 — hérité : «An earlier move showed an attached part following the controlled piece. Deliver the part with the white border at row 8, column 15 to the receiving cell at row 5, column 8. 11 commands remain on the selected route. It has the fewest commands among 3 routes the model could complete.»

Composé F : «The held cargo followed the carrier. The receiver at row 5, column 8 needs the resting piece. The selected route requires 11 commands among 3 complete routes. The selection minimizes the count of the commands. The column-then-row order resolves the tie. The selected route has the clearance of the carrier and the held cargo.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:360:frame:729a585714373320` ; ligne native `a2551e98e7a23638cac8f212531401b06d5f741841fc8f97eef8c7ce821e72e0`.

## W2 — Approach, attach, carry and release collapsed

Actions : [550, 551, 552, 553, 554, 555, 556, 563, 568, 574, 575, 576, 577, 600, 601, 608].

intent, held, pose, face, transfer.contact/landing, delivery.receiver and prediction distinguish the stages. A553 tests attachment; A554 checks the following offset. A556 deposits a handoff for another carrier.

**Correction / test proposé :** Render the current stage and its purpose, next actor/cargo position and orientation; preserve the uncertainty of attachment and resting release. Do not turn a later handoff into an immediate delivery.

Exemple A550 — hérité : «Approach row 7, column 12 to face the part at row 6, column 12 before carrying it to the handoff tile at row 4, column 12. The other piece can then try collecting it from the other side. This leg has 3 moves left. This route uses 5 movement commands, the fewest among 7 projected routes.»

Composé F : «The delivery of the other carrier requires the placement of the piece at row 6, column 12 at row 4, column 12. The attachment requires the alignment at row 7, column 12. The selected route minimizes the count of the movements among 7 compared routes.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:9:revision:550:frame:4982200e74dd7c4f` ; ligne native `0c936fc7f500790c0bed56a25b4e1d8ddb69e0b0834d1749904ab676bd50b929`.

## W3 — Contradiction needs its decisive fact

Actions : [557, 558, 559, 569, 570].

A557 reaches the predicted actor cell but a part at row4/col12 has border5 instead of3. A558 finds a part at row4/col13 where none was expected. A569 does not verify the resting border after release. The generic contradiction hides why the following route changes.

**Correction / test proposé :** Common Observed rendering must keep revision cause, expected and actual part condition; distinguish correct actor motion from failed cargo/border prediction.

Exemple A557 — hérité : «Approach row 9, column 13 to face the part at row 8, column 13 before carrying it to the handoff tile at row 4, column 13. The other piece can then try collecting it from the other side. This leg has 6 moves left. This route uses 10 movement commands, the fewest among 7 projected routes.»

Composé F : «The delivery of the other carrier requires the placement of the piece at row 8, column 13 at row 4, column 13. The attachment requires the alignment at row 9, column 13. The selected route minimizes the count of the movements among 7 compared routes.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:9:revision:557:frame:8a44be8ad7e697ef` ; ligne native `b8feaa9f691eff66039832c9e016c18e2a8fa375355d307102d8e1850fb46b89`.

## W4 — Timed contact preparation

Actions : [587, 588, 589, 590, 591, 592, 593, 594, 595, 596].

interceptApproach.stance and forecastTurns=1 at A595 justify facing the moving actor now. A596 tests contact. The goal and the next projected pose remain separate.

**Correction / test proposé :** Name contact cell row6/col5, stance row7/col5 and one-turn window. A595 must not claim the actor has already disappeared; A596 return is the evidence of disappearance.

Exemple A587 — hérité : «The route ends at row 11, column 4, facing the other moving piece at row 12, column 4. From there SIC can test contact and see whether it clears the delivery route.»

Composé F : «The contact of the other carrier requires the alignment at row 11, column 4. Check whether the contact clears the route of the delivery.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:9:revision:587:frame:3db0f2eabbbbbad7` ; ligne native `ff0d2411900d6bf997d7993b1e4f945aad2e70c0238e09a8b4b4ba702b02be13`.

## W5 — Room for another carrier

Actions : [609, 610, 611, 612, 613].

wait.reserved carries the actual moved part and before/after source refs. pending counts unfilled receivers separately from constraint.remaining. The repeated dynamic text says one remaining piece twice and drops the landing and six/five pending receivers.

**Correction / test proposé :** Identify the reserved part, commanded landing, remaining receiver count and purpose. Refresh the landing for index1/2; do not repeat the initial distance comparison as a new ranking.

Exemple A609 — hérité : «Move to the free square at row 7, column 8 to give the other piece room for its delivery. Check which of the 6 remaining receiving cells acquire a resting part.»

Composé F : «The other carriers moved 1 remaining piece. The other carrier moved 1 piece. The selected landing maximizes the distance of the receivers among 2 eligible options. The selected landing leaves 1 cell before the nearest receiver. Check whether the other carrier advances the delivery.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:9:revision:609:frame:8db1184e1e485772` ; ligne native `92d4990daeb52566becb7beaaab4a85b07ff2ad8bee7f702a912d21f38756568`.

## W6 — Winning frame is partial

Actions : [613].

The final native boundary is official, but the retained winning animation measures9 occupied receivers out of13. The full winning arrangement remains open in the legacy explanation.

**Correction / test proposé :** Common Observed: state the measured newly occupied cell,9/13visible and official completion separately. The score cannot prove the four unobserved/resting conditions.

Exemple A613 — hérité : «Move to the free square at row 8, column 9 to give the other piece room for its delivery. Check which of the 5 remaining receiving cells acquire a resting part.»

Composé F : «The return of action 612 supported the prediction. The other carriers moved 1 remaining piece. The other carrier moved 1 piece. The selected landing maximizes the distance of the receivers among 2 eligible options. The selected landing leaves 3 cells before the nearest receiver. Check whether the other carrier advances the delivery.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:9:revision:613:frame:61fd3d1407423c49` ; ligne native `f18532cf7c34f5396220d6cf5ddae9e545278cbd62dabb85c9fa4c3d7f4d6efd`.

## W7 — Prepared transfer is uncertain

Actions : [548, 549].

The transferred marker hypothesis is contradicted at both entry moves. preview.peers is empty; dynamic geometry gives no actor role or delivery link.

**Correction / test proposé :** Keep these common prepared tests orange until the subject role and failed transfer are clear, without inventing peer invariance.

Exemple A548 — hérité : «The same kind of marker predicted an arrival in an earlier level. This marker points to column 34.5, row 33. Right produced the earlier arrival and can test whether the marker still works here.»

Composé F : «The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (34.5, 33). Right can test the observed rule at the current arrangement.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:9:revision:548:frame:42b5730d4a15b47e` ; ligne native `6aa1055104942c266e0a73430c362ca7586f5f68d4e1905e39fe3c258d163ef2`.

## Prochaine action exacte

Corriger la fonction propre à partir des faits retenus, ajouter ses contre-épreuves, rejouer depuisL1 et conserver les nouvelles comparaisons sous le SHA réellement exécuté. Ne pas modifier le registre ni les composants communs dans cette série.
