# SERI — revue native 57a94cee

Source `57a94cee059e66d9b3ff5651528bef8e57ebbb93`, run [48478834894](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48478834894). Le run global a échoué pour CN04 ; **SERI a fini ses 6 niveaux / 54 actions**, avec traces, effets, préfixes et budgets identiques à F. Le succès de SERI ne masque pas l’échec CN04, corrigé et rejoué séparément ensuite.

**54 actions / 162 champs relus dans l’ordre. Note : 3.4/5 sur ce périmètre.** Les 54 héritages et publics avant correspondent à F, les 54 Observed sont identiques. Les 21 Why et 21 Check modifiés ont été relus avec leurs lois ; les autres champs sont aussi repris dans l’ordre, sans promotion automatique.

| Champ | Éligible au blanc | Héritage orange |
|---|---:|---:|
| Why | 7 | 47 |
| Check | 49 | 5 |
| Observed | 12 | 42 |

Le registre commun reste inchangé. Les douze Observed éligibles ont chacun une frame unique inchangée et les sept mêmes commandes sur le nouveau reçu. Le viewer livré n’a pas été inspecté. Les images natives A18/A29 ont été examinées ; les anciennes inspections F restent historiques.

## Ce qui s’améliore

- A1 conserve désormais le cycle de couleur de deux cartes et la vraie carte témoin. A4 conserve le sens horaire.
- A11 sépare le contour de période trois et le remplissage de période deux. A12 donne largeur et hauteur attendues, trois pixels chacune, sans choisir arbitrairement un signe parmi les lois bornées compatibles.
- A18 garde les couches distinctes ; le gris utilise une carte de phase différente des couches rouge/bleue/jaune.
- A20 donne cinq pièces bleues et une jaune, à partir des deux comptages opposés réellement retenus.
- A29 explique la rotation du contour et le cycle du remplissage, sans attribuer après coup un nouvel apprentissage au sondage A28.

## Ce qui reste orange

Les dix Why qui perdaient le rang de leur carte témoin ont retrouvé une position exacte, mais le rang visible reste plus facile à utiliser pour une personne nouvelle. A18 doit encore dire carte2 pour le gris et carte1 pour les autres couches. Les sous-suites A13/A14/A19 et les rotations locales A15 demandent des faits plus précis. Les 33 sondages communs gardent leur classement mais perdent la question qui motive le test.

À A21/A23, les deux textes ne suivent pas le même contour : l’un blanc sélectionné, l’autre gris foncé mesuré. Cela ne prouve pas une inversion de coordonnées. À A54, la victoire ne permet pas d’inventer que SIC connaissait la règle gagnante. Les Observed transitoires et distants restent orange quand un détail utile disparaît.

## Avant / après avec preuves

### L1 A1

Hérité : The color repeats every 2 cards. At the gap it should match card 4. The shape stays the same across the visible cards. Only one of the 3 available cards fits at position 6.

Composé : The color repeats every 2 cards. The color of the missing card at pixel (58, 6) should match the color of the reference card at pixel (38, 6). The shape stays unchanged among the visible cards. 1 of 3 cards fits the measured pattern at pixel (58, 6).

Check : Check that the missing space at pixel (58, 6) shows the selected card at pixel (42, 55). Check that the other cards stay unchanged.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:a3d9e5b6d56eb9f7`, `candidate.jsonl.audit.jsonl` offset 37509413, SHA256 `79313351d67cbd53e7e4ff6fad41a54d35cce67edf435f24c19a918f25e510bf`. Verdict Why : keep_legacy_orange.

### L1 A4

Hérité : The color stays the same across the visible cards. The shape turns a quarter turn clockwise from card to card. Only one of the 3 available cards fits at position 6.

Composé : The color stays unchanged among the visible cards. The shape rotates 1 quarter turn between the adjacent cards. The rotation of the shape has the clockwise direction. 1 of 3 cards fits the measured pattern at pixel (58, 39).

Check : Check that the missing space at pixel (58, 39) shows the selected card at pixel (42, 55). Check that the other cards stay unchanged.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:4:frame:f3f29b2ff30c2635`, `candidate.jsonl.audit.jsonl` offset 37839312, SHA256 `61ddfa1771f152b5d32cbc39dba05716d61dfa919d9b3bd5547e7e4745a9296d`. Verdict Why : eligible_white.

### L3 A11

Hérité : The color stays the same across the visible cards. The shape follows both the outer shape pattern and the pattern of filled interiors. Only one of the 4 available cards fits at position 6.

Composé : The color stays unchanged among the visible cards. The outline of the shape repeats every 3 cards. The outline of the shape of the missing card at pixel (58, 28) should match the outline of the shape of the reference card at pixel (28, 28). The fill of the shape repeats every 2 cards. The fill of the shape of the missing card at pixel (58, 28) should match the fill of the shape of the reference card at pixel (38, 28). 1 of 4 cards fits the measured pattern at pixel (58, 28).

Check : Check that the missing space at pixel (58, 28) shows the selected card at pixel (37, 55). Check that the other cards stay unchanged.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:11:frame:db78c88360c91c5b`, `candidate.jsonl.audit.jsonl` offset 39142508, SHA256 `bc2abcab7bad2d0a26c605bff2d5584441ebbf21cff5d6226e8a871d5e588dc1`. Verdict Why : eligible_white.

### L3 A12

Hérité : The color stays the same across the visible cards. The shape keeps the same center, with width and height following the visible pattern. Only one of the 4 available cards fits at position 6.

Composé : The color stays unchanged among the visible cards. The shape preserves the center. The width of the shape stays between 1 pixel and 5 pixels. The change of the width of the shape reverses at the lower limit and the upper limit. The width of the shape of the missing card at pixel (58, 39) should be 3 pixels. The height of the shape stays between 1 pixel and 5 pixels. The change of the height of the shape reverses at the lower limit and the upper limit. The height of the shape of the missing card at pixel (58, 39) should be 3 pixels. 1 of 4 cards fits the measured pattern at pixel (58, 39).

Check : Check that the missing space at pixel (58, 39) shows the selected card at pixel (17, 55). Check that the other cards stay unchanged.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:12:frame:09c0c7a9bdac74c1`, `candidate.jsonl.audit.jsonl` offset 39325372, SHA256 `873037c9fca8728b2461922a61a5465028705b3263e6d2c3d6e3b68703d953f2`. Verdict Why : eligible_white.

### L5 A18

Hérité : The gray shape repeats every 2 cards. At the gap it should match card 2. The red shape repeats every 3 cards. At the gap it should match card 1. The blue shape repeats every 3 cards. At the gap it should match card 1. The yellow shape repeats every 3 cards. At the gap it should match card 1. Only one of the 6 available cards fits at position 4.

Composé : The gray shape repeats every 2 cards. The gray shape of the missing card at pixel (38, 17) should match the gray shape of the reference card at pixel (18, 17). The red shape repeats every 3 cards. The red shape of the missing card at pixel (38, 17) should match the red shape of the reference card at pixel (8, 17). The blue shape repeats every 3 cards. The blue shape of the missing card at pixel (38, 17) should match the blue shape of the reference card at pixel (8, 17). The yellow shape repeats every 3 cards. The yellow shape of the missing card at pixel (38, 17) should match the yellow shape of the reference card at pixel (8, 17). 1 of 6 cards fits the measured pattern at pixel (38, 17).

Check : Check that the missing space at pixel (38, 17) shows the selected card at pixel (7, 55). Check that the other cards stay unchanged.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:18:frame:bd8a3d415908abac`, `candidate.jsonl.audit.jsonl` offset 40767889, SHA256 `ac7b6252935ae7b7d271dfe4c8bbf56ada2ce9f3d7c273c14b5d5a7f2ff75eb5`. Verdict Why : keep_legacy_orange.

### L5 A20

Hérité : The dark gray shape stays the same across the visible cards. The blue shape follows the measured count of identical pieces and their observed spacing. The yellow shape follows the measured count of identical pieces and their observed spacing. Only one of the 6 available cards fits at position 6.

Composé : The dark gray shape stays unchanged among the visible cards. The measured rule increases the count of the identical pieces of the blue shape by 1 piece. The count of the identical pieces of the blue shape of the missing card at pixel (58, 39) should be 5 pieces. The blue shape preserves the measured spacing. The measured rule reduces the count of the identical pieces of the yellow shape by 1 piece. The count of the identical pieces of the yellow shape of the missing card at pixel (58, 39) should be 1 piece. The yellow shape preserves the measured spacing. 1 of 6 cards fits the measured pattern at pixel (58, 39).

Check : Check that the missing space at pixel (58, 39) shows the selected card at pixel (27, 55). Check that the other cards stay unchanged.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:20:frame:004e59b42c6c5bb5`, `candidate.jsonl.audit.jsonl` offset 41230367, SHA256 `0b415a66255106ad1170b8100cf9b7de527ea02d210a1a34e7b8a7d7ae33e7ef`. Verdict Why : eligible_white.

### L6 A29

Hérité : The color repeats every 3 cards. At the gap it should match card 1. The shape follows both the outer shape pattern and the pattern of filled interiors. Only one of the 6 available cards fits at position 4.

Composé : The color repeats every 3 cards. The color of the missing card at pixel (38, 28) should match the color of the reference card at pixel (8, 28). The outline of the shape rotates 1 quarter turn between the adjacent cards. The rotation of the outline of the shape has the clockwise direction. The fill of the shape repeats every 2 cards. The fill of the shape of the missing card at pixel (38, 28) should match the fill of the shape of the reference card at pixel (18, 28). 1 of 6 cards fits the measured pattern at pixel (38, 28).

Check : Check that the missing space at pixel (38, 28) shows the selected card at pixel (37, 55). Check that the other cards stay unchanged.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:29:frame:c9830ad448978613`, `candidate.jsonl.audit.jsonl` offset 43535183, SHA256 `eb997f83593ba4a43e78c447a60c2f426ad698b2291b1059c595c091dad02e65`. Verdict Why : keep_legacy_orange.

## Actions Playground après intégration

Repartir du niveau1 en mode SIC, puis ouvrir L1 A1→A4 ; L3 A11→A12 (locales3→4) ; L5 A18/A20 (locales2/4) ; L6 A21→A30 (locales1→10), puis A36/A41/A50/A54 (locales16/21/30/34). Les preuves exactes et tests proposés sont dans le JSON.gz. La prochaine action est l’intégration commune des rangs, rôles et Observed avant la validation du viewer et du blanc.
