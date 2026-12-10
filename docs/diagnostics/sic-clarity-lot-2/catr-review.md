# Lot 2 — CATR : revue chronologique et complément 046

## Reprise vérifiée

- Branche : `codex/sic-clarity-lot-2`.
- **Source relue actuelle : `046ec049d8e29055889336e6fa86f8b0a376edd1`.**
- Base main : `966661d1a2537918c5bb9be20f980efafdabd2ef` ; PR #318 incluse.
- Référence native F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4` ; [reçu CATR F](../sic-choice-rationale-109/candidate-f-native-receipts/CATR.json).
- Rejeu complémentaire depuis L1 : run [48470168870](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48470168870), artefact `16365213889`.
- **Résultat : 121 actions, six niveaux, frontières 32/4/5/6/66/8, mêmes commandes et même trace F.** Trace : `d7b968a945b368ea28bea4308057298bed82344fb99ce17952e14b41267e4d93`.
- Aucun Why manquant ; aucun choix invalide ni preuve future, étrangère ou non traçable. Aucun registre d'admission modifié.
- **Prochaine action exacte :** poursuivre COMB dans ce lot. Pour l'intégration commune, ouvrir CATR43 et 55/58/61/64/67/106 avec la décision précédente ; expliquer la baisse temporaire d'occupation et la restauration après les essais d'une autre famille. Traiter séparément les six Check absents et les Observed physiques.

La [revue complète source 046](catr-field-review-046ec049.json) contient les 121 opérations et trois verdicts indépendants par opération. Elle complète la [revue complète source 5c](catr-field-review-5c4e659.json), figée sur `5c4e65977e91c78c68fa8b3ecca7304e4fb63659`, run `48465920834`, artefact `16364047274`.

## Portée exacte de la reprise

Les **41 Why et 41 Check modifiés ont été relus dans l'ordre**. Les **80 autres actions** conservent exactement leurs trois textes composés et leurs faits ; leurs jugements précédents sont repris avec les empreintes. Les 121 textes hérités et tous les candidats Observed sont inchangés. Reprendre un jugement ne signifie pas que le champ passe : les réserves orange sont conservées.

Quatorze plateaux de décision et preuves natives avant/après ont été inspectés sur le complément : **33, 35, 45, 46, 50, 52, 55, 71, 74, 105, 106, 111, 114, 121**. La revue ne revendique pas une inspection visuelle des 121 actions.

| Champ | Texte favorable à une admission ultérieure | Orange maintenu | Absent |
| --- | ---: | ---: | ---: |
| Why | 38 | 83 | 0 |
| Check | 106 | 9 | 6 |
| Observed | 0 | 121 | 0 |

Dans le delta de 41 actions, **34 Why** conservent maintenant les détails utiles de l'héritage et ferment les lacunes visées ; sept gardent un lien important ouvert. Les 41 Check gardent un verdict favorable indépendant. L'admission reste à faire lors de l'intégration commune : aucun de ces nombres n'est un compteur de phrases blanches.

Les tableaux de candidats Observed sont des alternatives exclusives. Le viewer en sélectionne une ; l'ancien runner les concaténait dans son document de revue. Ce défaut du runner n'est pas un défaut de `panel.ts` et n'entre pas dans la note.

## Ce qui a été corrigé dans les producteurs propres

### Pourquoi ce contrôle

Le producteur conserve le couple de couleurs effectivement lié au contrôle, les paires voisines concernées, le sens prédit de leur séparation, le nombre de changements du plan et l'ordre du panneau qui tranche parmi les contrôles planifiés. Le texte situe maintenant le contrôle **entre les deux échantillons**, relation utile que le premier candidat avait réduite à « beside ».

La sélection de contrôle et la simulation restent inchangées. La mesure `moved` et l'occupation projetée `seated/targets` alimentent Check indépendamment du Why. L'incertitude « may » distingue le sens attendu de la relation du mouvement effectivement observé.

### Pourquoi le nombre de cadres change

Le producteur compare les destinations effectivement reconnues dans deux scènes successives de cette famille. Il conserve le repère de chaque cadre, la scène précédente et l'observation courante. Une destination nouvellement reconnue est décrite seulement si la correspondance avec les anciens cadres reste cohérente.

| Action | Plan précédent | Cadres reconnus maintenant | Nouveau repère, coordonnées affichées |
| --- | ---: | ---: | --- |
| 45 | 5 | 6 | pixel (26, 6) |
| 46 | 6 | 7 | pixel (35, 18) |
| 50 | 4 | 5 | pixel (23, 24) |
| 71 | 5 | 6 | pixel (29, 30) |
| 111 | 6 | 7 | pixel (38, 6) |

Le texte parle de **known frames**. Le nombre correspond aux destinations que SIC a reconnues pour son plan, pas à une affirmation que tous les cadres du jeu ont déjà été identifiés. Cette précision est essentielle lorsque cinq ou six cadres reconnus sont occupés sans victoire.

### Pourquoi l'occupation complète connue ne prouve pas la victoire

Le producteur retient les retours qui confirment les positions prévues, occupent toutes les destinations alors connues et ne font pas avancer le compteur officiel. Le Why suivant peut citer ce fait et sa référence exacte. Check demande l'avancement officiel quand toutes les destinations reconnues doivent être occupées.

À A55, le contexte renvoie au retour de A52, révision 53 : cinq cadres connus occupés, compteur inchangé. À A71, la même limite de cinq cadres précède la reconnaissance d'un sixième. À A111, six cadres occupés sans victoire précèdent la reconnaissance d'un septième. Le texte ne transforme jamais l'absence de victoire en une règle cachée inventée.

### Où regarder

**42 plateaux de décision** ont un focus changé : les 41 décisions de relation et A105. **37 preuves de retour** changent réellement : les 36 retours non terminaux de relation et A105 ; les cinq animations terminales de relation avaient déjà un cadrage plus large.

Les nouveaux crops inspectés montrent le contrôle et les échantillons concernés, les pièces qui bougent et les cadres connus. Le contrôle n'est plus seul dans une bande 1×5 ou 5×1. À A105, le plateau complet permet de comparer la ligne essayée, les 17 autres lignes et la région distante. Les preuves renforcent la traçabilité ; elles ne rendent pas automatiquement satisfaisant un Observed qui ne verbalise que les pixels ou le verdict officiel.

## Comparaisons sur les mêmes actions

### A45 — L4, geste 4

**Why, héritage :**

> The small panel shows the green and purple samples on either side of the control at row 52, column 36. Changing it is predicted to make one neighbouring pair of those colors tend to move toward each other. The plan fills all 6 frames in 3 control changes, the fewest found. SIC starts with the first control in panel order within that combination.

**Why, composé 5c :**

> The earlier return confirmed the predicted positions of the pieces. The small panel shows the green sample and the purple sample beside the control at pixel (36, 52). Click at pixel (36, 52) may reduce the separation between the green pieces and the purple pieces. 1 neighboring pair shares this control. The search found a plan of 3 changes to fill all 6 frames. This plan requires the fewest changes among the compared plans. The order of the panel ranks the control at pixel (36, 52) first among 3 planned controls.

**Why, composé 046 :**

> The earlier return confirmed the predicted positions of the pieces. The earlier plan included 5 known frames. The current observation reveals the additional frame at pixel (26, 6). The small panel shows the control at pixel (36, 52) between the green sample and the purple sample. Click at pixel (36, 52) may reduce the separation between the green pieces and the purple pieces. 1 neighboring pair shares this control. The search found a plan of 3 changes to fill all 6 known frames. This plan requires the fewest changes among the compared plans. The order of the panel ranks the control at pixel (36, 52) first among 3 planned controls.

Le contrôle est maintenant identifié entre les deux échantillons, relation spatiale utile conservée de l’héritage. Le signe, les paires voisines, le plan minimal et son ordre sont fidèles ; « known frames » limite la prétention aux destinations effectivement reconnues. Le passage de 5 à 6 cadres connus et le nouvel ancrage [[26, 6]] expliquent la révision du plan. Les deux observations comparées sont conservées dans context.frameChange. Sur cette action, le composé conserve le détail utile de l’héritage et rend explicites le cadre du savoir et le geste qui suit le plan. Admission commune et portée visuelle restent à qualifier séparément.

**Check, héritage :**

> 2 pieces should move after the control changes. 2 of the 6 framed positions should then be occupied.

**Check, composé 5c :**

> 2 pieces should move after Click at pixel (36, 52). 2 of 6 frames should be occupied.

**Check, composé 046 :**

> 2 pieces should move after Click at pixel (36, 52). 2 of 6 known frames should be occupied.

Les 2 pièces attendues et les 2/6 cadres connus sont fidèles aux positions projetées ; le clic est adressé. Le texte conserve les comptes hérités et précise qu’ils portent sur les cadres connus.

**Observed, héritage :**

> The selected control reversed the arrangement of the two samples. 2 pieces moved as projected, and 2 of the 6 framed positions are occupied.

**Observed, candidats 046 exclusifs, inchangés :**

> 74 pixels changed. / The return supported the prediction after Click.

Observed reste orange : le mouvement et l'occupation nommés par l'héritage ne sont toujours pas exprimés dans chaque candidat générique.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:45:frame:d244e1b110b1aa26` ; faits SHA256 `237e8e6ce2edb0acd32f1e158a4c32321922a7b9b2137c30ecf35dadce9c98b9`. Reçu `CATR/native.jsonl.audit.jsonl.gz`, ligne **45**.

### A55 — L5, geste 8

**Why, héritage :**

> The small panel shows the blue and orange samples on either side of the control at row 48, column 11. Changing it is predicted to make one neighbouring pair of those colors tend to move away from each other. The plan fills all 5 frames in one control change, the fewest found.

**Why, composé 5c :**

> The earlier return confirmed the predicted positions of the pieces. The small panel shows the blue sample and the orange sample beside the control at pixel (11, 48). Click at pixel (11, 48) may increase the separation between the blue pieces and the orange pieces. 1 neighboring pair shares this control. The search found a plan of 1 change to fill all 5 frames. This plan requires the fewest changes among the compared plans.

**Why, composé 046 :**

> The earlier return confirmed the predicted positions of the pieces. All 5 known frames were occupied in the earlier return. The counter of the level did not advance after this return. The small panel shows the control at pixel (11, 48) between the blue sample and the orange sample. Click at pixel (11, 48) may increase the separation between the blue pieces and the orange pieces. 1 neighboring pair shares this control. The search found a plan of 1 change to fill all 5 known frames. This plan requires the fewest changes among the compared plans.

Le contrôle est maintenant identifié entre les deux échantillons, relation spatiale utile conservée de l’héritage. Le signe, les paires voisines, le plan minimal et son ordre sont fidèles ; « known frames » limite la prétention aux destinations effectivement reconnues. Le retour sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:53:frame:38c2edda7c3c9d3f atteste les 5 cadres connus occupés sans avancement officiel ; cette non-confirmation reste explicitement séparée du nouveau plan sur 5 cadres connus. Le texte dit maintenant pourquoi remplir les cadres connus ne prouve pas la victoire, mais ne relie pas l’essai intermédiaire d’une autre famille à cette restauration du même objectif. Pourquoi ce retour est repris maintenant reste une question ouverte ; garder Why orange.

**Check, héritage :**

> 2 pieces should move after the control changes. 5 of the 5 framed positions should then be occupied.

**Check, composé 5c :**

> 2 pieces should move after Click at pixel (11, 48). All 5 frames should be occupied. Check whether the counter of the level advances.

**Check, composé 046 :**

> 2 pieces should move after Click at pixel (11, 48). All 5 known frames should be occupied. Check whether the counter of the level advances.

Les 2 pièces attendues et les 5/5 cadres connus sont fidèles aux positions projetées ; le clic est adressé. La demande séparée d’avancement du compteur évite de confondre occupation complète reconnue et victoire.

**Observed, héritage :**

> The selected control reversed the arrangement of the two samples. 2 pieces moved as projected, and 5 of the 5 framed positions are occupied.

**Observed, candidats 046 exclusifs, inchangés :**

> 73 pixels changed. / The return supported the prediction after Click.

Observed reste orange : le mouvement et l'occupation nommés par l'héritage ne sont toujours pas exprimés dans chaque candidat générique.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:55:frame:4f3435ecfbc4e4d0` ; faits SHA256 `9bddd45f2c45c7cac9057d9c7dd835739028d6140b824a52f5479f14ec86c616`. Reçu `CATR/native.jsonl.audit.jsonl.gz`, ligne **55**.

### A111 — L5, geste 64

**Why, héritage :**

> The small panel shows the blue and orange samples on either side of the control at row 48, column 11. Changing it is predicted to make one neighbouring pair of those colors tend to move away from each other. The plan fills all 7 frames in 3 control changes, the fewest found. SIC starts with the first control in panel order within that combination.

**Why, composé 5c :**

> The earlier return confirmed the predicted positions of the pieces. The small panel shows the blue sample and the orange sample beside the control at pixel (11, 48). Click at pixel (11, 48) may increase the separation between the blue pieces and the orange pieces. 1 neighboring pair shares this control. The search found a plan of 3 changes to fill all 7 frames. This plan requires the fewest changes among the compared plans. The order of the panel ranks the control at pixel (11, 48) first among 3 planned controls.

**Why, composé 046 :**

> The earlier return confirmed the predicted positions of the pieces. All 6 known frames were occupied in the earlier return. The counter of the level did not advance after this return. The earlier plan included 6 known frames. The current observation reveals the additional frame at pixel (38, 6). The small panel shows the control at pixel (11, 48) between the blue sample and the orange sample. Click at pixel (11, 48) may increase the separation between the blue pieces and the orange pieces. 1 neighboring pair shares this control. The search found a plan of 3 changes to fill all 7 known frames. This plan requires the fewest changes among the compared plans. The order of the panel ranks the control at pixel (11, 48) first among 3 planned controls.

Le contrôle est maintenant identifié entre les deux échantillons, relation spatiale utile conservée de l’héritage. Le signe, les paires voisines, le plan minimal et son ordre sont fidèles ; « known frames » limite la prétention aux destinations effectivement reconnues. Le passage de 6 à 7 cadres connus et le nouvel ancrage [[38, 6]] expliquent la révision du plan. Les deux observations comparées sont conservées dans context.frameChange. Le retour sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:107:frame:3081270a0b00a6db atteste les 6 cadres connus occupés sans avancement officiel ; cette non-confirmation reste explicitement séparée du nouveau plan sur 7 cadres connus. Sur cette action, le composé conserve le détail utile de l’héritage et rend explicites le cadre du savoir et le geste qui suit le plan. Admission commune et portée visuelle restent à qualifier séparément.

**Check, héritage :**

> 2 pieces should move after the control changes. 5 of the 7 framed positions should then be occupied.

**Check, composé 5c :**

> 2 pieces should move after Click at pixel (11, 48). 5 of 7 frames should be occupied.

**Check, composé 046 :**

> 2 pieces should move after Click at pixel (11, 48). 5 of 7 known frames should be occupied.

Les 2 pièces attendues et les 5/7 cadres connus sont fidèles aux positions projetées ; le clic est adressé. Le texte conserve les comptes hérités et précise qu’ils portent sur les cadres connus.

**Observed, héritage :**

> The selected control reversed the arrangement of the two samples. 2 pieces moved as projected, and 5 of the 7 framed positions are occupied.

**Observed, candidats 046 exclusifs, inchangés :**

> 73 pixels changed. / The return supported the prediction after Click.

Observed reste orange : le mouvement et l'occupation nommés par l'héritage ne sont toujours pas exprimés dans chaque candidat générique.

Preuve : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:111:frame:3028627d4c8b1679` ; faits SHA256 `45de5a41a2ba5aa45a13ca0059f9ed6dc93997334ae94946d7b0b9a34f0d5631`. Reçu `CATR/native.jsonl.audit.jsonl.gz`, ligne **111**.

## Liens encore ouverts

### Sept Why modifiés restent orange

- **A43** : Check prévoit 0/5 cadres occupés après une situation à 1/5. Le plan minimal est décrit, mais la phrase ne rend pas explicite le rôle de cette baisse temporaire. Il faut rattacher la libération du cadre à la position actuelle, à la projection et au plan réellement retenu.
- **A55, 58, 61, 64, 67, 106** : le nouvel historique dit que tous les cadres connus étaient occupés sans avancement. Il manque encore la liaison entre l'essai intermédiaire d'une autre famille, l'état présent et la restauration proposée. Le texte ne doit pas laisser penser que la même occupation répétée prouvera nécessairement la victoire.

La transition entre familles exige de capturer la décision réellement retenue à cette frontière. Aucun récit d'intention stratégique n'est ajouté après coup. Le correctif de contexte propre rend le constat disponible ; le raccord de cette explication au choix commun reste à rapprocher avec les autres lots.

### Champs inchangés : verdicts 5c conservés

Les producteurs communs d'exploration, de préparation et de composition gardent leurs lacunes déjà consignées dans le JSON 5c. En particulier :

- l'exploration perd parfois la question locale/à distance de l'héritage ;
- neuf Check de préparation disent « other sites » alors que l'héritage borne « other tracked sites » ;
- Check reste absent à **53, 68, 69, 70, 109, 110** ;
- les 121 Observed omettent encore les retours physiques utiles : contrôle inversé, pièces déplacées, occupation des cadres, région distante ou tableau final.

Pour la grammaire et le composeur de retour, préparer un test qui distingue l'occupation de toutes les destinations reconnues d'un avancement officiel, puis un cas où une destination supplémentaire devient reconnue après un autre essai. Pour les preuves, conserver les deux bornes d'observation et vérifier que le crop contient les objets nommés. Le test négatif doit empêcher qu'un simple changement de pixels établisse une relation ou une victoire.

## Note sur le périmètre relu

**3,3/5, provisoire, source 046**, sur les 121 triplets textuels via la relecture du delta et la reprise vérifiée des textes identiques. Les quatorze inspections nouvelles de preuves sont explicitement bornées.

| Axe, sur 5 | Note | Motif |
| --- | ---: | --- |
| Clarté, vocabulaire compris | 3 | Contrôle entre échantillons, nouveaux cadres et limite aux cadres connus deviennent lisibles. Les lacunes des textes inchangés et sept Why du delta restent présentes. |
| Fidélité au choix | 3,5 | Les destinations et la non-progression sont rattachées à des faits antérieurs réels. Observed perd encore le détail physique. |
| Logique des enchaînements | 2,5 | Révisions 5→6→7 et 4→5 puis5→6→7 explicites ; l'occupation sans victoire est conservée. Les restaurations, A43 et six attentes absentes restent des ruptures. |
| Utilité des preuves | 3 | Les crops inspectés montrent les objets nommés et A105 la zone distante. La revue visuelle exhaustive et les retours composés restent ouverts. |
| Couverture des moments décisifs | 4,4 | **46/52** moments ont le triplet candidat, les faits et l'ancrage préalable. Six Check manquent. |

Calcul : `(3 + 3,5 + 2,5 + 3 + 4,4) / 5 = 3,28`, affiché **3,3** conformément au [barème](../sic-choice-rationale-109/explainability-rubric.md).

Le dénominateur réunit les **32 moments mécaniques** de 046 et les moments chronologiques déjà nommés sur 5c, sans effacer de lacune. Leur union comporte 52 actions ; A72 s'ajoute aux 51 précédentes parce que le contexte de non-progression change la forme. L'énumération complète est conservée dans le JSON. La couverture candidat 46/52 ne vaut pas admission : la couverture sémantiquement qualifiée reste 0/52.

La note **2,7/5 sur 5c** reste historique et inchangée. Aucun autre jeu et aucun producteur non modifié n'est réévalué comme s'il avait reçu une correction.

## Actions exactes à ouvrir dans Playground

Choisir **CATR**, lancer **SIC depuis le niveau 1** sur le SHA de la revue, puis ouvrir **Resolution Summary** :

| Niveau | Geste dans le niveau | Action globale | À vérifier |
| --- | ---: | ---: | --- |
| L2 | 1, 3 | 33, 35 | Contrôle entre ses deux échantillons ; pièces et cadres dans la preuve. |
| L4 | 2 | 43 | Baisse 1→0 encore à expliquer : Why reste orange. |
| L4 | 4, 5 | 45, 46 | Sixième puis septième cadre nouvellement reconnus et leurs pixels. |
| L5 | 3 | 50 | Cinquième cadre reconnu après un plan sur quatre. |
| L5 | 5, 8 | 52, 55 | Plein connu sans avancement ; reprise après un autre essai encore ouverte. |
| L5 | 24, 27 | 71, 74 | Sixième cadre, puis occupation connue 6/6 sans victoire. |
| L5 | 58, 59 | 105, 106 | Lignes et changement distant ; restauration encore à relier. |
| L5 | 64, 66 | 111, 113 | Septième cadre reconnu, puis dernière vérification de niveau. |
| L6 | 1, 8 | 114, 121 | Plan sur huit cadres connus et preuve de fin. |

La stratégie, la trace, les frontières et les registres communs restent inchangés. L'intégration sur main, la campagne complète et la publication du site appartiennent au rapprochement des cinq lots.

## Empreintes

- Archive native 046 : `aae7482af3d6ba6ee7f5ed3424096c1431dade4dc65097c6e261611b11d4e2c5`.
- Textes comparés : `3be758a52b7c06c43c2740ca3143ae57c405ebf7869234a91c5eb76ee52185a2`.
- JSON de revue : `9944ab2584b348f9b82a9794ede5d99a6f90ab601908476e009dd96b66c45cb5`.
