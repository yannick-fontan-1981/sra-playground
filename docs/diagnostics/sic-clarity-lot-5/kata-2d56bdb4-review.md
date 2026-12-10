# KATA — revue native finale `2d56bdb4`

## Résultat et périmètre

Source `2d56bdb4a55e144d15b8ce7b8aa3588c0d9d1343` ; CI 48482008654, job 148933783795, artefact 16371312545 (21 361 287 octets), ZIP SHA256 `64f8d357fedad5b656ce0229ff1d500877df8b42ddf2850fe3c500171f6b5639`. Le gel passe le typage et **51 tests**. Rejeu depuis L1 : **6 niveaux, 144 actions**, répartition **8/11/17/33/34/41**. Les neuf contrôles F sont vrais ; aucun choix invalide ni preuve future, étrangère ou introuvable. La régression native `599f4c67` (arrêt à A2, valeur `undefined` explicite dans `skippedProbe`) est résolue. Son dossier reste conservé. `33769703` avait échoué avant le natif sur un chemin de test du workflow ; il n'est pas un reçu réussi.

La revue complète efef de 144 actions est conservée. À ce nouveau SHA, **16 Why, 10 Check et 125 retours candidats modifiés** ont tous été relus, dans l'ordre et avec comparaison au texte hérité de la même action. Les autres champs gardent leur verdict avec la nouvelle ancre et les empreintes de texte. Les 144 lignes brutes et les 92 pointeurs différés ont été vérifiés localement avant la déconnexion de l'exécuteur. Les 144 paires complètes ont ensuite été récupérées dans les lignes LOT5_ROW du job pour sauvegarder le ledger final.

## Verdicts séparés

| Champ | Passe à la relecture | Orange | Portée |
| --- | ---: | ---: | --- |
| Why composé | 144 | 0 | Choix, plan, lieu et moment relus |
| Check composé | 144 | 0 | Question précise et vérifiable |
| Observed actif | 0 | 144 | Les résultats génériques perdent le retour propre |
| Observed propre candidat | 144 | 0 | 52 immédiats, 92 acquis après fermeture du préfixe |

Ces verdicts n'activent aucune admission blanche automatique. Les 144 retours candidats sont qualifiés séparément et restent hors du calcul du texte actif tant que le raccordement commun n'est pas intégré. Les 92 retours différés ne doivent pas être présentés comme disponibles dans le reçu original de leur action.

## Liens réparés et preuves réellement utilisées

À A3 et A11, le fait `skippedProbe=ACTION1` rappelle le test Up sur la même position et la même forme. Le retour précédent est `unchanged`, son après-référence est l'avant-référence actuelle et Down est le premier essai encore disponible. A2 omet entièrement la propriété lorsqu'aucun essai n'a été sauté : la valeur native est donc compatible avec la frontière JSON stricte, ce que le test réel propose→record→graph et le parcours complet confirment.

À A20, A37, A70 et A104, le premier choix du nouveau niveau dit qu'il réutilise les contrôles conservés du niveau terminé. Les conditions de transfert et de planification sont inchangées. Les cinq contrôles et leurs preuves réelles sont conservés ; **272 références de contrôles mesurés ou retenus** ont été résolues vers une action antérieure et sont citées par le choix final.

Les dix gestes Space de rotation n'annoncent plus qu'une pièce « atteint » sa coordonnée actuelle. Why prévoit explicitement le quart de tour horaire ; Check sépare l'ancre immobile, une nouvelle case à regarder, la forme entière et les autres pièces. Ce texte provient du contrôle mesuré et de la pose projetée, dont la transformation est cohérente.

Les retours disent désormais « one cell » uniquement lorsque la forme est inchangée et que le déplacement mesuré vaut une case : **115 retours** répondent à ce critère. Ils rétablissent la question de préservation jusque sur les déplacements intermédiaires. Dans **22 cas**, le fait est `null` et le candidat dit que la position des pièces placées demeure non confirmée : A7/A26/A27/A55/A56/A65/A66/A67/A68/A86/A87/A88/A89/A99/A100/A101/A102/A129/A140/A141/A142/A143. Il n'annonce pas une préservation observée.

À A45/A46/A75, la forme observée correspond à la projection mais ne distingue pas un quart de tour d'une réflexion. Les opérateurs compatibles ont été recalculés sur les poses natives : A45 et A75, `rotate_cw` ou `reflect_columns` ; A46, `rotate_cw` ou `reflect_rows`. `learnedEffect` reste nul. Le candidat garde la zone de 3 × 3 cases, la nouvelle case couverte et l'incertitude sur l'opérateur exact. A45 peut poursuivre la route parce que la forme prévue a été obtenue ; A46 et A75 ne passent à la pièce suivante que parce que la pose assignée est remplie et que la préservation mesurée est vraie.

Les six actions terminales A8/A19/A36/A69/A103/A144 acquièrent le mouvement mesuré sur l'image gagnante de l'ancien niveau, sans modifier l'apprentissage ni la trajectoire. Les deux rotations terminales A69/A103 sont uniques parmi les quatre opérateurs comparés. La pose finale, le remplissage et la préservation sont cohérents avec les faits, et l'image 1 est distinguée de la complétion officielle. Aucun futur niveau n'est utilisé comme preuve de la forme gagnante.

## Limite précise du contrôle d'image

Les métadonnées des 144 cadrages sont identiques à efef ; les anciennes planches avaient été directement examinées à **A3/A15/A20/A45/A46/A68/A69/A75/A80/A103/A106/A144**. Le processus qui devait comparer finement tous les rasters finaux n'a pas pu démarrer après la déconnexion. **Aucune nouvelle inspection des rasters à ce SHA ni égalité pixel par pixel n'est annoncée.** Ce contrôle est ouvert, pas échoué.

Le ledger fournit `openImageChecks` avec les deux ancres brutes pour chaque action décisive. La prochaine vérification d'image consiste à comparer `summary.proof.before` et `summary.proof.after` des **144 actions** entre les audits efef et 2d56. Si les tableaux sont égaux, réutiliser explicitement les douze inspections antérieures. Sinon, produire les paires finales des actions ci-dessus et relire uniquement les cadrages qui diffèrent. Aux complétions A69/A103/A144, examiner l'image gagnante 1 de l'ancien niveau plutôt que le plateau du niveau suivant. Cette étape ne nécessite aucun nouveau replay.

## Réserves communes

Le dispatch des retours propres et la disponibilité des retours différés restent à intégrer avec les cinq lots. Les cas A68 (L4 geste 32) et A80 (L5 geste 11) distinguent les coordonnées du contour complet de celles d'un motif partiel suivi par la projection générique. Le déplacement est cohérent, mais son objet doit être nommé correctement. Le dossier d'intégration commun conserve ces exemples et les tests proposés. Aucun fichier de grammaire, de rendu ou de producteur commun n'a été modifié ici.

## Note du périmètre vérifié

**3,8/5** : clarté 4 ; fidélité 3,5 ; enchaînement 3 ; preuves **3,5, conservé avec la limite d'image ci-dessus** ; couverture décisive 5. La couverture calculée avec le sélecteur existant est **20/20**, 12 variantes, 144 actions. Elle mesure la présence des champs et des références, pas leur admission sémantique. Les retours propres candidats ne sont pas crédités comme rendu actif. L'ancien **3,5 à efef** et le **1,7 historique F** restent distincts et inchangés. Aucun score ne prétend couvrir une nouvelle inspection complète des images.

## Actions exactes à ouvrir dans Playground

Ouvrir **KATA, SIC, depuis le niveau 1**, puis **L1 gestes 2–3 (A2–A3)** pour Up inchangé puis Down ; **L3 geste 1 (A20)** pour le transfert de contrôles ; **L4 gestes 9–10 (A45–A46)** pour les rotations prévues et l'ambiguïté observée ; **L4 gestes 32–33 (A68–A69)** pour la préservation non confirmée, puis la preuve gagnante image 1 ; **L5 geste 6 (A75)** pour la forme obtenue sans opérateur exact confirmé ; **L6 geste 3 (A106)** pour le premier placement et la pièce suivante ; **L6 geste 41 (A144)** pour le dernier remplissage et la complétion. Les retours propres sont dans la colonne candidate du ledger jusqu'au raccordement commun.

## Exemples avant/après et ancres

### L1 geste 3 — A3

Why hérité : Up has already been tested with the piece in this position and orientation. Down comes first in the test order among the 4 commands still to try here. SIC is looking for a movement or a turn it can use to fit the selected piece into the frame.

Why composé à efef : The effect of Down remains unknown at pixel (28, 3). Down ranks first among 4 untested controls with the observed order. Test Down to find the movement for the assigned space at pixel (8, 3).

Why final : SIC tested Up with the same arrangement at pixel (28, 3). The effect of Down remains unknown at pixel (28, 3). Down ranks first among 4 untested controls with the observed order. Test Down to find the movement for the assigned space at pixel (8, 3).

Observed hérité : The outline moved one cell down. Its shape stayed the same.

Observed actif : 101 pixels changed.

Retour propre candidat : The selected outline moved one cell from pixel (28, 3) to pixel (28, 8). The shape of the outline remained unchanged. The return supported the measured control of Down.

Ancre : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset 172624, 104716 octets, SHA256 `d9f639b1a80dcef9ac6a6b68fa5e16e6360a7ccb3762011cf6abc1f18164935f`. Retour immédiat.

### L3 geste 1 — A20

Why hérité : The layout needs this 5-cell outline to fill the space planned for it inside the frame. Selecting the piece lets SIC move or turn it into that space.

Why composé à efef : The planned layout requires the outline of 5 cells at pixel (33, 3) for the assigned space at pixel (3, 13). Select the blue piece at pixel (33, 3) so SIC can prepare the placement of the selected outline into the assigned space at pixel (3, 13). The search compared 2 compatible partitions. The initial plan of 2 pieces minimized the cost over 17 commands.

Why final : The planned layout requires the outline of 5 cells at pixel (33, 3) for the assigned space at pixel (3, 13). Select the blue piece at pixel (33, 3) so SIC can prepare the placement of the selected outline into the assigned space at pixel (3, 13). The plan uses the retained controls of level 2 to prepare the new layout. The search compared 2 compatible partitions. The initial plan of 2 pieces minimized the cost over 17 commands.

Observed hérité : The piece took on a selection color across its outline.

Observed actif : 125 pixels changed.

Retour propre candidat : The piece at pixel (33, 3) changed to the white selection color. The outline remained unchanged. The selected piece stayed in place. The confirmed selection prepares the placement into the assigned space at pixel (3, 13).

Ancre : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset 3798666, 420981 octets, SHA256 `b164748136df7a03c35f5e6afaf6a6ea043bf71d5a22d54a6ee2e09143dfa4eb`. Retour immédiat.

### L4 geste 9 — A45

Why hérité : The tested input puts the outline at column 8, row 13 on the route to its assigned space. One input remains after this one.

Why composé à efef : The model predicts that the selected outline at pixel (8, 13) reaches pixel (8, 13) with Space. The route requires 1 remaining input. The shortest route uses the measured control of Space.

Why final : The model predicts that the selected outline at pixel (8, 13) rotates by 1 quarter turn with the clockwise direction. The anchor of the projected outline stays in place. The route requires 1 remaining input. The shortest route uses the measured control of Space.

Check hérité : Compare the returned outline and position with the next placement predicted for this input.

Check final : Check whether the anchor of the selected outline stays in place. Check whether the returned outline covers the cell at pixel (18, 18). Check whether the shape of the returned outline matches the projected shape. Check whether the placed pieces stay in place.

Observed hérité : The outline changed within the same area of 3 × 3 cells at column 8, row 13. It now covers the cell at column 18, row 18. The exact change of shape remains unresolved.

Observed actif : 101 pixels changed.

Retour propre candidat : The shape of the outline changed within the same region with 3 columns and 3 rows at pixel (8, 13). The returned outline covers the cell at pixel (18, 18). The exact transform of the outline remains unconfirmed. The returned shape matched the projected shape. SIC can continue the route of the placement. The placed pieces stayed in place.

Ancre : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset 12285301, 333214 octets, SHA256 `66b9a5d9ae520210eb52b6735fe607a2f2adaf9642aa8b36d62dc52807453c5c`. Retour immédiat.

### L4 geste 10 — A46

Observed hérité : The outline changed within the same area of 3 × 3 cells at column 8, row 13. It now covers the cell at column 8, row 23. The exact change of shape remains unresolved. The outline now fills its assigned space.

Observed actif : 100 pixels changed.

Retour propre candidat : The shape of the outline changed within the same region with 3 columns and 3 rows at pixel (8, 13). The returned outline covers the cell at pixel (8, 23). The exact transform of the outline remains unconfirmed. The returned shape matched the projected shape. The placed pieces stayed in place. The selected outline fills the assigned space at pixel (8, 13). The plan requires 2 remaining placements. SIC can select the next piece.

Ancre : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset 12618515, 337436 octets, SHA256 `bf7ee11daa9979bae9dc131d747add8ee37ac81d8de0e0e501a33374b8dd13aa`. Retour immédiat.

### L4 geste 32 — A68

Observed hérité : The outline moved one cell left. Its shape stayed the same.

Observed actif : A pattern moved from pixel (13, 13) to pixel (8, 13).

Retour propre candidat : The selected outline moved one cell from pixel (8, 13) to pixel (3, 13). The shape of the outline remained unchanged. The positions of the placed pieces remain unconfirmed. The return supported the measured control of Left.

Ancre : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset 20444289, 355688 octets, SHA256 `320440cc9bd0e4ed8bc3c05b40fea51445b937a662efa45f64232ef728aded5c`. Retour immédiat.

### L4 geste 33 — A69

Observed hérité : The winning animation shows the selected outline filling the last open part of the frame. The other pieces are visible in their planned positions. The game recorded another completed level.

Observed actif : SIC completed level 4.

Retour propre candidat : The outline rotated by 1 quarter turn with the clockwise direction. The anchor of the outline stayed in place. The placed pieces stayed in place. The selected outline fills the assigned space at pixel (3, 13). The selected outline fills the last region of the frame at frame 1. SIC completed level 4.

Ancre : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset 20799977, 468563 octets, SHA256 `168f45fae08b86dbca9e234bdd803291ec1f50e6e407e6a388dd90f33bda9965`. Retour immédiat.

### L5 geste 34 — A103

Observed hérité : The winning animation shows the selected outline filling the last open part of the frame. The other pieces are visible in their planned positions. The game recorded another completed level.

Observed actif : SIC completed level 5.

Retour propre candidat : The outline rotated by 1 quarter turn with the clockwise direction. The anchor of the outline stayed in place. The placed pieces stayed in place. The selected outline fills the assigned space at pixel (13, 8). The selected outline fills the last region of the frame at frame 1. SIC completed level 5.

Ancre : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset 33179394, 471771 octets, SHA256 `45e299cf398b8fd62dd575835b153471e998f3daa39b831c7fdad50c6e9dcbcc`. Retour immédiat.

### L6 geste 3 — A106

Observed hérité : The outline moved one cell up. Its shape stayed the same. The outline now fills its assigned space.

Observed actif : 250 pixels changed.

Retour propre candidat : The selected outline moved one cell from pixel (3, 28) to pixel (3, 23). The shape of the outline remained unchanged. The selected outline fills the assigned space at pixel (3, 23). The plan requires 4 remaining placements. SIC can select the next piece.

Ancre : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset 34458966, 336719 octets, SHA256 `eeaa905acc5d30c03c24a23af1f3f578a85a25217442e95fa513187fb91dbadc`. Retour immédiat.

### L6 geste 41 — A144

Observed hérité : The winning animation shows the selected outline filling the last open part of the frame. The other pieces are visible in their planned positions. The game recorded another completed level.

Observed actif : SIC completed level 6.

Retour propre candidat : The selected outline moved one cell from pixel (8, 3) to pixel (3, 3). The shape of the outline remained unchanged. The placed pieces stayed in place. The selected outline fills the assigned space at pixel (3, 3). The selected outline fills the last region of the frame at frame 1. SIC completed level 6.

Ancre : `lot5-artifacts/series-235-final.jsonl.audit.jsonl`, offset 47874528, 514443 octets, SHA256 `fbe71cc7924694222a53df203384894c40129434ab44dd1fb609e5c03e21f57f`. Retour immédiat.

## Reprise exacte

Source vérifiée : `2d56bdb4a55e144d15b8ce7b8aa3588c0d9d1343`. Résultat : 6/144, neuf contrôles F vrais, 51 tests et typage réussis. Aucun correctif de producteur KATA restant dans cette série. Conserver la régression 599 et son test de frontière JSON. Fermer le contrôle d'image décrit dans `openImageChecks`, puis intégrer `readPreviewPlacementReturn` et `composePreviewPlacementReturn` avec les 92 preuves différées. Requalifier Observed séparément dans Playground ; ne pas attribuer ce futur raccordement à ce reçu.
