# SC25 — série 5, revue élargie de F

Source native `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run 48395000648. **62 actions, 186 champs**, comparés séparément à l’hérité dans l’ordre des séquences retenues. Aucun rejeu ni producteur modifié.

La note réévaluée **1,6/5** porte sur cette sélection. La précédente note F 1,6/5 sur A1/A153 est conservée. Les quatre producteurs communs examinés ont des blobs identiques entre F et 822f7bb7 ; cette identité de code ne transfère ni reçu ni note sur la branche plus récente.

## Portée

Séquences globales : 1, 2, 3, 4, 5, 6, 7, 8, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 34, 35, 36, 37, 38, 39, 40, 46, 47, 48, 49, 50, 60, 61, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 119, 120, 121, 122, 123, 136, 137, 138, 139, 140, 143, 144, 145, 146, 147, 150, 151, 152, 153.

Niveaux 1,2,3,4,6 représentés ; seul le niveau 2 est relu entièrement pour les textes. Le niveau 5 et les 91 autres actions restent hors de cette relecture. Aucune image native inspectée. Les retours physiques sont ceux du texte/constat capturé ; ouvrir les images avant toute admission qui en dépend.

## Résultat

**Why : 62 orange ; Check : 62 absents/orange ; Observed : 62 orange.** Aucun passage en blanc. Les 153 Check absents constituent un comptage mécanique F, distinct du périmètre éditorial.

## Chaînes où le lecteur doit deviner

- A1→5 : clic sur le premier centre de côté, démonstration temporaire de quatre cases, puis reproduction stable de ces cases. La dernière case active une réduction de 4×4 à 2×2. Les pixels changés ne racontent ni la mémoire de démonstration ni ce changement de phase.
- A6→8 puis A16→17 : mesurer le déplacement de la pièce préparée puis diminuer sa distance à la région correspondante. «21 projected pixels» ne dit pas ce qui est distant ; l’arrivée finale reste explicitement non vérifiée dans l’hérité.
- A18→22 : l’exemple visible remplace la démonstration ; la troisième case transfère la pièce. Les deux pas suivants s’appuient sur cette nouvelle position, absente du résultat composé.
- A23→26 : aligner la pièce vers l’inset, recopier les trois cases du motif, puis envoyer l’effet qui efface une barrière distante. Les deux lieux et l’ordre effet→barrière sont perdus.
- A35→40 et A46→50 : réduire pour aligner, choisir le motif de tir, le compléter, observer l’ouverture puis aller récupérer de la réserve. «because check whether» rend le choix du motif de tir incorrect en anglais ; la réserve et son lieu disparaissent ensuite.
- A107→116 : sélectionner la recette de taille, copier, réduire, sélectionner le transfert, copier, transférer, commencer l’alignement. A111 invoque une petite empreinte pour le transfert, mais A146 transfère une pièce grande : formuler le prérequis de cette route, sans en faire une restriction générale du mécanisme.
- A119→123 et A136→140 : deux effets ouvrent deux barrières, avec preuves de retour distinctes. Le prochain déplacement vers le ravitaillement doit se relier au coût du trajet encore nécessaire.
- A143→147 puis A150→153 : transfert, route à travers les ouvertures connues, contact exploratoire et test terminal. A152 ne prouve pas le déplacement de la seconde pièce. A153 ne prouve pas le contact terminal ; le composé supprime ces deux limites.

## Exemples exacts et preuves

### L1 A1 — Why

Hérité : «The panel has nine squares in an alternating pattern. SIC tests the first square in reading order among the four edge-center squares, at row 51, column 31, to see whether the panel demonstrates a pattern for preparing the moving piece.»

Composé : «The panel has 9 alternating squares so check whether the first square shows the demonstration.»

Verdict : **retain_legacy_orange**. Le composé perd le sous-ensemble des quatre cases au milieu des côtés, l’ordre de lecture dans ce sous-ensemble, la case à cliquer et le but de préparer la pièce. «the first square» peut être interprété comme le coin supérieur gauche du panneau.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:518653148c1631c7` ; offset `122142286`, bytes `253916`, SHA-256 `056923ad4f5f8370d3cfea77f208ee355ffbc99a4af118a5df76d8eb508a0dda`.

### L1 A1 — Observed

Hérité : «The change in animation frame 2 was temporary. A patch of 9 connected pixels changed from one color to another between row 50, column 30 and row 52, column 32. The input panel changed at 4 squares during the demonstration. Those squares returned to their starting colors before the next command.»

Composé : «9 pixels changed on frame 2.»

Verdict : **retain_legacy_orange**. Le composé perd ce constat utile du retour hérité : The change in animation frame 2 was temporary. A patch of 9 connected pixels changed from one color to another between row 50, column 30 and row 52, column 32. The input panel changed at 4 squares during the demonstration. Those squares returned to their starting colors before the next command.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:518653148c1631c7` ; offset `122142286`, bytes `253916`, SHA-256 `056923ad4f5f8370d3cfea77f208ee355ffbc99a4af118a5df76d8eb508a0dda`.

### L1 A5 — Observed

Hérité : «The input at row 61, column 31 changed from white to gray as expected. The piece’s footprint changed from 4 × 4 pixels to 2 × 2 pixels.»

Composé : «58 pixels changed. The return supported the prediction after Click.»

Verdict : **retain_legacy_orange**. Le composé perd ce constat utile du retour hérité : The input at row 61, column 31 changed from white to gray as expected. The piece’s footprint changed from 4 × 4 pixels to 2 × 2 pixels.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:5:frame:dc53ef83735229cd` ; offset `122851742`, bytes `255608`, SHA-256 `79b2106403a2cf50afdf3abbf55106cdc7fe48a7fef495351ce1547acc9b8ba0`.

### L2 A21 — Observed

Hérité : «The piece reached row 17, column 33 on the approach to the matching region.»

Composé : «A pattern moved from pixel (32, 20) to pixel (32, 16). The return supported the prediction after Up.»

Verdict : **retain_legacy_orange**. Le composé perd ce constat utile du retour hérité : The piece reached row 17, column 33 on the approach to the matching region.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:21:frame:4f458ef718b25d45` ; offset `126082550`, bytes `323627`, SHA-256 `dd9b85756f7a3021d49f92ff2ff0169b9dbdbcb2a678238432b053cf1f99da5d`.

### L3 A26 — Observed

Hérité : «The visible effect travelled to the inset at row 24, column 57 before the barrier at row 36, column 29 cleared.»

Composé : «63 pixels changed. The return supported the prediction after Click.»

Verdict : **retain_legacy_orange**. Le composé perd ce constat utile du retour hérité : The visible effect travelled to the inset at row 24, column 57 before the barrier at row 36, column 29 cleared.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:26:frame:c22c60cf1afd2f45` ; offset `127384834`, bytes `375724`, SHA-256 `488b7f86976bb454e3c7aaa75e1eed32c58695e74e356e4ed49931e4a3ac98c7`.

### L4 A46 — Why

Hérité : «The narrower piece is ready. It now needs the input pattern that produces the aimed effect.»

Composé : «The selected example supplies the required pattern because check whether the remote effect clears the closed passage.»

Verdict : **retain_legacy_orange**. Le rendu «because check whether…» est incorrect et le texte perd la pièce déjà prête, l’exemple à sélectionner, le ciblage de l’inset et le lien vers sa barrière. Cas du producteur/grammaire communs, aucun correctif local.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:46:frame:c177fdaaf431d523` ; offset `133475239`, bytes `333113`, SHA-256 `3e0a193e512ee4a596dca5a642390443d548b5cdf021b1e96d2a4904571e49c6`.

### L6 A111 — Why

Hérité : «The marked cells for the size change are set. A smaller footprint can fit the next alignment.»

Composé : «The transfer requires the smaller footprint. The pattern has 1 remaining cell. Check whether the measured recipe resizes the piece.»

Verdict : **retain_legacy_orange**. Le compteur de dernière case et le test de changement de taille sont utiles, mais l’entrée à compléter et le lien exact entre taille, orientation et prochaine étape restent abstraits. Ne pas confondre activation du motif et changement d’apparence déjà observé.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:111:frame:eb798d0c9d3a153b` ; offset `156974030`, bytes `457714`, SHA-256 `52a7d5f3f4a62f486e15e5c55ebb12c50b2ad8e49eba1a3c197f3265c18575cf`.

### L6 A139 — Observed

Hérité : «The launch reached the inset at row 39, column 39. The linked barrier cleared at row 16, column 35.»

Composé : «59 pixels changed. The return supported the prediction after Click.»

Verdict : **retain_legacy_orange**. Le composé perd ce constat utile du retour hérité : The launch reached the inset at row 39, column 39. The linked barrier cleared at row 16, column 35.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:139:frame:e4c5bc7b2193b9ff` ; offset `166918188`, bytes `435018`, SHA-256 `5a7e210a7c161a2c39c1c44ff2e948283048c5acdcb8ff29ceda910a91eb678b`.

### L6 A147 — Why

Hérité : «SIC verified openings at row 39, column 44 and row 16, column 35. The route to the exit at row 11, column 35 has 7 moves left. This route reaches the opening at row 16, column 35 in 6 moves.»

Composé : «The earlier return confirmed 2 openings so the route can reach the exit through the open passage.»

Verdict : **retain_legacy_orange**. Le nombre d’ouvertures est conservé, mais le champ ne situe plus le passage/objectif ni le prochain mouvement. Pour linked, il perd les deux ouvertures et les horizons distincts jusqu’au passage puis à la sortie ; pour remote, il ne clarifie pas davantage l’action immédiate que l’hérité.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:147:frame:19044e1162ecd300` ; offset `169758386`, bytes `413763`, SHA-256 `7ddecf7774ec0c7613a67393b5283028734b6e89510d4843745590e2936c9365`.

### L6 A152 — Why

Hérité : «Contact from row 5, column 9 tests whether the part at row 4, column 9 can move to row 3, column 9.»

Composé : «The movable object occupies the required landing so check whether the displacement frees the landing. The movable object has the free landing beyond the current position. Check whether the contact moves the object to row 3, column 9. The selected test minimizes the length of the approach among 1 reachable contact.»

Verdict : **retain_legacy_orange**. Le nom «movable object» renforce une possibilité encore à tester (acquired=false). Le point de départ et le contact disparaissent derrière une explication de place à libérer ; les sites de grille de largeur16 doivent être distingués des coordonnées pixel du résultat.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:152:frame:6cf711653bfe1674` ; offset `171382106`, bytes `276591`, SHA-256 `7dea12f4780c8a31d943db688e88a682fc6a0decc47748d2fab3860086fd2647`.

### L6 A153 — Why

Hérité : «This mark matches the color and shape of the one SIC aimed for when an earlier level advanced. SIC is testing whether reaching it advances this level.»

Composé : «SIC completed an earlier level when the actor reached the matching mark. The measured route has 1 move.»

Verdict : **retain_legacy_orange**. «completed…when the actor reached» est plus affirmatif que l’hérité «aimed for when…advanced». La source n’établit pas à elle seule le contact physique ; conserver le test d’analogie de couleur/forme et la condition de victoire ouverte.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:153:frame:74235d1837bbf97f` ; offset `171658697`, bytes `296578`, SHA-256 `61fcf54ea549721b44799407e99174a8a75a3343b4c2c123f2aec73e705366e8`.

### L6 A153 — Observed

Hérité : «Before the winning action, the piece was one projected move from the visible mark. The contact remains unverified in the return. The final board stayed visible after the winning action. A patch of 16 connected pixels changed between row 14, column 34 and row 17, column 37. The exact winning condition remains open. The game recorded another completed level.»

Composé : «SIC completed level 6.»

Verdict : **retain_legacy_orange**. Le composé perd ce constat utile du retour hérité : Before the winning action, the piece was one projected move from the visible mark. The contact remains unverified in the return. The final board stayed visible after the winning action. A patch of 16 connected pixels changed between row 14, column 34 and row 17, column 37. The exact winning condition remains open. The game recorded another completed level. La progression ou le déplacement global ne prouve pas le contact ou la transformation du second objet ; l’incertitude explicite doit rester visible.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:153:frame:74235d1837bbf97f` ; offset `171658697`, bytes `296578`, SHA-256 `61fcf54ea549721b44799407e99174a8a75a3343b4c2c123f2aec73e705366e8`.

## Cas et tests pour l’intégration commune

`reproduce-cue.ts` calcule déjà les correspondances de cases, le centre de la pièce, les deux sites inset/barrière, les positions immédiates et les incertitudes d’animation. `cuePreparationChoice` reçoit ces faits mais rend surtout des compteurs et des noms abstraits. Les corrections doivent repartir de ces données avant de composer l’anglais.

### SC25-C1

Actions : A1, A2, A3, A4, A5.

Identifier le premier centre de côté dans l’ordre de lecture, pas le premier coin du panneau. Le retour doit garder les quatre cases montrées temporairement et le retour aux couleurs initiales. La première copie stable n’est pas une répétition sans raison du clic d’observation.

Faits : `choice.facts.source.cells`, `choice.facts.panelCell`, `choice.facts.pattern`, `choice.facts.selectedSample`, `publicAfter.frames`.

### SC25-C2

Actions : A18, A19, A20, A24, A25, A26, A36, A37, A38, A39, A108, A109, A110, A111.

Montrer les deux positions exactes de sample→panelCell et l’ordre parmi les cases restantes. Vérifier le passage de remainingMarks2 à1 puis au changement de pièce. En dernier clic, le contrôle doit regarder à la fois la case et l’effet activé.

Faits : `choice.facts.selectedSample`, `choice.facts.panelCell`, `choice.facts.pattern`, `choice.facts.remainingMarks`, `choice.facts.requiredMarks`.

### SC25-C3

Actions : A6, A7, A8, A16, A17, A21, A22, A40.

Nommer la distance au but au lieu de «projected pixels». Distinguer centre de pièce et ancre de motif, notamment4×4 : A21centre(row17,col33) contre pixel(32,16). Tester la même convention dans Why, Check et Observed.

Faits : `choice.facts.beforeDistance`, `choice.facts.afterDistance`, `choice.facts.route.from`, `choice.facts.route.target`, `choice.facts.route.predicted`, `choice.facts.route.measuredDisplacement`, `choice.facts.oldSize`.

### SC25-C4

Actions : A23, A24, A25, A26, A40, A46, A47, A48, A49, A116, A119, A120, A121, A122, A136, A137, A138, A139.

Rendre select/launch sans subordonnée «because check whether». Lier préparer le motif→activer la dernière case→effet dirigé vers inset→barrière distante. Préserver la direction et le nombre de mouvements jusqu’à l’alignement. Tester deux alignements concurrents et le seul alignement atteignable.

Faits : `choice.facts.work`, `choice.facts.route.target`, `choice.facts.route.barrier`, `choice.facts.source.pose`, `choice.facts.pathLength`, `choice.facts.alternateLength`.

### SC25-C5

Actions : A35, A39, A50, A107, A111, A112, A115, A123, A140, A143, A146.

Distinguer le prérequis de taille pour cette route d’une restriction générale du transfert. Le même niveau transfère une pièce petiteA115 puis grandeA146. La sélection n’exécute pas encore l’effet. Le réapprovisionnement doit citer la réserve et sa plateforme depuis les faits, pas seulement une ressemblance hypothétique.

Faits : `choice.facts.nextUse`, `choice.facts.size`, `choice.facts.oldSize`, `choice.facts.nextSize`, `choice.facts.source.trips`, `choice.facts.source.recovery`, `choice.facts.source.supply`.

### SC25-C6

Actions : A122, A123, A139, A140, A147, A150, A151.

Relier les deux ouvertures au retour deA122 puisA139. ÀA147, garder7mouvements jusqu’à la sortie et6jusqu’à l’ouverture. Check doit porter sur le premier déplacement, Observed sur sa position/direction réelle.

Faits : `choice.facts.opened`, `choice.facts.openingRefs`, `choice.facts.route.target`, `choice.facts.pathLength`, `reproduce-cue.ts:explainLinkedApproach`.

### SC25-C7

Actions : A152, A153.

Ne pas qualifier l’objet de mobile avant mesure. Expliciter les unités : indices de grille largeur16 vers row/column et pixels publics de la pièce. Ne pas transformer le contact qui précédait une progression en règle de victoire confirmée ; le test final reste une analogie sourcée.

Faits : `choice.facts.acquired`, `choice.facts.premise`, `choice.facts.step`, `choice.facts.width`, `choice.facts.selection`, `choice.facts.terminal.witness`, `choice.facts.terminal.contactBoxes`, `choice.facts.terminal.currentMotionWitness`.

### SC25-C8

Actions : A17, A22, A34, A61, A153.

Quand l’hérité constate une position finale/contact non vérifié dans l’animation, garder cette incertitude et la progression officielle comme deux conclusions séparées. Ne pas inférer l’état physique du seul niveau terminé.

Faits : `summary.recordedEffect`, `summary.check`, `summary.reasoning.evidenceRef`, `locations.detail`, `reproduce-cue.ts:completion-review-evidence`.

| Fichier | Blob identique F / 822f7bb7 |
| --- | --- |
| `src/sic/choice-motion-rationales.ts` | `ed9f2b62bf738dda5eca256f1848057c1951aca0` |
| `src/sic/choice-prepared-rationale.ts` | `2d032dcc2527e3d1980a27b0ee2c462e795e9cd4` |
| `src/sic/resolution-reasoning.ts` | `8858a786cf9d0960f1b43cada88656d4baf62c4c` |
| `src/sic/reproduce-cue.ts` | `b2ab77c46e52e4c7edbdd795dd41ef80e7cbdf62` |

## Note limitée

| Axe | /5 | Motif |
| --- | ---: | --- |
| clarity | 2 | La préparation est structurée, mais l’exemple, la case correspondante, l’inset, la barrière et les directions perdent leur identité ; «because check whether» est incorrect. |
| fidelity | 2 | Les faits de préparation et d’ouverture sont présents, mais des hypothèses deviennent trop affirmatives : objet «movable», contact antérieur affirmé, et empreinte plus petite attribuée au transfert sans qualifier la route particulière. |
| continuity | 1.5 | Les retours perdent démonstration temporaire, dernière case déclenchant l’effet, réduction, transfert, ouverture et limites du contact final ; il faut deviner plusieurs transitions. |
| evidence | 2.5 | La correspondance sample→panelCell, les trajets et les openingRefs exactes sont capturés ; les scènes ne sont pas inspectées visuellement ici. Les preuves peuvent être retrouvées dans F aux offsets conservés. |
| decisiveCoverage | 0 | 0/32moments mécaniques complets ; aucun des153Check composés n’est présent. Ce comptage ne vaut pas revue des153actions. |

**1,6/5** = (2 + 2 + 1,5 + 2,5 + 0)/5. La couverture mécanique de 0/32 mesure la présence des trois champs, sans élargir la relecture aux autres moments.

## Prochaine action exacte

En intégration commune, corriger cuePreparationChoice (identités, correspondance de cases, prérequis exact et subordonnée de test), puis les deux producteurs préparés et le rendu des observations. Rejouer SC25 depuis L1 après modification ; rouvrir L1 A1–8, L3 A23–26, L4 A35–40/A46–49 et L6 A107–123/A136–153.

Pour Playground : **SC25 L1 A1–8/A16–17 ; L2 A18–22 ; L3 A23–26/A34 ; L4 A35–40/A46–50/A60–61 ; L6 A107–116/A119–123/A136–140/A143–147/A150–153**. Le JSON contient les 186 comparaisons exactes, faits et références.

## Addendum d’appartenance — correction de classement

Les fonctions `cuePreparationChoice` ne sont observées dans F que pour SC25. Les appels source appartiennent à sa famille. Leur présence dans un fichier qui contient aussi d’autres producteurs ne suffit pas à les classer communs. Les corrections propres restent **à faire**, et ne sont pas reportées à l’intégration commune. Seuls les comportements réellement transverses restent en remise. La nouvelle série de corrections commence après ce checkpoint de lecture.

Prochaine série de correction propre : isoler cuePreparationChoice si nécessaire, corriger les cas propres depuis les faits retenus, puis rejouer SC25 depuis L1. Garder uniquement prepared.*, grammaire/rendu transverses et leurs contrats pour la remise commune.
