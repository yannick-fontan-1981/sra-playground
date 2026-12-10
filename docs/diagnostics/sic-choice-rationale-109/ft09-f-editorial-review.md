# FT09 — revue humaine native de F

**FT09 F reçoit une note provisoire de 4,4/5 sur les 75 actions et 225 champs réellement relus.** Le catalogue séparé propose 218 champs blancs et conserve sept Why en orange. Les 75 Check et 75 Observed ont chacun leur jugement indépendant.

## Source et périmètre

- Source native propre : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`.
- Rejeu local depuis le niveau 1, mode SIC, un worker : six niveaux terminés, 75 actions, aucune récupération. Répartition : 4, 7, 14, 16, 21 et 13 actions.
- Campagne associée : [run 48395000648](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48395000648). Cette revue locale ne donne aucun verdict sur cette campagne distante.
- Les 225 formulations exactes ont été comparées à leur ancien texte sur la même action. Les faits préalables, les retours acquis et les références de contexte ont été vérifiés séparément.
- Les producteurs F sont restés inchangés pendant cette revue. La projection du registre est un calcul après revue, distinct du reçu natif figé avant admission.

Le reçu natif conserve **0 blanc, 225 orange, 0 absent**. La projection isolée du catalogue F donne **218 blancs, 7 orange, 0 absent**. Elle n’active pas ce catalogue dans le dépôt. L’intégration doit rejouer la projection contre le registre complet après activation.

| Niveau | Actions | Why blanc / orange | Check blanc / orange | Observed blanc / orange |
| --- | ---: | ---: | ---: | ---: |
| 1 | 4 | 4 / 0 | 4 / 0 | 4 / 0 |
| 2 | 7 | 7 / 0 | 7 / 0 | 7 / 0 |
| 3 | 14 | 14 / 0 | 14 / 0 | 14 / 0 |
| 4 | 16 | 16 / 0 | 16 / 0 | 16 / 0 |
| 5 | 21 | 19 / 2 | 21 / 0 | 21 / 0 |
| 6 | 13 | 8 / 5 | 13 / 0 | 13 / 0 |
| Total | 75 | 68 / 7 | 75 / 0 | 75 / 0 |

## Les cinq sous-notes

| Axe | Note /5 | Motif |
| --- | ---: | --- |
| Clarté et vocabulaire | 4 | Les 225 champs ont été relus. La première explication du plan est conservée puis les continuations nomment le nouveau motif, la cible et le retour utile : 63 passe à 181 mots et 64 à 97 mots. Les priorités et contraintes distinctes de 5/12/13/26/27/28/29 sont explicites. Il reste trois raisons qui cachent une exigence derrière un nombre (48/60/67), quatre qui ne disent pas pourquoi la position vide au-dessus ne reçoit aucun effet (65/73/74/75), ainsi que de longues listes de réparations croisées 42/45. Ces sept Why ne sont pas admis. |
| Fidélité | 4 | Les 75 choix, attentes préalables, preuves déjà acquises, faits de comparaison et retours physiques ont été rapprochés de leurs captures natives. La priorité au nombre de motifs précède maintenant le départage gauche/haut; les exclusions et égalités utiles sont préservées dans les cas corrigés. L’effet inconnu reste inconnu avant son test. Les sept omissions ou repères trompeurs nouvellement relevés empêchent une note maximale; la fidélité AST/source ne les approuve pas. |
| Enchaînement | 4.5 | La continuation 64 cite réellement le plan et le test 63. Le contexte court possède la première phrase et un retour réellement acquis; les tests sans ce contexte rétablissent l’explication complète. Les six fins 4/11/25/41/62/75 décrivent la dernière modification physique sur Frame 1 puis la complétion officielle. Les préparations 31–34 distinguent le changement connu de l’effet suivant inconnu; le lien vers le test rouge 37 et les rappels des restaurations 69/70/73/75 peuvent encore être plus directs. |
| Utilité des preuves | 4.5 | Les 225 champs restent liés aux phrases exactes, aux empreintes des producteurs 4f9d2632, aux lignes préalables/exécutées/acquises et aux images publiques vérifiées. Le repère central a son essai mesuré avant action 1 : 28 relations sur 32, contre 20 pour la référence constante. Les actions 63/64 réutilisent ce reçu et 64 cite le retour réel 63. Les vérifications des zones vides ont aussi permis de retenir des phrases insuffisantes. Le parent a contrôlé les ouvertures de preuve 63/64/75 ; cette revue ne prétend pas avoir parcouru tous les accès graphiques du site. |
| Couverture décisive | 5 | 39/39 moments repérés disposent des trois textes composés, des faits source et d’une preuve préalable. Valeur = 5 × 39/39, arrondie à 0,1. Ce calcul mesure le contenu candidat disponible et ne vaut pas admission sémantique. |

Calcul : `(4 + 4 + 4,5 + 4,5 + 5) / 5 = 4,4`. Les 39/39 moments décisifs indiquent la présence des trois textes, des faits et d’une preuve préalable. Ils ne transforment pas les sept raisons retenues en phrases admises.

La revue est complète sur cette trajectoire native : 75/75 opérations, 36/36 formes de raisons observées, 225 champs séparément relus. La note demeure provisoire : toutes les branches futures ne sont pas couvertes et des défauts concrets restent ouverts. Les notes historiques restent **E : 4,0/5 sur `d634ed055be4d381f9fcf57d31f436cc0c84a3a8`**, et **C : 3,2/5 sur `71ad8b32e1f0f18529e4221438ab02c45392f625`**. Aucun de leurs jugements ou compteurs n’a été réécrit.

## Pourquoi sept raisons restent orange

| Action | Question encore sans réponse | Preuve qui montre la lacune | Décision indépendante |
| --- | --- | --- | --- |
| L5, 48 | Pourquoi la cellule doit-elle précisément devenir purple, et pas seulement cesser d’être green ? | Le carré blanc du motif violet à `(10, 32)` impose purple à `(18, 40)`. La phrase le remplace par « 2 other squares supply 2 additional requirements ». | Why orange ; Check et Observed blancs. |
| L5, 60 | Quelle exigence donne la couleur purple au-delà de l’exclusion green ? | Le motif violet à `(42, 16)` impose purple à `(50, 24)`. La phrase masque cette égalité derrière le même comptage. | Why orange ; Check et Observed blancs. |
| L6, 67 | Pourquoi la cellule au-dessus doit-elle aussi devenir green ? | Les carrés blancs des motifs verts à `(40, 26)` et `(24, 34)` imposent green à `(32, 26)` et `(32, 34)`. La raison décrit la cellule sélectionnée puis compte les trois autres exigences. | Why orange ; Check et Observed blancs. |
| L6, 65, 73 et 74 | Pourquoi le contrôle dirigé vers le haut ne change-t-il qu’une cellule ? | La place du voisin est vide. La phrase nomme pourtant « the cell directly above » sans expliquer cette limite de l’effet. | Why orange ; Check et Observed blancs. |
| L6, 75 | Pourquoi le dernier contrôle vers le haut n’a-t-il aucun second effet ? | Le site supérieur sort du haut du champ et sa portion visible est du fond vide. La phrase conserve le même voisin implicite. Le changement final du selected cell et la victoire sont bien attestés. | Why orange ; Check et Observed blancs, y compris la fin physique du niveau. |

Le cas 55 a été lu distinctement : ses trois carrés gris imposent tous la même exclusion green à la même cellule. Le nombre de contraintes y est superflu mais ne cache pas une couleur ou une seconde cellule décisive. Son avis favorable n’autorise pas 48 ou 60 : les gardes actuels les séparent. Un test élargit volontairement le garde de 55 ; le contrôle anticollision suspend alors ce Why sans suspendre ses Check et Observed.

Le parent a confirmé le maintien en orange des quatre voisins absents. Aucun producteur n’a été corrigé après le gel F ; ces lacunes restent la prochaine cible.

## Comparaisons exactes sur les mêmes actions

Les citations ci-dessous viennent des trois paquets réellement produits : ancien texte conservé dans le natif F, texte composé E au SHA E, et texte composé F au SHA F. Les [225 comparaisons](ft09-f-editorial-comparisons.json) conservent les formulations entières et chaque avis ; les exemples suivants ne les remplacent pas.

### L2, action 5 — priorité au nombre de motifs

La priorité aux deux motifs précède maintenant le départage spatial. Une couleur exigée reste distincte d’un effet de clic encore inconnu.

**Ancienne formulation de la même action**

> The cell at row 31, column 21 disagrees with the constraints from example positions at row 39, column 29 and row 23, column 29. The cell is blue and the examples call for orange. SIC breaks the tie by checking the leftmost cell first, then the uppermost. SIC still needs to measure the effect of the click.

**Composition E — `d634ed05`**

> The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (32, 42) has a white square above and to the left of its orange center, so the large cell above and to the left of this pattern must match orange. The cell at pixel (24, 34) is blue. The white square of the pattern at pixel (32, 26) requires the selected blue cell to match orange. The effect of this click is unknown. SIC tests the click at pixel (24, 34) to identify the next color. SIC selects the leftmost cell first among 7 eligible cells. The uppermost row resolves the remaining ties.

**Composition F — `4f9d2632`**

> The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The white square above and to the left of the orange center of the small pattern at pixel (32, 42) requires the blue cell at pixel (24, 34) above and to the left of this pattern to match orange. The white square of the pattern at pixel (32, 26) requires the selected blue cell to match orange. The effect of this click is unknown. SIC tests the click at pixel (24, 34) to identify the next color. SIC gives priority to eligible cells with the most pattern requirements. SIC selects the leftmost cell first among 2 tied cells. The uppermost row resolves the remaining ties.

### L3, action 12 — couleur requise conservée

Le lecteur voit maintenant l’égalité orange, en plus de l’exclusion red. Le choix parmi les candidats soutenus par trois motifs est explicite.

**Ancienne formulation de la même action**

> The cell at row 21, column 29 disagrees with the constraints from example positions at row 29, column 21, row 29, column 37, and row 13, column 29. The cell is red and the examples call for orange. SIC breaks the tie by checking the leftmost cell first, then the uppermost. SIC still needs to measure the effect of the click.

**Composition E — `d634ed05`**

> The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (24, 32) has a gray square above and to the right of its red center, so the large cell above and to the right of this pattern must differ from red. The cell at pixel (32, 24) is red. 2 other squares supply 2 additional requirements for the selected cell. The effect of this click is unknown. SIC tests the click at pixel (32, 24) to identify the next color. SIC selects the leftmost cell first among 14 eligible cells. The uppermost row resolves the remaining ties.

**Composition F — `4f9d2632`**

> The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The gray square above and to the right of the red center of the small pattern at pixel (24, 32) requires the red cell at pixel (32, 24) above and to the right of this pattern to differ from red. The white square of the pattern at pixel (32, 16) requires the selected red cell to match orange. The effect of this click is unknown. SIC tests the click at pixel (32, 24) to identify the next color. SIC gives priority to eligible cells with the most pattern requirements. SIC selects the leftmost cell first among 2 tied cells. The uppermost row resolves the remaining ties.

### L4, action 26 — exclusions déjà satisfaites

Le rouge futur doit rester compatible avec les exclusions orange. F garde cette condition déjà satisfaite dans l’état bleu, au lieu de la réduire à un nombre.

**Ancienne formulation de la même action**

> The cell at row 31, column 29 disagrees with the constraints from example positions at row 23, column 37, row 39, column 29, and row 23, column 21. The examples rule out the cell’s current color, blue. SIC tries the cell with more example positions to compare first. SIC still needs to measure the effect of the click.

**Composition E — `d634ed05`**

> The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (40, 26) has a gray square below and to the left of its blue center, so the large cell below and to the left of this pattern must differ from blue. The cell at pixel (32, 34) is blue. 2 other squares supply 2 additional requirements for the selected cell. The effect of this click is unknown. SIC tests the click at pixel (32, 34) to identify the next color. SIC selects the blue cell at pixel (32, 34) because 3 patterns give requirements for this cell, while 2 patterns give requirements for the next candidate.

**Composition F — `4f9d2632`**

> The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The gray square below and to the left of the blue center of the small pattern at pixel (40, 26) requires the blue cell at pixel (32, 34) below and to the left of this pattern to differ from blue. The gray squares of the patterns at pixel (32, 42) and pixel (24, 26) require the selected blue cell to differ from orange. The effect of this click is unknown. SIC tests the click at pixel (32, 34) to identify the next color. SIC selects the blue cell at pixel (32, 34) because 3 patterns give requirements for this cell, while 2 patterns give requirements for the next candidate.

### L6, action 63 — premier motif, essai et restauration

F garde le motif vert central, la cellule jaune ciblée, l’effet supérieur encore inconnu et le risque temporaire. Le clic de restauration doit préserver le nouveau vert sélectionné. Cette première explication n’est pas répétée intégralement à 64.

**Ancienne formulation de la même action**

> The marking at row 39, column 45 suggests a control. SIC needs to verify which cells it changes to decide whether it can make the field match the examples.

**Composition E — `d634ed05`**

> The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (48, 50) has a white square directly above its green center, so the large cell directly above this pattern must match green. The cell at pixel (48, 42) is yellow. The gray square of the pattern at pixel (40, 26) requires the yellow cell directly above the selected cell to differ from green. The magenta mark points toward the cell directly above the selected cell. The effect of this click is unknown. SIC tests the click at pixel (48, 42) before the planned repair to verify the predicted change of 2 cells. The yellow cell directly above the selected cell would change temporarily to green, although green does not satisfy the requirement of this cell. The planned click at pixel (48, 34) would restore this cell to yellow, while the selected cell would stay green. The predicted changes would leave 12 unmatched cells. The plan with 13 clicks can satisfy 22 requirements if tests confirm the predicted effects.

**Composition F — `4f9d2632`**

> The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The white square directly above the green center of the small pattern at pixel (48, 50) requires the yellow cell at pixel (48, 42) directly above this pattern to match green. The gray square of the pattern at pixel (40, 26) requires the yellow cell directly above the selected cell to differ from green. The magenta mark points toward the cell directly above the selected cell. The effect of this click is unknown. SIC tests the click at pixel (48, 42) before the planned repair to verify the predicted change of 2 cells. The yellow cell directly above the selected cell would change temporarily to green, although green does not satisfy the requirement of this cell. The planned click at pixel (48, 34) would restore this cell to yellow, while the selected cell would stay green. The predicted changes would leave 12 unmatched cells. The plan with 13 clicks can satisfy 22 requirements if tests confirm the predicted effects.

### L6, action 64 — continuation soutenue par le retour 63

La phrase nomme le plan et le test 63, puis décrit seulement la nouvelle correspondance, le motif supérieur protégé et le progrès attendu. La preuve source garde le texte d’origine et son retour acquis.

**Ancienne formulation de la même action**

> The repair uses the measured effect of the control at row 39, column 21 to make the field match the examples.

**Composition E — `d634ed05`**

> The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The small pattern at pixel (24, 34) has a white square directly below its green center, so the large cell directly below this pattern must match green. The cell at pixel (24, 42) is yellow. The magenta mark points toward the cell directly above the selected cell. The neighbor directly above the selected cell is a pattern, so this pattern should stay unchanged. Action 63 confirmed the effect of this type of control. This click should reduce the mismatches from 12 cells to 11 cells. This click belongs to the earlier repair plan of 12 clicks, and this plan can satisfy all 22 requirements. 1 cell would remain unmatched without this click.

**Composition F — `4f9d2632`**

> SIC continues the repair plan from action 63. The white square directly below the green center of the small pattern at pixel (24, 34) requires the yellow cell at pixel (24, 42) directly below this pattern to match green. The magenta mark points toward the cell directly above the selected cell. The neighbor directly above the selected cell is a pattern, so this pattern should stay unchanged. Action 63 confirmed the effect of this type of control. This click should reduce the mismatches from 12 cells to 11 cells. 1 cell would remain unmatched without this click.

### L6, action 75 — fin physique indépendante du Why

F décrit la dernière cellule green devenue yellow sur Frame 1, la conservation du reste, puis la fin officielle du niveau. Ce champ est accepté malgré le Why retenu pour le voisin absent.

**Ancienne formulation de la même action**

> The winning animation shows all the predicted field edits, with the other cells preserved. The game recorded another completed level.

**Composition E — `d634ed05`**

> SIC completed level 6.

**Composition F — `4f9d2632`**

> Frame 1 shows that the selected green cell changed to yellow. The rest of the field stayed unchanged. SIC completed level 6.

## Lecture demandée : actions 63 et 64

À 63, regarder le petit motif au centre vert à `(48, 50)`, son carré blanc directement au-dessus, puis la cellule jaune à `(48, 42)`. Le centre sert de référence de couleur. Le carré blanc demande green pour la cellule alignée au-dessus. Le repère magenta vise également le voisin au-dessus de cette cellule : le test prévoit donc deux changements, dont un temporairement mauvais. Le clic prévu à `(48, 34)` restaurera ce voisin tout en conservant la nouvelle cellule verte.

Le panneau de preuve doit montrer le plateau avant la commande, les deux correspondances consommées et la comparaison qui a établi le repère avant l’action 1. Ce reçu explique 28 relations sur 32 avec les centres de motifs, contre 20 pour la référence constante, avec un ajustement retenu. Les coordonnées servent à retrouver cette correspondance ; elles ne remplacent pas la relation visuelle.

À 64, regarder le motif vert à `(24, 34)` et son carré blanc en dessous, puis la cellule jaune à `(24, 42)`. Check prévoit yellow→green pour cette cellule et la conservation du reste. Le motif situé juste au-dessus doit rester intact. Observed constate ce changement précis. La raison cite le retour acquis de 63 comme preuve de l’effet de ce type de contrôle. Le lien d’origine conduit à la première explication et à son retour, au lieu de répéter ses 181 mots.

**Check 63**

> Check whether the yellow cell directly above the selected cell and the selected yellow cell change to green. Check that the rest of the field stays unchanged.

**Observed 63**

> The yellow cell directly above the selected cell and the selected yellow cell changed to green. The rest of the field stayed unchanged.

**Check 64**

> Check that the selected yellow cell changes to green. Check that the rest of the field stays unchanged.

**Observed 64**

> The selected yellow cell changed to green. The rest of the field stayed unchanged.

## Preuves, tests et limites

Le [paquet source F](ft09-f-editorial-source-proof.json.gz) conserve les empreintes des producteurs, les phrases, les clauses, les faits préalables, les commandes, les retours et les positions dans les journaux. Les six contrôles de chaque action sont vrais : commande/retour identiques au témoin public retenu, capture avant commande, composition depuis les faits, preuves disponibles avant le geste, résultat reconstruit depuis le retour, et premier contexte retenu lorsqu’il est utilisé. Les images publiques du témoin `c570fb3a5caaaf46a426182c676dadf97d4abff4` servent à la relecture visuelle après vérification de leur identité avec les commandes et retours F ; leur ancien SHA n’est pas présenté comme le producteur des phrases F.

**42 tests ciblés réussis.** Ils couvrent les 225 champs F, les 225 champs E archivés, l’anticollision du Why 55 avec les refus 48/60, l’ordre de priorité, les contraintes, le retour contradictoire, la reconstruction sans contexte antérieur, les cellules/repères déplacés ou recolorés et les effets physiques. Le test des 225 champs passe par le compilateur réel du registre et par la présentation réelle des champs. Ces succès contrôlent les liens et les gardes ; ils ne créent pas les jugements de clarté. Le test historique de reconstruction des résultats comparait auparavant le moteur actuel à un ancien AST. Sa partie consacrée à Observed est maintenant liée au paquet F, avec empreintes exactes des plateaux avant/après et toutes les images de la fin ; les anciens faits et les artefacts E restent archivés. Le contrôle TypeScript passe également.

Les listes de voisins aux actions 42 et 45 restent longues. Aux actions 31–34, le passage par red est une préparation correcte, mais la phrase pourrait annoncer plus clairement quand le nouveau test red→orange de 37 interviendra. Les restaurations 69/70/73/75 pourraient rappeler directement le sous-but auquel elles répondent. Ces limites expliquent une note de 4,4 et l’absence de prétention à 5/5.

## Reproduire le catalogue et sa projection

Le catalogue F reste séparé de l’archive E. Depuis un checkout contenant les mêmes producteurs F :

```bash
node scripts/build-sic-ft09-editorial-catalogue.mjs docs/diagnostics/sic-choice-rationale-109/ft09-f-editorial-source-proof.json.gz --candidate f --notes docs/diagnostics/sic-choice-rationale-109/ft09-f-qualification-review-notes.json
node scripts/project-sic-ft09-editorial-admission.mjs docs/diagnostics/sic-choice-rationale-109/ft09-f-editorial-source-proof.json.gz docs/diagnostics/sic-choice-rationale-109/ft09-f-editorial-comparisons.json docs/diagnostics/sic-choice-rationale-109/ft09-f-editorial-admission-projection.json --catalogue docs/diagnostics/sic-choice-rationale-109/review-ft09-candidate-f.json
node --test tests/sic-ft09-f-editorial-admission.test.ts tests/sic-ft09-e-editorial-admission.test.ts tests/sic-editorial-admission-conflicts.test.mjs tests/sic-field-clarity-proof.test.ts tests/sic-field-correspondence-causality.test.ts tests/sic-field-prefix-rationale.test.ts tests/sic-choice-field-rationale.test.ts tests/sic-field-completion-clarity.test.ts tests/sic-ft09-complete-causality.test.ts
```

Après activation explicite du catalogue dans le dépôt de livraison, retirer l’option `--catalogue` pour projeter contre le registre complet. Conserver séparément le reçu natif F et cette projection après revue.

Pour reconstruire la note native, utiliser le manifeste, le corpus et la revue ci-dessous. Pour un nouveau rejeu éventuel, conserver explicitement `SIC_REPLAY_REFERENCES=docs/architecture/sic-replay-reference-levels-20261126.json` (SHA-256 `6e5332322bd7d46e8f25babc72eafd086059f65984931e6b3c3277303f482f56`) et vérifier les plafonds dans le manifeste avant exécution. Aucun nouveau rejeu global n’a été lancé par cette revue.

- [Jugements des 225 champs](ft09-f-qualification-review-notes.json).
- [Comparaisons compilées et formulations exactes](ft09-f-editorial-comparisons.json).
- [Catalogue F séparé](review-ft09-candidate-f.json) et [archive E inchangée](review-ft09-candidate-e.json).
- [Projection des 225 affichages](ft09-f-editorial-admission-projection.json).
- [Reçu natif F](candidate-f-ft09-native-quality-receipt.json), [manifeste du corpus](ft09-f-native-quality-manifest.json) et [corpus F](ft09-f-native-quality-corpus.json.gz).
- [Jugements des axes](ft09-f-native-quality-review.json) et [cinq sous-notes calculées](ft09-f-native-quality-ratings.json).

## Point de reprise

Producteurs natifs F gelés, 225 champs relus, sept Why retenus, 42 tests ciblés réussis. La prochaine étape d’intégration est l’activation explicite du catalogue F, la projection contre le registre complet, puis le contrôle du parcours et des liens de preuve dans la livraison. La prochaine correction de texte doit traiter les exigences masquées et les voisins absents à partir des faits du moteur ; elle aura son propre SHA et son propre rejeu. Les conclusions présentes restent attachées à `4f9d2632`.
