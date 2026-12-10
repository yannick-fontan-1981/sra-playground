# Positions mesurées et rôle des pièces · Série 17

## Série 17 · SS01 et SS05

Source rejouée [`ccbfd53b4b0bb89a143d19b712c9a47145eea5d0`](https://github.com/yannick-fontan-1981/sra-playground/commit/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0), [exécution 48633893947](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633893947), [artefact 16450288775](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633893947/artifacts/16450288775). Les [comparaisons](series-17-review.json) lient les phrases et les positions aux [dix décisions de la série 16](series-17-before.json).

Les 837 gestes et les 1 817 images correspondent aux observations de la série 16. Les deux parcours retrouvent les commandes, plafonds, traces et récupérations de F. Les deux jeux ont chacun huit niveaux. Le contrôle du rendu combiné valide 29 champs sur les 30 relus. Les autres propositions de la série 16 restent séparées. [Lecture action par action](series-17.md).

## Parcours depuis le niveau 1

| Jeu | Gestes par niveau | Total | Images | Reset | Liens vérifiés¹ |
| --- | --- | ---: | ---: | ---: | ---: |
| SS01 | 36 · 32 · 42 · 79 · 61 · 116 · 37 · 41 | 444 | 600 | 1 | 39 |
| SS05 | 36 · 65 · 51 · 87 · 31 · 26 · 59 · 38 | 393 | 1217 | 0 | 25 |

¹ Références de décision distinctes par geste ciblé, témoin SS01 A37 compris. Les liens du navigateur sont comptés séparément. Les numéros A sont globaux. Dans les coordonnées en pixels, la colonne vient avant la ligne. Les cases sont nommées ligne puis colonne.

TypeScript et les 40 tests de position, de transfert et de contact passent, ainsi que la suite de 130 tests du producteur. Les contrôles conservent la chronologie, les données publiques complètes et les trois champs hérités de chaque geste. [Vérificateur](verify-17.mjs). La première passe [d55954f7](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48632430106) a été remplacée pour distinguer le départ de la pièce et celui de l’objet dans le motif des poussées.

## Lecture sur les mêmes actions

La série 16 proposait 13 de ces 30 champs. La colonne de décision donne la sélection éditoriale pour le registre. Le statut blanc requiert une signature exacte sur le code combiné. Les gestes voisins sont donnés comme contexte et restent hors sélection.

### SS01 · L2 · A41

| Champ | Texte hérité | Anglais composé | Décision |
| --- | --- | --- | --- |
| Why | Approach column 36.5, row 16 to test moving the part at column 33.5, row 15.5 to column 30.5, row 15.5. This is the first of 1 remaining approach move before the test. The planned placement prepares an access test at column 24.5, row 31. | The return of action 40 supported the prediction. Use Down to approach the next contact at pixel (36.5, 16). 1 move remains before the push. This push may move the movable piece from pixel (33.5, 15.5) to pixel (30.5, 15.5). The plan requires the movable piece at pixel (24.5, 15.5) before Space. The projected route may reach pixel (24.5, 31) outside the current region. The search order resolves the tie among 3 routes. | Retenir |
| Check | Check whether the controlled piece reaches the cell centered at column 36.5, row 16 and the part stays in its current cell. | Check whether Down brings the center of the controlled piece into the planned cell at pixel (36.5, 16) while the movable piece stays at pixel (33.5, 15.5). | Retenir |
| Observed | The controlled piece moved from column 36.5, row 13 to column 37, row 15.5. Its measured center is within the planned cell centered at column 36.5, row 16. | The controlled piece moved from pixel (36.5, 13) to pixel (37, 15.5). The measured center was within the planned cell at pixel (36.5, 16). The movable piece stayed at pixel (33.5, 15.5). | Retenir |

- **Why** — La dernière descente place la pièce à droite de l’objet. L’essai vers la gauche et la position requise avant Space restent des projections.
- **Check** — Vérifier l’entrée du centre dans la case, ainsi que la position de l’objet à (33.5, 15.5).
- **Observed** — Le centre (37, 15.5) est dans la case centrée en (36.5, 16). La garde de marche a interrompu la série. Les silhouettes et le verdict de l’expérience justifient séparément l’essai de poussée A42.

### SS01 · L2 · A56

| Champ | Texte hérité | Anglais composé | Décision |
| --- | --- | --- | --- |
| Why | Approach column 21.5, row 43 to test moving the part at column 21.5, row 39.5 to column 21.5, row 36.5. This is the first of 1 remaining approach move before the test. The planned placement prepares an access test at column 39.5, row 28. | The return of action 55 supported the prediction. Use Left to approach the next contact at pixel (21.5, 43). 1 move remains before the push. This push may move the movable piece from pixel (21.5, 39.5) to pixel (21.5, 36.5). The plan requires the movable piece at pixel (21.5, 27.5) before Space. The projected route may reach pixel (39.5, 28) outside the current region. | Retenir |
| Check | Check whether the controlled piece reaches the cell centered at column 21.5, row 43 and the part stays in its current cell. | Check whether Left brings the center of the controlled piece into the planned cell at pixel (21.5, 43) while the movable piece stays at pixel (21.5, 39.5). | Retenir |
| Observed | The controlled piece moved 3 pixels left to column 22.5, row 43. Its measured center is within the planned cell centered at column 21.5, row 43. | The controlled piece moved from pixel (25.5, 43) to pixel (22.5, 43). The leftward movement covered 3 pixels. The measured center was within the planned cell at pixel (21.5, 43). The movable piece stayed at pixel (21.5, 39.5). | Retenir |

- **Why** — Le dernier pas à gauche prépare une poussée vers le haut, puis un placement plus lointain avant Space.
- **Check** — La question situe la case et l’objet à (21.5, 39.5) sans imposer une égalité des centres.
- **Observed** — Le déplacement mesuré de trois pixels place le centre en (22.5, 43), dans la case prévue en (21.5, 43). L’objet immobile peut être poussé à A57.

### SS01 · L7 · A376

| Champ | Texte hérité | Anglais composé | Décision |
| --- | --- | --- | --- |
| Why | An earlier level advanced after a move aimed at a matching mark. The next push needs the controlled piece at row 10, column 15, on the opposite side of the object from its projected displacement. | The board shows 1 orange pixel at row 11, column 14. The next push requires the controlled piece at row 11, column 13 to move the object at row 10, column 13 to row 9, column 13. | Garder en orange |
| Check | Check that the controlled piece reaches row 11, column 13 and the object stays in place for this step. | Check whether Left reveals the complete outline of the controlled piece at row 11, column 13 while the object stays at row 10, column 13. | Retenir |
| Observed | The controlled piece reached the predicted position at row 11, column 13. | The initial cell at row 11, column 14 showed 1 orange pixel. The complete outline of the controlled piece appeared at row 11, column 13. | Retenir |

- **Why** — Réserve. La composition explique l’appui immédiat en ligne 11, colonne 13, mais perd le précédent de la marque qui avait fait avancer un niveau. L’hérité reste orange. Sa mention de la ligne 10, colonne 15 ne correspond pas à l’appui immédiat de A377.
- **Check** — Chercher une silhouette entière à gauche et surveiller l’objet en ligne 10, colonne 13. Le départ complet reste incertain.
- **Observed** — La forme réapparaît en ligne 11, colonne 13. Son départ n’est pas établi par le pixel isolé. La position retrouvée permet l’essai de A377 vers la ligne 9.

### SS01 · L8 · A434

| Champ | Texte hérité | Anglais composé | Décision |
| --- | --- | --- | --- |
| Why | The plan switches control to the piece at row 9, column 16 so it can continue the route toward row 6, column 5. | The piece at row 15, column 14 must stay in place to prepare the transfer to row 6, column 5. Select the piece at row 9, column 16 to reach row 10, column 14. This piece can push the object from row 9, column 14 to row 8, column 14. | Retenir |
| Check | Look for the selection to move to row 9, column 16 while both pieces stay in place. | Check whether the selection moves from row 15, column 14 to row 9, column 16 while both pieces stay in place. | Retenir |
| Observed | The new controlled piece was identified at row 9, column 16, with the other piece at row 15, column 14. | The white selection mark moved from row 15, column 14 to row 9, column 16. Both pieces stayed in place. | Retenir |

- **Why** — Maintenir la pièce en ligne 15 pour le transfert futur et sélectionner celle de la ligne 9 pour préparer une poussée depuis la ligne 10.
- **Check** — Vérifier les deux emplacements de la marque et la stabilité des deux pièces.
- **Observed** — La marque blanche change de pièce. Les deux emplacements restent occupés. A435 teste ensuite le déplacement de la nouvelle sélection.

### SS01 · L8 · A438

| Champ | Texte hérité | Anglais composé | Décision |
| --- | --- | --- | --- |
| Why | The route projects a push from row 10, column 14. Moving the object to row 8, column 14 makes the current object position available to the controlled piece. | The return of action 437 supported the prediction. Up can push the object from row 9, column 14 to row 8, column 14. This push frees row 9, column 14 for the controlled piece at row 10, column 14. Use this cell to prepare the next push to row 7, column 14. | Retenir |
| Check | Check the controlled piece at row 9, column 14 and the moved object at row 8, column 14. | Check whether Up moves the object at row 9, column 14 to row 8, column 14 and the controlled piece reaches row 9, column 14. Check whether the piece at row 15, column 14 stays in place. | Retenir |
| Observed | The controlled piece was observed at row 9, column 14. The projected part was matched at row 8, column 14. | The object moved from row 9, column 14 to row 8, column 14. The controlled piece entered the vacated cell at row 9, column 14. The other piece stayed at row 15, column 14. | Retenir |

- **Why** — Depuis la ligne 10, dégager la ligne 9 pour poursuivre la poussée en colonne 14.
- **Check** — Surveiller l’objet en ligne 8, la pièce contrôlée en ligne 9 et l’autre pièce en ligne 15.
- **Observed** — Les trois positions sont confirmées. La pièce contrôlée est maintenant en position pour pousser de 8 vers 7 à A439.

### SS01 · L8 · A439

| Champ | Texte hérité | Anglais composé | Décision |
| --- | --- | --- | --- |
| Why | The route projects a push from row 9, column 14. Moving the object to row 7, column 14 makes the current object position available to the controlled piece. | The return of action 438 supported the prediction. Up can push the object from row 8, column 14 to row 7, column 14. This push frees row 8, column 14 for the controlled piece at row 9, column 14. Use this cell to prepare the next push to row 6, column 14. | Retenir |
| Check | Check the controlled piece at row 8, column 14 and the moved object at row 7, column 14. | Check whether Up moves the object at row 8, column 14 to row 7, column 14 and the controlled piece reaches row 8, column 14. Check whether the piece at row 15, column 14 stays in place. | Retenir |
| Observed | The controlled piece was observed at row 8, column 14. The projected part was matched at row 7, column 14. | The object moved from row 8, column 14 to row 7, column 14. The controlled piece entered the vacated cell at row 8, column 14. The other piece stayed at row 15, column 14. | Retenir |

- **Why** — La poussée précédente permet de dégager la ligne 8 avant d’avancer vers la ligne 6.
- **Check** — Distinguer les arrivées en lignes 7 et 8 de la pièce stationnée en ligne 15.
- **Observed** — L’objet atteint la ligne 7 et la pièce contrôlée entre en ligne 8. Une nouvelle poussée vers la ligne 6 devient possible.

### SS01 · L8 · A440

| Champ | Texte hérité | Anglais composé | Décision |
| --- | --- | --- | --- |
| Why | The route projects a push from row 8, column 14. Moving the object to row 6, column 14 makes the current object position available to the controlled piece. | The return of action 439 supported the prediction. Up can push the object from row 7, column 14 to row 6, column 14. This push frees row 7, column 14 for the controlled piece at row 8, column 14. Use this cell to reach the position at row 7, column 15 to transfer the piece at row 15, column 14 to row 6, column 5. | Retenir |
| Check | Check the controlled piece at row 7, column 14 and the moved object at row 6, column 14. | Check whether Up moves the object at row 7, column 14 to row 6, column 14 and the controlled piece reaches row 7, column 14. Check whether the piece at row 15, column 14 stays in place. | Retenir |
| Observed | The controlled piece was observed at row 7, column 14. The projected part was matched at row 6, column 14. | The object moved from row 7, column 14 to row 6, column 14. The controlled piece entered the vacated cell at row 7, column 14. The other piece stayed at row 15, column 14. | Retenir |

- **Why** — La ligne 7 libérée donne accès à la colonne 15 qui prépare le transfert de la pièce restée en ligne 15.
- **Check** — Distinguer les destinations en lignes 6 et 7 de la pièce encore en ligne 15.
- **Observed** — Aucune téléportation à cette étape. A441 décale la pièce contrôlée en colonne 15. Space transfère l’autre pièce à A442 vers la ligne 6, colonne 5.

### SS05 · L2 · A90

| Champ | Texte hérité | Anglais composé | Décision |
| --- | --- | --- | --- |
| Why | The measured local movements give the outlined piece a route to the exit. A piece within the outline moves with the controlled piece in this step. | The return of action 89 supported the prediction. The pieces at row 11, column 13 and row 12, column 13 are in the outline so Up should carry them together. SIC found a route of 17 commands to the exit at row 11, column 5. Up would move the piece with the outline to row 12, column 15. | Retenir |
| Check | Check the outlined piece at row 12, column 15 and the moved piece at row 10, column 13. | Check whether the piece with the outline moves from row 13, column 15 to row 12, column 15. Check whether the movable piece at row 11, column 13 reaches row 10, column 13. Check whether the movable piece at row 12, column 13 reaches row 11, column 13. | Retenir |
| Observed | The outlined piece reached row 12, column 15. A movable piece left row 12, column 13 and appeared at row 10, column 13. | The piece with the outline moved from row 13, column 15 to row 12, column 15. The movable piece moved from row 11, column 13 to row 10, column 13. The movable piece moved from row 12, column 13 to row 11, column 13. | Retenir |

- **Why** — Les deux pièces se trouvent dans le contour. La commande Up fait partie du trajet calculé vers la sortie.
- **Check** — Vérifier le déplacement de la pièce au contour, puis les deux trajets qui se partagent une case.
- **Observed** — Les trois images établissent deux déplacements d’une case en colonne 13, de 11 à 10 et de 12 à 11. La suite peut conserver ce modèle de transport.

### SS05 · L3 · A139

| Champ | Texte hérité | Anglais composé | Décision |
| --- | --- | --- | --- |
| Why | Earlier moves put these two pieces in contact range. This step tests whether combining them has a joint effect. | The return of action 138 supported the prediction. SIC found no route to the exit. Up would move the outline to row 9, column 16. Up may bring 2 pieces into contact at row 7, column 15 and row 7, column 16. The effect of this contact remains unknown. | Retenir |
| Check | Compare both pieces and the surrounding board for a change caused by the interaction. | Check whether the outline reaches row 9, column 16. Check whether the pieces at row 7, column 15 and row 7, column 16 change. Check whether the board changes elsewhere. | Retenir |
| Observed | After contact, the two pieces were no longer visible as separate pieces in the tested arrangement. | The piece with the outline reached row 9, column 16. The pattern moved from row 8, column 16 to row 7, column 16. The matching patterns touched in frame 3 at row 7, column 15 and row 7, column 16. Both patterns disappeared from these cells by frame 8. | Retenir |

- **Why** — La recherche n’a pas trouvé de chemin vers la sortie. L’expérience essaie le contact des deux motifs, dont l’effet reste inconnu.
- **Check** — Contrôler le contour, les deux cases de contact et le reste de la scène.
- **Observed** — Les motifs se touchent à l’image 3 et ont disparu des cases à l’image 8. Aucune conclusion générale sur une destruction. Ce retour fournit la situation initiale de A140.

### SS05 · L3 · A140

| Champ | Texte hérité | Anglais composé | Décision |
| --- | --- | --- | --- |
| Why | The measured local movements give the outlined piece a route to the exit. SIC found 13 commands to reach this objective. | SIC found no movable pieces after action 139. SIC found a route of 13 commands to the exit at row 7, column 5. Up would move the piece with the outline to row 8, column 16. | Retenir |
| Check | Check that the outlined piece reaches row 8, column 16 and the movable pieces keep their positions. | Check whether the piece with the outline moves from row 9, column 16 to row 8, column 16. | Retenir |
| Observed | The outlined piece reached row 8, column 16. The movable pieces kept their positions. | The piece with the outline moved from row 9, column 16 to row 8, column 16. | Retenir |

- **Why** — Le retour de A139 ne montre plus de pièce à transporter. Le nouveau calcul trouve treize commandes vers la sortie. Il n’établit pas que le contact était indispensable.
- **Check** — Vérifier le trajet du contour de la ligne 9 à la ligne 8. Aucune autre pièce n’est repérée à maintenir.
- **Observed** — Le contour arrive en ligne 8, colonne 16. Seul le premier pas de la route est confirmé. A141 peut poursuivre.

## Périmètre d’intégration

Les explications sont construites à partir des faits antérieurs et des observations publiques. Les identifiants des jeux et des actions appartiennent aux preuves, aux tests et au registre. Les producteurs ne les utilisent pas pour choisir une action ou rédiger la phrase. Le contrôle du retour ne transforme pas la prévision suivante en fait acquis. Les empreintes du journal natif et les temps par niveau figurent dans le JSON. Les notes globales des deux jeux ne sont pas réévaluées sur ces dix exemples.

Les 29 signatures sont installées dans cette branche. [Contrôle de la projection et du rendu](verify-17-integration.mjs). Le bilan du code combiné figure dans les contrôles de la PR. [Archives intermédiaires du lot](https://github.com/yannick-fontan-1981/sra-playground/tree/ccbfd53b4b0bb89a143d19b712c9a47145eea5d0/docs/diagnostics/sic-clarity-lot-3).

### Résultat du premier assemblage de la PR 320

Les [rejeux du code combiné](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48636663300) retrouvent les 1 085 commandes des quatre jeux sur 28 niveaux. L’étape suivante a détecté 834 empreintes à actualiser dans le registre généré. La [reprojection suivie du contrôle Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48638737446) réutilise ces reçus après génération du registre. Les 33 champs, 33 images et 73 liens des onze actions sont vérifiés. [Détail du contrôle](series-17-combined.json).

Sur les dix actions de la campagne, 9 Why, 10 Check et 10 Observed sont blancs. Le Why de SS01 A376 reste orange. Le témoin SS01 A37 conserve ses deux champs blancs et son Why orange. Les essais sans contact établi de CASC A67–68 et SC25 A152 restent en dehors de la nouvelle règle. SC25 A153 conserve son producteur de contact terminal.

Les contrôles relancés par la correction du registre font foi pour la fusion. Le contrôle obligatoire de continuité reste distinct du rendu du panneau.
