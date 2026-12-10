# GMAP — relecture chronologique du SHA 899b8ac5

## Résultat vérifié

Source **`899b8ac5ebb04846ad000d3fe9f085180d71cbe1`**, run **48471697282**, artefact **16365923723**, SHA-256 **`11169b8f37da7c1638ebdee25ae3b8e82dd6731245839dff238e3f76c9a49446`**. Rejeu natif : **6 niveaux / 69 actions**, exactement le parcours F ; répartitions **5, 7, 17, 9, 14, 17**. Les **69 lignes brutes** ont été relues avec vérification de leur hash.

Portée : **69 actions dans l’ordre, 207 champs**, avec faits de choix et de retour. Les plateaux A1–4, A33, A67–69 et les crops de preuve A3/A67/A68/A69 ont été inspectés. Cette relecture n’est pas un contrôle exhaustif de chaque image du viewer.

Note provisoire **2,9/5** sur le composé courant de ces 69 actions. La note historique **2,2/5** concernait seulement trois actions F : ce ne sont pas deux mesures de même périmètre. Les 41 Observed proposés ne sont pas raccordés au rendu commun et ne sont pas crédités au texte courant.

| Champ courant | Candidats qui passent la relecture | Héritage à garder orange |
|---|---:|---:|
| Why |59|10|
| Check |60|9|
| Observed |0|69|

Le ledger contient les textes exacts, leurs empreintes, la raison du verdict et les localisateurs de preuve pour chaque champ. **Aucune admission blanche n’est effectuée par cette note.** La couverture structurelle est **17/18 moments décisifs (4,7/5)** ; elle ne valide pas la sémantique.

## Continuité, dans l’ordre

- **A1 → A2** : la proposition distingue changement de salle et position seulement inférée. A2 situe le gain de cyan et nomme le lien cyan qui pourra être testé. Les preuves soutiennent cette amélioration.
- **A3 → A4** : premier manque propre restant dans la chaîne enrichie. Le cyan disparaît du slot et de la frontière droite, mais le composé n’explique pas pourquoi cette disparition rend un passage utilisable. L’animation A3 montre bien le cyan dans le frame 1 puis son absence dans le frame 23. Le record acquiert le lien ouvert, qui est utilisé au geste suivant.
- **A4 → A5** : seul un pixel de compteur change ; la zone de salle reste identique. SIC garde deux origines possibles. A5 choisit Right parce qu’il commence une route depuis chacune, mais les longueurs sont **2 et 1**, non 2 depuis les deux. Le Why et le candidat Observed de fin perdent le fait qu’une seule origine permet une arrivée immédiate.
- **A13–A21** : lacunes des producteurs communs. Les quatre tests de pièces couplées perdent leurs sites et retours négatifs ; les cinq explorations d’entrées posent une question trop générale sur le plateau. Aucun producteur commun n’est modifié.
- **A33 → A34**, puis A42/A44/A47/A49/A56/A58/A66 : le retour confirme une marque sur une carte recalée. Le changement des coordonnées est expliqué dans l’hérité mais absent du nouveau retour typé. L’hérité reste nécessaire pour comprendre pourquoi SIC repart d’une autre position de carte.
- **A67 → A68 → A69** : A67 gagne réellement l’orange au **troisième slot, centre pixel (38,57)**. A68 consomme l’orange et efface la frontière droite. A69 distingue la victoire officielle de l’arrivée physique non confirmée. Le prochain correctif de consommation doit relier A68 à cette dernière direction.

## Avant / après avec preuves

### A67 : la proposition répond au pickup

Hérité : «A visible slot gained orange, the color predicted from the chosen marker.»

Composé courant : «1101 pixels changed.»

Proposé, mesuré sur ce replay :

> Orange appeared in the slot at pixel (38, 57). The appearance of orange supports the predicted arrival at the orange mark at pixel (48, 16). SIC can test the orange connection between the room at pixel (48, 21) and the room at pixel (53, 21). The return does not confirm that the orange connection is open.

Le rectangle mesuré est **[34,53,40,59]**, inventaire **[] → [12]**. Le crop compare le slot vide au **frame 12**. Les deux arcs orange désignent le même lien physique **[47,20] ↔ [52,20]**. Le pixel **(22,57)** de l’ancien test synthétique n’était pas la mesure native ; le replay montre **(38,57)**.

### A5 : perte qui interdit le blanc

Hérité Why : «The return leaves 2 possible rooms. Right is the first move on a shortest usable route from each room. It can reach the yellow marker matching the start now from 1 of the 2 possible locations.»

Composé Why : «2 possible rooms agree on Right. Right begins the shortest route of 2 moves from 2 possible rooms toward the yellow mark at pixel (42, 29). The yellow mark at pixel (42, 29) matches the initial mark.»

Faits conservés : `positions=[[29,28],[35,28]]`, longueurs de `routes=[2,1]`, `landingOptions=1`, `distance=2`. Le prochain texte doit donner l’origine de chaque longueur et l’arrivée possible sur ce geste, puis conserver la condition de l’inférence à la fin.

### A69 : victoire et arrivée séparées

Hérité : «The chart predicted that Right would reach the marker matching the start from every plausible position. The advance supports the hypothesis that reaching this marker completes the level. The transition animation alternates two views without showing where the move ended. The game recorded another completed level.»

Proposé :

> The map predicted that Right would reach the yellow mark at pixel (53, 21) from the room at pixel (48, 21). The game recorded the completion of level 6. The official advance suggests that the arrival at the yellow mark at pixel (53, 21) can complete level 6. The returned animation showed 2 alternating views. The return does not confirm the landing at the yellow mark at pixel (53, 21).

Le compteur **5 → 6** est public. Les deux premières vues de l’animation alternent ; elles ne confirment pas l’arrivée sur la carte. Cette proposition passe la relecture de fidélité, sous réserve du raccord commun.

## Suite exacte

Corriger les producteurs propres pour **A3 (consommation + frontière), A4 (origines possibles), A5 (arrivée immédiate)**, garder cette note attachée à **899b8ac5**, puis rejouer GMAP depuis L1 avec la correction GLOB après la série ONDE. Comparer à nouveau les 69 commandes et ouvrir **L1 A1–5**, **L4 A33–34**, **L6 A66–69**. Le recalage de carte commençant A33 reste un correctif propre distinct ; les familles couplées/exploration sont des cas pour l’intégration commune.

Preuve A3 : `lot5-artifacts/series-2.jsonl.audit.jsonl`, offset `63822145`, `422561` octets, SHA-256 `f3fea1a5dc067b5ae183fd834f04d4574918e716a2399741dedbeebaaf568bff` ; avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:3:frame:865a59b976616de7`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:4:frame:df00c3bd79810681`.

Preuve A4 : `lot5-artifacts/series-2.jsonl.audit.jsonl`, offset `64244706`, `325919` octets, SHA-256 `2347a8fdf30487e53ccfca882522f7355c5fda6661edf3ac1e9a807f3ef25cc0` ; avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:4:frame:df00c3bd79810681`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:5:frame:598a1ac7396e63af`.

Preuve A5 : `lot5-artifacts/series-2.jsonl.audit.jsonl`, offset `64570625`, `233873` octets, SHA-256 `f260c2f968411a28308c7969770d0594cd8483af7ea3af7d2ede4a6488e9f2a5` ; avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:5:frame:598a1ac7396e63af`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:6:frame:16e36c6a9f479c39`.

Preuve A33 : `lot5-artifacts/series-2.jsonl.audit.jsonl`, offset `73913040`, `230262` octets, SHA-256 `7ef18f5b622b48b84b576682edadb49b5457e5b66a05134b97e07f35e3cb983d` ; avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:33:frame:a3793e6cb06877a5`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:34:frame:5ae46fbb151cc489`.

Preuve A67 : `lot5-artifacts/series-2.jsonl.audit.jsonl`, offset `86048621`, `384754` octets, SHA-256 `68fea57af3071779f2fb5788f494b12f85e370b5636b20157c673eb0ca3b3551` ; avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:67:frame:2d9bf7c54a09cfdf`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:68:frame:01e8cbae9b8d9b98`.

Preuve A68 : `lot5-artifacts/series-2.jsonl.audit.jsonl`, offset `86433375`, `573613` octets, SHA-256 `f042d1ac22b021828695f184510a08a4dde5a9863e610811445166a95263d1b7` ; avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:68:frame:01e8cbae9b8d9b98`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:69:frame:b3b89cc4f3fe1c2d`.

Preuve A69 : `lot5-artifacts/series-2.jsonl.audit.jsonl`, offset `87006988`, `546337` octets, SHA-256 `aeecbc6bea694c021a2212e31c625c1bdf6fe683108bfb93acb78c35e1be7a1f` ; avant `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:69:frame:b3b89cc4f3fe1c2d`, après `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:70:frame:df0d4e692085a2c4`.
