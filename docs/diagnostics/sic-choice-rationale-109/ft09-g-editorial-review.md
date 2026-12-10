# FT09 G — revue chronologique et admission indépendante des champs

Source native : **`81e97572a31cb2b1592d21ab0f71e86de0d32066`**. Rejeu local propre depuis L1 : **six niveaux, 75 actions, aucune récupération**. Ce rapport ne constitue pas une campagne complète G des 109 jeux.

## Résultat de la lecture

**Les 225 phrases ont été relues, chacune avec son ancienne phrase orange sur la même action.** Les 75 Why, 75 Check et 75 Observed reçoivent un avis favorable sur leur texte exact et leur preuve. Cette décision constate une amélioration comparative ; elle ne déclare pas la lecture parfaite.

La note G proposée et compilable est **4,5/5**, avec **clarté 4 ; fidélité 4,5 ; enchaînement 4,5 ; preuves 4,5 ; couverture décisive 5**. Les 38 moments mécaniquement repérés possèdent les trois phrases candidates et leurs faits préalables. Ce 38/38 est distinct du jugement de compréhension. La note F **4,4/5** reste à la source `4f9d2632` et à sa revue propre.

Les champs effectivement blancs dans le viewer dépendent encore de l’activation du catalogue G et de sa projection. Le reçu natif figé n’est pas réécrit avec les couleurs acquises après revue.

## Ce que les sept Why précédemment retenus expliquent maintenant

| Action | Difficulté relevée sur F | Ce que G rend explicite |
| --- | --- | --- |
| 48 | L’égalité violette était masquée par un nombre. | Le carré blanc du motif au centre violet en (10,32) exige le violet pour la cellule sélectionnée en (18,40), en plus de l’exclusion du vert. |
| 60 | L’autre égalité violette était masquée. | Le motif violet en (42,16) exige le violet en (50,24). |
| 65 | Un voisin était nommé alors que la position était vide. | La position supérieure est vide ; seule la cellule choisie doit changer. |
| 67 | Le motif de changement de la cellule supérieure était absent. | Les carrés blancs des motifs en (40,26) et (24,34) exigent aussi le vert pour cette cellule supérieure. |
| 73 | L’effet supérieur manquant était inexpliqué. | La position au-dessus de la cellule restaurée est vide. |
| 74 | Même omission. | La position supérieure est vide, ce qui explique l’effet sur une seule cellule. |
| 75 | Le dernier effet semblait viser un voisin inexistant. | La position supérieure est hors du champ ; la cellule sélectionnée passe du vert au jaune et le dernier écart disparaît. |

Ces constats viennent des phrases et faits G relus. Ils ne modifient pas les sept refus historiques F.

## Actions 63, 64 et 75 : ce que le lecteur peut reconstruire

Le repère de couleur est le centre du petit motif. Ses carrés blancs et gris expriment respectivement une égalité ou une différence avec cette couleur. L’alignement a été mesuré avant la première action : 28 relations correctes sur 32, contre 20 pour la comparaison constante. Cette preuve initiale est retenue aux niveaux suivants ; elle n’est pas présentée comme une nouvelle découverte au geste 63.

### Action 63, niveau 6

**Why orange de la même action**

> The marking at row 39, column 45 suggests a control. SIC needs to verify which cells it changes to decide whether it can make the field match the examples.

**Why composé G relu**

> SIC tests the yellow cell at pixel (48, 42) before the planned repair to verify the predicted change of 2 cells. The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The white square directly above the green center of the small pattern at pixel (48, 50) requires the yellow cell at pixel (48, 42) directly above this pattern to match green. The gray square of the pattern at pixel (40, 26) requires the yellow cell directly above the selected cell to differ from green. The magenta mark points toward the cell directly above the selected cell. The effect of this click is unknown. The yellow cell directly above the selected cell would change temporarily to green, although green does not satisfy the requirement of this cell. The planned click at pixel (48, 34) would restore this cell to yellow, while the selected cell would stay green. The predicted changes would leave 12 unmatched cells. The plan with 13 clicks can satisfy 22 requirements if tests confirm the predicted effects.

**Check composé G relu**

> Check whether the yellow cell directly above the selected cell and the selected yellow cell change to green. Check that the rest of the field stays unchanged.

**Observed composé G relu**

> The yellow cell directly above the selected cell and the selected yellow cell changed to green. The rest of the field stayed unchanged.

Le lecteur peut suivre le compromis : la cellule en (48,42) doit devenir verte, tandis que celle au-dessus devrait rester non verte. Le signe magenta suggère un effet vers le haut, encore à tester. La restauration prévue en (48,34) remettrait cette cellule au jaune sans défaire le nouveau vert plus bas. Le retour confirme effectivement les deux changements de couleur. Le plan reste conditionné par les tests ; aucun résultat futur ne sert à inventer la raison préalable.

### Action 64, niveau 6

**Why orange de la même action**

> The repair uses the measured effect of the control at row 39, column 21 to make the field match the examples.

**Why composé G relu**

> SIC continues the repair plan from action 63. The white square directly below the green center of the small pattern at pixel (24, 34) requires the yellow cell at pixel (24, 42) directly below this pattern to match green. The magenta mark points toward the position directly above the selected cell. The neighbor directly above the selected cell is a pattern, so this pattern should stay unchanged. Action 63 confirmed the effect of this type of control. This click should reduce the mismatches from 12 cells to 11 cells. 1 cell would remain unmatched without this click.

**Check composé G relu**

> Check that the selected yellow cell changes to green. Check that the rest of the field stays unchanged.

**Observed composé G relu**

> The selected yellow cell changed to green. The rest of the field stayed unchanged.

Le geste 64 se fonde sur le retour réellement acquis au 63. Il désigne un autre motif vert et la cellule jaune placée dessous. La position visée par le signe magenta contient ici un motif, ce qui explique pourquoi le contrôle porte sur un changement unique. Le nombre de cellules non conformes passe de douze à onze.

### Action 75, niveau 6

**Why orange de la même action**

> The repair uses the measured effect of the control at row 7, column 5 to make the field match the examples.

**Why composé G relu**

> The return of action 74 supported the prediction. SIC continues the repair plan from the earlier explanation. The gray square directly to the left of the green center of the small pattern at pixel (16, 10) requires the green cell at pixel (8, 10) directly to the left of this pattern to differ from green. The magenta mark points toward the position directly above the selected cell. The position directly above the selected cell is outside the field. The earlier test confirmed the effect of this type of control. This click should reduce the mismatches from 1 cell to 0 cells. 1 cell would remain unmatched without this click.

**Check composé G relu**

> Check that the selected green cell changes to yellow. Check that the rest of the field stays unchanged.

**Observed composé G relu**

> Frame 1 shows that the selected green cell changed to yellow. The rest of the field stayed unchanged. SIC completed level 6.

Le dernier carré gris demande que la cellule à gauche du motif vert soit d’une autre couleur. Le contrôle vers le haut pointe maintenant hors du champ. La dernière action restaure le jaune, ce que montre la première image du retour, puis le jeu déclare le niveau terminé. Elle répare aussi la régression créée au geste 72 ; le texte pourrait encore citer ce lien plus directement.

## Lecture du parcours dans l’ordre

Aux niveaux 1 à 3, SIC mesure un premier changement de couleur, le reproduit sur une autre cellule, puis réutilise l’effet acquis. Le texte distingue les contraintes de couleur des observations sur la commande. Les priorités comptent les motifs qui contraignent une cellule avant de départager les égalités par position.

Au niveau 4, SIC connaît d’abord bleu vers rouge, alors que plusieurs cellules doivent finir orange. Les gestes 31–34 expliquent l’état intermédiaire et laissent le changement suivant inconnu. Le geste 37 mesure ensuite rouge vers orange et le 38 le confirme sur une seconde cellule. Les réparations qui suivent sont fondées sur ces retours.

Au niveau 5, le premier contrôle marqué peut modifier cinq cellules. Les raisons expliquent les contraintes des cellules concernées et les restaurations prévues. Les comptes de 46 à 62 diminuent sur l’état actuel, de dix-sept écarts à zéro ; ils ne répètent pas un ancien total de plan.

Au niveau 6, le geste 63 apprend l’effet supérieur. Les gestes suivants contrôlent chaque retour et distinguent une cellule, un motif, une position vide ou une position extérieure au champ. Les restaurations conservent la nouvelle couleur utile pendant qu’elles réparent un effet secondaire.

## Limites maintenues dans la note

- Les Why 42, 44 et 45 font respectivement **268, 219 et 245 mots**. Ils apportent des liens causaux absents du texte orange, mais leur accumulation de contraintes ralentit la lecture. Leur admission comparative ne vaut pas une note de clarté maximale.
- Les restaurations 69, 70, 73 et 75 gagneraient à rappeler directement la régression créée par 63, 66, 71 et 72. Les faits sont présents, mais le lecteur doit encore relier deux passages.
- Les références « earlier explanation » reposent sur un contexte antérieur conservé et acquis. L’interface doit garder les liens directs ; retirer cette première explication impose de réintroduire le contexte complet.
- Les images publiques avant/après 63, 64 et 75 ont été inspectées. Cette revue ne prouve pas l’ouverture de toutes les preuves cliquables sur le site livré.
- Aucun avis n’est transféré à un autre jeu, à un autre SHA de producteur, ou à une phrase seulement similaire.

## Preuve et contrôles

Les trois reçus locaux G FT09/SPOR/ESCT retrouvés ont été comparés octet pour octet avec leurs copies natives. Les empreintes des reçus, des six archives comprimées et de leur contenu décompressé correspondent au point de reprise. Pour FT09, les 14 fichiers source de la preuve correspondent au commit G.

La préparation FT09 a été réexécutée depuis les journaux natifs retrouvés. Elle a reconstruit les 75 commandes, les faits capturés avant chaque commande, les attentes, les retours, les preuves déjà connues, les contextes antérieurs et l’induction du premier motif. Le nouveau `source-proof.json` est identique octet pour octet au paquet retrouvé.

Les **38 contre-épreuves ciblées passent** : changement de couleur centrale et de choix, ancrage non central tourné, retrait de la seconde observation, contre-exemple de transition, retrait de restauration, contexte antérieur manquant, géométrie de voisin modifiée, retour physique altéré, et animation de victoire absente ou contradictoire. La projection d’une preuve ne crée pas une approbation éditoriale ; les 225 jugements écrits en sont l’entrée distincte.

Le compilateur produit 75 variantes, six critères, **225 attestations éditoriales valides et aucun conflit d’admission**. Les notes complètes sont dans `ft09-g-qualification-review-notes.json`, les anciennes et nouvelles phrases exactes dans `ft09-g-editorial-comparisons.json`, et le catalogue dans `review-ft09-candidate-g.json`.

### Reproduction

```bash
node scripts/prepare-sic-ft09-editorial-review.mjs /absolute/path/ft09-g.jsonl /absolute/path/reading-packet
node scripts/build-sic-ft09-editorial-catalogue.mjs /absolute/path/reading-packet/source-proof.json --candidate g --notes docs/diagnostics/sic-choice-rationale-109/ft09-g-qualification-review-notes.json
```

Utiliser un checkout dont les producteurs correspondent à `81e97572`. Compiler ensuite le registre actif, projeter les trois canaux et contrôler le viewer séparément.

## Registre de lecture des 75 opérations

| Action | Niveau | Avis Why / Check / Observed | Observation de lecture |
| ---: | ---: | --- | --- |
| 1 | 1 | accepté / accepté / accepté | The first reason makes the small pattern center a color reference, identifies the white square and blue target, and separates a required red color from an unknown click effect. The leftmost/uppermost order is correctly presented as a tie break, not as evidence of a better effect. |
| 2 | 1 | accepté / accepté / accepté | The blue-to-red change from action 1 motivates a second-cell test. Requiring two distinct cells explains why SIC does not immediately claim a general rule. The white square and left-side target are identifiable. |
| 3 | 1 | accepté / accepté / accepté | The two measured blue-to-red cases now justify reuse for the lower-left cell. The reader can distinguish the newly established effect from the older pattern alignment. |
| 4 | 1 | accepté / accepté / accepté | The previous return is explicitly linked to this final right-side target. The known color change repairs its one remaining requirement; the accompanying return records the actual completion. |
| 5 | 2 | accepté / accepté / accepté | At the new level, the orange center and two white-square constraints explain the shared target. The text introduces the unknown effect again and names requirement count before the spatial tie break. |
| 6 | 2 | accepté / accepté / accepté | The second test retains uncertainty, names both pattern requirements, and explicitly compares two contributing patterns with one for the next candidate. This explains why this location is chosen now. |
| 7 | 2 | accepté / accepté / accepté | The newly confirmed blue-to-orange effect is applied to the upper-left target of the upper orange pattern. Five eligible cells remain, with an explicit spatial tie break. |
| 8 | 2 | accepté / accepté / accepté | Action 7 supplies the previous supported return. The next blue cell is directly left of the upper orange pattern, and its white square requires orange. |
| 9 | 2 | accepté / accepté / accepté | Action 8 supplies the previous supported return. The lower-left target of the lower orange pattern is now selected among three eligible cells. |
| 10 | 2 | accepté / accepté / accepté | The lower orange pattern requires its directly lower cell to match orange. The preceding return and two-cell tie explain this continuation. |
| 11 | 2 | accepté / accepté / accepté | The right-side cell is the last eligible blue cell for this level. The reason preserves the measured effect and the white-square requirement rather than announcing victory prematurely. |
| 12 | 3 | accepté / accepté / accepté | The red-pattern exclusion and orange-pattern equality identify the allowed color without assuming the click effect. Two red-pattern exclusions are equivalent; the additional equality is retained rather than hidden by a count. |
| 13 | 3 | accepté / accepté / accepté | A second red cell tests the observed red-to-orange change. Three contributing patterns versus one for the next candidate explains its priority; the gray exclusion and white equality remain distinct. |
| 14 | 3 | accepté / accepté / accepté | A gray square forbids the current red color at the left-side cell; the measured orange result satisfies that exclusion. The twelve-cell spatial ordering remains an ordering rule. |
| 15 | 3 | accepté / accepté / accepté | Action 14 confirms the previous change. This gray square excludes red at the directly left target, so the same measured rewrite is useful here. |
| 16 | 3 | accepté / accepté / accepté | The upper-left cell of the upper orange pattern has a white-square equality. Its location and required orange color are explicit. |
| 17 | 3 | accepté / accepté / accepté | The next target lies directly left of the upper orange pattern. The return from action 16 supports continuing the acquired effect. |
| 18 | 3 | accepté / accepté / accepté | The lower orange pattern now supplies the white-square requirement at its left-side target. The color requirement and continuing effect remain separate facts. |
| 19 | 3 | accepté / accepté / accepté | The target below and left of the lower orange pattern must match its orange center. The preceding return supports continuing the same rule. |
| 20 | 3 | accepté / accepté / accepté | The target above the upper orange pattern is identified by its white square. The six remaining eligible cells explain why an ordering rule is still needed. |
| 21 | 3 | accepté / accepté / accepté | The white square below the lower orange center identifies the next red-to-orange repair. The previous return is cited before the new action. |
| 22 | 3 | accepté / accepté / accepté | The upper-right target of the upper orange pattern is locally grounded. Four eligible cells remain and the spatial tie is stated. |
| 23 | 3 | accepté / accepté / accepté | The lower-right target of the lower orange pattern is grounded by its white square. The previous return and three eligible cells are distinguished. |
| 24 | 3 | accepté / accepté / accepté | The right red pattern requires its directly right cell to differ from red. The acquired orange rewrite meets that constraint, with two candidates left. |
| 25 | 3 | accepté / accepté / accepté | The final lower-right cell is constrained by a gray square of the right red pattern. The known rewrite is justified before the separate completion result. |
| 26 | 4 | accepté / accepté / accepté | The new level combines a blue exclusion with two orange exclusions for the selected cell. Three pattern requirements versus two for the next candidate explains the probe location; the next click color stays unknown. |
| 27 | 4 | accepté / accepté / accepté | This second blue-cell test is intended to confirm blue-to-red even though the final target color is orange. The text explicitly keeps the test purpose; it does not claim that this one step finishes the orange requirement. |
| 28 | 4 | accepté / accepté / accepté | Both blue and orange are excluded at the upper target. The now-confirmed red rewrite satisfies both requirements, with spatial order resolving three equal candidates. |
| 29 | 4 | accepté / accepté / accepté | The next target lies between the blue and orange patterns and must differ from both. The earlier return and two-candidate tie are explicit. |
| 30 | 4 | accepté / accepté / accepté | Two requirements for this target outrank one for the next candidate. The measured red rewrite meets both exclusions; the numerical priority has an actual comparator. |
| 31 | 4 | accepté / accepté / accepté | The target ultimately needs orange, while only the blue-to-red transition is known. The text calls red an intermediate state and explicitly says the next change is unknown. |
| 32 | 4 | accepté / accepté / accepté | This target is prepared in red so a later click can discover an allowed color. Six measured blue-to-red examples support only the first transition, not the unknown second one. |
| 33 | 4 | accepté / accepté / accepté | The directly lower cell of the orange pattern is prepared using the acquired transition. The text preserves uncertainty about the following click and reports seven supporting cells. |
| 34 | 4 | accepté / accepté / accepté | The lower-right orange-pattern target is prepared in the known intermediate red state. The next effect is still unknown, despite eight confirming blue-to-red cells. |
| 35 | 4 | accepté / accepté / accepté | Unlike the orange-equality preparation cells, this gray-square target merely excludes blue. The known red rewrite therefore satisfies the local requirement immediately. |
| 36 | 4 | accepté / accepté / accepté | The directly right cell of the blue pattern also only needs to differ from blue. The prior return confirms the known rewrite before this last blue-cell action. |
| 37 | 4 | accepté / accepté / accepté | The cell made red by the earlier probe still needs orange. The text begins a new effect measurement from red and prioritizes its two pattern requirements; it does not reuse blue-to-red as if it applied to red. |
| 38 | 4 | accepté / accepté / accepté | The red-to-orange result from action 37 motivates testing a second red cell. The two-distinct-cell threshold is stated before reuse. |
| 39 | 4 | accepté / accepté / accepté | The red-to-orange transition is now reused for the lower-left orange target. The reader can connect this to the two immediately preceding measurements. |
| 40 | 4 | accepté / accepté / accepté | The previous return supports the final two orange-pattern repairs. The next target is directly below the pattern and has a white-square equality. |
| 41 | 4 | accepté / accepté / accepté | The last lower-right orange target receives the acquired red-to-orange rewrite. The reason remains prospective and leaves completion to the observed result. |
| 42 | 5 | accepté / accepté / accepté | The first grouped probe states its purpose before the pattern details. It explains why a temporarily worse field can be useful: the selected cell needs purple and three already-correct neighbors can be restored separately. The compared plans have 21 and 22 clicks; the text accurately says the shorter of the two. This is a factual improvement over the generic old probe, although the 268-word block is still too dense for an effortless first reading. |
| 43 | 5 | accepté / accepté / accepté | After the grouped probe, the left neighbor is purple but its white square requires green. The ordinary-cell effect is still unknown, so this is a one-cell confirmation probe rather than an asserted repair. The 20-click remaining plan is distinguished from the previous 21-click plan. |
| 44 | 5 | accepté / accepté / accepté | The next marked control changes the selected cell and three cell neighbors, while the lower position is a pattern. The text identifies the protected pattern and the two temporary regressions and explains their independent restorations. The 219-word reason remains dense, but the old single sentence exposed none of these causes. |
| 45 | 5 | accepté / accepté / accepté | The reason identifies the selected gray-square mismatch and the four adjacent white-square requirements that will be temporarily broken. The measured marked-control effect and planned independent restorations explain why the five-cell change is still chosen. The 245-word block is a remaining clarity limit, not an unsupported factual claim. |
| 46 | 5 | accepté / accepté / accepté | The ordinary repair uses a white-square requirement from the purple-centered pattern. Its current 17-to-16 mismatch count is tied to this prefix, not to a stale plan total. |
| 47 | 5 | accepté / accepté / accepté | Both the green equality and purple exclusion support restoring this selected purple cell to green. The count advances from 16 to 15 using the current pre-command field. |
| 48 | 5 | accepté / accepté / accepté | The formerly hidden white square of the purple pattern at (10,32) is now explicit beside the green exclusion. This tells the reader why the selected green cell at (18,40) must become purple, rather than merely saying there are extra requirements. |
| 49 | 5 | accepté / accepté / accepté | The green-pattern gray square requires the selected green cell to change away from green. The current 14-to-13 mismatch count expresses the local progress. |
| 50 | 5 | accepté / accepté / accepté | This repairs the upper neighbor temporarily changed by the first grouped probe. The green-pattern white square now makes its required green color explicit; the count changes from 13 to 12. |
| 51 | 5 | accepté / accepté / accepté | The upper-left target of the purple-centered pattern is currently green and must match purple. The local source and 12-to-11 progress are explicit. |
| 52 | 5 | accepté / accepté / accepté | The gray square of the purple-centered pattern excludes purple at its left-side target. The predicted green rewrite is therefore useful, with current 11-to-10 progress. |
| 53 | 5 | accepté / accepté / accepté | The selected green cell must differ from green and match the purple reference from the other pattern. Both decisive requirements are displayed rather than collapsed to a count. |
| 54 | 5 | accepté / accepté / accepté | Two white squares of green-centered patterns support the same green target. Their agreement and current 9-to-8 mismatch change are stated. |
| 55 | 5 | accepté / accepté / accepté | The gray square right of the green center requires a non-green cell. The predicted purple result and current 8-to-7 progress complete that reasoning. |
| 56 | 5 | accepté / accepté / accepté | Two green-pattern white squares agree on restoring this purple cell to green. The current 7-to-6 mismatch change is supported by the captured state. |
| 57 | 5 | accepté / accepté / accepté | The lower-right gray square excludes green. The ordinary purple rewrite reduces the current mismatch count from six to five. |
| 58 | 5 | accepté / accepté / accepté | The target below the green pattern must be green; the selected purple cell is repaired accordingly. The previous supported return precedes the new 5-to-4 prediction. |
| 59 | 5 | accepté / accepté / accepté | The white square left of the lower-right green pattern requires the selected purple cell to match green. The current 4-to-3 count explains its local contribution. |
| 60 | 5 | accepté / accepté / accepté | The previously hidden white square from the purple pattern at (42,16) is now explicit. It selects purple for the green target at (50,24), alongside the separate exclusion of green. |
| 61 | 5 | accepté / accepté / accepté | Two gray squares both exclude the current green color. The text keeps their agreement and the 2-to-1 local progress before the last repair. |
| 62 | 5 | accepté / accepté / accepté | The final selected purple cell must match the green pattern directly below. The current one-to-zero prediction precedes the observed physical change and official level completion. |
| 63 | 6 | accepté / accepté / accepté | The opening sentence announces a two-cell experiment before the repair plan. The white square above the green center at (48,50) calls for green at (48,42); the gray square from (40,26) calls for the upper cell to remain non-green. The magenta upward mark supplies the two-cell hypothesis, explicitly still unknown. A retained planned click at (48,34) can restore the upper cell to yellow while preserving the new lower green cell. The 13-click/22-requirement plan remains conditional. The 182-word explanation is detailed but causally ordered. |
| 64 | 6 | accepté / accepté / accepté | The reason explicitly cites action 63 and its acquired effect. The new white-square target is below the green-centered pattern at (24,34). The upward-marked position contains that pattern, not another changeable cell, so the one-cell prediction is explained. The expected mismatch count drops from twelve to eleven. |
| 65 | 6 | accepté / accepté / accepté | The old misleading claim that the upward mark points to a cell is withdrawn: the position above is explicitly empty. This explains the one-cell effect while the selected target still needs green. |
| 66 | 6 | accepté / accepté / accepté | The selected left-side cell needs green, but the upper cell must remain non-green. The temporary regression is paired with its retained restoring click at (16,26), so a neutral immediate mismatch total is not mistaken for pointless action. |
| 67 | 6 | accepté / accepté / accepté | The upper affected cell now has its own explicit white-square requirements from both green patterns. The reader can explain why both yellow cells should become green, rather than relying on a generic additional-requirements count. |
| 68 | 6 | accepté / accepté / accepté | The upward-marked position contains the source pattern, which should remain unchanged. The selected cell below it supplies the only predicted color change, reducing eight mismatches to seven. |
| 69 | 6 | accepté / accepté / accepté | This restores the upper cell temporarily changed at 63: the selected green cell must differ from green while the next upper yellow cell must match green. The opposite color changes and seven-to-five progress are grounded. An explicit backward link to action 63 would still improve the chronology. |
| 70 | 6 | accepté / accepté / accepté | This restores the upper cell temporarily changed at 66 while making its upper neighbor green. The gray exclusion and separate white equality explain the opposite color changes and five-to-three progress. |
| 71 | 6 | accepté / accepté / accepté | The selected cell must become green while its upper neighbor should remain non-green. The planned independent restoration at (24,18) explains why the immediate mismatch count need not improve. |
| 72 | 6 | accepté / accepté / accepté | The lower-left cell must become green but its upper neighbor should remain yellow. The retained restoration at (8,10) explains the temporary regression without claiming that this action alone reduces the total. |
| 73 | 6 | accepté / accepté / accepté | The upper neighbor temporarily changed at 71 is now restored. The position above is explicitly empty, explaining why the upward-marked control changes only the selected cell. |
| 74 | 6 | accepté / accepté / accepté | The last yellow-to-green repair is grounded by the white square above the green center at (40,26). The empty upper position explains the one-cell scope and the count falls from two to one. |
| 75 | 6 | accepté / accepté / accepté | The gray square left of the green center at (16,10) requires the selected cell at (8,10) to differ from green. The mark points outside the field, so no second cell is promised. The one-to-zero mismatch prediction now explains the final repair; Frame 1 independently shows green becoming yellow and the official level-six completion. |
