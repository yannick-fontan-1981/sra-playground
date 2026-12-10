# KLOT — relecture intégrale du but final, source0ebd49b4

## Source et résultat vérifiés

Branche `codex/sic-clarity-lot-1`, source native `0ebd49b4aefc387a5780fe588c8c496f89b006fc`, run `48468687513`, revue du 10 décembre 2026. KLOT repart de L1, termine ses six niveaux en 100 actions (14 /16 /17 /16 /18 /19), avec un worker et les plafonds d’origine. Tous les préfixes et la trace complète correspondent à F : `807f9bf3b61077499cc88a3bece0298d9b5cdd920dfbbc04f08848dbc556639c`.

Les 100 actions et leurs 300 couples composé/hérité ont été relus dans l’ordre sur cette nouvelle source. Il y a 88 Why modifiés ; les 12 Why de sonde et les 200 Check/Observed ont également été relus. Les formulations héritées sont identiques au reçu475. Les 100 images avant/retour, palettes et toutes les images retournées sont identiques aux pixels déjà inspectés dans la revue475 ; leurs nouveaux enregistrements bruts ont été vérifiés séparément. Il n’y a pas eu de seconde inspection visuelle indépendante des 100 montages : l’identité des pixels relie la nouvelle preuve à l’inspection antérieure.

| Canal | Approuvés pour le champ exact | Hérité orange |
| --- | ---: | ---: |
| Why | 85 | 15 |
| Check | 89 | 11 |
| Observed | 0 | 100 |

174 champs exacts reçoivent un jugement favorable ; aucun triplet complet n’est approuvé. Les jugements sont liés au SHA, à l’action, au canal, au texte et à sa preuve. Ils ne modifient aucun registre commun et n’admettent aucune variante future.

## Relecture chronologique

À chaque entrée de niveau, le texte relie désormais la case à libérer et son bénéficiaire immédiat à la cible et à l’ouverture terminale. Il ne faut plus attendre A12, A26, A45, A60, A77 ou A97 pour comprendre le but. La route est un plan qui peut faire entrer le masque entier ; aucune observation future ni approche géométrique immédiate n’est affirmée.

| Niveau / actions | Chaîne effectivement relue | Résultat de la relecture |
| --- | --- | --- |
| L1 A1–A14 | Jaune à déplacer pour préparer l’orange ; contrôle à apprendre ; mauve puis orange à dégager ; jaune à insérer. | A1 donne le but dès le premier geste. Les sondes A2–A7 ont ce contexte. A8/A9 restent orange pour « gray ». |
| L2 A15–A30 | Cyan à monter ; jaune qui libère l’orange ; essais Down/Left et remises en position ; approche jaune. | A15/A17/A20/A22/A24 relient chaque préparation au but. Observed A21/A23 perd encore l’apprentissage qui explique les détours. |
| L3 A31–A47 | Orange, jaune, violet, grand cyan, orange puis jaune finale. | Les dépendances ne s’arrêtent plus au bénéficiaire immédiat : le but final figure aux préparations. A42 reprend correctement la pose issue d’A41. |
| L4 A48–A63 | Orange à droite, jaune en bas, mauve à gauche, carré bleu déplacé, orange monté, insertion de la jaune en L. | Le but est restauré ; les couleurs interdisent Why A51–A57 et Check A53–A57. A62 conserve son résultat hérité d’insertion partielle. |
| L5 A64–A81 | Petit cyan, jaune, carré bleu, violet, orange, petit cyan à droite, approche jaune. | But des préparations explicite. Why A66–A69/Check A68–A69 restent orange (bleu nommé cyan). A76 reprend la pose issue d’A75. |
| L6 A82–A100 | Mauve, orange, violet, trois descentes jaunes, violet déplacé, orange, insertion. | Les positions de la cible suivent A90/A91 sans revenir à la pose initiale. A82/A83 restent orange pour la couleur, A99/A100 pour Observed. |

### Sondes inchangées et jugement contextuel nouveau

Les douze sondes A2,A3,A4,A6,A7,A16,A21,A23,A32,A33,A34,A36 ont été relues après la phrase qui donne maintenant le but terminal. Leur Why conserve le nombre de positions discriminantes de l’hérité et ajoute pièce, mouvement utile, commande testée et nombre d’hypothèses. Dans475, le lecteur ne connaissait pas encore le but de cette chaîne ; cette question est maintenant fermée avant la sonde. Chaque jugement garde dans `editorialContext` le numéro et l’empreinte du Why de préparation. Cette référence éditoriale ne se fait pas passer pour une nouvelle preuve utilisée par le moteur. Aucune approbation n’a été propagée par nom de critère ou égalité de hash.

Leurs Observed restent refusés séparément : « Supported the prediction » ne remplace pas la réduction des cartes et ne dit pas si le test a réalisé le mouvement utile ou seulement distingué des hypothèses.

## Comparaisons exactes

### L1 A1 — reason : Préparer l’orange pour faire sortir la jaune

**Hérité :** The next part of the route needs to move the piece that fits the marked opening. Select the piece that must move first.

**Composé :** The later move of the orange piece at row 5, column 1 needs the space at row 4, column 2 but the yellow piece at row 4, column 2 occupies this space. Select the yellow piece at row 4, column 2 to prepare the next move to row 4, column 3 to free this space. The planned route may fit the complete outline of the yellow piece at row 4, column 2 into the marked opening at row 6, column 2 over 6 remaining moves.

**Verdict :** approved. Approved for this exact action after fresh comparison. The pre-command scene and captured route identify yellow piece at row 4, column 2, whose complete mask is planned to reach the marked opening at row 6, column 2 over 6 remaining piece move(s). The added modal wording states a plan, not an observed success or an immediate approach. The current selection prepares a move that vacates row 4, column 2; another piece really uses that cell at planned route step 4. This preserves the inherited terminal role while explaining the local preparation. 

**Preuve :** `../native-0ebd49b4/KLOT-source-proof.json.gz`, exemple `sequence=1`. Le catalogue conserve faits décisifs, références préalables, offsets et empreintes des trois enregistrements bruts.

### L2 A18 — reason : Une montée prépare la sortie

**Hérité :** The piece that fits the opening moves toward it via row 3, column 1. The route has 7 piece moves left, including this one.

**Composé :** The later move of the orange piece at row 5, column 2 needs the space at row 4, column 2. Move the yellow piece at row 4, column 1 to row 3, column 1 to free the space at row 4, column 2 for the later move of the orange piece at row 5, column 2. The planned route may fit the complete outline of the yellow piece at row 4, column 1 into the marked opening at row 6, column 2 over 7 remaining moves.

**Verdict :** approved. Approved for this exact action after fresh comparison. The pre-command scene and captured route identify yellow piece at row 4, column 1, whose complete mask is planned to reach the marked opening at row 6, column 2 over 7 remaining piece move(s). The added modal wording states a plan, not an observed success or an immediate approach. The current move that vacates row 4, column 2; another piece really uses that cell at planned route step 2. This preserves the inherited terminal role while explaining the local preparation. 

**Preuve :** `../native-0ebd49b4/KLOT-source-proof.json.gz`, exemple `sequence=18`. Le catalogue conserve faits décisifs, références préalables, offsets et empreintes des trois enregistrements bruts.

### L2 A21 — reason : Tester Down pour trouver le contrôle utile à droite

**Hérité :** The remaining control hypotheses predict 3 different positions after this command. Testing it can distinguish those hypotheses.

**Composé :** The next move of the orange piece at row 4, column 2 needs the rightward movement to free the space at row 4, column 2 for the later move of the yellow piece at row 3, column 1. 6 compatible hypotheses predict 3 different positions after Down. Test Down to identify the control for the next move.

**Verdict :** approved. Approved after reading this exact source in order: the Why preserves the inherited discrimination between returned positions and adds the needed movement, selected input, compatible-model count and next-move purpose. Action 20 has already identified yellow piece at row 3, column 1 and the marked opening in the same causal sequence. The test is correctly a way to learn the control; it does not promise the intended move. This is a fresh contextual judgment, not inheritance of the 475 verdict or a criterion-wide rule. The Observed learning gap is judged independently.

**Preuve :** `../native-0ebd49b4/KLOT-source-proof.json.gz`, exemple `sequence=21`. Le catalogue conserve faits décisifs, références préalables, offsets et empreintes des trois enregistrements bruts.

### L4 A55 — expectation : Une couleur erronée malgré la bonne position

**Hérité :** Look for a change in selection. The next directional test checks which piece receives the command.

**Composé :** Check whether the highlight marks the cyan piece at row 3, column 3. Check whether the directional test moves the cyan piece at row 3, column 3. The receiver remains unconfirmed if all pieces stay in place.

**Verdict :** rejected. Freshly re-read on source 0ebd49b4 against the same-action inherited text and current proof. Rejected for this exact action: palette[9]=#679DEB is visibly blue but rendered cyan; actual cyan palette[10]=#63D5D6 also exists. The check points to the right position/mask but names the wrong visible color; keep the inherited check orange pending the common color-rendering fix.

**Preuve :** `../native-0ebd49b4/KLOT-source-proof.json.gz`, exemple `sequence=55`. Le catalogue conserve faits décisifs, références préalables, offsets et empreintes des trois enregistrements bruts.

### L4 A62 — result : Entrée encore partielle

**Hérité :** The piece still spans the board and the entrance. The level continues.

**Composé :** 264 pixels changed. The return supported the prediction after Down.

**Verdict :** rejected. Freshly re-read on source 0ebd49b4 against the same-action inherited text and current proof. Rejected for this exact action: the inherited result says the piece still spans the board and entrance and the level continues. nativeCheck.reason=observed_partial_insertion and the returned frame support that distinction. The composed pixel count plus support hides why one more Down is necessary; preserve the inherited result.

**Preuve :** `../native-0ebd49b4/KLOT-source-proof.json.gz`, exemple `sequence=62`. Le catalogue conserve faits décisifs, références préalables, offsets et empreintes des trois enregistrements bruts.

### L6 A91 — reason : Continuation à la pose réelle

**Hérité :** The piece that fits the opening moves toward it via row 4, column 1. The route has 7 piece moves left, including this one.

**Composé :** The return of action 90 supported the prediction. The later move of the purple piece at row 3, column 3 needs the space at row 4, column 2. Move the yellow piece at row 3, column 1 to row 4, column 1 to free the space at row 4, column 2 for the later move of the purple piece at row 3, column 3. The planned route may fit the complete outline of the yellow piece at row 3, column 1 into the marked opening at row 6, column 2 over 7 remaining moves.

**Verdict :** approved. Approved for this exact action after fresh comparison. The pre-command scene and captured route identify yellow piece at row 3, column 1, whose complete mask is planned to reach the marked opening at row 6, column 2 over 7 remaining piece move(s). The added modal wording states a plan, not an observed success or an immediate approach. The current move that vacates row 4, column 2; another piece really uses that cell at planned route step 4. This preserves the inherited terminal role while explaining the local preparation. The continuation uses the pose after action 90, and that native return supports the preceding step. 

**Preuve :** `../native-0ebd49b4/KLOT-source-proof.json.gz`, exemple `sequence=91`. Le catalogue conserve faits décisifs, références préalables, offsets et empreintes des trois enregistrements bruts.

### L6 A100 — result : Succès officiel sans récit du masque observé

**Hérité :** The winning animation shows the whole piece at the matching opening, with the other pieces in their predicted positions. The game recorded another completed level.

**Composé :** SIC completed level 6.

**Verdict :** rejected. Freshly re-read on source 0ebd49b4 against the same-action inherited text and current proof. Rejected for this exact action: the official completed-level statement is true but drops the inherited physical witness: the entire target mask is in the opening and other pieces retain their predicted positions. The returned winning animation (frame index 3) and acquired completion record support that witness separately from the official boundary.

**Preuve :** `../native-0ebd49b4/KLOT-source-proof.json.gz`, exemple `sequence=100`. Le catalogue conserve faits décisifs, références préalables, offsets et empreintes des trois enregistrements bruts.

## Limites et tests communs

Why refusés : A8,A9,A51,A52,A53,A54,A55,A56,A57,A66,A67,A68,A69,A82,A83. Check refusés : A8,A9,A53,A54,A55,A56,A57,A68,A69,A82,A83. `colorName` nomme `#A45D87` « gray » et `#679DEB` « cyan ». Le test commun doit distinguer mauve/gris et bleu `#679DEB`/vrai cyan `#63D5D6`, particulièrement lorsqu’ils coexistent au L5. Les coordonnées ne compensent pas une identité visuelle fausse.

Les 100 Observed restent orange : 34 sélections perdent la zone utile ; 12 sondes perdent l’apprentissage ; 45 déplacements ordinaires perdent la validation du masque ; A62/A80/A99 perdent l’état d’entrée partielle ; les six fins perdent leur témoin physique. Ces 45 déplacements, trois entrées partielles et six fins forment les 54 mouvements du parcours.

Les sources et tests proposés restent dans `../native-475de557/KLOT-chronological-review.md`, section « Cas réservés à l’intégration commune » : essai immobile, essai mobile, masque partiel, animation gagnante, succès officiel sans témoin compatible. Aucun rendu commun ou projection d’Observed n’a été corrigé par cette revue.

## Provenance et note bornée

Les 74 témoins de vacance, 20 départs de continuation, 100 cibles terminales et 300 empreintes de records ont été vérifiés sur le nouveau corpus, sans échec. `KLOT-evidence-0ebd49b4.json` conserve ces contrôles. La correspondance des pixels ne sert pas de règle d’admission.

**3,7/5** pour ces 100 actions : clarté 3,5 ; fidélité 3,5 ; enchaînement 3,0 ; preuves 3,5 ; couverture candidate 5,0. Cette dernière vaut 20/20 moments mécaniques et 39/39 après 19 ajouts chronologiques. Elle mesure la disponibilité des candidats et de leurs preuves, pas leur admission ; aucun triplet complet n’est approuvé. Motivations et ancrages : `KLOT-rating-0ebd49b4.json`.

La note 475 de 3,1/5 sur 100 actions reste historique. La note F de 0,4/5 portait seulement sur A1/A100 et ne constitue pas une comparaison de deux relectures intégrales. La nouvelle note ne s’étend à aucun autre jeu ou variante non observée.

## Matrice exacte

B = approuvé pour ce texte/action ; O = conserver l’hérité orange. Les motifs individuels et les textes complets sont dans le JSON.

| Niveau | Action | Why | Check | Observed |
| ---: | ---: | :---: | :---: | :---: |
| 1 | 1 | B | B | O |
| 1 | 2 | B | B | O |
| 1 | 3 | B | B | O |
| 1 | 4 | B | B | O |
| 1 | 5 | B | B | O |
| 1 | 6 | B | B | O |
| 1 | 7 | B | B | O |
| 1 | 8 | O | O | O |
| 1 | 9 | O | O | O |
| 1 | 10 | B | B | O |
| 1 | 11 | B | B | O |
| 1 | 12 | B | B | O |
| 1 | 13 | B | B | O |
| 1 | 14 | B | B | O |
| 2 | 15 | B | B | O |
| 2 | 16 | B | B | O |
| 2 | 17 | B | B | O |
| 2 | 18 | B | B | O |
| 2 | 19 | B | B | O |
| 2 | 20 | B | B | O |
| 2 | 21 | B | B | O |
| 2 | 22 | B | B | O |
| 2 | 23 | B | B | O |
| 2 | 24 | B | B | O |
| 2 | 25 | B | B | O |
| 2 | 26 | B | B | O |
| 2 | 27 | B | B | O |
| 2 | 28 | B | B | O |
| 2 | 29 | B | B | O |
| 2 | 30 | B | B | O |
| 3 | 31 | B | B | O |
| 3 | 32 | B | B | O |
| 3 | 33 | B | B | O |
| 3 | 34 | B | B | O |
| 3 | 35 | B | B | O |
| 3 | 36 | B | B | O |
| 3 | 37 | B | B | O |
| 3 | 38 | B | B | O |
| 3 | 39 | B | B | O |
| 3 | 40 | B | B | O |
| 3 | 41 | B | B | O |
| 3 | 42 | B | B | O |
| 3 | 43 | B | B | O |
| 3 | 44 | B | B | O |
| 3 | 45 | B | B | O |
| 3 | 46 | B | B | O |
| 3 | 47 | B | B | O |
| 4 | 48 | B | B | O |
| 4 | 49 | B | B | O |
| 4 | 50 | B | B | O |
| 4 | 51 | O | B | O |
| 4 | 52 | O | B | O |
| 4 | 53 | O | O | O |
| 4 | 54 | O | O | O |
| 4 | 55 | O | O | O |
| 4 | 56 | O | O | O |
| 4 | 57 | O | O | O |
| 4 | 58 | B | B | O |
| 4 | 59 | B | B | O |
| 4 | 60 | B | B | O |
| 4 | 61 | B | B | O |
| 4 | 62 | B | B | O |
| 4 | 63 | B | B | O |
| 5 | 64 | B | B | O |
| 5 | 65 | B | B | O |
| 5 | 66 | O | B | O |
| 5 | 67 | O | B | O |
| 5 | 68 | O | O | O |
| 5 | 69 | O | O | O |
| 5 | 70 | B | B | O |
| 5 | 71 | B | B | O |
| 5 | 72 | B | B | O |
| 5 | 73 | B | B | O |
| 5 | 74 | B | B | O |
| 5 | 75 | B | B | O |
| 5 | 76 | B | B | O |
| 5 | 77 | B | B | O |
| 5 | 78 | B | B | O |
| 5 | 79 | B | B | O |
| 5 | 80 | B | B | O |
| 5 | 81 | B | B | O |
| 6 | 82 | O | O | O |
| 6 | 83 | O | O | O |
| 6 | 84 | B | B | O |
| 6 | 85 | B | B | O |
| 6 | 86 | B | B | O |
| 6 | 87 | B | B | O |
| 6 | 88 | B | B | O |
| 6 | 89 | B | B | O |
| 6 | 90 | B | B | O |
| 6 | 91 | B | B | O |
| 6 | 92 | B | B | O |
| 6 | 93 | B | B | O |
| 6 | 94 | B | B | O |
| 6 | 95 | B | B | O |
| 6 | 96 | B | B | O |
| 6 | 97 | B | B | O |
| 6 | 98 | B | B | O |
| 6 | 99 | B | B | O |
| 6 | 100 | B | B | O |

## Reprise et actions à ouvrir

Sauvegarder le SHA natif `0ebd49b4aefc387a5780fe588c8c496f89b006fc`, le résultat 6/6 en 100 actions et les jugements exacts. Ne pas réécrire 475 ni blanchir le critère entier. Les couleurs et Observed attendent leurs cas et tests communs avant requalification.

Dans Playground, ouvrir le parcours KLOT depuis L1 de ce SHA puis **L1 action1 / Why**, **L1 action2 / les trois champs**, **L2 actions21–24 / les trois champs**, **L4 action55 / Check**, **L4 actions62–63 / Observed**, **L6 action91 / Why**, **L6 actions99–100 / Observed**. Ce sont les numéros cumulés des actions depuis L1, pas les indices de route.

Prochaine tâche déléguée : relire les reçus et notes F de GIGO puis HOLE, vérifier tous les appelants avant correction, ne modifier que les producteurs propres au lot. Les défauts communs sont consignés avec leur test.
