# KLOT, KEYD et SB26 · Des observations aux décisions suivantes

Le [rejeu depuis le niveau 1](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467602) utilise la source `195f23c161021d9e74001a7eefbc99e63adbf5ea`. Le [comparateur](../../../../scripts/sic-lot1-delta.mjs) vérifie l’ordre, les niveaux, les commandes, les plateaux et toutes les images de chaque retour. Pour les trois jeux, les phrases héritées et les nouvelles propositions de chaque ligne `PAIR` concordent aussi avec leur lecture sur les captures initiales. Cette vérification sur archives réutilise les mesures des producteurs. La revue suit les opérations dans l’ordre et examine les variantes récurrentes par famille. Sur **339 retours modifiés**, la revue propose **328 admissions** et maintient **11 refus**. Les 372 blancs antérieurs sont stables. Les résultats concernent le lot, avant intégration commune. Dans les paires de cases, la ligne précède la colonne. Dans les coordonnées de pixels, la colonne précède la ligne.

| Jeu et reçu | Niveaux | Commandes | Blancs stables | Écarts Observed | Proposés | Refusés | Blancs après revue | Orange |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [KLOT](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467602/job/149466962954) | 6 | 100 | 174 | 94 | 94 | 0 | 268 | 32 |
| [KEYD](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467602/job/149466963769) | 6 | 153 | 91 | 129 | 118 | 11 | 209 | 250 |
| [SB26](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467602/job/149466963830) | 8 | 124 | 107 | 116 | 116 | 0 | 223 | 149 |

Aucune récupération dans ces trois jeux. Aucun changement Why ou Check et aucune nouvelle décision pour ces deux champs. Les numéros suivants désignent uniquement les Observed proposés en blanc, bornes comprises.

- **KLOT** — 1–13, 15–29, 31–46, 48–62, 64–80, 82–99.
- **KEYD** — 2, 4, 6–23, 25–33, 35–39, 41–42, 44–53, 55–56, 58–61, 63–69, 71–72, 74–87, 89–95, 97–98, 100–104, 106–113, 115–117, 119–121, 123, 125, 128, 130, 132–133, 136, 138, 140–142, 146, 148, 150, 152.
- **SB26** — 1–8, 10–23, 25–38, 40–53, 55–70, 72–89, 91–106, 108–123.

## KLOT · De l’essai à l’espace libéré

[Lecture de départ](../reviews-0ebd49b4/KLOT-chronological-0ebd49b4.md). À A1 le surlignage encadre les deux cellules de la pièce en ligne 4, colonne 2. Aucune pièce n’a bougé. Le prochain déplacement reste à vérifier. A2, A3 et A4 réduisent les hypothèses de commande de 24 à 18, puis 12 et 6. La position ne change pas malgré les trois essais. À A5, la pièce se décale à droite et libère bien la cellule (4, 2) nécessaire à la pièce en (5, 1). La phrase héritée d’A1 comptait les pixels de la bordure et celle d’A5 annonçait simplement que la pièce avait atteint la position prévue.

Les 34 sélections exigent une nouvelle bordure uniforme sur tout le pourtour de la pièce, différente des autres, et des positions inchangées pour toutes les pièces. Les douze essais conservent le nombre d’hypothèses compatibles, vérifié sur toutes les poses. À A21, deux hypothèses sur six prévoient la descente en (5, 2), à deux cases de la position visée (4, 3). A22 replace la pièce. A23 départage les deux hypothèses mais la pièce part à gauche. Il faut encore A24 et A25 pour la mener à droite. Un essai instructif peut donc éloigner la pièce de la destination.

Les 36 libérations indiquent l’origine, la position obtenue, la cellule libérée et le bénéficiaire prévu. Pour neuf mouvements sans bénéficiaire indiqué, les poses suffisent à vérifier la translation et l’immobilité des autres pièces. A62, A80 et A99 font entrer deux des trois cellules dans l’ouverture. La troisième reste sur le plateau. Une descente figure encore au plan. Les six changements de niveau ne sont pas couverts par cette mesure et gardent leur verdict.

**Note provisoire de 4,1/5, contre 3,7.** Clarté 4 pour les effets désormais situés. Fidélité 3,5 car les erreurs de teinte de Why ou Check restent visibles dans les candidats, notamment A55 et A68. Enchaînement 4 pour les détours et l’insertion partielle. Preuves 4 pour la vérification du contour entier et des poses. Couverture candidate 5 avec les 20 moments sélectionnés automatiquement au départ, étendus à 39. Le travail restant concerne les teintes et la preuve du remplissage terminal dans les images d’animation.

**A62 · Observed hérité**

> The piece still spans the board and the entrance. The level continues.

**A62 · Observed proposé**

> The piece with 3 cells moved from row 4, column 2 to the planned position at row 5, column 2. 2 of 3 cells are in the opening. 1 cell remains on the board. The piece needs 1 downward move to fit its complete outline into the opening.

## KEYD · Ce qui reste après le passage

[Lecture de départ](../reviews-73aa8ed0/KEYD-review-73aa8ed0.md). Lors des déplacements, l’ancien retour disait que la pièce avait atteint une case prévue. Le nouveau donne les deux cases et les quantités de réserve lues de part et d’autre de la commande. La jauge part du pixel (17, 63). Au premier remplissage A19, le passage de 3 à 20 se mesure après le contact. Au suivant A51, le montant observé de 21 correspond au montant attendu. Les comptes divergent ensuite.

| Recharge | Avant | Prévision | Mesure | Prochaine décision |
| --- | ---: | ---: | ---: | --- |
| A81 | 4 | 21 | 19 | A82 repart de 19 |
| A107 | 5 | 22 | 18 | A108 repart de 18 |
| A141 | 3 | 20 | 16 | A142 repart de 16 |

Le retour situe l’entrée dans le passage et le changement d’inventaire sans supposer que la teinte du témoin est celle de l’objet. À A117, la deuxième case se vide au pixel (53, 61). À A132, le porteur monte de la ligne 5 à la ligne 4, colonne 6. La case au pixel (46, 61) se vide. Le maintien prévu est contredit et il n’y a plus d’objet à déposer. La révision découle de ce retour. La décision de reprendre l’autre objet vient ensuite. A133 revient vers l’objet déposé en (6, 6) à A127, A135 le reprend.

**Onze réserves parmi les propositions.** À A105, A118, A124 et A139, « remained occupied » situe la case mais perd le maintien du même objet attesté par le contrôle natif. Il reste à distinguer l’observation de la case et la preuve de réutilisation, notamment quand le témoin est opaque. À A126, A131, A134, A137, A147, A149 et A151, le déplacement et la jauge concordent avec le projet mais le contrôle natif contredit le retour. Le nouveau récit ne donne pas la cause de cette divergence. Ces phrases restent orange. A144 sans mesure fiable du centre est hors de ces propositions.

**Note provisoire de 3,3/5, contre 2,7.** Clarté 3 pour les arrivées et la réserve. Fidélité 3 pour la distinction entre hausse et prévision exacte, malgré les teintes et attentes ambiguës. Enchaînement 2,5 car le dépôt caduc est expliqué mais la reprise et les prises ne le sont pas encore suffisamment. Preuves 3 pour les cases et la jauge, avec sept désaccords à éclaircir. Couverture candidate 5 sur les 41 moments sélectionnés automatiquement au départ, étendus à 86.

**A132 · Observed hérité**

> The object disappeared from the inventory during the crossing. SIC must find a route with the remaining objects.

**A132 · Observed proposé**

> The controlled piece moved from row 5, column 6 into the passage at row 4, column 6. The slot at pixel (46, 61) became empty. This change contradicted the prediction. The piece cannot return the object to the floor. The remaining route needs revision. The reserve changed from 12 commands to 11 commands.

## SB26 · Du contour au déplacement

[Lecture de départ](../reviews-73aa8ed0/SB26-review-73aa8ed0.md). A1 sélectionne le carré au pixel (36, 59) et laisse la première case vide. A2 fait passer le carré au pixel (23, 30). Les 58 sélections exigent que le contour entier change, sans changement du motif, des cases ni du reste de l’image. Les 58 poses exigent que le motif de la case vide réapparaisse dans le stock et que celui de la source apparaisse exactement à destination. Les 48 carrés pleins et les dix anneaux sont distingués par leur centre.

À A44, la bordure du carré creux change au pixel (53, 59). La case 3 en (32, 23) est encore vide. Seule A45 déplace le carré creux. Le retour ne prétend pas que toute la rangée verte a été déposée. A86–89 distinguent les deux jetons magenta par leur origine et leur case d’arrivée. A122–123 situent le dernier anneau, mais il faut toujours reconstruire le retour à la rangée du haut. Les huit soumissions restent en dehors de ces nouveaux retours.

**Note provisoire de 3,5/5, contre 3,0.** Clarté 3 pour le contour et le numéro de case. Fidélité 3 car les attentes candidates de dix poses d’anneau confondent toujours jeton et séquence. Enchaînement 3 pour le passage de la sélection à la pose, avec des changements de rangée encore implicites. Preuves 3,5 pour l’échange vérifié aux deux extrémités, le cadre de référence restant à localiser. Couverture candidate 5 sur les 21 moments sélectionnés automatiquement au départ, étendus à 49.

**A45 · Observed hérité**

> The token left the inventory and slot 3 gained the required value.

**A45 · Observed proposé**

> The square with an empty center moved from the inventory at pixel (53, 59) to slot 3 at pixel (32, 23). This slot received the required tile.

## Portée des notes et empreintes

Le [barème à cinq axes](../../sic-choice-rationale-109/explainability-rubric.md) accorde le même poids à chaque axe. Les trois notes de couverture conservent les dénominateurs des revues initiales. Le même parcours donne les mêmes décisions, et chaque résultat remplacé conserve un candidat mesuré. Ce calcul porte sur la disponibilité du contenu, indépendamment des refus éditoriaux. Les quatre autres notes restent des jugements de lecture.

| Jeu | SHA-256 de l’index des comparaisons du rejeu |
| --- | --- |
| KLOT | `b422e714dd2bf3afd08f7c6c278ffb39125de47cad769b4fc492e83da365df1b` |
| KEYD | `8f91e866129c0cb281a74662651317f4e258e3898fefb34289d81b78275c705e` |
| SB26 | `9f8db85a6177feb2541fc392c456c84589bb275f36a6e3fd4865542a8a4c2f7f` |
