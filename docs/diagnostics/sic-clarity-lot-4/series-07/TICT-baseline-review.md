# TICT — revue préalable à la correction propre

Source F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`. **58/58 actions, 174 champs** ; niveaux complets relus : 1, 2, 3, 4, 5, 6. Note **2.1/5**, limitée à ce périmètre. Why, Check et Observed sont jugés séparément ; tous gardent ici le texte hérité. Cette revue précède les nouveaux correctifs : elle ne leur attribue aucune preuve F.

Actions globales : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58]. Images inspectées : [23, 48, 58]. Les archives ont été vérifiées, puis18/25/12 reçus natifs (TICT/WA30/ZIPP) ont été extraits avec contrôle de leur empreinte. Les autres lignes conservent leurs offsets et SHA.

## Appartenance

Le comptage des109compacts attribue lines.* àTICT, delivery.* àWA30 et trace-coverage.* àZIPP seulement. Leur cohabitation dans des fichiers choice-* ne les rend pas transverses. Les fonctions propres seront isolées ; les producteurs prepared et le rendu Observed restent communs.

## T1 — Remote change omitted

Actions : [1, 2, 3].

The comparison retains control index, separation and changedControls/changedIndicators. The chosen click and watched remote cell need separate identities. The initial rationale loses the experimental purpose; generic pixel counts erase the remote response.

**Correction / test proposé :** Retain the measured control and remote-indicator locations, state what the first click tests, and name each actual return. Contrast local-only and remote changes.

Exemple A1 — hérité : «The framed squares look identical and align across several rows. SIC starts at the leftmost square of the topmost matching row to test whether a click also affects a square elsewhere.»

Composé F : «The visible control has the identical appearance and the remote indicator aligns with the visible control so the leftmost order ranks the selected control first.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:a672cd7ff15e02d1` ; ligne native `7c6f78a2a6286d0557c6f4300727d9371f0369ab2eb69022267d29b9637ecdb1`.

## T2 — Threat and modeled reply

Actions : [4, 5, 6, 7].

selected.point, blocks, strongestReply, replyForecast and the candidates are retained. Blocking must come before the optimizer ranking. At A4 the modeled reply is row3/col1 and the actual reply row1/col3; the generic supported verdict cannot communicate which fact was confirmed.

**Correction / test proposé :** Put the immediate threat first; Check our mark separately from comparison with a modeled reply. Change strongestReply without changing selected.point: only the modeled comparison may change.

Exemple A4 — hérité : «This square leaves the best position against the replies SIC considered. One strongest modeled reply is at row 3, column 1. The search leaves line completion open for both sides.»

Composé F : «The placement at row 2, column 2 ranks first among 8 compared placements with the score of the modeled replies.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:4:frame:87963bc77b9fe6df` ; ligne native `49e5d4e80240c873b100b346606bcd3e534cbc399f37b499307213ab6617ba05`.

## T3 — Restored board and less-tried alternative

Actions : [7, 8, 9, 10, 11, 12, 13, 14, 15].

A7 and A11 restore the starting board. A10 chooses a less-tried tied placement; restoredRef and trial counts explain why the repeated opening leads to a different third choice.

**Correction / test proposé :** Keep the restoration, the two tied cells and their trial counts. Do not infer a losing outcome merely from restoration. The displayed reason must change when trial counts reverse.

Exemple A7 — hérité : «This square blocks the other side from completing a line at row 2, column 3 on its next click. One strongest modeled reply is at row 2, column 1. The search leaves line completion open for both sides.»

Composé F : «The placement at row 2, column 3 ranks first among 2 compared placements with the score of the modeled replies and the opponent can complete the line at row 2, column 3.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:7:frame:c434210307afbbae` ; ligne native `2fc5723c1cc35a758f0c2ce7787c749db529b8d73f6b2a9f7716816ef84bcd66`.

## T4 — New grid needs renewed role check

Actions : [16, 19, 20, 48, 49, 52, 53, 56, 57].

needsConfirmation distinguishes a fresh grid from a known one. A48 fills the upper-left grid and A49 acts in the upper-right grid. Grid geometry is used to bind the click but not kept by the old choice function; row2/col2 alone is ambiguous among four boards.

**Correction / test proposé :** Retain the active grid anchor and click pixel. Explain the role test before search ranking; do not claim roles confirmed before its return. Check the placed mark and actual reply separately.

Exemple A16 — hérité : «The earlier board distinguished the clicked mark from the other side’s reply. This layout looks different. One click checks that the two roles still apply before SIC relies on them.»

Composé F : «The visible layout differs from the earlier layout and check whether the marks can preserve the observed roles and the placement at row 3, column 1 ranks first among 7 compared placements with the score of the modeled replies and the selected cell has 3 lines among the compared cells and the selected cell ranks first among 3 matching cells with the column-then-row order.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:16:frame:26c8bb891ebeeee2` ; ligne native `1504bf72e984fd9db2602af701af82be0dee79c54f0cc12b34c6088a757e0872`.

## T5 — Immediate winning line

Actions : [15, 22, 32, 44, 58].

immediate, ownLineLength, selected.point, grid and markRoles retain the missing mark. A58 completes the diagonal in the lower-right grid, visible in the winning return. The dynamic result reports only level completion.

**Correction / test proposé :** Retain line cells and active-grid location. Check the new matching mark and official progress independently. Observed must cite the winning frame; absence of that frame forbids claiming the full line.

Exemple A15 — hérité : «This square joins the other 2 marks to complete a horizontal line immediately.»

Composé F : «The line of 3 marks needs 1 mark at row 2, column 3.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:15:frame:beb7859cc07779ab` ; ligne native `81daca10fd0e5d6249c3f85c07d34fdc354f29c2a0f2d696831aaba9a2e7136b`.

## T6 — Prepared subject is a board outline

Actions : [23, 24, 25, 26].

The retained preview tracks the outline of the left grid, which stays fixed while marks change inside it. peers is empty. This common producer tests a transferred geometric hypothesis; it does not explain a normal playing move.

**Correction / test proposé :** Common prepared producer: preserve its refuted experiment and identify the measured outline, without inventing a stationary-peer proof or recasting it as a successful play.

Exemple A23 — hérité : «The same kind of marker predicted an arrival in an earlier level. This marker points to column 49, row 43. Click at row 30, column 15 produced the earlier arrival and can test whether the marker still works here.»

Composé F : «The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (49, 43). Click at pixel (15, 30) can test the observed rule at the current arrangement.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:23:frame:9c78f7b1a23f8c11` ; ligne native `9096bfcbdc739eb3784382b8ce635e601d15a7254880ad13557d33e92173c2b5`.

## Prochaine action exacte

Corriger la fonction propre à partir des faits retenus, ajouter ses contre-épreuves, rejouer depuisL1 et conserver les nouvelles comparaisons sous le SHA réellement exécuté. Ne pas modifier le registre ni les composants communs dans cette série.
