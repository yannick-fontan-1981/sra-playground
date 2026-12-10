# ZIPP — revue native f12a6fb9

Source : `f12a6fb95fee7a6fc53da59ca81f8b7ea83c6def`. Run [48479074026](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48479074026).

**42 actions / 126 champs relus ; note 3.5/5 uniquement sur ce périmètre.**

Le rejeu complet conserve 101 actions et 6 niveaux, les mêmes traces, effets, préfixes et budgets que F. La comparaison d6af→f12 vérifie les commandes, les publics avant/après, l’héritage, les faits et les références. Les nouveaux textes ont été relus dans l’ordre ; les champs identiques sont réutilisés seulement après cette identité.

| Champ | Éligible au blanc | Héritage orange |
|---|---:|---:|
| Why | 31 | 11 |
| Check | 41 | 1 |
| Observed | 0 | 42 |

Le registre commun n’est pas modifié. Ces verdicts sont des admissions proposées pour les textes exacts et leurs preuves ; ils n’activent pas encore le blanc dans le site. La note de présence des moments décisifs ne vaut pas qualification.

## Portée

Actions globales relues : 1, 2, 3, 4, 5, 6, 7, 8, 24, 25, 26, 27, 65, 66, 67, 68, 69, 70, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101.

Images : [69, 83, 101]. TICT A5/A49 et ZIPP A69/A83 inspectés sur d6af, publics avant/après identiques à f12 ; TICT A48/A58 et ZIPP A101 inspectés sur les PNG f12. Les inspections F précédentes ne sont pas réétiquetées. Aucune vérification du viewer livré n’est revendiquée.

## Avant / après, sur les mêmes décisions

### L1 A1 — keep_orange

Hérité : The trace covers 1 of 9 cells. The current passage model rules out the other neighboring clicks. Choosing row 1, column 2 keeps a route through all 8 unvisited cells, with the marked endpoint last.

Composé : The trace covers 1 of 9 cells. Extend the trace from the cell at row 1, column 1 to the selected cell at row 1, column 2 to preserve the complete route. The selected route should cover 7 unvisited cells before the arrival at row 3, column 3. The step of the other neighbor at row 2, column 1 would conflict with the required connection of the current model. The planned test requires 1 visit at each cell. The planned test requires the last visit at row 3, column 3. The role of the modeled endpoint at row 3, column 3 remains unconfirmed. Check whether the adjacent click extends the trace.

Check : Check whether the new connection appears between the cell at row 1, column 1 and the cell at row 1, column 2. Check whether the earlier connections stay visible.

Verdict Why : La progression, l’origine et la destination sont rétablies, mais « required connection of the current model » ne localise pas la connexion forcée ni son témoin causal. Le lecteur doit encore deviner cette exclusion ; garder la formulation héritée jusqu’à une preuve expliquée.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:32f5e9dc5ce9d135` ; artefact `candidate.jsonl.audit.jsonl`, offset 20357766, SHA256 `149512d6286e7f9d434c029c38ceedf6f11ce90b088c2d60edcd6cf9ef0f2400`. Les faits et les trois décisions indépendantes sont dans le JSON.gz.

### L3 A24 — keep_orange

Hérité : The same kind of marker predicted an arrival in an earlier level. This marker points to column 27, row 11. Click at row 11, column 27 produced the earlier arrival and can test whether the marker still works here.

Composé : The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (27, 11). Click at pixel (27, 11) can test the observed rule at the current arrangement.

Check : Check whether the piece at pixel (15, 11) covers pixel (27, 11).

Verdict Why : L’indicateur et la pièce du producteur commun prepared ne rendent pas le rôle de tête de trace ni sa provenance assez clairs. Cette action ne reçoit pas les améliorations du producteur privé trace-coverage.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:24:frame:db72340726a825f4` ; artefact `candidate.jsonl.audit.jsonl`, offset 25644906, SHA256 `14352b2437716c277d25288bb2c8e7e743f40125ff04472076a01403d69e560b`. Les faits et les trois décisions indépendantes sont dans le JSON.gz.

### L5 A68 — eligible_white

Hérité : The trace covers 15 of 25 cells. The first complete route found starts at row 3, column 2, visits all 10 unvisited cells and reaches the marked endpoint last. Other neighbors still pass the local checks.

Composé : The return of action 67 supported the prediction. The trace covers 15 of 25 cells. Extend the trace from the cell at row 4, column 2 to the selected cell at row 3, column 2 to preserve the complete route. The selected route should cover 9 unvisited cells before the arrival at row 5, column 1. The step of the other neighbors at row 5, column 2 and row 4, column 3 would repeat the earlier visit. The other neighbor at row 4, column 1 remains among the possible options. The search found the complete route first through the cell at row 3, column 2. The search ranks the neighbors by the count of the remaining connections. The planned test requires 1 visit at each cell. The planned test requires the last visit at row 5, column 1. 2 earlier returns supported the local extension.

Check : Check whether the new connection appears between the cell at row 4, column 2 and the cell at row 3, column 2. Check whether the earlier connections stay visible.

Verdict Why : La progression héritée est préservée ; la tête et la prochaine cellule sont nommées. Les alternatives relues donnent la visite déjà faite, le séparateur visible, l’extrémité trop précoce, ou le besoin d’entrée et de sortie. Un premier chemin complet ne transforme pas les autres options encore possibles en impossibilités.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:68:frame:693a3936e0faf304` ; artefact `candidate.jsonl.audit.jsonl`, offset 40951364, SHA256 `b08de4391c89a6bce7421d7abad93854f79bed0f501b7c5e2d6f32027a775071`. Les faits et les trois décisions indépendantes sont dans le JSON.gz.

### L5 A69 — eligible_white

Hérité : The trace covers 16 of 25 cells. The current passage model rules out the other neighboring clicks. Choosing row 3, column 3 keeps a route through all 9 unvisited cells, with the marked endpoint last.

Composé : The return of action 68 supported the prediction. The trace covers 16 of 25 cells. Extend the trace from the cell at row 3, column 2 to the selected cell at row 3, column 3 to preserve the complete route. The selected route should cover 8 unvisited cells before the arrival at row 5, column 1. The step of the other neighbors at row 2, column 2 and row 3, column 1 would leave the remaining cell at row 3, column 3 with 1 remaining connection while the remaining cell at row 3, column 3 needs 2 connections. The visit of the cell at row 3, column 3 requires an entry and an exit. The step of the other neighbor at row 4, column 2 would repeat the earlier visit. The search ranks the neighbors by the count of the remaining connections. The planned test requires 1 visit at each cell. The planned test requires the last visit at row 5, column 1. 2 earlier returns supported the local extension.

Check : Check whether the new connection appears between the cell at row 3, column 2 and the cell at row 3, column 3. Check whether the earlier connections stay visible.

Verdict Why : La progression héritée est préservée ; la tête et la prochaine cellule sont nommées. Les alternatives relues donnent la visite déjà faite, le séparateur visible, l’extrémité trop précoce, ou le besoin d’entrée et de sortie. Un premier chemin complet ne transforme pas les autres options encore possibles en impossibilités.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:69:frame:d123565bd0ded510` ; artefact `candidate.jsonl.audit.jsonl`, offset 41356913, SHA256 `cc276a4ab6c678e01ef4e6750f479665a8d302ad75445e1620e36efb26f8683e`. Les faits et les trois décisions indépendantes sont dans le JSON.gz.

### L6 A78 — eligible_white

Hérité : The trace covers 1 of 25 cells. The first complete route found starts at row 3, column 2, visits all 24 unvisited cells and reaches the marked endpoint last. Other neighbors still pass the local checks.

Composé : The trace covers 1 of 25 cells. Extend the trace from the cell at row 3, column 3 to the selected cell at row 3, column 2 to preserve the complete route. The selected route should cover 23 unvisited cells before the arrival at row 5, column 5. The current model excludes the other neighbors at row 2, column 3 and row 3, column 4 with the wider separator. The other neighbor at row 4, column 3 remains among the possible options. The search found the complete route first through the cell at row 3, column 2. The search ranks the neighbors by the count of the remaining connections. The planned test requires 1 visit at each cell. The planned test requires the last visit at row 5, column 5. The role of the modeled endpoint at row 5, column 5 remains unconfirmed. Check whether the adjacent click extends the trace.

Check : Check whether the new connection appears between the cell at row 3, column 3 and the cell at row 3, column 2. Check whether the earlier connections stay visible.

Verdict Why : La progression héritée est préservée ; la tête et la prochaine cellule sont nommées. Les alternatives relues donnent la visite déjà faite, le séparateur visible, l’extrémité trop précoce, ou le besoin d’entrée et de sortie. Un premier chemin complet ne transforme pas les autres options encore possibles en impossibilités.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:78:frame:7d2d26d43c7264d5` ; artefact `candidate.jsonl.audit.jsonl`, offset 44343552, SHA256 `ea1865fafe3f8cf581f5c878be162677266ab01bbe38c2ea49a78dd699c63b22`. Les faits et les trois décisions indépendantes sont dans le JSON.gz.

### L6 A83 — eligible_white

Hérité : The trace covers 6 of 25 cells. The current passage model rules out the other neighboring clicks. Choosing row 3, column 5 keeps a route through all 19 unvisited cells, with the marked endpoint last.

Composé : The return of action 82 supported the prediction. The trace covers 6 of 25 cells. Extend the trace from the cell at row 4, column 5 to the selected cell at row 3, column 5 to preserve the complete route. The selected route should cover 18 unvisited cells before the arrival at row 5, column 5. The step of the other neighbor at row 5, column 5 would reach the modeled endpoint at row 5, column 5 with 18 unvisited cells. The step of the other neighbor at row 4, column 4 would repeat the earlier visit. The planned test requires 1 visit at each cell. The planned test requires the last visit at row 5, column 5. 2 earlier returns supported the local extension.

Check : Check whether the new connection appears between the cell at row 4, column 5 and the cell at row 3, column 5. Check whether the earlier connections stay visible.

Verdict Why : La progression héritée est préservée ; la tête et la prochaine cellule sont nommées. Les alternatives relues donnent la visite déjà faite, le séparateur visible, l’extrémité trop précoce, ou le besoin d’entrée et de sortie. Un premier chemin complet ne transforme pas les autres options encore possibles en impossibilités.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:83:frame:fab34949698b41ce` ; artefact `candidate.jsonl.audit.jsonl`, offset 46112086, SHA256 `6dd60a9f560c463e1162825742192fd7520e722f0603f12b806b47a3e20945ce`. Les faits et les trois décisions indépendantes sont dans le JSON.gz.

### L6 A101 — eligible_white

Hérité : The trace covers 24 of 25 cells. The marked endpoint is the only remaining cell.

Composé : The return of action 100 supported the prediction. The trace covers 24 of 25 cells. Extend the trace from the cell at row 5, column 4 to the selected cell at row 5, column 5 to preserve the complete route. The modeled endpoint at row 5, column 5 remains after 24 covered cells. The step of the other neighbors at row 4, column 4 and row 5, column 3 would repeat the earlier visit. The planned test requires 1 visit at each cell. The planned test requires the last visit at row 5, column 5. 18 earlier returns supported the local extension.

Check : Check whether the new connection appears between the cell at row 5, column 4 and the cell at row 5, column 5. Check whether the earlier connections stay visible. Check whether the field shows 25 connected cells. Check whether the official score confirms the completion.

Verdict Why : La progression héritée est préservée ; la tête et la prochaine cellule sont nommées. Les alternatives relues donnent la visite déjà faite, le séparateur visible, l’extrémité trop précoce, ou le besoin d’entrée et de sortie. Un premier chemin complet ne transforme pas les autres options encore possibles en impossibilités.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:101:frame:f032c299a05ef490` ; artefact `candidate.jsonl.audit.jsonl`, offset 52841798, SHA256 `73ce09afc0896b30e798b87fccb8fa984b0b200db3e3a29e4941a05f065b2810`. Les faits et les trois décisions indépendantes sont dans le JSON.gz.

## Intégration commune et prochaine action

- **ZIPP Why [1, 25, 79, 80, 81, 82, 84, 86, 90, 92]** : Conserver et composer la connexion forcée précise, ses deux extrémités et la restriction qui l’impose ; ne pas déduire cette preuve du chemin gagnant.

- **ZIPP L3 A24** : Distinguer tête de trace et pièce mobile dans le témoin prepared ; relier le clic à l’extension observée.

- **ZIPP A8/A69/A83/A101** : Observed doit composer le nouveau lien et les connexions conservées depuis le retour réel, puis la dernière connexion avant de mentionner le progrès officiel.

Conserver les champs rejetés en orange ; rapprocher les cas communs et leurs tests avec les autres lots. Après intégration du rendu et du registre, vérifier les actions citées dans Playground. Aucun nouveau rejeu de ce producteur privé n’est nécessaire tant que sa source ne change pas.
