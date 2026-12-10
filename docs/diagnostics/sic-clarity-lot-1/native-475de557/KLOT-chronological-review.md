# KLOT — revue chronologique intégrale du candidat 475de557

## Périmètre figé

- Branche : `codex/sic-clarity-lot-1`.
- SHA natif relu : `475de557a0086129a9bf0c3bd9283dd24c66c830`, source propre dans le run.
- Run GitHub Actions : `48466663429`, job `148880312237` ; revue du 10 décembre 2026.
- Lecture effective : les 100 actions de KLOT dans l’ordre, leurs 300 couples composé/hérité, les 100 paires d’images avant/retour et les sept images de chacune des six animations finales. Les autres jeux ne reçoivent aucune note de cette revue.
- Rejeu : départ niveau 1, un worker, 6/6 niveaux, 100 commandes, aucune récupération ; 14 / 16 / 17 / 16 / 18 / 19 commandes par niveau. Préfixes, trace et plafonds correspondent à F.
- Trace complète : `807f9bf3b61077499cc88a3bece0298d9b5cdd920dfbbc04f08848dbc556639c`.

Les reçus et la revue F ont été relus. La note F de 0,4/5 concernait deux actions, A1 et A100, avec Why/Check composés absents. Ces deux triplets hérités correspondent exactement à ceux du nouveau reçu. La présente revue étend le périmètre aux 100 actions ; elle ne réécrit ni la note ni les décisions historiques F. Pour les 100 actions, le comparatif utilise la formulation héritée effectivement produite sur la même action du nouveau reçu.

## Résultat champ par champ

| Canal | Approuvés pour cette action et ce texte exacts | Rejetés, texte hérité orange |
| --- | ---: | ---: |
| Why | 24 | 76 |
| Check | 89 | 11 |
| Observed | 0 | 100 |

Aucun triplet complet ne passe en blanc. Les 113 jugements favorables sont strictement liés au SHA, à l’action, au canal et à l’empreinte du texte. Le catalogue ne modifie aucun registre de critères commun et ne transmet aucun jugement à un autre SHA. Les chaînes nouvelles sont généralement grammaticales ; les rejets portent sur le sens utile ou l’identification visuelle.

Le défaut principal du Why apparaît dès A1 : il explique une vacance locale mais retire le rôle de la pièce qui doit finalement entrer dans l’ouverture. Les 74 dépendances géométriques sont pourtant étayées par les faits de décision. Deux autres Why, A6 et A7, expliquent un test de contrôle sans renouer avec le but final. L’ouverture n’est explicitement identifiée qu’aux approches finales A12, A26, A45, A60, A77 et A97.

## Parcours dans l’ordre

### Niveau 1 — actions 1 à 14

A1 sélectionne la jaune, qui est elle-même la pièce destinée à l’ouverture. Son prochain déplacement à droite libère une case utilisée plus tard par l’orange. Le nouveau texte nomme cette dépendance mais ne dit plus que la jaune doit sortir : un débutant doit deviner le but avant le premier essai. A2–A4 départagent les contrôles ; les retours réduisent 24→18→12→6 cartes, mais le composé ne raconte que deux pixels changés et une prédiction soutenue. A5 déplace effectivement la jaune à droite ; A6/A7 cherchent le contrôle vers le bas (6→2→1 cartes). Le test A7 réalise le déplacement voulu, ce que la révision de plan exploite.

A8/A9 déplacent ensuite la pièce mauve ; le rendu commun la nomme « gray ». A10/A11 retirent l’orange de la future trajectoire jaune. A12 identifie enfin la jaune à deux cases et son ouverture ; A13/A14 terminent l’approche et l’insertion. Why/Check A12–A14 sont approuvés séparément. Le seul « SIC completed level 1 » d’A14 perd l’animation qui montre le masque entier et les autres pièces restées en place.

### Niveau 2 — actions 15 à 30

A15 prépare la montée du cyan pour libérer la jaune ; A16 réduit les contrôles de 24 à 6 en réalisant cette montée. A17/A18 déplacent la jaune vers le haut afin de préparer la montée de l’orange. Le détail causal local est meilleur que « moves toward it », mais le rôle final de la jaune est absent. A19/A20 montent l’orange. A21 essaie Down alors que le prochain geste utile est à droite : le test redescend l’orange et réduit six cartes à deux. A22 doit donc la remonter. A23 essaie Left, déplace l’orange vers la gauche et identifie la dernière carte ; A24 la remet à droite, puis A25 continue. Sans les résultats d’apprentissage hérités, ces deux détours paraissent arbitraires.

A26–A30 donnent une chaîne claire vers l’ouverture : positions, masque entier, compte de mouvements du plan et retour précédent. Les cinq Why et les cinq Check sont approuvés ; les cinq Observed restent orange car ils perdent la zone de sélection, la validation du masque ou le témoin physique de fin.

### Niveau 3 — actions 31 à 47

A31 dégage l’orange ; A32–A34 réduisent les cartes 24→12→4→2. A35 sélectionne la jaune ; A36 réduit 2→1, A37 la descend. Pour libérer l’espace du grand cyan, A38/A39 montent le violet ; A40–A42 déplacent le cyan à droite, en utilisant correctement sa pose après A41 pour la continuation A42. A43/A44 montent alors l’orange pour permettre le retour de la jaune vers l’ouverture. Cette cascade de bénéficiaires est traçable dans la route, mais le but terminal n’arrive qu’à A45. Why/Check A45–A47 passent ; tous les Observed perdent encore le fait appris ou le masque validé.

### Niveau 4 — actions 48 à 63

A48–A50 déplacent l’orange deux fois à droite. A51/A52 descendent la jaune pour libérer une case au mauve. A53/A54 déplacent le mauve à gauche ; A55–A57 déplacent le carré bleu. Le rendu commun appelle ces deux pièces « gray » et « cyan », bien que le plateau contienne aussi un vrai cyan distinct. A58/A59 remontent l’orange. A60/A61 commencent l’approche de la jaune à trois cases.

A62 est décisive : la pièce en L chevauche encore le plateau et l’entrée ; le retour porte `observed_partial_insertion`. L’ancien Observed dit que le niveau continue. « 264 pixels changed. The return supported the prediction after Down. » perd ce fait et n’explique pas pourquoi A63 est encore nécessaire. L’animation d’A63 montre le masque entier entré avant la fin officielle. Why/Check A60–A63 sont approuvés, les Observed restent orange.

### Niveau 5 — actions 64 à 81

A64/A65 descendent le petit cyan. A66/A67 descendent la jaune afin de permettre le déplacement du carré bleu ; les Why l’appellent à tort cyan. A68/A69 déplacent ce carré à gauche ; A70/A71 montent le violet ; A72/A73 montent l’orange ; A74–A76 déplacent le petit cyan à droite deux fois. La pose de continuation d’A76 est correcte et la case libérée est bien celle utilisée ensuite par la jaune. A77–A81 décrivent correctement l’approche terminale. A80 répète le problème de l’entrée partielle, A81 perd l’image gagnante dans le résultat composé.

### Niveau 6 — actions 82 à 100

A82/A83 déplacent le mauve à droite pour préparer le violet. A84/A85 dégagent l’orange ; A86/A87 déplacent le violet à droite. A88–A91 descendent la jaune trois fois ; chaque continuation emploie la pose immédiatement précédente et rattache son mouvement à la future case du violet. Cette préparation est réelle, mais le lecteur doit encore inférer pourquoi cette pièce jaune est la cible. A92–A94 déplacent le violet à gauche puis vers le haut ; A95/A96 remontent l’orange. A97–A100 rendent enfin explicite l’insertion de la jaune. A99 est une insertion partielle, A100 une insertion complète attestée dans l’animation, puis enregistrée officiellement.

## Exemples avant/après avec preuves


### L1 A1 — reason : Le premier lien manquant

**Hérité :** The next part of the route needs to move the piece that fits the marked opening. Select the piece that must move first.

**Composé :** The later move of the orange piece at row 5, column 1 needs the space at row 4, column 2 but the yellow piece at row 4, column 2 occupies this space. Select the yellow piece at row 4, column 2 to prepare the next move to row 4, column 3 to free this space. The planned route has 6 remaining moves.

**Verdict :** rejected. Rejected for this exact action: the new text explains the next placement of yellow piece at row 4, column 2, but does not identify the matching-opening target or explain how this preparation belongs to its route. The inherited action explicitly retained that terminal role. Keep the inherited field orange until the actual scene.receptacle/targetIndex and planned terminal pose supply that link. The intermediate dependency itself is supported: orange piece at row 5, column 1 later occupies row 4, column 2, vacated by the selected step; routeStep=4 is a planned move index.

**Preuve exacte :** `KLOT-source-proof.json.gz`, exemple `sequence=1` ; faits indiqués dans le champ `decisiveFacts` du catalogue. Les références préalables, offsets et SHA-256 des trois enregistrements bruts sont conservés avec ce jugement.


### L1 A2 — expectation : Une attente plus discriminante

**Hérité :** Compare the returned position of each piece to retain only compatible control hypotheses.

**Composé :** Compare the returned position of the yellow piece at row 4, column 2 with row 4, column 2 and row 4, column 3. Compare the returned positions of all pieces with the projected positions to keep the compatible hypotheses.

**Verdict :** approved. Approved for this exact action: lists the actual 2 alternative positions (row 4, column 2; row 4, column 3) for yellow piece at row 4, column 2, then preserves the inherited all-piece comparison and compatible-hypothesis filter. Blocked/no-motion alternatives remain distinct from confirmed receiver identity.

**Preuve exacte :** `KLOT-source-proof.json.gz`, exemple `sequence=2` ; faits indiqués dans le champ `decisiveFacts` du catalogue. Les références préalables, offsets et SHA-256 des trois enregistrements bruts sont conservés avec ce jugement.


### L1 A2 — result : Le résultat du test perdu

**Hérité :** The return narrowed the compatible control maps from 24 to 18.

**Composé :** 2 pixels changed. The return supported the prediction after Up.

**Verdict :** rejected. Rejected for this exact action: The return narrowed the compatible control maps from 24 to 18. The composed result replaces that acquired discrimination with pixels/pattern motion plus generic prediction support. nativeCheck.matched only confirms compatibility with a surviving hypothesis, not that the intended route movement happened. The exact before/after return is retained in the acquired record and must drive the typed result.

**Preuve exacte :** `KLOT-source-proof.json.gz`, exemple `sequence=2` ; faits indiqués dans le champ `decisiveFacts` du catalogue. Les références préalables, offsets et SHA-256 des trois enregistrements bruts sont conservés avec ce jugement.


### L2 A21 — reason : Un essai prépare un déplacement différent

**Hérité :** The remaining control hypotheses predict 3 different positions after this command. Testing it can distinguish those hypotheses.

**Composé :** The next move of the orange piece at row 4, column 2 needs the rightward movement to free the space at row 4, column 2 for the later move of the yellow piece at row 3, column 1. 6 compatible hypotheses predict 3 different positions after Down. Test Down to identify the control for the next move.

**Verdict :** rejected. Rejected for this exact action: the new text explains the discriminating control test for orange piece at row 4, column 2, but does not identify the matching-opening target or explain how this preparation belongs to its route. The control-test purpose improves on the inherited wording, but the chronological opening-goal question remains unanswered. Keep the inherited field orange until the actual scene.receptacle/targetIndex and planned terminal pose supply that link. The intermediate dependency itself is supported: yellow piece at row 3, column 1 later occupies row 4, column 2, vacated by the selected step; routeStep=2 is a planned move index.

**Preuve exacte :** `KLOT-source-proof.json.gz`, exemple `sequence=21` ; faits indiqués dans le champ `decisiveFacts` du catalogue. Les références préalables, offsets et SHA-256 des trois enregistrements bruts sont conservés avec ce jugement.


### L4 A55 — expectation : La couleur contredit le plateau

**Hérité :** Look for a change in selection. The next directional test checks which piece receives the command.

**Composé :** Check whether the highlight marks the cyan piece at row 3, column 3. Check whether the directional test moves the cyan piece at row 3, column 3. The receiver remains unconfirmed if all pieces stay in place.

**Verdict :** rejected. Rejected for this exact action: palette[9]=#679DEB is visibly blue but rendered cyan; actual cyan palette[10]=#63D5D6 also exists. The check points to the right position/mask but names the wrong visible color; keep the inherited check orange pending the common color-rendering fix.

**Preuve exacte :** `KLOT-source-proof.json.gz`, exemple `sequence=55` ; faits indiqués dans le champ `decisiveFacts` du catalogue. Les références préalables, offsets et SHA-256 des trois enregistrements bruts sont conservés avec ce jugement.


### L4 A62 — result : Entrée partielle, niveau encore actif

**Hérité :** The piece still spans the board and the entrance. The level continues.

**Composé :** 264 pixels changed. The return supported the prediction after Down.

**Verdict :** rejected. Rejected for this exact action: the inherited result says the piece still spans the board and entrance and the level continues. nativeCheck.reason=observed_partial_insertion and the returned frame support that distinction. The composed pixel count plus support hides why one more Down is necessary; preserve the inherited result.

**Preuve exacte :** `KLOT-source-proof.json.gz`, exemple `sequence=62` ; faits indiqués dans le champ `decisiveFacts` du catalogue. Les références préalables, offsets et SHA-256 des trois enregistrements bruts sont conservés avec ce jugement.


### L4 A63 — expectation : Masque entier et succès officiel séparés

**Hérité :** Check whether the piece clears the opening and the game advances.

**Composé :** Check whether the complete outline of the yellow piece with 3 cells occupies the marked opening at row 6, column 2. Check whether the other pieces stay at the earlier positions. Check whether the game advances the level.

**Verdict :** approved. Approved for this exact action: identifies the yellow full 3-cell mask at row 6, column 2 and preserves the other-piece positions check. Full-mask occupation of the opening and official level advance are requested separately; no victory is inferred from one pixel or the route alone.

**Preuve exacte :** `KLOT-source-proof.json.gz`, exemple `sequence=63` ; faits indiqués dans le champ `decisiveFacts` du catalogue. Les références préalables, offsets et SHA-256 des trois enregistrements bruts sont conservés avec ce jugement.


### L4 A63 — result : Le témoin physique ne se réduit pas à la victoire

**Hérité :** The winning animation shows the whole piece at the matching opening, with the other pieces in their predicted positions. The game recorded another completed level.

**Composé :** SIC completed level 4.

**Verdict :** rejected. Rejected for this exact action: the official completed-level statement is true but drops the inherited physical witness: the entire target mask is in the opening and other pieces retain their predicted positions. The returned winning animation (frame index 3) and acquired completion record support that witness separately from the official boundary.

**Preuve exacte :** `KLOT-source-proof.json.gz`, exemple `sequence=63` ; faits indiqués dans le champ `decisiveFacts` du catalogue. Les références préalables, offsets et SHA-256 des trois enregistrements bruts sont conservés avec ce jugement.


## Cas réservés à l’intégration commune

| Défaut | Actions / canaux exacts | Source à examiner | Test proposé |
| --- | --- | --- | --- |
| Mauve rendu gris | Why A8,A9,A51,A52,A53,A54,A82,A83 ; Check A8,A9,A53,A54,A82,A83 | `src/sic/contact-discoveries.ts::colorName`, consommé par le rendu anglais | Palette avec `#A45D87`, gris neutre et violet distincts ; rendre l’identité sans confondre mauve et gris. Conserver position/forme en secours et comparer aux pixels. |
| Bleu rendu cyan | Why A53,A54,A55,A56,A57,A66,A67,A68,A69 ; Check A55,A56,A57,A68,A69 | Même fonction, distance RGB aux ancres | Rendre séparément `#679DEB` et `#63D5D6` lorsqu’ils coexistent. Inclure le carré bleu et le petit cyan du L5, sans dépendre d’un identifiant de jeu. |
| Sélection réduite à un total de pixels | Observed des 34 sélections | `resolution-reasoning.ts::observedBoardClause` et données de retour du producteur | Deux zones de sélection avec total identique mais positions différentes : localiser la zone utile, garder l’incertitude de réception après un clic seul. |
| Réduction de cartes effacée | Observed A2,A3,A4,A6,A7,A16,A21,A23,A32,A33,A34,A36 | Faits acquis dans `move-masked-pieces.ts`, projection commune `projectResolutionReasoning` | Essai bloqué 24→18 puis mobile 2→1 : raconter le nombre éliminé/restant et l’apprentissage, en distinguant effet du test et mouvement prévu. |
| Masque entier réduit à un motif ou compteur | Observed des déplacements réguliers | Retour propre à `move-masked-pieces.ts`, projection commune | Une translation partielle avec le même déplacement de pixels ne doit pas devenir un masque entier conforme. Vérifier masque et autres pièces séparément. |
| Entrée partielle et témoin de fin effacés | Observed A62,A80,A99 puis A14,A30,A47,A63,A81,A100 | `observed_partial_insertion`, `reviewEvidence` / témoin de fin du producteur ; `observedBoardClause` renvoie le seul succès officiel | Enchaîner masque encore partagé plateau/entrée, animation avec masque entier, puis limite officielle. Contre-exemple : succès officiel sans image compatible ne doit pas inventer la présence physique de la pièce. |

Les corrections du but final et de la relation de vacance appartiennent au producteur KLOT. Les cas de couleur et de projection du résultat sont transmis avec leurs témoins à l’intégration commune. Aucun correctif du rendu ou du producteur commun n’a été appliqué par cette revue.

## Validation des preuves

- 74 dépendances : la case est réellement dans le masque avant, libérée par ce mouvement, utilisée ensuite par une autre pièce et non reprise entre-temps par la pièce qui vient de la libérer.
- 20 continuations : le départ provient de la pose du mouvement précédent dans la même route.
- 100 cibles/routes : le masque terminal correspond à l’ouverture ; les faits sont capturés avant la commande et se recomposent exactement dans l’extraction native.
- 12 sondes : le nombre de variantes correspond aux modèles retenus ; les positions alternatives sont celles du test exécuté.
- 300 enregistrements bruts (décision détaillée, ticket exécuté, acquis) : les octets à l’offset indiqué correspondent à leur SHA-256.
- Images avant/retour et 42 images terminales conservées dans `visuals/` : elles révèlent les erreurs de couleur, les détours de sondes et les insertions partielles.

Ces contrôles attestent la provenance et la géométrie. Ils ne convertissent pas à eux seuls un champ en explication approuvée.

## Note limitée à cette lecture

**3,1/5** pour le candidat dynamique de ce SHA sur les 100 actions effectivement lues : clarté 2,5 ; fidélité 3,0 ; enchaînement 2,0 ; preuves 3,0 ; couverture décisive candidate 5,0. Les motivations et ancrages sont détaillés dans `KLOT-rating.json`.

La couverture candidate vaut 20/20 pour la sélection mécanique de variantes/frontières et 39/39 après 19 ajouts chronologiques (couleurs, détours d’essais, entrées partielles). Elle mesure la présence des trois candidats avec faits et références préalables. Elle ne signifie pas que ces 39 moments sont approuvés : aucun de leurs triplets ne l’est. La note ne prend aucun point de qualité au texte hérité conservé en orange.

## Matrice des 100 actions

B = jugement favorable pour le champ exact ; O = conserver l’hérité orange. BUT = but terminal manquant ; COL = couleur erronée ; SEL = région de sélection perdue ; APP = apprentissage des contrôles perdu ; MAS = masque entier non raconté ; PAR = insertion partielle perdue ; FIN = témoin physique de fin perdu. Le JSON contient le détail, les deux textes, leurs empreintes et les références de preuve pour chacun des 300 champs.

| Niveau | Action | Why | Check | Observed | Motifs des refus |
| ---: | ---: | :---: | :---: | :---: | --- |

| 1 | 1 | O | B | O | BUT, SEL |
| 1 | 2 | O | B | O | BUT, APP |
| 1 | 3 | O | B | O | BUT, APP |
| 1 | 4 | O | B | O | BUT, APP |
| 1 | 5 | O | B | O | BUT, MAS |
| 1 | 6 | O | B | O | BUT, APP |
| 1 | 7 | O | B | O | BUT, APP |
| 1 | 8 | O | O | O | BUT, COL, SEL |
| 1 | 9 | O | O | O | BUT, COL, MAS |
| 1 | 10 | O | B | O | BUT, SEL |
| 1 | 11 | O | B | O | BUT, MAS |
| 1 | 12 | B | B | O | SEL |
| 1 | 13 | B | B | O | MAS |
| 1 | 14 | B | B | O | FIN |
| 2 | 15 | O | B | O | BUT, SEL |
| 2 | 16 | O | B | O | BUT, APP |
| 2 | 17 | O | B | O | BUT, SEL |
| 2 | 18 | O | B | O | BUT, MAS |
| 2 | 19 | O | B | O | BUT, SEL |
| 2 | 20 | O | B | O | BUT, MAS |
| 2 | 21 | O | B | O | BUT, APP |
| 2 | 22 | O | B | O | BUT, MAS |
| 2 | 23 | O | B | O | BUT, APP |
| 2 | 24 | O | B | O | BUT, MAS |
| 2 | 25 | O | B | O | BUT, MAS |
| 2 | 26 | B | B | O | SEL |
| 2 | 27 | B | B | O | MAS |
| 2 | 28 | B | B | O | MAS |
| 2 | 29 | B | B | O | MAS |
| 2 | 30 | B | B | O | FIN |
| 3 | 31 | O | B | O | BUT, SEL |
| 3 | 32 | O | B | O | BUT, APP |
| 3 | 33 | O | B | O | BUT, APP |
| 3 | 34 | O | B | O | BUT, APP |
| 3 | 35 | O | B | O | BUT, SEL |
| 3 | 36 | O | B | O | BUT, APP |
| 3 | 37 | O | B | O | BUT, MAS |
| 3 | 38 | O | B | O | BUT, SEL |
| 3 | 39 | O | B | O | BUT, MAS |
| 3 | 40 | O | B | O | BUT, SEL |
| 3 | 41 | O | B | O | BUT, MAS |
| 3 | 42 | O | B | O | BUT, MAS |
| 3 | 43 | O | B | O | BUT, SEL |
| 3 | 44 | O | B | O | BUT, MAS |
| 3 | 45 | B | B | O | SEL |
| 3 | 46 | B | B | O | MAS |
| 3 | 47 | B | B | O | FIN |
| 4 | 48 | O | B | O | BUT, SEL |
| 4 | 49 | O | B | O | BUT, MAS |
| 4 | 50 | O | B | O | BUT, MAS |
| 4 | 51 | O | B | O | BUT, COL, SEL |
| 4 | 52 | O | B | O | BUT, COL, MAS |
| 4 | 53 | O | O | O | BUT, COL, SEL |
| 4 | 54 | O | O | O | BUT, COL, MAS |
| 4 | 55 | O | O | O | BUT, COL, SEL |
| 4 | 56 | O | O | O | BUT, COL, MAS |
| 4 | 57 | O | O | O | BUT, COL, MAS |
| 4 | 58 | O | B | O | BUT, SEL |
| 4 | 59 | O | B | O | BUT, MAS |
| 4 | 60 | B | B | O | SEL |
| 4 | 61 | B | B | O | MAS |
| 4 | 62 | B | B | O | PAR |
| 4 | 63 | B | B | O | FIN |
| 5 | 64 | O | B | O | BUT, SEL |
| 5 | 65 | O | B | O | BUT, MAS |
| 5 | 66 | O | B | O | BUT, COL, SEL |
| 5 | 67 | O | B | O | BUT, COL, MAS |
| 5 | 68 | O | O | O | BUT, COL, SEL |
| 5 | 69 | O | O | O | BUT, COL, MAS |
| 5 | 70 | O | B | O | BUT, SEL |
| 5 | 71 | O | B | O | BUT, MAS |
| 5 | 72 | O | B | O | BUT, SEL |
| 5 | 73 | O | B | O | BUT, MAS |
| 5 | 74 | O | B | O | BUT, SEL |
| 5 | 75 | O | B | O | BUT, MAS |
| 5 | 76 | O | B | O | BUT, MAS |
| 5 | 77 | B | B | O | SEL |
| 5 | 78 | B | B | O | MAS |
| 5 | 79 | B | B | O | MAS |
| 5 | 80 | B | B | O | PAR |
| 5 | 81 | B | B | O | FIN |
| 6 | 82 | O | O | O | BUT, COL, SEL |
| 6 | 83 | O | O | O | BUT, COL, MAS |
| 6 | 84 | O | B | O | BUT, SEL |
| 6 | 85 | O | B | O | BUT, MAS |
| 6 | 86 | O | B | O | BUT, SEL |
| 6 | 87 | O | B | O | BUT, MAS |
| 6 | 88 | O | B | O | BUT, SEL |
| 6 | 89 | O | B | O | BUT, MAS |
| 6 | 90 | O | B | O | BUT, MAS |
| 6 | 91 | O | B | O | BUT, MAS |
| 6 | 92 | O | B | O | BUT, SEL |
| 6 | 93 | O | B | O | BUT, MAS |
| 6 | 94 | O | B | O | BUT, MAS |
| 6 | 95 | O | B | O | BUT, SEL |
| 6 | 96 | O | B | O | BUT, MAS |
| 6 | 97 | B | B | O | SEL |
| 6 | 98 | B | B | O | MAS |
| 6 | 99 | B | B | O | PAR |
| 6 | 100 | B | B | O | FIN |

## Reprise exacte

1. Conserver ce catalogue historique sur `475de557a0086129a9bf0c3bd9283dd24c66c830` sans réécrire ses verdicts pour la correction suivante.
2. Rejouer KLOT depuis L1 sur le prochain SHA figé qui rattache chaque préparation au masque cible et à l’ouverture, puis relire les 100 Why réellement produits dans l’ordre. Comparer aussi les 200 autres champs à leurs nouvelles preuves et empreintes avant tout jugement ; aucune propagation par nom de critère.
3. Laisser orange les phrases de couleur et les Observed ci-dessus tant que leur correction commune n’a pas son test et sa preuve native. Les champs exacts approuvés restent liés au catalogue correspondant.
4. Dans Playground, ouvrir KLOT L1 A1 (Why), L1 A2 (Check puis Observed), L2 A21→A24 (essais et reprises), L4 A55 (Check/identité bleue), L4 A62→A63 (Observed partiel puis complet), L6 A91 (continuation et vacance), L6 A99→A100 (fin). Ces numéros sont ceux des actions de session depuis L1, pas des indices internes de route.
5. Après les trois priorités, la première petite série restante est CD82 / DC22 / ETAG ; reprendre son inventaire F avant un nouveau rejeu.

## Fichiers de l’étape

- `KLOT-field-review.json` : 300 jugements exacts et indépendants par canal.
- `KLOT-rating.json` : note du seul périmètre relu et dénominateurs.
- `KLOT-review-evidence-checks.json` : contrôles géométriques, références et empreintes brutes, comparaison aux deux échantillons F.
- `KLOT-source-proof.json.gz`, `KLOT-receipt.json`, `KLOT-route-comparison.json` : corpus et parcours natifs figés.
- `visuals/KLOT-L1-before-after.png` à `visuals/KLOT-L6-before-after.png` ; `visuals/KLOT-winning-frames.png` : pixels publics utilisés pour la revue.

