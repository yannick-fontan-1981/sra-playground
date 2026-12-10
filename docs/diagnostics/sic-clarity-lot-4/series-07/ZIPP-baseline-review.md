# ZIPP — revue préalable à la correction propre

Source F `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`. **42/101 actions, 126 champs** ; niveaux complets relus : 1, 6. Note **1.9/5**, limitée à ce périmètre. Why, Check et Observed sont jugés séparément ; tous gardent ici le texte hérité. Cette revue précède les nouveaux correctifs : elle ne leur attribue aucune preuve F.

Actions globales : [1, 2, 3, 4, 5, 6, 7, 8, 24, 25, 26, 27, 65, 66, 67, 68, 69, 70, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101]. Images inspectées : [83, 101]. Les archives ont été vérifiées, puis18/25/12 reçus natifs (TICT/WA30/ZIPP) ont été extraits avec contrôle de leur empreinte. Les autres lignes conservent leurs offsets et SHA.

## Appartenance

Le comptage des109compacts attribue lines.* àTICT, delivery.* àWA30 et trace-coverage.* àZIPP seulement. Leur cohabitation dans des fichiers choice-* ne les rend pas transverses. Les fonctions propres seront isolées ; les producteurs prepared et le rendu Observed restent communs.

## Z1 — Chosen cell and conditional graph

Actions : [1, 2, 3, 4, 5, 78, 79, 80, 81, 82, 83].

chosen, endpoint and alternatives retain the actual next cell and excluded neighbor coordinates. The renderer prints counts but drops locations and sometimes the conditional graph premise.

**Correction / test proposé :** Name the chosen cell and rejected neighbor; state that separator connectivity and endpoint-last remain the tested model, not an acquired game law.

Exemple A1 — hérité : «The trace covers 1 of 9 cells. The current passage model rules out the other neighboring clicks. Choosing row 1, column 2 keeps a route through all 8 unvisited cells, with the marked endpoint last.»

Composé F : «The selected route covers 8 unvisited cells and the same route reaches the endpoint after the complete coverage. 1 other neighbor conflicts the required connection. Check whether the adjacent click extends the trace to preserve the earlier prefix.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:32f5e9dc5ce9d135` ; ligne native `8c1be27e4267d9f4f0426ebfc02ffe53f9e4bfa95aae9e5ab72b7fcfad7ee537`.

## Z2 — Specific stranded cell

Actions : [5, 69].

A69 rejects row2/col2 and row3/col1 because either leaves row3/col3 with one connection while it needs two. The current text repeats the same unlocated constraint twice.

**Correction / test proposé :** Group alternatives with the same stranded witness, name both alternative cells and the stranded cell. Perturb one witness: it must remain a separate explanation.

Exemple A5 — hérité : «The trace covers 5 of 9 cells. The current passage model rules out the other neighboring clicks. Choosing row 2, column 1 keeps a route through all 4 unvisited cells, with the marked endpoint last.»

Composé F : «The return of action 4 supported the prediction. The selected route covers 4 unvisited cells and the same route reaches the endpoint after the complete coverage. 2 other neighbors repeat the earlier visit. The other step leaves 1 remaining connection while the remaining cell needs 2 connections. The search ranks the neighbor by the count of the remaining connection to find the complete route. 2 earlier returns supported the local extension.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:5:frame:91f213e0d364327b` ; ligne native `da2d6a2d308e97e2d6b9d7f76c689037a363b0fe03bbe1f89284824b34bc5beb`.

## Z3 — Endpoint would be reached too early

Actions : [4, 67, 83].

A83 could enter endpoint row5/col5 while18cells would remain; chosen row3/col5 keeps19cells including the endpoint available.

**Correction / test proposé :** Explain why the endpoint must wait in the current model and keep the before/after counts distinct. Contrast the last cell at A101, where reaching it is appropriate.

Exemple A4 — hérité : «The trace covers 4 of 9 cells. The current passage model rules out the other neighboring clicks. Choosing row 2, column 2 keeps a route through all 5 unvisited cells, with the marked endpoint last.»

Composé F : «The return of action 3 supported the prediction. The selected route covers 5 unvisited cells and the same route reaches the endpoint after the complete coverage. 1 other neighbor repeats the earlier visit. 1 other neighbor reaches the endpoint before 4 unvisited cells. The search ranks the neighbor by the count of the remaining connection to find the complete route. 2 earlier returns supported the local extension.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:4:frame:e978e99b3311fb4b` ; ligne native `74699b405ec75196866af413e5c788c3831a40daa3261289afdfe6f36bb2f65c`.

## Z4 — First complete route is not unique

Actions : [68, 78].

first_complete is retained when other neighbors still pass local tests; the selection is first found under search order.

**Correction / test proposé :** Never say all alternatives fail in this case. Keep the tie/search-order scope and the concrete chosen cell.

Exemple A68 — hérité : «The trace covers 15 of 25 cells. The first complete route found starts at row 3, column 2, visits all 10 unvisited cells and reaches the marked endpoint last. Other neighbors still pass the local checks.»

Composé F : «The return of action 67 supported the prediction. The selected route covers 10 unvisited cells and the same route reaches the endpoint after the complete coverage. 2 other neighbors repeat the earlier visit. The search found the complete route first. The search ranks the neighbor by the count of the remaining connection to find the complete route. 2 earlier returns supported the local extension.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:68:frame:693a3936e0faf304` ; ligne native `ef05ff995ac5399295f2103876ddc72c736b313a5b47dd5e8475232e37dcff7b`.

## Z5 — Prefix and completion checks missing

Actions : [1, 8, 25, 26, 27, 69, 79, 83, 101].

Dynamic Check is absent for trace coverage. Each legacy Check requests the new cell and preservation of earlier links. A101 visibly adds the final link into row5/col5; all25cells are linked.

**Correction / test proposé :** Build a per-step Check from chosen, path prefix and endpoint; distinguish one new link from the whole future suffix. Common Observed must reuse the matching returned frame and preserve all prior links.

Exemple A1 — hérité : «The trace covers 1 of 9 cells. The current passage model rules out the other neighboring clicks. Choosing row 1, column 2 keeps a route through all 8 unvisited cells, with the marked endpoint last.»

Composé F : «The selected route covers 8 unvisited cells and the same route reaches the endpoint after the complete coverage. 1 other neighbor conflicts the required connection. Check whether the adjacent click extends the trace to preserve the earlier prefix.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:32f5e9dc5ce9d135` ; ligne native `8c1be27e4267d9f4f0426ebfc02ffe53f9e4bfa95aae9e5ab72b7fcfad7ee537`.

## Z6 — Transferred trace-head test

Actions : [24].

The generic prepared return tracks the head moving from pixel15,11 to27,11. peers is empty; the trace prefix is a different fact.

**Correction / test proposé :** Keep the common prepared test separate from acquired single-visit/path rules. Do not invent matching-peer evidence; connect to the next trace step only with measured prefix facts.

Exemple A24 — hérité : «The same kind of marker predicted an arrival in an earlier level. This marker points to column 27, row 11. Click at row 11, column 27 produced the earlier arrival and can test whether the marker still works here.»

Composé F : «The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (27, 11). Click at pixel (27, 11) can test the observed rule at the current arrangement.»

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:24:frame:db72340726a825f4` ; ligne native `54dea5b3f858999d54e1aa2b9cf7f8f68bfe867ce7f5e554d1d4c20026dc1fcd`.

## Prochaine action exacte

Corriger la fonction propre à partir des faits retenus, ajouter ses contre-épreuves, rejouer depuisL1 et conserver les nouvelles comparaisons sous le SHA réellement exécuté. Ne pas modifier le registre ni les composants communs dans cette série.
