# Candidate G — vérification du viewer et de ses preuves

## Résultat et SHA

**Les 12 actions prioritaires présentent 36 champs indépendants : 29 blancs et 7 orange.** Les textes, les statuts et les couleurs mesurés dans le viewer correspondent exactement aux trois projections figées sur `0c827bf5528733f7d86d3bb5b19717768cae1de3`. Les 12 renvois principaux contrôlés atteignent l’action attendue. Les 16 captures conservées ont toutes été ouvertes et relues visuellement; chaque cadrage est décrit ci-dessous.

Le contrôle supplémentaire d’**ESCT, niveau 5, action globale 85 (locale 9)** montre désormais **Why orange, Check blanc, Observed blanc**. La réouverture de ce seul jugement porte le total des trois jeux à **758 blancs, 184 orange, aucun champ absent** sur 942 champs. Les 36 champs prioritaires restent inchangés. Le motif et l’ancien jugement sont conservés dans [la réouverture du Why 85](esct-g-action-85-reopened-review.md).

- Source natif G : `81e97572a31cb2b1592d21ab0f71e86de0d32066`.
- Admission des premières captures : `6f7c4cda8648ab2e91ac9b6a4273764de80da0fc`.
- Admission corrective finale : `0c827bf5528733f7d86d3bb5b19717768cae1de3`.
- Origine des attentes : [gel après relecture chronologique](candidate-g-post-chronology-admission-freeze.json) et projections `ft09-g-post-chronology-admission-projection.json`, `spor-g-post-chronology-admission-projection.json`, `esct-g-post-chronology-admission-projection.json`.

Le navigateur affichait une lecture des traces natives conservées, à `/sic-g-review.html`. Ce contrôle n’exécute pas une nouvelle partie. Le SHA d’admission identifie le registre; il ne doit pas être confondu avec le SHA du producteur G ni avec un nouveau SHA de livraison du viewer.

## Ce qui a été contrôlé

- La navigation du viewer a été effectuée et enregistrée par l’agent parent. L’auteur de ce rapport a relu les reçus DOM et a ouvert visuellement chacun des 16 JPG listés; il ne prétend pas avoir lui-même piloté le navigateur.
- Les 23 relevés de viewer-evidence.json appartiennent au lot initial sous 6f7c4cda. Ils contiennent 69 lectures de champs, avec répétitions de panneaux, soit les 36 champs uniques des 12 priorités. Les 36 lignes de projection sont strictement inchangées sous 0c827bf5; cette égalité ne transforme pas les anciennes captures en nouvelles captures.
- Le correctif ESCT 85 a un reçu DOM et deux captures propres sous 0c827bf5. Les nouvelles captures FT09 63/64 montrent les preuves locales après le gel correctif. viewer-final-metadata.json ancre les métadonnées finales sur ce gel.
- La présence et les dimensions non nulles des canvas sont vérifiées dans les reçus DOM. La relecture des JPG vérifie les images effectivement visibles et leurs légendes. Un texte hors cadrage est contrôlé par DOM, sans être déclaré relu visuellement dans ce cadrage.
- Douze renvois principaux ont réellement été suivis, un pour chaque priorité. Les autres renvois sont inventoriés, mais aucune réussite exhaustive de tous les liens n’est revendiquée. View pattern proof ouvre une preuve locale; il ne doit pas être évalué comme une navigation vers une autre action.
- Les 12 entrées de liens de provenance/note ESCT dans les métadonnées finales (11 destinations uniques) sont vérifiées comme destinations statiques figées et comme objets Git existants. Ce contrôle ne vaut pas ouverture HTTP de chaque lien.
- Les notes G existantes restent 4.5/5, 3.9/5 et 3.4/5 sur le source natif 81e97572 et leurs périmètres complets de 75, 121 et 118 actions. Aucune nouvelle note et aucune nouvelle campagne native ne sont produites par ce rapport.
- Le rapport ne conclut pas sur la continuité native: celle-ci est documentée séparément dans candidate-g-continuity-verification.json/.md.

Les 23 relevés initiaux donnent 69 lectures de champs avec répétitions. Elles passent toutes la comparaison exacte de texte, statut et couleur avec les projections finales. Le reçu final de 85 ajoute trois lectures exactes. Seul le préfixe de présentation `Prewritten explanation · ` est retiré lors de la comparaison du texte orange; le texte conservé lui-même n’est ni reformulé ni normalisé.

Le blanc qualifié est mesuré `rgb(227, 225, 223)`; l’orange préécrit est mesuré `rgb(232, 149, 56)`. La couleur ne remplace pas le jugement éditorial : chaque champ est comparé à son propre statut. Sur les priorités, Why compte 6 blancs et 6 orange, Check 11 blancs et 1 orange, Observed 12 blancs.

## Actions exactes à ouvrir

Ouvrir `/sic-g-review.html?game=JEU&action=N` dans le Playground qui contient ce viewer. Les numéros ci-dessous sont les **actions globales**; le niveau et le numéro local évitent de les confondre avec un compteur réinitialisé à chaque niveau. `B` = blanc composé qualifié; `O` = ancienne explication orange.

| Jeu | Niveau | Action globale (locale) | Why / Check / Observed | Renvoi principal réellement suivi | Route du viewer |
| --- | ---: | ---: | --- | --- | --- |
| FT09 | 6 | 63 (1) | B / B / B | Open the earlier fitted alignment · action 1 → 1 | `/sic-g-review.html?game=FT09&action=63` |
| FT09 | 6 | 64 (2) | B / B / B | Read the original repair plan explanation · action 63 → 63 | `/sic-g-review.html?game=FT09&action=64` |
| FT09 | 6 | 75 (13) | B / B / B | Action 74 → 74 | `/sic-g-review.html?game=FT09&action=75` |
| SPOR | 2 | 23 (9) | O / O / B | Action 22 → 22 | `/sic-g-review.html?game=SPOR&action=23` |
| SPOR | 3 | 31 (3) | B / B / B | Action 29 → 29 | `/sic-g-review.html?game=SPOR&action=31` |
| SPOR | 4 | 48 (3) | B / B / B | Level 3, action 45 → 45 | `/sic-g-review.html?game=SPOR&action=48` |
| ESCT | 3 | 40 (7) | O / B / B | Action 39 → 39 | `/sic-g-review.html?game=ESCT&action=40` |
| ESCT | 5 | 81 (5) | O / B / B | Action 80 → 80 | `/sic-g-review.html?game=ESCT&action=81` |
| ESCT | 5 | 82 (6) | O / B / B | Action 81 → 81 | `/sic-g-review.html?game=ESCT&action=82` |
| ESCT | 5 | 83 (7) | O / B / B | Action 82 → 82 | `/sic-g-review.html?game=ESCT&action=83` |
| ESCT | 5 | 84 (8) | B / B / B | Action 83 → 83 | `/sic-g-review.html?game=ESCT&action=84` |
| ESCT | 6 | 115 (22) | O / B / B | See the return that changed this plan · action 114 → 114 | `/sic-g-review.html?game=ESCT&action=115` |
| ESCT, complément | 5 | 85 (9) | O / B / B | Renvoi vers 84 présent; hors série des 12 navigations certifiées | `/sic-g-review.html?game=ESCT&action=85` |

Le lien `View pattern proof` de FT09 ouvre la section de preuve dans la carte courante. Ce geste local est distingué des renvois qui changent l’action sélectionnée. Les premières captures de FT09 contiennent un lien de document vers la branche de travail; elles sont archivées comme état ancien. Le reçu final des métadonnées ci-dessous couvre les destinations figées de la provenance et de la note ESCT.

## Lecture visuelle des captures conservées

Une capture ne couvre pas nécessairement le haut et le bas d’une carte. « Hors cadrage » signifie que le texte est certifié par le reçu DOM, sans prétendre qu’il est visible sur ce JPG. Les petits agrandissements locaux sont des images conservées du jeu; la précision des coordonnées et des comptages repose également sur les faits natifs liés dans les projections.

| Capture | Admission lors de la capture | Ce qui est réellement visible |
| --- | --- | --- |
| [ft09-63-before.jpg](candidate-g-viewer/ft09-63-before.jpg) | `6f7c4cda` | Les trois champs de 63 sont lisibles en blanc. Le plateau avant est rendu et la section des correspondances est ouverte; les images locales avant/après sont hors cadrage. |
| [ft09-64.jpg](candidate-g-viewer/ft09-64.jpg) | `6f7c4cda` | Référence verte, ligne de correspondance et plateau annoté de 64 visibles. Le cadrage commence dans la preuve; il montre ensuite les textes de 65, pas ceux de 64. |
| [ft09-75.jpg](candidate-g-viewer/ft09-75.jpg) | `6f7c4cda` | Correspondance gray / Different from green et cellule verte encore en défaut visibles. Les deux images de Completion animation sont présentes; la cellule sélectionnée en haut à gauche passe du vert au jaune. Les trois champs de 75 sont hors cadrage. |
| [spor-23.jpg](candidate-g-viewer/spor-23.jpg) | `6f7c4cda` | Check orange et Observed blanc lisibles, Why partiellement coupé. Plateau avant et paire locale visibles: la zone noire intérieure raccourcit au profit du blanc. Le comptage exact de quatre pixels est fourni par les données, pas déduit de la taille de cette capture. |
| [spor-31.jpg](candidate-g-viewer/spor-31.jpg) | `6f7c4cda` | La paire locale compare le compartiment choisi et la sortie à bordure jaune; du vert apparaît dans la sortie sur l’image après. Les champs de 31 sont hors cadrage et la carte suivante est 32. Cette vue ne prouve pas une identité du matériau transféré. |
| [spor-48.jpg](candidate-g-viewer/spor-48.jpg) | `6f7c4cda` | Le plateau local avant distingue le compartiment utilisé et la sortie surveillée; la paire Observed comparison montre ensuite du vert dans la sortie. Le lien vers Level 3, action 45 est visible. Les trois champs de 48 sont hors cadrage. |
| [esct-40.jpg](candidate-g-viewer/esct-40.jpg) | `6f7c4cda` | Why orange apparaît au bord supérieur; Check et Observed blancs sont lisibles. Plateau avant et deux zones modifiées sont visibles: curseur magenta et pièce verte changent de place. Cette vue ne résout pas le calcul du délai annoncé dans le Why hérité. |
| [esct-81.jpg](candidate-g-viewer/esct-81.jpg) | `6f7c4cda` | Check et Observed blancs lisibles; Why coupé au bord supérieur. Le texte dit explicitement que le maintien reste non confirmé, car la pièce couvre la case. Plateau avant et deux images locales sont visibles; l’immobilité apparente ne certifie pas le sol masqué. |
| [esct-82.jpg](candidate-g-viewer/esct-82.jpg) | `6f7c4cda` | Why orange au bord supérieur, Check et Observed blancs lisibles. Plateau avant et comparaison locale visibles: le curseur magenta descend sous la pièce verte. Le début de 83 est visible plus bas. |
| [esct-83.jpg](candidate-g-viewer/esct-83.jpg) | `6f7c4cda` | Why orange au bord supérieur, Check et Observed blancs lisibles. La paire locale montre l’ouverture sous le curseur magenta; la pièce verte reste au-dessus. Le texte complet de 84 est aussi visible plus bas. |
| [esct-84.jpg](candidate-g-viewer/esct-84.jpg) | `6f7c4cda` | Check et Observed blancs lisibles, Why au bord supérieur. La comparaison montre le curseur revenant auprès de la pièce et le petit repère au-dessous. La carte suivante conserve le Why 85 blanc de l’ancien gel: ce passage est historique et a été remplacé après réouverture du jugement. |
| [esct-115.jpg](candidate-g-viewer/esct-115.jpg) | `6f7c4cda` | Observed blanc lisible, Check en partie coupé, Why hors cadrage. Plateau avant et animation locale visibles: la pièce verte avance vers le bas et la zone sous le curseur change. L’absence locale du rival est une conclusion des données après action, pas une absence globale déduite de cette seule image. |
| [esct-85-final.jpg](candidate-g-viewer/esct-85-final.jpg) | `0c827bf5` | Check et Observed blancs lisibles. Plateau avant et deux images locales visibles: la pièce quitte la case sous le curseur vers le bas. Why est au-dessus du cadrage; son affichage est couvert par la capture complémentaire esct-85-why-final.jpg. |
| [ft09-63-evidence-final.jpg](candidate-g-viewer/ft09-63-evidence-final.jpg) | `0c827bf5` | Les deux correspondances de 63, le plateau annoté et les deux images du contrôle cliqué sont visibles; la cellule sélectionnée passe du jaune au vert. Le Why complet de 64 est visible au-dessous et cite la confirmation obtenue à 63. |
| [ft09-64-evidence-final.jpg](candidate-g-viewer/ft09-64-evidence-final.jpg) | `0c827bf5` | La correspondance vers le vert, le plateau annoté et les deux images du contrôle cliqué sont visibles; la cellule sélectionnée passe du jaune au vert. Les textes visibles en bas appartiennent à 65, pas à 64. |
| [esct-85-why-final.jpg](candidate-g-viewer/esct-85-why-final.jpg) | `0c827bf5` | Les trois champs de 85 sont intégralement visibles: ancienne explication orange avec préfixe Prewritten explanation, Check et Observed blancs. Les panneaux d’images sont fermés dans cette capture et sont couverts par esct-85-final.jpg. |

**Attention au cadrage historique d’ESCT 84 :** il inclut la carte suivante, donc l’ancien Why 85 blanc. C’est précisément la phrase ensuite suspendue. Les deux captures `esct-85-*-final.jpg` et le reçu final de 85 font foi pour l’état corrigé, avec l’ancienne explication en orange. Aucun JPG ancien n’a été retouché pour lui faire représenter le nouvel état.

## Deux avant/après et leur effet sur la compréhension

### FT09 75 — Observed qualifié

Ancienne explication :

> The winning animation shows all the predicted field edits, with the other cells preserved. The game recorded another completed level.

Phrase composée admise :

> Frame 1 shows that the selected green cell changed to yellow. The rest of the field stayed unchanged. SIC completed level 6.

La seconde phrase nomme la couleur changée, la frame à regarder, les cellules préservées et le niveau terminé. La capture de 75 montre les deux images de fin et la cellule qui passe du vert au jaune. Le lecteur peut relier le résultat au dernier écart indiqué dans la correspondance, au lieu d’accepter une simple annonce de victoire.

### ESCT 85 — Why rouvert après lecture de 83 → 84 → 85 → 86

Phrase G précédemment admise en blanc :

> The small mark of the green marked piece at row 4, column 5 points through the new passage at row 4, column 5. The last mark allows the release of the green marked piece at row 3, column 5.

Ancienne explication désormais conservée en orange :

> The next-position mark now points through the new opening. This is the cue SIC was waiting for before releasing the marked piece.

Le pré-état natif place la pièce en ligne 3, colonne 5 et son petit repère en ligne 4, colonne 5. L’AST rattache correctement les coordonnées au repère. Mais la phrase composée place le complément après « green marked piece », ce qui peut faire croire au débutant que la pièce est déjà en ligne 4, avant de la situer en ligne 3 dans la seconde phrase. L’ancien texte situe mieux le signal attendu dans le temps. Le contrôle final confirme son rétablissement exact; Check et Observed gardent leurs admissions propres. La preuve de ce jugement est dans [le rapport détaillé de réouverture](esct-g-action-85-reopened-review.md).

## Liens et provenance finale

Le reçu [viewer-navigation.json](candidate-g-viewer/viewer-navigation.json) conserve les 12 libellés cliqués, les destinations attendues et celles réellement observées : **12 réussites sur 12**. Les autres boutons inventoriés dans le DOM ne sont pas présentés comme tous parcourus. Les essais provisoires qui lisaient le focus trop tôt et mélangeaient ouverture locale et navigation ne sont pas utilisés comme preuve de défaut et ne sont pas livrés.

Le reçu [viewer-final-metadata.json](candidate-g-viewer/viewer-final-metadata.json) vérifie séparément l’état final d’ESCT 85 : admission `0c827bf5`, source G `81e97572`, note G `3.4/5`, **118 opérations relues sur 118**. Ses 12 entrées de liens représentent 11 destinations distinctes : la source G pointe vers l’arbre `81e97572`, les autres vers des fichiers au commit `0c827bf5`. Chaque cible existe dans les objets Git locaux. Aucun succès d’ouverture HTTP de chaque destination n’est ajouté à ce contrôle statique.

Une répétition de présentation subsiste dans ce reçu : la ligne historique F `3.3/5 · 4f9d2632` et son lien apparaissent deux fois. La note G, son SHA et son périmètre restent identiques. Ce rapport documente le doublon sans modifier le viewer.

## Notes conservées et portée de la relecture

| Jeu | Note sur 5 conservée | SHA natif de la note | Périmètre de la revue existante |
| --- | ---: | --- | --- |
| FT09 | 4.5 | `81e97572a31cb2b1592d21ab0f71e86de0d32066` | 75 actions, 225 champs, niveaux 1–6 |
| SPOR | 3.9 | `81e97572a31cb2b1592d21ab0f71e86de0d32066` | 121 actions, 363 champs, niveaux 1–6 |
| ESCT | 3.4 | `81e97572a31cb2b1592d21ab0f71e86de0d32066` | 118 actions, 354 champs, niveaux 1–6 |

La [relecture chronologique indépendante](candidate-g-priority-chronological-review.md) conserve le détail des 12 choix, ce qui était connu avant, le retour et les limites qui justifient la suite. Son périmètre adjacent couvre 7 niveaux et 124 actions; ses anciens comptes restent explicitement rattachés au gel `6f7c4cda`. La suspension ultérieure de Why 85 est tracée séparément. Le présent contrôle de présentation ne transforme pas les phrases orange héritées en affirmations certifiées : les réserves sur le délai ESCT 40, le maintien masqué 81–83 et le rival à 115 demeurent.

## Registre des 36 champs contrôlés

Le texte ci-dessous est exactement celui de la projection finale, sans le préfixe de présentation des champs orange. Le JSON compagnon conserve le texte DOM intégral, l’ancienne phrase, les couleurs, les indices des relevés et les positions de preuve natives pour chacun des 36 champs.

| Identifiant | Champ | Affichage final | Texte exact |
| --- | --- | --- | --- |
| `FT09:6:63:reason` | Why | blanc | SIC tests the yellow cell at pixel (48, 42) before the planned repair to verify the predicted change of 2 cells. The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The white square directly above the green center of the small pattern at pixel (48, 50) requires the yellow cell at pixel (48, 42) directly above this pattern to match green. The gray square of the pattern at pixel (40, 26) requires the yellow cell directly above the selected cell to differ from green. The magenta mark points toward the cell directly above the selected cell. The effect of this click is unknown. The yellow cell directly above the selected cell would change temporarily to green, although green does not satisfy the requirement of this cell. The planned click at pixel (48, 34) would restore this cell to yellow, while the selected cell would stay green. The predicted changes would leave 12 unmatched cells. The plan with 13 clicks can satisfy 22 requirements if tests confirm the predicted effects. |
| `FT09:6:63:expectation` | Check | blanc | Check whether the yellow cell directly above the selected cell and the selected yellow cell change to green. Check that the rest of the field stays unchanged. |
| `FT09:6:63:result` | Observed | blanc | The yellow cell directly above the selected cell and the selected yellow cell changed to green. The rest of the field stayed unchanged. |
| `FT09:6:64:reason` | Why | blanc | SIC continues the repair plan from action 63. The white square directly below the green center of the small pattern at pixel (24, 34) requires the yellow cell at pixel (24, 42) directly below this pattern to match green. The magenta mark points toward the position directly above the selected cell. The neighbor directly above the selected cell is a pattern, so this pattern should stay unchanged. Action 63 confirmed the effect of this type of control. This click should reduce the mismatches from 12 cells to 11 cells. 1 cell would remain unmatched without this click. |
| `FT09:6:64:expectation` | Check | blanc | Check that the selected yellow cell changes to green. Check that the rest of the field stays unchanged. |
| `FT09:6:64:result` | Observed | blanc | The selected yellow cell changed to green. The rest of the field stayed unchanged. |
| `FT09:6:75:reason` | Why | blanc | The return of action 74 supported the prediction. SIC continues the repair plan from the earlier explanation. The gray square directly to the left of the green center of the small pattern at pixel (16, 10) requires the green cell at pixel (8, 10) directly to the left of this pattern to differ from green. The magenta mark points toward the position directly above the selected cell. The position directly above the selected cell is outside the field. The earlier test confirmed the effect of this type of control. This click should reduce the mismatches from 1 cell to 0 cells. 1 cell would remain unmatched without this click. |
| `FT09:6:75:expectation` | Check | blanc | Check that the selected green cell changes to yellow. Check that the rest of the field stays unchanged. |
| `FT09:6:75:result` | Observed | blanc | Frame 1 shows that the selected green cell changed to yellow. The rest of the field stayed unchanged. SIC completed level 6. |
| `SPOR:2:23:reason` | Why | orange | SIC tries the marked control in the chamber at row 49, column 39 to see whether it changes the chamber or makes material available farther along. |
| `SPOR:2:23:expectation` | Check | orange | Compare the material and marking of the chamber at row 49, column 39 before and after this command, and look for a response in the neighboring chambers. |
| `SPOR:2:23:result` | Observed | blanc | The selected compartment at pixel (39, 49) stayed empty. Its white mark stayed visible. The black patch of the selected compartment at pixel (40, 53) changed to white over 4 pixels. This return did not confirm a transfer to a different compartment. The level did not advance. |
| `SPOR:3:31:reason` | Why | blanc | The selected compartment at pixel (55, 22) contains gray material. SIC uses the control at pixel (56, 30) to check whether this material moves toward the confirmed outlet at pixel (60, 21). The selected compartment and the other compartment at pixel (8, 49) have the same priority. SIC uses the selected compartment first because it is farther along the horizontal axis toward the outlet at pixel (60, 21). |
| `SPOR:3:31:expectation` | Check | blanc | Check whether the material of the selected compartment changes or the mark of the selected compartment changes. Check whether the material of the outlet at pixel (60, 21) changes during the same turn. |
| `SPOR:3:31:result` | Observed | blanc | The selected compartment at pixel (55, 22) became empty. It held 2 gray pixels before the command. Its white mark disappeared. The outlet at pixel (60, 21) filled with 30 green pixels. 2 gray pixels do not match 30 green pixels, so this return did not confirm a transfer to a different compartment. The level did not advance. |
| `SPOR:4:48:reason` | Why | blanc | The selected compartment at pixel (55, 22) contains gray material. SIC uses the control at pixel (56, 30) to check whether this material moves toward the confirmed outlet at pixel (60, 21). The selected compartment and the other compartment at pixel (8, 49) have the same priority. SIC uses the selected compartment first because it is farther along the horizontal axis toward the outlet at pixel (60, 21). |
| `SPOR:4:48:expectation` | Check | blanc | Check whether the material of the selected compartment changes or the mark of the selected compartment changes. Check whether the material of the outlet at pixel (60, 21) changes during the same turn. |
| `SPOR:4:48:result` | Observed | blanc | The selected compartment at pixel (55, 22) became empty. It held 2 gray pixels before the command. Its white mark disappeared. The outlet at pixel (60, 21) filled with 30 green pixels. 2 gray pixels do not match 30 green pixels, so this return did not confirm a transfer to a different compartment. The level did not advance. |
| `ESCT:3:40:reason` | Why | orange | The model lets the interfering piece enter the corridor here 5 turns before the marked piece passes. The cursor can reach the entrance in 7 moves in time to close it. |
| `ESCT:3:40:expectation` | Check | blanc | Check whether the magenta cursor reaches row 3, column 5. Check whether the green marked piece at row 2, column 4 reaches row 2, column 5. |
| `ESCT:3:40:result` | Observed | blanc | The magenta cursor reached row 3, column 5. The green marked piece reached the marked square at row 2, column 5. The small mark of the green marked piece points to row 3, column 5. |
| `ESCT:5:81:reason` | Why | orange | The rival’s next-position mark points to the marked piece. The cursor is already on that square and can try holding the marked piece while preparing another way out. |
| `ESCT:5:81:expectation` | Check | blanc | Check whether the green marked piece at row 3, column 5 stays in place. Check whether the rivals do not enter the square at row 3, column 5. |
| `ESCT:5:81:result` | Observed | blanc | The magenta cursor at row 3, column 5 stayed in place. The green marked piece at row 3, column 5 stayed in place. The rivals did not enter the square at row 3, column 5. The green marked piece covers the square at row 3, column 5, so the hold of the green marked piece remains unconfirmed. The small mark of the green marked piece points to row 3, column 6. |
| `ESCT:5:82:reason` | Why | orange | The marked piece is held in place. Opening this neighboring square gives it the shortest route found that avoids the earlier path and the visible rival positions and markers. |
| `ESCT:5:82:expectation` | Check | blanc | Check whether the magenta cursor reaches row 4, column 5. The plan requires that the gray inferred wall at row 3, column 5 remains closed. Check whether the green marked piece at row 3, column 5 stays in place. |
| `ESCT:5:82:result` | Observed | blanc | The magenta cursor reached row 4, column 5. The green marked piece at row 3, column 5 stayed in place. The small mark of the green marked piece points to row 3, column 6. |
| `ESCT:5:83:reason` | Why | orange | The marked piece is held in place. Opening this neighboring square gives it the shortest route found that avoids the earlier path and the visible rival positions and markers. |
| `ESCT:5:83:expectation` | Check | blanc | Check whether the square at row 4, column 5 is open. The plan requires that the gray inferred wall at row 3, column 5 remains closed. Check whether the green marked piece at row 3, column 5 stays in place. |
| `ESCT:5:83:result` | Observed | blanc | The magenta cursor at row 4, column 5 stayed in place. The green marked piece at row 3, column 5 stayed in place. The passage at row 4, column 5 opened. The small mark of the green marked piece points to row 3, column 6. |
| `ESCT:5:84:reason` | Why | blanc | The new passage at row 4, column 5 is open beside the green marked piece at row 3, column 5. The magenta cursor must reach the square at row 3, column 5 to release the green marked piece at row 3, column 5. |
| `ESCT:5:84:expectation` | Check | blanc | Check whether the magenta cursor reaches row 3, column 5. Check whether the green marked piece at row 3, column 5 stays in place. |
| `ESCT:5:84:result` | Observed | blanc | The magenta cursor reached row 3, column 5. The green marked piece at row 3, column 5 stayed in place. The small mark of the green marked piece points to row 4, column 5. |
| `ESCT:6:115:reason` | Why | orange | The cursor is at the square where the rival was contained. Reopening it now tests whether the rail can be restored with the rival gone. |
| `ESCT:6:115:expectation` | Check | blanc | Check whether the passage at row 8, column 9 opens. Check whether the brown rival is not visible. Check whether the green marked piece at row 7, column 8 reaches row 8, column 8. |
| `ESCT:6:115:result` | Observed | blanc | The magenta cursor at row 8, column 9 stayed in place. The green marked piece reached the marked square at row 8, column 8. The passage at row 8, column 9 opened. The brown rival was not visible at the square at row 8, column 9. The small mark of the green marked piece points to row 8, column 9. |

## Fichiers de preuve conservés

Les 4 reçus JSON et 16 JPG ci-dessous sont copiés à l’identique depuis la collecte du navigateur. Les empreintes sont calculées après copie et comparées aux originaux. Aucun fichier manquant n’a été remplacé par une image générée ou un reçu reconstruit.

| Fichier | Octets | SHA-256 |
| --- | ---: | --- |
| [viewer-evidence.json](candidate-g-viewer/viewer-evidence.json) | 74307 | `08616dbfc60346975a37544055ac941cda425213073d89828a8683c12d6e5161` |
| [viewer-navigation.json](candidate-g-viewer/viewer-navigation.json) | 2020 | `bf63f5bc1e267642189abf6db852b5359b550e5432e775fd3d6c02399418d4c9` |
| [esct-85-final.json](candidate-g-viewer/esct-85-final.json) | 1605 | `c408de54677fb216d950b3867fa7fcceba49e41ce6b7eb0070a4319049f2c1d2` |
| [viewer-final-metadata.json](candidate-g-viewer/viewer-final-metadata.json) | 7496 | `b27cb5193bbbd2259568b9464bf77cb81f695649897222b4769e6e5b4027fa8f` |
| [ft09-63-before.jpg](candidate-g-viewer/ft09-63-before.jpg) | 163205 | `c67f8fe56339533fc9658be7e6c8d017956c4f330c4532e04a4031584875d36b` |
| [ft09-64.jpg](candidate-g-viewer/ft09-64.jpg) | 124859 | `dea55823db62fac3c3ffad8ddfceee09eb9fc545d5e589e6d07fbe741419da72` |
| [ft09-75.jpg](candidate-g-viewer/ft09-75.jpg) | 86712 | `91acd8ea9d44154ef45129af6be1cd07fe9a1a00141a7d8954a81aed41bb7c94` |
| [spor-23.jpg](candidate-g-viewer/spor-23.jpg) | 98631 | `46f295e3f36d29a7194c8f8645406449c8445c3766c7347b56b0478bf77b9412` |
| [spor-31.jpg](candidate-g-viewer/spor-31.jpg) | 113846 | `924b7fb5fd1fff76d5cac39438cee82713ca0d07be03f3b704aae7da7b21e311` |
| [spor-48.jpg](candidate-g-viewer/spor-48.jpg) | 65122 | `ed44aed0c30223f851b955b622ca709f6a07a4d804fde18995e99d9397f92c14` |
| [esct-40.jpg](candidate-g-viewer/esct-40.jpg) | 120121 | `1af9821cf76d00bd2c8fe4a855a33a4e6d9e8a52905b86f9d292d9b6a2be2a9b` |
| [esct-81.jpg](candidate-g-viewer/esct-81.jpg) | 132476 | `79d764f109d54372f11c809ac0b4134c2def3ddae9bbb1645c0b4b4e80b23465` |
| [esct-82.jpg](candidate-g-viewer/esct-82.jpg) | 137214 | `0b72cfa7e2f33eba9dcd542c6e539e2f172ff7d3175a9c2929683635f874799f` |
| [esct-83.jpg](candidate-g-viewer/esct-83.jpg) | 129746 | `117631a81ba97ba1f8e18eb5dd40b9e04b32234c79379b2a88d0a35faed118f0` |
| [esct-84.jpg](candidate-g-viewer/esct-84.jpg) | 126921 | `2b6c904d41b776a88732c6385b05ebf8eb9003683537983e2dda69e8241ceb88` |
| [esct-115.jpg](candidate-g-viewer/esct-115.jpg) | 128478 | `ffc75cb60b0f0aad0ae1005b0e2a48b2fd5dc4d775d194b3fa39e51d609a0c89` |
| [esct-85-final.jpg](candidate-g-viewer/esct-85-final.jpg) | 122829 | `4b23a59f46a2ef5082b2a456e3d0e9b07e2eea805e5b4f11a3ab9256063776de` |
| [ft09-63-evidence-final.jpg](candidate-g-viewer/ft09-63-evidence-final.jpg) | 115618 | `644a57c632905f87f36f22a017492982657323b7a38167ee4e645b8290d8f9d6` |
| [ft09-64-evidence-final.jpg](candidate-g-viewer/ft09-64-evidence-final.jpg) | 112012 | `8d3c8550605d9693ab70f82ed5848a7ac78362facdf34c39091152ec7ece638d` |
| [esct-85-why-final.jpg](candidate-g-viewer/esct-85-why-final.jpg) | 150661 | `eeaab1d906f779f9bd82d62e0d308a1e7755ae4ac98641365a0b76cb418de3dc` |

Le détail structuré se trouve dans [candidate-g-viewer-verification.json](candidate-g-viewer-verification.json). Le contrôle de continuité reste dans [candidate-g-continuity-verification.md](candidate-g-continuity-verification.md), avec son propre SHA et son propre périmètre.
