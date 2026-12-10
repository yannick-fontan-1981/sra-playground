# Série03 — revue native de 745d9eb4

SHA relu : `745d9eb4618e91b1188c01d86f503f8eb59ace42`. Run `48475744479`, artefact `16369221071`.
ZIP vérifié : SHA256 `a8886c7e86fd247bc8ce8d7e90f89055862a6f7effb89a18f0791d4a6efa7894`.

## Résultat vérifié

Typecheck et 77 tests ciblés réussis. Rejeux depuis L1 : FOGW 6/6 en 173 actions, GABA 6/6 en 447, HANO 4/4 en 60. Traces, effets, préfixes de niveau et budgets identiques à F. La relecture humaine porte seulement sur 89 actions ; les autres actions du rejeu ne reçoivent pas de nouvelle note.

| Jeu | Portée exacte (actions globales) | Note /5 | Why blanc/orange | Check blanc/orange | Observed blanc/orange |
|---|---|---:|---:|---:|---:|
| FOGW | A1–18, A44–72 | 3.0 | 10/37 | 38/9 | 0/47 |
| GABA | A1–14 | 3.5 | 1/13 | 14/0 | 0/14 |
| HANO | A1–6, A31–46, A55–60 | 3.2 | 0/28 | 14/14 | 0/28 |

Les cellules « blanc » sont des recommandations éditoriales par action et canal. Aucun registre partagé ni rendu UI n’est modifié. Les trois notes 5/5 de présence du reçu sont mécaniques ; elles ne deviennent pas des notes de qualité. Les évaluations F historiques restent intactes.

## Lecture chronologique

- **FOGW L1 A1–18** : identifier la forme demandée et la pièce contrôlée ; inverser A1 après sa disparition ambiguë ; mesurer les directions ; atteindre les points intermédiaires ; suivre la route désormais mesurée ; rester sur le support et attendre le changement de demande. A9 Down/A11 Left exigent de dire que seules les directions encore non mesurées sont comparées. À A16–18, les coins blancs sont bien présents.
- **FOGW L4 A44–72** : approcher le repère42,42, le pousser à46,42, l’effacer et voir le support50,10 devenir bleu ; le franchissement A48 remet la scène au départ. A52–54 change le détour, puis un second retour au début conduit à A58 : rester un tour change le moment d’arrivée. Les exclusions réellement consultées sont liées aux révisions49 et55. Le trajet A59–69 atteint le support. A70–72 annonce à tort un acteur cyan : `local.carrierInk` conserve10, alors que la mesure des quatre coins courants vaut0. Le Check de l’autre pièce reste bien un test, pas une réception déclarée.
- **GABA L1 A1–14** : accrocher les trois tuiles verticales, monter au pivot row1/column9, tourner dans les cellules libres6–8, amener le groupe sur les cellules2–4 puis libérer depuis column5. Les comparaisons A2 (aucune autre direction) et A3 (6 contre8 en commençant Down) sont retrouvées. A9 rend explicite la différence entre orientation actuelle et orientation utile. Les14Check ont exactement le texte F et gardent leur validation indépendante.
- **HANO L1 A1–6 et L4 A31–46,55–60** : chaque paire sélection/placement est distincte. A39–40 libère la pièce de 11 pixels à droite ; A43–44 met la pièce de 7 pixels au centre et libère celle de 19 pixels à gauche ; A45–46 envoie cette grande pièce au support de droite. Le gap A47–54 n’a pas été relu. A55–60 termine les petits transferts ; la pile finale de 4 pièces apparaît dans l’animation.

## Exemples avant/après et preuves

### FOGW L4 A58 — Attente avant un franchissement

Hérité :

> The landing site at row 11, column 51 took on the blue marking of the earlier successful site. Reaching it tests whether it can receive the moving piece.

Composé sur 745 :

> The selected route avoids the timing of the earlier crossings at pixel (46, 34) and pixel (42, 34). The mark of the support at pixel (50, 10) matched the earlier mark of the successful support. Check whether the support at pixel (50, 10) receives the moving piece. The cyan controlled piece at pixel (46, 42) stays at pixel (46, 42) to change the timing of the arrival.

Preuve : `decisionRef=sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:58:frame:81b7ce9d8168a0d6` ; action audit `candidate.jsonl.audit.jsonl`, offset`13373919`, SHA256`1efaad152529b8f4131b0b353f20483310348f77938d5ff49dc0b73bf5ef0588`. Les faits, les références citées et les empreintes des trois champs sont conservés dans `review-745d9eb4.json.gz`.

### FOGW L4 A70 — Repère périmé détecté

Hérité :

> Check whether the controlled piece stays at the landing site while the other piece approaches.

Composé sur 745 :

> Check whether the cyan controlled piece at pixel (50, 10) stays at pixel (50, 10). Check whether the moving piece approaches the support at pixel (50, 10).

Preuve : `decisionRef=sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:70:frame:7f8a63fc6d85944d` ; action audit `candidate.jsonl.audit.jsonl`, offset`16641204`, SHA256`35a3f38f2b129b7a368988ffe379713880ac6d6cbef72b5807d4204ca396506a`. Les faits, les références citées et les empreintes des trois champs sont conservés dans `review-745d9eb4.json.gz`.

### GABA L1 A3 — Comparaison de deux débuts de trajet

Hérité :

> Carry the attached tiles to row 1, column 9. Turning there puts them into free cells at row 1, columns 6–8. The planned placement is at row 1, columns 2–4. The approach takes 6 moves. The shortest route to the same position starting with Down takes 8 moves.

Composé sur 745 :

> The controlled piece at row 6, column 10 can reach the marked cell at row 1, column 9 to change the orientation of the held tiles. The projected group occupies the free cells at row 1, column 6, row 1, column 7, and row 1, column 8 after the rotation at row 1, column 9. The planned group occupies the receiving cells at row 1, column 2, row 1, column 3, and row 1, column 4 after the final placement. The approach requires 6 moves. The shortest route requires 8 moves to the same position at row 1, column 9 when the route begins with Down.

Preuve : `decisionRef=sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:3:frame:ff5894922780ecfe` ; action audit `candidate.jsonl.audit.jsonl`, offset`46742580`, SHA256`c2a1a61a8a6b5d08359a8861b72c91663eda9f2cdf32ea59bb66e45834fabd01`. Les faits, les références citées et les empreintes des trois champs sont conservés dans `review-745d9eb4.json.gz`.

### GABA L1 A9 — Pourquoi tourner maintenant

Hérité :

> The controlled piece is on a marked turning cell at row 1, column 9. A turn here puts the held tiles into free cells at row 1, columns 6–8. This orientation fits the receiving cells later in the plan. The planned placement is at row 1, columns 2–4.

Composé sur 745 :

> The controlled piece at row 1, column 9 occupies the marked cell at row 1, column 9. The clockwise rotation should move all 3 tiles to occupy the free cells at row 1, column 6, row 1, column 7, and row 1, column 8. The current orientation does not match the receiving cells at row 1, column 2, row 1, column 3, and row 1, column 4 and the projected orientation matches the receiving cells at row 1, column 2, row 1, column 3, and row 1, column 4.

Preuve : `decisionRef=sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:9:frame:3cdaeb1b36bca296` ; action audit `candidate.jsonl.audit.jsonl`, offset`47618841`, SHA256`00d699dce7ab07fff5b40069919992aa58d27556d83db75f78bdb761af301a64`. Les faits, les références citées et les empreintes des trois champs sont conservés dans `review-745d9eb4.json.gz`.

### HANO L4 A43 — Libérer la pièce utile à la suite

Hérité :

> The visible reference marks support 3 as the destination. The plan has 9 transfers left. The exposed piece is 7 pixels wide and the exposed piece on support 2 is wider (11 pixels). This exposes the 19-pixel piece on support 1 for the next transfer.

Composé sur 745 :

> The visible reference marks the rightmost support at pixel (49, 49). The exposed width of 7 pixels is less than the receiving width of 11 pixels so the selection of the exposed piece at the leftmost support at pixel (13, 49) enables the next transfer to the central support at pixel (31, 49). The modeled transfer exposes the piece with a width of 19 pixels at the leftmost support at pixel (13, 49) to enable the following transfer. The search uses the first route of 9 transfers toward the rightmost support at pixel (49, 49) with the declared order.

Preuve : `decisionRef=sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:43:frame:d6da37882c56a7a7` ; action audit `candidate.jsonl.audit.jsonl`, offset`191795534`, SHA256`d192e79a86daee813285695841ff99d3ea67706c9a861f39c6afdc6837b420d9`. Les faits, les références citées et les empreintes des trois champs sont conservés dans `review-745d9eb4.json.gz`.

### HANO L4 A60 — Le résultat physique encore perdu

Hérité :

> The winning animation shows all 4 pieces stacked from widest to narrowest on the marked support. The game recorded another completed level.

Composé sur 745 :

> SIC completed level 4.

Preuve : `decisionRef=sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:60:frame:737218370e10585c` ; action audit `candidate.jsonl.audit.jsonl`, offset`195278728`, SHA256`a123569a4521aeb31a268100c0290e8eea11bece035d4680667e427153446e0c`. Les faits, les références citées et les empreintes des trois champs sont conservés dans `review-745d9eb4.json.gz`.

## Corrections privées à terminer

FOGW seulement : prendre la couleur du carrier réellement visible à A70–72 ; borner le minimum à la liste des directions non mesurées A9/A11 ; conserver le bleu du support à A47+ ; exprimer la distance du point intermédiaire vers le support à A4–7/A10. Conserver ce document comme historique 745 et refaire un delta après le nouveau natif. Aucune nouvelle note ne décrit déjà ce futur correctif.

## Intégration commune

Les cas et tests détaillés sont dans la liste `issues` du JSON : vocabulaire du motif de coins, longueur d’un déplacement, formulation du contact, compression de plages de cellules, références répétées, ordre déclaré de recherche, disposition prévue des autres piles et Observed lié aux rôles. Les sorties héritées restent orange dès qu’un détail utile ou une question importante demeure.

## Actions exactes à ouvrir dans Playground

- **FOGW L1 A1–3, A8–12, A15–18** ; **L4 A44–49, A52–60, A69–72**. Suivre les retours A48/A54 puis l’attente A58.
- **GABA L1 A1–3, A8–10 et A13–14**. Regarder le pivot row1/column9, les cellules row1/columns2–4 et l’acteur row1/column5 avant la libération.
- **HANO L1 A1–6** ; **L4 A39–46 et A55–60**. Le support de droite porte le gabarit de destination.

## Reprise

Dernier SHA évalué : `745d9eb4618e91b1188c01d86f503f8eb59ace42`. Résultat vérifié : 680 actions, 16 niveaux, 89 actions relues ; les notes ci-dessus sont limitées aux plages. Prochaine action exacte : remettre les blobs de la correction privée FOGW et ses tests, rejouer FOGW depuis L1 avec le parent, comparer le delta de chaque canal au 745. GABA/HANO n’ont pas besoin d’un autre rejeu si leurs sources sont inchangées.
