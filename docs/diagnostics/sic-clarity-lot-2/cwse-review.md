# CWSE — revue complète de b2094b93

Source `b2094b937aa7d163b4b596fdf704271511840e4f`, run `48477801292`, artefact `16369423354`. Six niveaux, 195 actions ; trace complète et préfixes identiques à F. Les 585 champs sont relus dans l’ordre. Les 585 textes hérités ont été comparés à F et sont identiques. Vingt couples de tableaux de preuve sont inspectés : A3, A8, A11, A13, A39–42, A49, A58, A64, A73, A80, A93, A113, A116, A132, A157, A184, A195. Il ne s’agit pas d’un contrôle dans un navigateur.

**Note native : 3,4/5.** Clarté 2,5 ; fidélité 3 ; continuité 3 ; preuves 3,5 ; couverture 4,9 (67/68 moments, dont 67 mécaniques). Les observations composées perdent les faits du retour et les raisons restent parfois trop longues. Propositions favorables : Why **101/195**, Check **118/195**, Observed **0/195**. Le fichier [cwse-field-review-b2094b93.json.gz](cwse-field-review-b2094b93.json.gz) conserve chaque comparaison, la référence antérieure, les faits, les empreintes et le motif séparé des trois verdicts. Le registre partagé reste inchangé.

## Ce que la lecture chronologique apporte

À A39–42, une pièce devient conforme, quitte le récepteur, y revient verte puis devient violette. Les faits retenus permettent de montrer cette préparation et la recoloration suivante ; le nombre de récepteurs remplis ne doit pas être traité comme une progression toujours croissante. À A64, le récepteur perdu et le délai de deux commandes sont nommés. Les prévisions restent distinctes du retour précédent qui justifie de poursuivre.

À A58, A73 et A132, le suffixe réussit aussi sans la commande actuelle. Le nouveau texte expose fidèlement cette limite. Il n’explique toujours pas pourquoi conserver le geste ; ces Why restent orange. A73 est niveau4/action24 ; A132 niveau6/action16. Le correctif ne change ni la recherche ni le trajet.

## Comparaisons sur les mêmes actions

### A8 — L2, action locale 4, Why

Hérité : « The piece must travel 2 squares right to reach the receiver at row 4, column 7. Turn the beam right to test whether it moves and recolors the piece along that path. »

Composé sur b209 : « The receiver at row 4, column 7 requires the displacement of 2 cells. The selected orientation ranks first by the alignment of the piece at row 4, column 5. Check whether the beam changes the position of the piece at row 4, column 5. The green receiver at row 4, column 7 requires the green piece. The purple piece at row 4, column 5 has the different color. The route of the receivers requires the next position at row 4, column 3. »

Preuve antérieure : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:2:revision:8:frame:7e73d3bf8bcf3680`. Faits SHA256 `24aedb35d1d0e4bc0f512878d4335cf16af6090dae9140323ab67d102b99862e`. Verdict : `keep_orange`.

### A11 — L3, action locale 2, Check

Hérité : « The cursor should reach row 5, column 4. The model projects pieces reaching row 3, column 5 and row 5, column 5. The model expects 0 of the 4 receivers to match. »

Composé sur b209 : « Check whether the cursor at row 5, column 3 reaches row 5, column 4. Check whether the beam has the upward orientation. Check whether the cyan piece at row 3, column 4 reaches row 3, column 5. Check whether the cyan piece at row 5, column 4 reaches row 5, column 5. Check whether 0 of 4 receivers contain the matching pieces. »

Preuve antérieure : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:11:frame:15ea946abe87d2ca`. Faits SHA256 `5a00c5399ee2aa296812781d9b520be5dc6407d6b265721eb0e78501f2e42803`. Verdict : `admissible_after_common_integration`.

### A64 — L4, action locale 15, Why

Hérité : « The last return matched the projection, so SIC keeps this route. This step gives up the match at row 9, column 5. The forecast route restores a piece of the required color to every receiver by its end. The next projected match is at row 9, column 5 in 2 more commands. »

Composé sur b209 : « 5 of 6 receivers contain the matching pieces. Action 63 confirmed the projected arrangement so SIC keeps the selected route. The projected step would remove the match at row 9, column 5 temporarily. The retained route should restore all 6 matches. The retained route should produce a match at row 9, column 5 after 2 additional commands. The cursor at row 9, column 6 should reach row 9, column 7. The purple piece at row 10, column 6 should reach row 10, column 7. The purple piece at row 9, column 5 should reach row 9, column 6. The remaining route would not fill all 6 receivers without Right. »

Preuve antérieure : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:64:frame:292bae739499e3c4`. Faits SHA256 `d5d67af1ad2bad38c6c292de28421760dc9c5efbbe371f2951197aef19595e2b`. Verdict : `keep_orange`.

### A73 — L4, action locale 24, Why

Hérité : « The last return matched the projection, so SIC keeps this route. Turn the beam up and right. The next projected match is at row 9, column 10 in 7 more commands. »

Composé sur b209 : « 5 of 6 receivers contain the matching pieces. Action 72 confirmed the projected arrangement so SIC keeps the selected route. The retained route should produce a match at row 9, column 10 after 7 additional commands. The beam should point toward row 7, column 8. The remaining route can fill all 6 receivers without Click at pixel (60, 52). »

Preuve antérieure : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:73:frame:89208a00416e88a7`. Faits SHA256 `c7a6b02d0341751cc6b89136f7da3288381332b05a11d8757ff622f3cdf01659`. Verdict : `keep_orange`.

### A195 — L6, action locale 79, Check

Hérité : « The cursor should stay in place. The beam should point right. The model projects a change of color at row 4, column 14. The model expects 8 of the 8 receivers to match. »

Composé sur b209 : « Check whether the cursor at row 5, column 9 stays in place. Check whether the beam has the rightward orientation. Check whether the purple piece at row 4, column 14 becomes green. Check whether the purple piece at row 4, column 14 stays in place. Check whether all 8 receivers contain the matching pieces. Check whether the game completes this level. »

Preuve antérieure : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:195:frame:23a39a9059a6b939`. Faits SHA256 `1158e90dd012523ca8bea95cba151c010eea3d106f6629a1ec6fdbcae21cabd8`. Verdict : `admissible_after_common_integration`.

### A195 — L6, action locale 79, Observed

Hérité : « The winning animation shows all 8 receivers holding pieces of the required colors in the same frame. The game recorded another completed level. »

Composé sur b209 : « SIC completed level 6. »

Preuve antérieure : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:195:frame:23a39a9059a6b939`. Faits SHA256 `1158e90dd012523ca8bea95cba151c010eea3d106f6629a1ec6fdbcae21cabd8`. Verdict : `keep_orange`.

## Correction propre suivante, encore sans crédit natif

La revue relève trois défauts dans `choice-reception-clarity.ts` :

- A8 : le curseur reste immobile, mais Why lui attribue une « next position » nécessaire au trajet. La phrase est maintenant réservée à un déplacement réel du curseur ; le Check du déplacement de la pièce reste présent.
- Les pertes temporaires n’autorisent pas « restore all 8 matches » lorsque seulement deux récepteurs étaient remplis. La phrase composée dit que le trajet doit **remplir les huit récepteurs**. Le récepteur perdu et le prochain délai restent nommés.
- Un nouveau match répétait trois fois les coordonnées du même récepteur. Le composeur le nomme une fois et attend la pièce correspondante ; il emploie aussi le singulier lorsque le compteur vaut un.

Onze tests ciblés passent. Le typage local a été arrêté par la limite de mémoire (exit137), sans diagnostic TypeScript ; le typage complet du prochain run CI est le contrôle requis. Aucun résultat du prochain rejeu ni gain de note n’est présumé.

## Cas pour l’intégration commune

1. A9 : Check de vérification de sélection absent ; conserver le test « la pièce choisie bouge, l’ancienne reste ». Contrôler une sélection réelle et un clic sans changement de sélection.
2. A10 : le Check/Observed de prévisualisation perd les pièces préservées. Tester mouvement ciblé et déplacement collatéral séparément.
3. A73 et les autres orientations diagonales : une cellule voisine remplace « up and right ». Proposer une orientation composée avec les deux axes, puis tester les quatre diagonales et la conversion des coordonnées.
4. Observed : produire les positions/couleurs réellement mesurées, l’orientation, le compteur de correspondances et la preuve de fin dans la même trame ; un nombre de pixels ou la victoire seule ne reprend pas ces faits.
5. A11 : les deux délais 14 commandes supplémentaires / 15 commandes en comptant la commande courante sont exacts mais trop faciles à confondre. Le test doit garder une seule échelle temporelle dans le résumé visible, sans transformer la comparaison du premier geste à suffixe fixe en preuve d’optimalité globale.

Prochaine action : rejouer CWSE depuis le niveau1 avec le correctif propre, comparer le delta à b209 et conserver les champs inchangés. Dans Playground, ouvrir au minimum A8 (L2/a4), A39–42 (L3/a30–33), A64 (L4/a15), A73 (L4/a24), A132 (L6/a16) et A195 (L6/a79).
