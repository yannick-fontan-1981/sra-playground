# TICT — revue native f12a6fb9

Source : `f12a6fb95fee7a6fc53da59ca81f8b7ea83c6def`. Run [48479074026](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48479074026).

**58 actions / 174 champs relus ; note 3.5/5 uniquement sur ce périmètre.**

Le rejeu complet conserve 58 actions et 6 niveaux, les mêmes traces, effets, préfixes et budgets que F. La comparaison d6af→f12 vérifie les commandes, les publics avant/après, l’héritage, les faits et les références. Les nouveaux textes ont été relus dans l’ordre ; les champs identiques sont réutilisés seulement après cette identité.

| Champ | Éligible au blanc | Héritage orange |
|---|---:|---:|
| Why | 51 | 7 |
| Check | 54 | 4 |
| Observed | 0 | 58 |

Le registre commun n’est pas modifié. Ces verdicts sont des admissions proposées pour les textes exacts et leurs preuves ; ils n’activent pas encore le blanc dans le site. La note de présence des moments décisifs ne vaut pas qualification.

## Portée

Actions globales relues : 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58.

Images : [5, 48, 49, 58]. TICT A5/A49 et ZIPP A69/A83 inspectés sur d6af, publics avant/après identiques à f12 ; TICT A48/A58 et ZIPP A101 inspectés sur les PNG f12. Les inspections F précédentes ne sont pas réétiquetées. Aucune vérification du viewer livré n’est revendiquée.

## Avant / après, sur les mêmes décisions

### L2 A5 — eligible_white

Hérité : This square blocks the other side from completing a line at row 1, column 2 on its next click. One strongest modeled reply is at row 3, column 2. The search leaves line completion open for both sides.

Composé : The placement at row 1, column 2 should prevent the completion of the opposing line on the next reply. The comparison uses the modeled reply at row 3, column 2. The completion of the line remains open under the modeled replies. Click at pixel (32, 13) selects the cell at row 1, column 2 in the active grid at pixel (10, 7).

Check : Check whether the yellow controlled mark at row 1, column 2 appears in the active grid at pixel (10, 7). Compare the returned reply with the modeled reply at row 3, column 2.

Verdict Why : Le texte conserve la raison héritée et ajoute le bon emplacement dans la grille active. Menace immédiate, nombre de lignes, essais antérieurs et dernier départage sont composés uniquement quand ces faits ont réellement motivé le choix. Les rôles à confirmer et les réponses calculées restent conditionnels.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:5:frame:62abedacc274aec7` ; artefact `candidate.jsonl.audit.jsonl`, offset 1060514, SHA256 `9af9680b320787f042e3b3c5c770f41fe9b8b84f2a6b855447c72f9dab2c3df4`. Les faits et les trois décisions indépendantes sont dans le JSON.gz.

### L2 A6 — eligible_white

Hérité : The squares at row 3, column 1 and row 3, column 3 tie on the forecast and trial count. The fixed board order puts this square first.

Composé : 4 possible placements tie under the modeled replies. The cell at row 3, column 1 belongs to 3 possible lines. The cell at row 2, column 1 belongs to 2 possible lines. The placement at row 3, column 1 ranks first among the placement at row 3, column 1 and the placement at row 3, column 3 with the column-then-row order. The comparison uses the modeled reply at row 2, column 3. The completion of the line remains open under the modeled replies. Click at pixel (16, 45) selects the cell at row 3, column 1 in the active grid at pixel (10, 7).

Check : Check whether the yellow controlled mark at row 3, column 1 appears in the active grid at pixel (10, 7). Compare the returned reply with the modeled reply at row 2, column 3.

Verdict Why : Le texte conserve la raison héritée et ajoute le bon emplacement dans la grille active. Menace immédiate, nombre de lignes, essais antérieurs et dernier départage sont composés uniquement quand ces faits ont réellement motivé le choix. Les rôles à confirmer et les réponses calculées restent conditionnels.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:6:frame:951e00b42ee3af19` ; artefact `candidate.jsonl.audit.jsonl`, offset 1267151, SHA256 `89a6e02c588180219eea11586e3d7a72da239131117864b2befb5a469ce86ff5`. Les faits et les trois décisions indépendantes sont dans le JSON.gz.

### L2 A10 — keep_orange

Hérité : The squares at row 3, column 3 and row 3, column 1 tie under the replies SIC considered. SIC picks the one it has tried fewer times on this arrangement.

Composé : The return of the earlier action restored the active grid at pixel (10, 7). 4 possible placements tie under the modeled replies. The placement at row 3, column 3 has 0 earlier trials. The placement at row 3, column 1 has 1 earlier trial. The selection minimizes the count of the earlier trials. The cell at row 3, column 3 belongs to 3 possible lines. The cell at row 2, column 1 belongs to 2 possible lines. The comparison uses the modeled reply at row 2, column 1. The completion of the line remains open under the modeled replies. Click at pixel (48, 45) selects the cell at row 3, column 3 in the active grid at pixel (10, 7).

Check : Check whether the yellow controlled mark at row 3, column 3 appears in the active grid at pixel (10, 7). Compare the returned reply with the modeled reply at row 2, column 1.

Verdict Why : La comparaison des essais et le dernier départage sont désormais exacts, mais « earlier action » ne permet pas de retrouver le retour qui a restauré cette grille. Lier restoredRef au bon numéro public avant admission.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:10:frame:951e00b42ee3af19` ; artefact `candidate.jsonl.audit.jsonl`, offset 2257490, SHA256 `5654f59d920eb447a95c0503d542104d5c683127cd3431a4f894cd942e376329`. Les faits et les trois décisions indépendantes sont dans le JSON.gz.

### L2 A15 — eligible_white

Hérité : This square joins the other 2 marks to complete a horizontal line immediately.

Composé : 2 matching marks occupy row 2, column 1 and row 2, column 2. The placement at row 2, column 3 should complete the horizontal line of 3 marks in the active grid at pixel (10, 7). Click at pixel (48, 29) selects the cell at row 2, column 3 in the active grid at pixel (10, 7).

Check : Check whether the yellow controlled mark at row 2, column 3 appears in the active grid at pixel (10, 7). Check whether the yellow controlled mark at row 2, column 3 completes the horizontal line of 3 marks at row 2, column 1, row 2, column 2, and row 2, column 3. Check whether the game advances.

Verdict Why : Le texte conserve la raison héritée et ajoute le bon emplacement dans la grille active. Menace immédiate, nombre de lignes, essais antérieurs et dernier départage sont composés uniquement quand ces faits ont réellement motivé le choix. Les rôles à confirmer et les réponses calculées restent conditionnels.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:15:frame:beb7859cc07779ab` ; artefact `candidate.jsonl.audit.jsonl`, offset 3705643, SHA256 `74bacbd239c6114b6caa1a3e30bbd88fd12b8a7a71b1be32c789c849232442ac`. Les faits et les trois décisions indépendantes sont dans le JSON.gz.

### L4 A23 — keep_orange

Hérité : The same kind of marker predicted an arrival in an earlier level. This marker points to column 49, row 43. Click at row 30, column 15 produced the earlier arrival and can test whether the marker still works here.

Composé : The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (49, 43). Click at pixel (15, 30) can test the observed rule at the current arrangement.

Check : Check whether the piece at pixel (15, 30.5) covers pixel (49, 43).

Verdict Why : Producteur commun prepared : le sujet est le contour de grille et le texte le désigne comme une pièce ; le témoin antérieur et le changement de rôle restent insuffisamment expliqués. Les pairs sont absents, aucune invariance de pairs ne doit être ajoutée.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:23:frame:9c78f7b1a23f8c11` ; artefact `candidate.jsonl.audit.jsonl`, offset 6777355, SHA256 `3c680e242c742b8b1c2201a4405b55adedde84bef1f5bf1273fb36cbcf8dd8be`. Les faits et les trois décisions indépendantes sont dans le JSON.gz.

### L6 A48 — eligible_white

Hérité : This square blocks the other side from completing a line at row 3, column 2 on its next click. One strongest modeled reply is at row 1, column 2. The search leaves line completion open for both sides.

Composé : The placement at row 3, column 2 should prevent the completion of the opposing line on the next reply. The comparison uses the modeled reply at row 1, column 2. The completion of the line remains open under the modeled replies. Click at pixel (16, 22) selects the cell at row 3, column 2 in the active grid at pixel (7, 6).

Check : Check whether the yellow controlled mark at row 3, column 2 appears in the active grid at pixel (7, 6). Compare the returned reply with the modeled reply at row 1, column 2.

Verdict Why : Le texte conserve la raison héritée et ajoute le bon emplacement dans la grille active. Menace immédiate, nombre de lignes, essais antérieurs et dernier départage sont composés uniquement quand ces faits ont réellement motivé le choix. Les rôles à confirmer et les réponses calculées restent conditionnels.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:48:frame:a9a4ba5d11b6081c` ; artefact `candidate.jsonl.audit.jsonl`, offset 16212946, SHA256 `be7be0ae57283a8ebc54f1acc47731070dba86c0397b0d8d2f27c22d0086fc22`. Les faits et les trois décisions indépendantes sont dans le JSON.gz.

### L6 A49 — eligible_white

Hérité : The earlier board distinguished the clicked mark from the other side’s reply. This layout looks different. One click checks that the two roles still apply before SIC relies on them.

Composé : The active grid at pixel (39, 6) differs from the earlier grid. Check whether the yellow controlled mark at row 2, column 2 and the red opposing mark preserve the earlier roles. The placement at row 2, column 2 should leave the best position against the modeled replies. The comparison uses the modeled reply at row 1, column 1. The completion of the line remains open under the modeled replies. Click at pixel (48, 15) selects the cell at row 2, column 2 in the active grid at pixel (39, 6).

Check : Check whether the yellow controlled mark at row 2, column 2 appears in the active grid at pixel (39, 6). Compare the returned reply with the modeled reply at row 1, column 1. Check whether the yellow controlled mark at row 2, column 2 and the red opposing mark preserve the earlier roles.

Verdict Why : Le texte conserve la raison héritée et ajoute le bon emplacement dans la grille active. Menace immédiate, nombre de lignes, essais antérieurs et dernier départage sont composés uniquement quand ces faits ont réellement motivé le choix. Les rôles à confirmer et les réponses calculées restent conditionnels.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:49:frame:a25a5f2cd708c2d2` ; artefact `candidate.jsonl.audit.jsonl`, offset 16556313, SHA256 `e88525066f22028b5d29468543d264f4283a4c895770ffacf88a2b95d76589ef`. Les faits et les trois décisions indépendantes sont dans le JSON.gz.

### L6 A58 — keep_orange

Hérité : This square joins the other 2 marks to complete a diagonal line immediately.

Composé : 2 matching marks occupy row 1, column 1 and row 2, column 2. The placement at row 3, column 3 should complete the line of 3 marks in the active grid at pixel (39, 34). Click at pixel (55, 50) selects the cell at row 3, column 3 in the active grid at pixel (39, 34).

Check : Check whether the yellow controlled mark at row 3, column 3 appears in the active grid at pixel (39, 34). Check whether the yellow controlled mark at row 3, column 3 completes the line of 3 marks at row 1, column 1, row 2, column 2, and row 3, column 3. Check whether the game advances.

Verdict Why : Les trois cellules exactes et la bonne grille sont nommées, mais le mot diagonal, utile dans la phrase héritée, manque encore au lexique commun. Le Check est évalué séparément et conserve les trois cellules et le progrès à vérifier.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:58:frame:d8d855b2367744e6` ; artefact `candidate.jsonl.audit.jsonl`, offset 19721804, SHA256 `552182ac81ef16d00d48122b93c1a9896336765b7bc3eb5a90e9e67bde0e6394`. Les faits et les trois décisions indépendantes sont dans le JSON.gz.

## Intégration commune et prochaine action

- **TICT L4 A23–26** : Conserver le rôle du contour de grille observé par prepared ; fixture publique distincte d’une pièce mobile ; aucun peer invariant si peers=[].

- **TICT L2 A10/A14** : Résoudre restoredRef vers l’action publique exacte, sans remplacer cette référence par le dernier retour du préfixe.

- **TICT L6 A58** : Terme diagonal à partir des trois cellules de la ligne, avec cas horizontal/vertical et couleur variable.

- **TICT A4/A6/A48/A58** : Observed doit nommer la vraie réponse, même différente du modèle, et distinguer changement de grille et progrès officiel. Un garde ownMark ne certifie pas la réponse adverse.

Conserver les champs rejetés en orange ; rapprocher les cas communs et leurs tests avec les autres lots. Après intégration du rendu et du registre, vérifier les actions citées dans Playground. Aucun nouveau rejeu de ce producteur privé n’est nécessaire tant que sa source ne change pas.
