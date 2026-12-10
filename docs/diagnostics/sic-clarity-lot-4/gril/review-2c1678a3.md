# GRIL — clôture du producteur propre au lot 4

Source vérifiée `2c1678a3163b142d6ca0745f90e015c555adef61`, run `48470656875`. **Rejeu depuis le niveau 1 :6/6 niveaux, 74 actions, mêmes trace, effets, six préfixes et budgets que F.** Typecheck, tests ciblés et rejeu réussis. Le ZIP a le SHA-256 `92c781008a3c5cc29d67bd9a226841a09f2d0603928e23d9bc81f7f712c5e53d`.

## Résultat

**222 décisions séparées : Why 31 passent / 42 orange / 1 ouvert ; Check 48 passent / 26 orange ; Observed 74 orange.** Aucune admission automatique dans le registre commun. Le JSON garde les 222 comparaisons exactes et leurs preuves.

La note réévaluée est **3,3/5** sur ce SHA, avec axes 3 ; 3,5 ; 2,5 ; 2,5 ; 5. Les notes F 2,1/5, 6148 = 3,0/5 et 822 = 3,3/5 restent historiques et distinctes. La correction du premier déplacement précise deux Check sans franchir un autre demi-point sur un axe ; les limites communes dominent encore la qualité globale.

## Delta vérifié

Seuls les Check A57/A60/A63/A64 changent. Les 74 Why, 74 Observed et 70 autres Check sont identiques à 822. Le texte hérité, les faits, références, commandes, contrôles natifs, palettes et toutes les frames avant/retour sont également identiques sur les 74 actions. Les 218 jugements inchangés et les 29 transitions déjà vues sont donc réutilisés avec preuve d’identité ; il ne s’agit pas d’une nouvelle inspection visuelle intégrale.

### L6 A57 — Check

Hérité : «Check the first shift. The proposed view needs further shifts.»

Composé 822 : «Check whether the cyan shape at pixel (30, 18) moves 2 pixels toward the leftmost edge of the field while the other shapes stay in place. Check whether the cyan cards stay unchanged. Compare the exposed pixels against the remaining arrangements.»

Composé final : «Check whether the cyan shape at pixel (30, 18) moves 2 pixels toward the leftmost edge of the field while the other shapes stay in place. Check whether the cyan cards stay unchanged. The projected view requires 2 shifts. This command tests 1 shift. Compare the exposed pixels against the remaining arrangements.»

Verdict : **pass**. Le Check nomme la bonne forme et son ancre visible, le pas immédiat de 2 pixels et les formes/cartes fixes. Il rétablit seul, sans demander de lire Why, la distinction entre la vue nécessitant 2 déplacements et la commande qui teste 1 déplacement. Le détail utile de l’hérité est conservé, précisé et lié à projection.shifts/strideBasis.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:57:frame:9c28b8a13342849b` ; `projection.shifts=2` ; offset `18912850`, bytes `461744`, SHA-256 `b2b6d28b306bde62e2f40870d54b23bbfeabdc0972d7d1351338374f8bd5246e`.

### L6 A60 — Check

Hérité : «Check the first shift. The proposed view needs further shifts.»

Composé 822 : «Check whether the yellow shape at pixel (38, 13) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the yellow cards stay unchanged. Compare the exposed pixels against the remaining arrangements.»

Composé final : «Check whether the yellow shape at pixel (38, 13) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the yellow cards stay unchanged. The projected view requires 2 shifts. This command tests 1 shift. Compare the exposed pixels against the remaining arrangements.»

Verdict : **pass**. Le Check nomme la bonne forme et son ancre visible, le pas immédiat de 2 pixels et les formes/cartes fixes. Il rétablit seul, sans demander de lire Why, la distinction entre la vue nécessitant 2 déplacements et la commande qui teste 1 déplacement. Le détail utile de l’hérité est conservé, précisé et lié à projection.shifts/strideBasis.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:60:frame:9349fb2ce30c8a66` ; `projection.shifts=2` ; offset `20268957`, bytes `443078`, SHA-256 `761cfab6af5b1b0244fdb0bb6b102f3fd07a5702d8a9548774fb3323c4a41fbf`.

### L6 A63 — Check

Hérité : «Check the first shift. The proposed view needs further shifts.»

Composé 822 : «Check whether the cyan shape at pixel (18, 25) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the cyan cards stay unchanged. Compare the exposed pixels against the remaining arrangements.»

Composé final : «Check whether the cyan shape at pixel (18, 25) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the cyan cards stay unchanged. The projected view requires 3 shifts. This command tests 1 shift. Compare the exposed pixels against the remaining arrangements.»

Verdict : **retain_legacy**. Le Check rétablit le nombre de déplacements projetés et le pas immédiat ; S7 est corrigé. Le nom cyan désigne encore la forme réellement bleue (palette 9), donc C2 empêche la validation de ce champ malgré son ancre correcte.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:63:frame:dfe0159db0b34bfd` ; `projection.shifts=3` ; offset `21590286`, bytes `442756`, SHA-256 `a3d4909770723028af51905dc9120ccbd3fbcb0949adeafe475e1f91f2eb451b`.

### L6 A64 — Check

Hérité : «Check the first shift. The proposed view needs further shifts.»

Composé 822 : «Check whether the cyan shape at pixel (23, 30) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the cyan cards stay unchanged. Compare the exposed pixels against the remaining arrangements.»

Composé final : «Check whether the cyan shape at pixel (23, 30) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the cyan cards stay unchanged. The projected view requires 2 shifts. This command tests 1 shift. Compare the exposed pixels against the remaining arrangements.»

Verdict : **retain_legacy**. Le Check rétablit le nombre de déplacements projetés et le pas immédiat ; S7 est corrigé. Le nom cyan désigne encore la forme réellement bleue (palette 9), donc C2 empêche la validation de ce champ malgré son ancre correcte.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:64:frame:a21b71a790d8e304` ; `projection.shifts=2` ; offset `22033042`, bytes `443346`, SHA-256 `954117cda69ce27574c64d17563d4c11db673b0a2ef59c948962b09bc18dca9c`.

## Reste pour l’intégration commune

- **C1, ordinals :** «card 3 from the left» est plus immédiat que «2 cards precede». Les cartes internes restent orange.
- **C2, palette :** `colorName` appelle cyan les palettes 9 et 10. A56 finit par demander d’ouvrir des cartes cyan alors que des cartes cyan sont dites déjà visibles ; A63/A64 restent orange malgré leur horizon désormais correct.
- **C3, A40–42 :** le mouvement observé est celui du contour blanc de sélection du bandeau supérieur. Les cartes du bas changent de couleur. `preview.peers=[]` ; aucun pair fixe capturé. Le producteur préparé commun doit donner ce rôle mesuré sans réinventer le motif du choix.
- **C4, Observed :** les 74 résultats composés n’expliquent pas quelle carte/arrangement a été éliminé, quel catalogue s’est ouvert, ni comment la soumission est marquée. Les faits `sic.catalogue-return.v1` sont déjà capturés.
- **P1, preuve ancienne :** A72/A74 disposent des options courantes mais la fenêtre de références récentes ne mène pas directement à la vue décisive ancienne.

## Prochaine action exacte

Remise commune : ouvrir GRIL L6 A40–43 pour identifier le contour de sélection, A56–58 et A62–65 pour séparer bleu/cyan, puis L5 A39 et L6 A68/A70/A74 pour l’ordinal des cartes. Relier Observed aux faits sic.catalogue-return.v1 et rattacher A72/A74 aux anciennes vues d’exclusion. Aucun nouveau rejeu ni test local requis avant ces modifications communes.

Pour la livraison Playground : **GRIL L1 A1→2 ; L5 A35→39 ; L6 A40→43, A48→49, A56→58, A59→61, A62→65 et A69→74**. Les séquences sont globales au parcours natif depuis L1. Aucun merge sur main, aucune campagne complète ni publication.
