# FUIT, DC22 et REGN · Ce que les nouveaux textes permettent de suivre

Examen des écarts de la [série du 10 décembre](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467602) sur `195f23c161021d9e74001a7eefbc99e63adbf5ea`. Chaque ligne `PAIR` met en regard le texte hérité et le candidat de la même commande. Les décisions qui suivent concernent ces lignes seulement. Le [comparateur](../../../../scripts/sic-lot1-delta.mjs) vérifie les niveaux, les commandes, les plateaux avant et après et les images intermédiaires. Les textes hérités ont aussi été rapprochés des catalogues antérieurs. Les contrôles de cette relecture portent sur les faits et les textes repris dans les journaux et les catalogues. Les images n’ont pas été revues dans un navigateur.

## FUIT · La poursuite, l’obstacle et le contact

[Première revue](../reviews-17ead5ea/FUIT-review-17ead5ea.md) · [job pursuit](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467602/job/149466963769) · 6 niveaux, 190 commandes et 570 champs. Aucune admission antérieure. Les 331 écarts concernent 52 Why, 142 Check et 137 Observed.

| Canal | Admissions proposées | Commandes, bornes incluses |
| --- | ---: | --- |
| Why | 16 | 140–141, 157, 161, 164, 166–167, 169–170, 173, 183–185, 188–190 |
| Check | 141 | 49–158, 160–190 |
| Observed | 137 | 49–65, 67–90, 92–137, 139–163, 165–189 |

Cela porte le total proposé à 294 blancs, 276 orange et 14 triplets complets. Les positions sont exprimées en pixels, colonne puis ligne, à partir de 1. Chaque composante d’une position native reçoit donc une unité supplémentaire.

### Les contrôles et les retours

Les 142 attentes ont été rapprochées des positions projetées de l’acteur, des cibles et, quand il y en a un, de l’obstacle tenu. Pour chaque déplacement, départ et arrivée sont séparés de cinq pixels sur un seul axe. Hors entrée de niveau, le départ coïncide avec la position confirmée à la commande précédente. Les 137 retours mesurés concordent avec le contrôle natif. Les prises et le dépôt sont relus séparément des déplacements.

- **A49–138.** Dès A49, le départ et l’arrivée situent l’acteur par rapport aux deux cibles. À A51, l’acteur passe de (19, 8) à (24, 8). L’obstacle quitte (24, 8) pour (29, 8). Les deux cibles occupent (54, 23) et (34, 28). La poussée est vérifiable par ses deux extrémités. Aux contacts A61, A87 et A112, la position de la cible restante permet de suivre la poursuite.
- **A139–164.** Les poussées A148–156 sont distinguées de la prise en A157. L’obstacle en (34, 18) prend l’aspect tenu tandis que l’acteur reste en (34, 23). A158 transporte les deux, puis A159 laisse l’obstacle en (39, 18) avec l’aspect libre. Le Check d’A159 demande un changement d’aspect sans préciser l’état libre attendu, ce qui justifie sa seule exclusion. A161 prend un autre obstacle en (39, 33). A162–163 en donnent le trajet.
- **A165–190.** Le Check et le retour d’A174 montrent aussi la poussée de (19, 48) à (24, 48). L’acteur atteint (19, 48). Les cibles restent identifiables en (34, 8) et (44, 18). À A188, Space modifie l’aspect de l’obstacle en (34, 23) et les deux cibles sont encore présentes. À A189, l’acteur arrive en (34, 13), l’obstacle tenu en (34, 18) et une seule cible reste en (34, 8). A190 tente le dernier contact.
- **Bornes.** Les attentes d’A66, A91, A138, A164 et A190 peuvent annoncer l’absence de cibles après le geste. Aucun des cinq retours de fin n’est admis ici. Le retour physique du dernier contact reste à mesurer dans l’animation du niveau qui s’achève.

### Pourquoi certaines approches restent orange

Les Why admis situent la prochaine prise et la commande en cours, puis distinguent les gestes de Space, l’hypothèse d’absence de fuite et le résultat encore attendu du prochain contact. À A188, la prise prépare un premier contact qui laisserait une cible. À A189, le modèle s’appuie sur l’obstacle et sur l’autre cible pour exclure une fuite. À A190, il s’appuie sur trois obstacles.

| Commandes | Limite dans le Why |
| --- | --- |
| 139, 165 | La destination immédiate et la prochaine prise sont présentes, mais le critère du plus court trajet de 26 commandes disparaît. |
| 142–156, 160, 168, 171–172, 174–182, 186–187 | « The projected gap » ne dit plus quelle distance est mesurée. À A174 le passage de 12 à 11 cases concerne la cible la plus proche. Seul l’obstacle est nommé dans la phrase. La prise est correctement attendue dans 14 commandes, sur un trajet qui en compte 17 au moment du choix. |
| 158, 162–163 | L’emplacement immédiat de l’obstacle transporté disparaît. Le contrôle et le retour conservent cette position. |
| 159 | La position de dépôt est donnée, mais la phrase ne situe plus le futur contact en (44, 18) pour lequel ce dépôt ferme une possibilité de fuite. |

Le premier niveau reste fragile. À A1, le déplacement de la cible vers la droite contredit la réponse vers le bas. Douze autres ordres de direction expliquent le retour. Le lecteur doit encore consulter l’héritage pour comprendre la révision d’A2. La distinction entre prise et capture progresse au dernier niveau sans résoudre cette lacune.

## DC22 · Distinguer l’essai d’attache du déplacement prévu

[Première revue](../reviews-42e7cd34/DC22-review-42e7cd34.md) · [job support](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467602/job/149466963681) · 6 niveaux, 630 commandes et 1 890 champs. Les 62 écarts se concentrent sur 23 choix, 23 attentes et 16 mouvements mesurés du support au niveau 6.

| Canal | Admissions proposées dans les écarts | Commandes, bornes incluses |
| --- | ---: | --- |
| Why | 23 dont une réadmission | 518, 521, 524, 527, 530, 533, 536–537, 540, 543, 546, 549–550, 553, 556–557, 560–561, 564–565, 568–570 |
| Check | 12 | 536, 549, 553, 556–557, 560–561, 564–565, 568–570 |
| Observed | 16 | 524, 536–537, 546, 549–550, 553, 556–557, 560–561, 564–565, 568–570 |

Les six anciens Observed d’A502, A513 et A579–582 conservent leurs textes et preuves. **Le Why d’A570 change de texte et de preuve.** Sa réadmission est examinée séparément ci-dessous. Le total proposé est de 23 Why, 12 Check et 22 Observed, soit 57 blancs, 1 833 orange et 12 triplets complets.

### Ce qu’autorise la commande précédente

Les boutons sont repérés en pixels, colonne puis ligne. Les emplacements communs de l’outil et du support sont indiqués ici en ligne puis colonne, comme dans la phrase anglaise.

- **A515 puis A518–550.** A515 montre un mouvement commun de l’outil et du support. Le premier groupe de Why cite cette expérience et situe le bouton du test courant ainsi que l’attache. L’affirmation ancienne attribuait le succès au bouton que SIC allait seulement essayer. Les retours d’A518, A521, A527, A530, A533, A540 et A543 présentent une animation temporaire, suivie d’un plateau inchangé.
- **Onze Check restent orange** en A518, A521, A524, A527, A530, A533, A537, A540, A543, A546 et A550. Le point de départ est précis. Il manque cependant la vérification du maintien de l’attache une fois le geste terminé. A524, A537, A546 et A550 ont pourtant un retour mesurable, jugé séparément.
- **A536, A549 puis A553–570.** Les douze autres Check situent les deux éléments à une même origine et à une même destination. Les seize mouvements mesurés dans la série ont une amplitude de quatre pixels sur un seul axe. Chaque origine reprend la dernière position observée. Les douze arrivées annoncées coïncident avec les arrivées mesurées.
- **A553.** L’objectif du franchissement est (11, 23). La prochaine position proposée est (31, 23). A518, A527 et A540 avaient testé le clic en (51, 33) sans déplacement durable. Le Why distingue désormais le mouvement commun vu lors d’un essai antérieur de ce clic proposé pour gagner une position intermédiaire.
- **A568–570.** À la colonne 23, le support passe de la ligne 23 à la ligne 19, puis à la ligne 15 en A569. Le retour d’A569 permet de répéter le clic en (51, 33). À A570, l’emplacement projeté et celui nécessaire au franchissement coïncident en (11, 23). La boîte brute attendue est `[12,8,31,11]`. L’ancien texte indiquait le coin (13, 9), exprimé en colonne puis ligne. Le nouveau situe l’outil et le support avec le même repère central que le Check et le retour. L’achèvement du franchissement reste à vérifier au-delà de ce placement.

Ces gains restent concentrés sur la fin du parcours. À A42 il manque encore la commande apparue au contact. À A335–336 le refus, la case de repli et la modification du trajet doivent rester reliés à la nouvelle tentative d’A349. À A630, la fin officielle seule laisse de côté le contact en ligne 8, colonne 48 et l’incertitude sur la condition de réussite.

## REGN · Un changement temporaire et deux repères de transfert

[Première revue](../reviews-475de557/REGN-review-475de557.md) · [job support](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467602/job/149466963681) · 6 niveaux, 132 commandes et 396 champs. Les 21 blancs précédents conservent leurs textes et leurs preuves. Les quatre écarts sont proposés pour admission.

| Canal | Commandes | Justification |
| --- | --- | --- |
| Why | 92 | Le geste approche l’entrée en (15, 38) pour tester un transfert possible vers le site correspondant en (39, 38). L’ancienne proposition divisait par deux des coordonnées déjà exprimées en pixels. |
| Check | 92 | La position initiale en (8, 61) et le pas attendu jusqu’en (12, 61) sont distincts des sites de transfert. La phrase ne préjuge pas de l’arrivée. |
| Observed | 56, 57 | L’image 1 change temporairement, le plateau stabilisé correspond au plateau initial et la pièce reste en (8, 62). Les deux marques testées en (7, 62) puis (58, 62) ne prédisent aucune nouvelle arrivée. |

Le contrôle du retour d’A56 et A57 exige l’égalité des plateaux, le même centre de départ et d’arrivée, un retour contradictoire et la présence d’une variation temporaire. Les descriptions détaillées des régions colorées de l’animation sont abrégées. La distinction entre le changement temporaire et l’état final donne ici le résultat de l’expérience. Ces deux retours proviennent de la branche de prévisualisation et n’augmentent pas le compteur des lecteurs physiques.

La proposition donne 2 Why, 19 Check et 4 Observed, soit 25 blancs, 371 orange et aucun triplet complet. Le retour d’A92 est toujours réduit à un nombre de pixels changés. La pièce n’a pas pu être identifiée, ce qui laisse l’arrivée indéterminée. Le contrôle du passage d’A67 à A68 et la distinction entre les préparations A126–130 et l’essai A131 restent incomplets.

## Notes proposées

[Barème à cinq axes](../../sic-choice-rationale-109/explainability-rubric.md). La couverture estimée décrit les moments où les trois textes composés et les preuves existent. Les verdicts éditoriaux sont comptés séparément. Le recalcul sur le reçu de la série fait foi.

| Jeu | Clarté | Fidélité | Enchaînement | Preuves | Couverture estimée | Moyenne |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| FUIT | 3 | 3 | 3 | 3,5 | 3,5 (24/34) | 3,2/5 |
| DC22 | 2,5 | 3 | 2 | 2,5 | 0,8 (21/131 étendue) | 2,2/5 |
| REGN | 2 | 2,5 | 2 | 2,5 | 1,9 (14/37) | 2,2/5 |

- FUIT retrouve le mouvement de chaque rôle et distingue la prise de l’obstacle des contacts qui suivent. La révision du premier niveau et la distance sans référent limitent la note.
- DC22 situe désormais le déplacement commun au niveau 6. Les effets décisifs des niveaux précédents restent rarement décrits. La sélection mécanique est estimée à 18/82 avant les ajouts de lecture de la première revue.
- REGN gagne en fidélité pour l’approche et en continuité pour les retours temporaires. L’identification de la pièce après A92 et les préparations répétées restent à expliquer.

## Empreintes du périmètre relu

| Jeu | Empreinte de comparaison publiée |
| --- | --- |
| FUIT | `70ff3a4d446497e5bb2aadef375d4724dce6c2202a9e09732d951d8f4d87fd38` |
| DC22 | `0c54f065220e7667597ea94a23ab40b1831b1a0ca740c3209cab7574e2cbd178` |
| REGN | `b6f01e739a6b354c88a8777c356011b8576abaec74b90137f0a5d0dd42ebbcae` |

- [Archive pursuit 16451590033](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467602/artifacts/16451590033) · SHA-256 `063e5e49913565a1e442f309dab60cb5e2d2d6ca789391c33ae7fb167ebe48cc`
- [Archive support 16450178910](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634467602/artifacts/16450178910) · SHA-256 `7dbd323bcf43583bc218f78d0c9ae2ca057129f08c551f9abe6f5c41ed686970`
