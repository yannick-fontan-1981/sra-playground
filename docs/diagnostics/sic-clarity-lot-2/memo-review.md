# MEMO — revue complète sur 98fad8da

Source `98fad8daecf669d72878416491c0d373c90f23a1`, run `48480804182`, artefact `16370493982`. Six niveaux, 60 actions, dix par niveau ; trace et préfixes identiques à F. Les 180 champs sont comparés à l’hérité dans l’ordre ; dix couples de tableaux sont inspectés (A1, A6, A7, A11, A32, A33, A41, A42, A43, A60). Aucun contrôle navigateur revendiqué.

**Note : 3,3/5**, clarté3, fidélité3,5, continuité2,5, preuves2,5, couverture5. Les détails figurent dans [memo-field-review-98fad8da.json.gz](memo-field-review-98fad8da.json.gz). Propositions favorables : Why24/60, Check0/60, Observed0/60. La qualification structurée de tous les moments ne vaut pas admission sémantique ; le registre reste inchangé.

## Lecture du raisonnement

Les six premières décisions suivent la figure encadrée. A7 utilise ensuite une figure laissée non cliquée au tableau précédent. Le candidat nomme la figure antérieure et la figure actuelle par couleur et position, conserve la référence réellement consommée et montre que les autres règles soutenues choisissent le même objet. A32 compare la forme d’une figure verte à une figure jaune : la couleur n’est pas un critère de cette règle. A33 teste la rotation, A42 le changement de taille, A43 rotation et taille ensemble. Les retours hérités gardent ce que ces essais ajoutent ou réfutent ; les seuls nombres de pixels composés le perdent.

## Exemples avec références

### A7, L1/action7

Hérité : « Of 3 figures, only this one matches the shape of a figure left unclicked on the previous board. The other supported rules that singled out a figure also chose this one. »

Composé98 : « SIC did not select the blue piece of the earlier board at pixel (47, 42) on the earlier board. The shape of the blue piece at pixel (16, 36) matches the shape of the blue piece of the earlier board at pixel (47, 42). This rule selects 1 of 3 pieces. 4 supported rules agree on the blue piece at pixel (16, 36). »

Décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:7:frame:ed6639d6b8ac62c7` ; référence comparée `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:6:frame:0454a8cfe43f777b` ; faits `3191153d9f8daa1ee661ea93e21ce5e547db7a22976713a29a39d0290ecffcf5`.

### A32, L4/action2

Hérité : « Of 2 figures, only this one matches the shape of a figure on the previous board. The other supported rules that singled out a figure also chose this one. »

Composé98 : « The shape of the green piece at pixel (35, 49) matches the shape of the yellow piece of the earlier board at pixel (33, 31). This rule selects 1 of 2 pieces. 3 supported rules agree on the green piece at pixel (35, 49). »

Décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:32:frame:5aad93cef23b0a2d` ; référence comparée `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:31:frame:d4f062fd1ddc9227` ; faits `68c8efcd3f3547bc443a0e9f87d35b039847000289f738b12f42eb4a91d4d1d3`.

### A33, L4/action3

Hérité : « Of 3 figures, only this one matches the shape of a figure on the previous board, allowing turns. Earlier clicks worked with figures facing the same way. This click tests the new match. »

Composé98 : « The shape of the pink piece at pixel (49, 39) matches the shape of the magenta piece of the earlier board at pixel (31, 13). This rule allows rotation. This rule selects 1 of 3 pieces. The successful clicks supported the initial rule. Click at pixel (49, 39) tests the effect of rotation on the progress of the sequence. »

Décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:33:frame:f57e70f2cad3939a` ; référence comparée `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:32:frame:5aad93cef23b0a2d` ; faits `eacb944111d9d82409397f309ded364f62bfab6e1f5ad628f06a76d2c8523773`.

### A42, L5/action2

Hérité : « Of 2 figures, only this one matches the shape of a figure on the previous board, allowing changes in size. Earlier clicks worked with figures of the same size. This click tests the new match. »

Composé98 : « The shape of the pink piece at pixel (20, 19) matches the shape of the cyan piece of the earlier board at pixel (32, 30). This rule allows a change of size. This rule selects 1 of 2 pieces. The successful clicks supported the initial rule. Click at pixel (20, 19) tests the effect of a change of size on the progress of the sequence. »

Décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:42:frame:266c7fd36d4b74d6` ; référence comparée `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:41:frame:8ef4422b19871eeb` ; faits `5d4913cefb1ffc86c0700ab8f5fd15d55b201b9c259c1c8d87a5f7c706564799`.

### A43, L5/action3

Hérité : « Of 3 figures, only this one matches the shape of a figure on the previous board, allowing turns and changes in size. Earlier clicks worked with figures of the same size. This click tests the new match. »

Composé98 : « The shape of the magenta piece at pixel (32, 13) matches the shape of the pink piece of the earlier board at pixel (45, 42). This rule allows rotation and a change of size. This rule selects 1 of 3 pieces. The successful clicks supported the initial rule. Click at pixel (32, 13) tests the effect of a change of size on the progress of the sequence. »

Décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:43:frame:43d3b07774240ac2` ; référence comparée `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:42:frame:266c7fd36d4b74d6` ; faits `37eacf3b36f1fa7a6b2f28d4ef56f08a044794c4874cdbefb037d08b31356d3c`.

### A60, L6/action10

Hérité : « Of 7 figures, only this one matches the shape of a figure left unclicked on the previous board, allowing turns and changes in size. The other supported rules that singled out a figure also chose this one. »

Composé98 : « SIC did not select the red piece of the earlier board at pixel (51, 20) on the earlier board. The shape of the cyan piece at pixel (21, 48) matches the shape of the red piece of the earlier board at pixel (51, 20). This rule allows rotation and a change of size. This rule selects 1 of 7 pieces. 2 supported rules agree on the cyan piece at pixel (21, 48). »

Décision `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:60:frame:66b692acbd0d7697` ; référence comparée `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:59:frame:35aef36631b08e5e` ; faits `18c69ca6b5d549220ef969c6e437169ee927328556e3694c0302e242333671e2`.

## Correction propre suivante, en attente de rejeu

Le composeur supprime le second « on the earlier board » quand la figure est déjà identifiée comme celle de ce tableau. Pour A33/A42/A43, « initial rule » est remplacé par la contrainte effective du modèle antérieur : même orientation ou même taille. Six tests passent. Le record conserve désormais l’image de la bande de progression même lorsqu’aucune nouvelle conclusion d’apprentissage n’est produite ; à A6 le reçu98 ne montrait qu’un carré5×5 autour de la figure. L’apprentissage, le choix et les gardes sont inchangés. Ces changements ne participent pas à la note98.

## Intégration commune et prochaine action

Le Check doit conserver le libellé anglais de la bande de progression, ou sa position, au lieu du seul « indicators » : deux affichages coexistent sur le plateau. Proposer un terme grammatical pour les segments de la bande et vérifier exactement un segment changé contre les dix avant/après. Les références de mémoire doivent rester accessibles sans remplacer le nom de la figure par un numéro d’action. Tester A7/A33/A43 avec une figure antérieure non cliquée ; la référence est la trame antérieure à la commande précédente, et non sa nouvelle disposition.

Observed doit nommer le segment, les segments préservés, puis la règle soutenue ou réfutée avec sa portée. Tester A3 (la règle du dernier objet cliqué est contredite), A33 (rotation), A42–43 (taille), A60 (dernier segment et compteur officiel).

Prochaine action : rejeu depuis L1, puis delta des textes et du recadrage à A6. Dans Playground ouvrir A6→7 (L1/a6→7), A32→33 (L4/a2→3), A41→43 (L5/a1→3) et A60 (L6/a10).
