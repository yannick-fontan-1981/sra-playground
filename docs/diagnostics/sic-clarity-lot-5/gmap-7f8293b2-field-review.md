# GMAP — delta relu du SHA 7f8293b2

## Résultat et portée

Source **`7f8293b2ffd15077414e98a827f1f7c50bc97ba4`**, run **48476838310**, archive SHA-256 **`271f38d18ab88c3d77ae0eba30b33d19622369cb83a34b61e3b54bc249957e90`**. Rejeu depuis L1 : **6 niveaux / 69 actions**, répartis **5, 7, 17, 9, 14, 17**, identiques à F. Le contrôle natif de comparaison confirme source propre, préfixes, budgets, actions et effets publics. Les **69 hashes de lignes brutes** ont été vérifiés ; commandes et images publiques avant/après/animation sont aussi identiques aux 69 lignes de 899b8ac5. Le ledger899 reste intact.

Les **69 actions / 207 champs** ont été relus dans l’ordre en trois séries A1–23, A24–46 et A47–69. Neuf paires de plateaux ont été réinspectées sur ce SHA. Il ne s’agit pas d’une inspection exhaustive de toutes les images du viewer. **20 actions portent un delta**, avec **1 Why modifié (A5)** et **20 Observed proposés modifiés ou ajoutés**, dont 19 précédemment absents.

Note provisoire du **composé courant : 2,9/5**, périmètre 69 actions / 207 champs, inchangée après cette relecture. Les retours propres restent des candidats dans les artefacts et ne sont pas raccordés au rendu partagé ; ils ne sont pas crédités comme texte livré. La note F 2,2/5 portait sur trois actions seulement et ne mesure pas le même périmètre.

| Champ | Candidats qui passent | Orange / absent |
|---|---:|---:|
| Why courant |60|9|
| Check courant |60|9|
| Observed courant |0|69|
| Observed propre proposé |55|5 orange + 9 communs absents|

La couverture de retours propres est **60/60**. Elle ne suffit pas à qualifier leur clarté : cinq questions restent ouvertes. **Aucune admission blanche** n’est effectuée par cette note.

## Ce que le delta résout

- A3 puis les neuf autres consommations nomment le slot vidé, la frontière où la même couleur disparaît, les frames de comparaison, l’acquis antérieur de couleur et le lien désormais utilisable par le plan.
- A4 conserve les deux salles possibles après la vue inchangée. A5 distingue le trajet de 2 coups depuis (30,29) de l’arrivée immédiate possible depuis (36,29). Le résultat officiel ne transforme pas cette seconde origine en position observée.
- Les huit recalages exposent la marque actuelle, les connexions communes, les transformations de coordonnées et les connexions ouvertes/visites conservées. A44/A49/A58 répondent à leur question de position.

## Les cinq réserves restantes

**A33, A42, A47, A56 et A66** : Check demande si le niveau se termine. Le nouveau retour explique où la carte s’aligne, mais laisse le lecteur déduire que le niveau continue et pourquoi une nouvelle cible colorée apparaît dans le plan suivant. Le compteur public ne change pas, la carte expose des éléments supplémentaires et SIC repart vers un marqueur dont la couleur correspond à un lien encore à tester. Ce sont des faits de retour déjà disponibles, à exposer dans le producteur propre. Le verdict de ces cinq Observed proposés reste **orange**.

| Action | Niveau / compteur avant → après | Position après recalage | Prochaine cible (action suivante) |
|---|---|---|---|
|33|L4/ 3 → L4/ 3|(30,23)|A34, (36,17), indice de palette 6|
|42|L5/ 4 → L5/ 4|(33,23)|A43, (33,17), indice de palette 10|
|47|L5/ 4 → L5/ 4|(39,20)|A48, (39,14), indice de palette 12|
|56|L6/ 5 → L6/ 5|(24,26)|A57, (24,20), indice de palette 10|
|66|L6/ 5 → L6/ 5|(48,21)|A67, (48,16), indice de palette 12|

## Exemples et preuves

### A3 — la consommation permet le passage

Hérité : «The cyan mark disappeared from the inventory. The animation shows the same color disappear from part of the right boundary. The earlier test at the marker had added this color to a visible slot.»

Composé courant : «1219 pixels changed.»

Proposé :

> Cyan disappeared from the slot at pixel (22, 57). The count of the cyan pixels at the rightmost border changed from 66 pixels to 0 pixels. The comparison of frame 1 and frame 23 showed the same change. The earlier test confirmed the appearance of cyan at the slot. The change of the rightmost border supports the opening of the cyan connection. The next route can include the cyan connection between the room at pixel (30, 29) and the room at pixel (36, 29).

Le slot (22,57) perd le cyan. La frontière droite passe de 66 à 0 pixels cyan entre les frames 1 et 23 ; le lien (30,29)↔(36,29) est acquis ouvert. A4 peut donc tester Right sur ce lien. La vue suivante restant identique, le résultat A4 garde pourtant deux origines possibles.

### A5 — une arrivée possible depuis une seule origine

Ancien composé 899 :

> 2 possible rooms agree on Right. Right begins the shortest route of 2 moves from 2 possible rooms toward the yellow mark at pixel (42, 29). The yellow mark at pixel (42, 29) matches the initial mark.

Composé 7f :

> 2 possible rooms agree on Right. Right begins the shortest route of 2 moves from the possible room at pixel (30, 29) toward the yellow mark at pixel (42, 29). The current move can reach the yellow mark at pixel (42, 29) from the possible room at pixel (36, 29). The yellow mark at pixel (42, 29) matches the initial mark.

Le retour conserve la condition :

> The map predicted the arrival at the yellow mark at pixel (42, 29) from 1 of 2 possible rooms. The map predicted that Right would reach the yellow mark at pixel (42, 29) from the room at pixel (36, 29). The game recorded the completion of level 1. The official advance suggests that the arrival at the yellow mark at pixel (42, 29) can complete level 1. The official advance supports the inferred origin at the room at pixel (36, 29) if the arrival at the yellow mark at pixel (42, 29) produced the official advance. The returned animation showed 2 alternating views. The return does not confirm the landing at the yellow mark at pixel (42, 29).

### A66 — position retrouvée, changement de plan encore à expliciter

Hérité : «Aligning the charts on the starting mark at row 36, column 13 matches 18 visible connections. The position mark confirms the room at row 21, column 48 on the returned chart. This is the room previously projected at row 20, column 54 on the earlier chart.»

Proposé actuel, conservé orange :

> The alignment of the maps at the initial mark at pixel (13, 36) matches 18 visible connections. The returned position cue confirms the room at pixel (48, 21). The room at pixel (48, 21) matches the projected room at pixel (54, 20) on the earlier map. SIC keeps 2 open connections for the next route. SIC keeps 2 recorded visits. The next route can begin from the room at pixel (48, 21).

Les 18 connexions communes, les 2 connexions ouvertes et les 2 visites sont bien présents dans les faits. Le compteur reste 5 au niveau 6. A67 vise ensuite l’orange en (48,16). Le prochain correctif doit expliquer cette poursuite sans déduire le résultat futur de A67.

## Ancres brutes

**A3** : `lot5-artifacts/series-2b.jsonl.audit.jsonl`, offset `64603577`, `424235` octets, SHA-256 `343a1d0858ef1c9ce5bd33df68420b31a6c896bac6efeac56f8b620f07714cb2`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:3:frame:865a59b976616de7`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:4:frame:df00c3bd79810681`.

**A4** : `lot5-artifacts/series-2b.jsonl.audit.jsonl`, offset `65027812`, `329537` octets, SHA-256 `f4f0937c89c5fa05af131e583f08447915004303850f809cebeb7fd0968752f7`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:4:frame:df00c3bd79810681`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:5:frame:598a1ac7396e63af`.

**A5** : `lot5-artifacts/series-2b.jsonl.audit.jsonl`, offset `65357349`, `239752` octets, SHA-256 `37a362523de354d17e87202a1365d8e5c28b3b2c3956ea325b29b93c9b039685`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:5:frame:598a1ac7396e63af`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:6:frame:16e36c6a9f479c39`.

**A33** : `lot5-artifacts/series-2b.jsonl.audit.jsonl`, offset `74780949`, `232748` octets, SHA-256 `02bceb6d61a1a8d4b1bcb20b20d72814cf93442ff8a3cf1d1f52a051be75e19d`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:33:frame:a3793e6cb06877a5`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:34:frame:5ae46fbb151cc489`.

**A42** : `lot5-artifacts/series-2b.jsonl.audit.jsonl`, offset `77835110`, `243180` octets, SHA-256 `2e2255d7258c1972ac88a87b9d332794e90267d066ff16dca471a3935acbd979`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:42:frame:3c18a81223c7a00e`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:43:frame:daac470d8191727c`.

**A47** : `lot5-artifacts/series-2b.jsonl.audit.jsonl`, offset `79735839`, `260148` octets, SHA-256 `3b28180f01b55008e167ebe174617a5b44ff2bf8173ad344093f6a27b51787b8`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:47:frame:1f755b6a210370e3`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:48:frame:c632cc8536aabc2a`.

**A56** : `lot5-artifacts/series-2b.jsonl.audit.jsonl`, offset `82903983`, `250091` octets, SHA-256 `2a7457e51c2e1a4f169f8f07c3ae4eaf49d41f8dc3783e0ccd455f875748e0d8`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:56:frame:8514c2a081a825a8`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:57:frame:afd1bca0f4518feb`.

**A66** : `lot5-artifacts/series-2b.jsonl.audit.jsonl`, offset `86645782`, `462800` octets, SHA-256 `c36b523917e4c8d5c666ee499074008bd6700ba0d77a940aaf409103f73ed7e1`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:66:frame:5c0c6ea84d9f4d7b`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:67:frame:2d9bf7c54a09cfdf`.

**A67** : `lot5-artifacts/series-2b.jsonl.audit.jsonl`, offset `87108582`, `391943` octets, SHA-256 `317c01577d37b68887cdfa33e0d0e949e70a55e4e076ed82a3e2c21b23c96e08`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:67:frame:2d9bf7c54a09cfdf`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:68:frame:01e8cbae9b8d9b98`.

**A68** : `lot5-artifacts/series-2b.jsonl.audit.jsonl`, offset `87500525`, `579910` octets, SHA-256 `91a4202c3da603857db77dfe37e77fa5fbb56c562f1c02da1a87efb71b720c72`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:68:frame:01e8cbae9b8d9b98`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:69:frame:b3b89cc4f3fe1c2d`.

**A69** : `lot5-artifacts/series-2b.jsonl.audit.jsonl`, offset `88080435`, `552750` octets, SHA-256 `54f1ea0e4d8dd1f536c83676181fc5e4370e810eb8344f37a54d20a9ac4ae29a`. Avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:69:frame:b3b89cc4f3fe1c2d`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:70:frame:df0d4e692085a2c4`.

## Prochaine action exacte

Corriger séparément le retour propre des cinq révélations : niveau resté ouvert, nouveaux éléments de carte mesurés par recalage, puis possibilité de tester les couleurs nouvellement accessibles. Tester les cinq cas réels retenus, un recalage sans ajout, le changement de pas 6→5, une origine ambiguë et un plateau incompatible. Sauvegarder ces blobs hors de ce ledger puis rejouer CASC/GMAP depuis L1 sur un nouveau SHA.

Dans Playground ouvrir **GMAP L1 A1–5**, **L4 A33–35**, **L5 A42–49** et **L6 A56–59/A65–69**. Les lacunes communes **A13–21** restent consignées pour le rapprochement des lots. Images relues : `images/gmap-7f8293b2-chart-revelations.png` et `images/gmap-7f8293b2-consumption-uncertainty.png`.
