# GRIL — revue du gel 822f7bb7

Source `822f7bb72ed008baf0704e9d6761283b1546147c`, run `48469574987`. **74 actions / 222 champs relus ; 29 transitions visuelles réutilisées après identité native complète.** Rejeu depuis L1 :6/6 niveaux, 74 actions, trace/préfixes/budgets/effets identiques àF. Typecheck et tests ciblés réussis.

## Résultat et portée

Note **3,3/5** limitée à ce gel et à cette relecture. Les notes F 2,1/5 sur 3 actions et 6148 = 3,0/5 sur 74 actions restent historiques. Aucune note transférée au correctif suivant.

| Champ | Passe éditorialement | Orange | Ouvert |
| --- | ---: | ---: | ---: |
| Why | 31 | 42 | 1 |
| Check | 46 | 28 | 0 |
| Observed | 0 | 74 | 0 |

Le registre commun reste inchangé : aucune admission automatique en blanc. Les décisions sont indépendantes ; une amélioration de Why ne valide pas Check ou Observed.

Les36 Why et 11 Check modifiés ont été relus dans leur séquence. Les74 hérités, faits, références, commandes, contrôles natifs, palettes et toutes les frames avant/retour sont strictement identiques à 6148. Les74 Observed sont inchangés et restent orange. Les29 transitions réutilisées sont A1, A2, A3, A4, A5, A39, A40, A41, A42, A43, A44, A45, A46, A47, A48, A49, A50, A56, A57, A58, A63, A64, A65, A69, A70, A71, A72, A73, A74. Il ne s’agit pas d’un parcours visuel complet des74 actions.

## Chaînes corrigées

- A1→2 et A36→39 : un déplacement peut exposer du vide qui exclut une carte ; une vue antérieure est seulement dite modifiée. Le lecteur comprend mieux pourquoi déplacer précède soumettre. Le résultat composé ne dit toujours pas quelle carte a été exclue.
- A35→36 et A48→49 : le sélecteur ouvre les cartes du sujet, puis le déplacement est relié à sa direction, au gain projeté et au coût comprenant la sélection.
- A43–46 : l’ouverture des cartes sert de nouveau à comparer les arrangements possibles entre les formes. Les deux palettes nommées cyan empêchent néanmoins certains champs de passer.
- A49/A51/A53/A58/A61 : Check nomme l’ancre visible et le pas immédiat mesuré, sans présenter une origine cachée comme position visible.

## Exemples exacts et preuves

### L1 A1 — Why

Hérité : «The background is still unconfirmed, so the 3 visible cards remain possible. This is the first available direction that SIC has yet to try on this view. Changing the view could expose empty space that rules out a card.»

Composé : «The color of the empty space is unconfirmed. All 3 cards remain the candidates. The test order ranks Left first among 2 untried directions. Left may move the red shape at pixel (21, 17) to expose the empty space for the comparison of the red cards. The empty pixels may exclude a card.»

Verdict : **pass**. Le mouvement est relié explicitement aux pixels vides susceptibles d’exclure une carte ; ordre, couleur et ancre restent traçables.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:586f549f81987020` ; audit offset `0`, bytes `98083`, SHA-256 `2c9668e02991cdbdc18f69b65e37ea194746d56948c5ff4adbf98eb8ab06c15b`. Faits et références complets dans leJSON.

### L5 A35 — Why

Hérité : «The previous shape’s card has been submitted. This selector opens the first unsubmitted shape’s catalogue for comparison.»

Composé : «SIC recorded the submission of the yellow card. The purple shape at pixel (41, 24) needs the comparison of the purple cards. The order of the controls ranks the purple control at pixel (47, 5) first among 1 remaining control. Click at pixel (47, 5) can open the purple cards.»

Verdict : **pass**. Le Why relie le sélecteur violet, le catalogue à ouvrir et la soumission jaune précédente, sans reporter le lien vers Check.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:35:frame:9666fd67f35613fa` ; audit offset `10228027`, bytes `353663`, SHA-256 `e1eff098b49e116caf33fe4b6f79b5a8ce016951679ca52fe96f08c9b4554e9c`. Faits et références complets dans leJSON.

### L6 A48 — Why

Hérité : «SIC compares the likely information gained per command. A move to the right is projected to rule out 5 possible arrangements across one shape after one shift. Select the shape that needs to move first.»

Composé : «The rightward shift of the purple shape at pixel (44, 25) requires the selection of the purple control at pixel (42, 5). The cyan cards are visible. The projected view of the purple shape at pixel (44, 25) may exclude 5 arrangements after 1 shift. SIC compares the projected reduction with the cost of 2 commands.»

Verdict : **pass**. La sélection du violet est explicitement nécessaire au décalage vers la droite ; le catalogue actif est réellement cyan palette 10. Gain, horizon et coût incluent le clic.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:48:frame:68bcb7daee181ba9` ; audit offset `14881980`, bytes `433568`, SHA-256 `bcb0ab412d4f8db33000d4a37d70f8f81d7c7f15af675e81ba436920ba496358`. Faits et références complets dans leJSON.

### L6 A49 — Check

Hérité : «Check the shift and compare the newly visible parts against the remaining arrangements.»

Composé : «Check whether the purple shape at pixel (44, 25) moves 2 pixels toward the rightmost edge of the field while the other shapes stay in place. Check whether the purple cards stay unchanged. Compare the exposed pixels against the remaining arrangements.»

Verdict : **pass**. La cible et le contrôle immédiat sont localisés, séparés du but final, et ne perdent pas le détail utile de l’hérité. Le déplacement connu utilise l’ancre visible et le pas mesuré, sans transformer l’origine cachée en ancre.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:49:frame:8890d367e1c2a58f` ; audit offset `15315548`, bytes `441769`, SHA-256 `5188c819bfcec7e0e937c3598c1b2fb8681d1cc8e3a2f80ad1b03427121fb41c`. Faits et références complets dans leJSON.

### L6 A57 — Check

Hérité : «Check the first shift. The proposed view needs further shifts.»

Composé : «Check whether the cyan shape at pixel (30, 18) moves 2 pixels toward the leftmost edge of the field while the other shapes stay in place. Check whether the cyan cards stay unchanged. Compare the exposed pixels against the remaining arrangements.»

Verdict : **retain_legacy**. Le pas immédiat est désormais bien localisé, mais Check seul perd «The proposed view needs further shifts». Les 2 décalages projetés sont seulement dans Why ; le lecteur qui contrôle ce retour doit savoir que le gain peut encore attendre.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:57:frame:9c28b8a13342849b` ; audit offset `18912850`, bytes `460204`, SHA-256 `f94a7394fc73897d285d8a36f44fd3608cfdb0af69ff46026b6ebba29b68b599`. Faits et références complets dans leJSON.

### L6 A40 — Observed

Hérité : «The predicted piece moved and covered the indicated position at column 22, row 5. The matching pieces kept their positions.»

Composé : «The tracked piece at pixel (12, 5) moved to pixel (22, 5). It covered the indicated position at pixel (22, 5).»

Verdict : **retain_legacy**. Les trois images montrent le contour blanc du bandeau supérieur passant rouge→bleu→jaune→violet et les cartes du bas changeant. «piece moved»/«indicator arrival» évoque une forme mobile du champ. Le moteur utilise réellement la règle préparée subject_reaches_visible_indicator ; ne pas réécrire après coup son objectif en comparaison de catalogue.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:40:frame:8ab49eb888b770eb` ; audit offset `12018562`, bytes `278690`, SHA-256 `abb881af10b9f40429ebe2b8c108009750e7e7f4444b03992952927c284fa2b7`. Faits et références complets dans leJSON.

### L6 A74 — Why

Hérité : «Only card 5 from the left remains for this shape after comparing the collected views.»

Composé : «The cyan card at pixel (47, 54) is the unique match for the cyan shape at pixel (27, 18). 4 cards precede the cyan card at pixel (47, 54). The compatible placement of the cyan card at pixel (47, 54) covers all 78 cyan visible pixels. This placement does not cover the empty pixels. No other card fits the retained views. The retained arrangement preserves the order of the layers.»

Verdict : **retain_legacy**. Ordinal spatial de carte absent de la grammaire Les preuves liées récentes ne contiennent plus toujours la vue décisive ancienne Le nouveau champ ne passe pas en blanc tant que ce point reste ouvert.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:74:frame:a5450d88c1fbcff0` ; audit offset `26370643`, bytes `451007`, SHA-256 `66b094d3e09e33fd154ac0171a2d0f13168f47f22ee24eb3db44d07ba78b5281`. Faits et références complets dans leJSON.

## Limites et remise commune

A40–42 restent le producteur commun `choice-prepared-rationale.ts` : le contour blanc du bandeau supérieur se déplace et les cartes du bas changent de couleur ; les formes centrales ne se déplacent pas. `preview.peers=[]` : aucun pair fixe n’est capturé. Ne pas présenter la relation comme un déplacement de forme ou réécrire rétroactivement le choix en plan catalogue.

C1 : la grammaire doit pouvoir dire «card 3 from the left» plutôt que «2 cards precede». C2 : `colorName` confond la palette 9 bleue et10cyan ; A56 doit distinguer les cartes bleues déjà visibles du catalogue cyan à ouvrir. C4 : le rendu commun doit consommer les faits `sic.catalogue-return.v1`, avec exclusions avant/après, ouverture, marquage et limite de progression officielle. P1 : A72/A74 doivent retrouver les anciennes vues décisives, absentes de la fenêtre récente. Les cas/tests détaillés de 6148 sont conservés dans leJSON.

Une correction de jugement, sans changement de texte : Check A7 avait été bloqué trop largement par C2. Ce champ ne nomme que la carte rouge ; il passe sur 822. Why A7 reste orange pour son ordinal.

## Dernier défaut propre au module

**S7 — A57/A60/A63/A64 :** Check a désormais un bon pas immédiat, mais perd la phrase héritée qui prévient que la vue nécessite plusieurs déplacements. Why le dit déjà ; le test de Check doit fonctionner même lorsque Why est replié. Le correctif minimal répète «The projected view requires 2/3 shifts. This command tests 1 shift.» seulement pour un horizon supérieur à 1. Les blobs prêts sont module `55c0b63c1828f3b4ee77a6971d3bd37bc6840fe3`, test `e2417525176946dc07b80c020d1b9d10e2cb62c6`. Aucun changement commun.

## Note sur les cinq axes

| Axe | /5 | Motif |
| --- | ---: | --- |
| clarity | 3 | Couleurs, ancres et sélecteurs clarifient les étapes corrigées ; palette 9/10, rangs internes et rôle du contour préparé restent ambigus. |
| fidelity | 3.5 | La vue antérieure est dite modifiée ; le pas immédiat ne part plus d’une fausse ancre cachée. Les projections restent hypothétiques. Le Check des premiers déplacements perd encore son horizon. |
| continuity | 2.5 | Le fond vide mène à l’exclusion, le sélecteur à l’ouverture, et la direction au déplacement préparé. Les résultats composés ne restituent toujours aucune réduction de candidats ni le lien A40–43. |
| evidenceUtility | 2.5 | Les faits et références restent valides et les images identiques sont inspectables. Le résultat générique et les références récentes limitent encore la remontée vers les anciennes exclusions. |
| decisiveCoverage | 5 | Présence mécanique, distincte de l’admission éditoriale. |

La couverture 29/29 est une mesure de présence des champs, pas 29 admissions. Le moment A52 entre dans cette sélection mécanique sur 822 ; l’axe reste 5, sans retoucher les 28 moments historiques de 6148.

## Prochaine action exacte

Intégrer uniquement les blobs module 55c0b63c1828f3b4ee77a6971d3bd37bc6840fe3 et test e2417525176946dc07b80c020d1b9d10e2cb62c6, puis rejouer GRIL depuis L1. Vérifier les 4 Check A57/A60/A63/A64 contre le présent reçu 822 ; réutiliser les autres décisions seulement avec identité complète native.

Dans Playground, ouvrir **GRIL L1 A1–5 ; L5 A35–39 ; L6 A40–50, A56–58, A59–65 et A69–74**. Lire en particulier A40→43 (rôle du contour), A56→58 (sélection puis deux déplacements), A62→65 (trois déplacements) et A72→74 (origine de l’unicité).
