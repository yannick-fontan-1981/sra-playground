# SNAR — revue du rejeu final de la série 12

**3,9/5 pour les six niveaux et 163 actions de `65c45cd3bc8b6a6478d74b39f79c4425c78a0988`.** Le détour se lit désormais en deux temps : l’option écartée et son obstacle, puis le geste réellement choisi. La date du mouvement qui motive une attente ne glisse plus jusqu’au dernier retour immobile. Une transition reste inexpliquée : A104 → A105.

[Comparaisons complètes des 489 champs, faits, références, empreintes et positions des reçus](snar-field-review-65c45cd3.json) · [Revue précédente](snar-review-613e24d6.md) · [Barème](../sic-choice-rationale-109/explainability-rubric.md).

## Parcours et périmètre

Rejeu depuis L1, [run 48503388745, job 149003055093](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48503388745/job/149003055093), [artefact 16381079353](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48503388745/artifacts/16381079353), SHA-256 `7747445886a365b42ceee4d80f22dde23ed165dadfd387706745c446afee9371`. Typage et tests réussis. Même trace F `40b06f85374db265048d2038dc306694100f2092255abc2059fea4e09f79169b`, mêmes préfixes et mêmes longueurs par niveau (16, 24, 23, 36, 35, 29). Aucun choix absent ou invalide, aucune raison absente, aucune preuve étrangère, future ou introuvable. La qualification commune reste ouverte pour les 163 actions.

Comparaison chronologique avec `613e24d6e7282022f69b0029a8352297a895907f`. Les trois hérités de chaque action sont inchangés. Les six Why et le Check différents ont été relus contre l’hérité **de la même action** et la composition précédente. Les verdicts des 482 autres champs reposent sur leur identité textuelle vérifiée par empreinte. Quatre couples de preuves de mouvement ont changé, dont deux sans changement de phrase. Les 163 couples d’images publiques, les cadrages et les preuves conservées gardent leurs empreintes ; tous les choix de détail correspondent aux choix enregistrés avant exécution.

| Champ | Texte proposé au blanc | Hérité à garder orange | Périmètre |
| --- | ---: | ---: | --- |
| Why | 162 | 1 | A105 reste ouverte. A8, A10, A123, A149, A158 et A159 progressent. |
| Check | 163 | 0 | A140 vérifie le passage réellement atteint. |
| Observed | 0 | 163 | Chaque alternative a été examinée séparément. Le constat physique utile manque. |

Ces propositions ne modifient pas le registre. Les constats sont des **alternatives exclusives** ; on ne les additionne pas pour gagner artificiellement un détail. Le maintien de l’hérité ne garantit pas qu’il soit irréprochable.

## Actions à ouvrir dans Playground

A désigne le numéro global. Le numéro dans le niveau est indiqué entre parenthèses. Les faits comptent les cellules en `[x,y]` à partir de zéro ; l’anglais affiche ligne puis colonne à partir de un.

### L1, A6–A11 : pourquoi attendre, puis passer ?

**A8 Space.** L’hérité disait « A moving obstacle threatens the next crossing. » Le premier composé attribuait le déplacement au retour d’A7. Le reçu courant dit « The return of the earlier action showed that the tracked obstacle moved from row 5, column 5 to row 4, column 5. The retained motion projects the obstacle onto the next crossing at row 3, column 5. » La case [4,2] est encore libre. C’est la direction du mouvement observé en A6 qui rend l’attente utile. A7 a révélé la carte sans déplacer cet obstacle.

**A10 Space.** L’hérité a la même menace générique qu’en A8. Ici le composé précise « The observed obstacle occupies the next crossing at row 3, column 5. » Le déplacement en A8 explique cette occupation ; A9 l’a laissée inchangée. Le retour d’A10 montre au contraire le départ de [4,2]. **A11 Right** traverse : l’obstacle est revenu à [4,3], comme avant A8, mais se déplace désormais dans l’autre sens. La présence seule n’aurait pas suffi à départager ces deux décisions.

| Décision | Mouvement réellement acquis | Retour ultérieur immobile | Avant → après du mouvement, préfixes SHA-256 |
| --- | --- | --- | --- |
| A8 | A6 : [4,4] → [4,3] | A7 | `23df4de1fdb8fddf` → `7a3504b9e50c1159` |
| A10 | A8 : [4,3] → [4,2] | A9 | `7228eedda2d6d0ea` → `f203f088d1cad7e5` |
| A12 | A10 : [4,2] → [4,3] | A11 | `9b7bdf4e616e3a8c` → `b2ba3d8a41bef006` |
| A16 | A14 : [4,4] → [4,3] | A15 | `5b0cd35c6ce8661b` → `292d93fecd77a603` |

Sur A12 et A16 le couple est présent dans les faits, sans être verbalisé. La preuve pertinente vient du retour public du mouvement. Les listes initiales d’obstacles d’un trajet déjà engagé, notamment en A6 et A14, ne sont pas des lectures actualisées à chaque commande. Pour A8 et A10, le texte dit simplement « earlier action » : la référence exacte est vérifiée, mais le lecteur ne voit pas encore le numéro.

À ces attentes, le Check conserve le contrôle de la position de la pièce et la comparaison des positions des obstacles ; il ajoute la réserve. En revanche « 76 pixels changed. » ne dit pas que la pièce a attendu ni quelle case l’obstacle a gagnée ou quittée. Garder l’Observed hérité en orange.

### L5, A103–A105 (4–6) : la replanification à garder ouverte

A103 Up tente [5,6] sans y faire entrer la pièce. En A104 Space, un obstacle occupe cette cible. La carte se révèle, la réserve passe de trois à deux et l’obstacle reste en [5,6]. En **A105 Right**, la pièce part vers [6,7]. L’hérité disait « The known opening at row 8, column 7 brings the piece closer to the exit. » Le nouveau Why exclut une occupation actuelle et une menace prévue sur [6,7], mais n’explique pas le changement de traversée.

`obstacleGate.checked=[[6,7]]` et `avoidedGate=null`. Le trajet d’A104 contient 15 mouvements, 14 cases non vérifiées et un coût cumulé final de 30. La nouvelle lecture d’A105 donne 15, 7 et 25. Ces deux cartes successives ne constituent pas un classement simultané. L’image d’A104, `883dbf22746615f1` → `6a60863c9e410315`, montre l’acquisition ; elle n’établit pas le motif précis d’un rejet. **Why orange.** Le Check localise l’arrivée et le reste du trajet ; « 654 pixels changed. » ou le soutien à une prédiction ne valent pas l’arrivée réelle de la pièce.

### L5, A123 Left (24) ; L6, A149 Down (15) : deux détours

- **A123.** L’hérité explique que l’ouverture ligne 8, colonne 13 sert de détour. Le composé précédent appelait la case écartée « the next crossing » puis « the earlier landing ». Le nouveau dit « The observed patrol occupies the unselected crossing at row 7, column 14. » La patrouille est bien en [13,6] ; cette case ne figure plus dans la prévision. La pièce part à gauche vers [12,7]. Garde `avoidedGate.patrol=[[13,6]]`, référence `0d5a11024b55a607`.
- **A149.** L’hérité situe le détour ligne 9, colonne 10. L’anglais ajoute « The observed obstacle occupies the unselected crossing at row 7, column 10. The projected obstacle threatens the unselected crossing at row 7, column 10. » La case [9,6] est à la fois occupée et prévue menacée ; la pièce descend en [9,8]. Garde `occupied` et `projected` égaux à `[[9,6]]`, référence `781b71539e61f3e7`.

Les Checks gardent la case d’arrivée et l’ouverture de la suite du parcours. Les résultats génériques (89 ou 52 pixels, ou soutien à la prédiction) ne situent pas la pièce arrivée.

### L6, A139 Space → A140 Right → A141 Right (5–7) : où s’arrête le segment ?

Le Check hérité d’A140 demandait « Check that the piece reaches row 8, column 5 and the next part of the route stays open. » La première composition ajoutait « Compare the following cells of the route with the recorded map. » Or A139 vient d’ouvrir [4,7] et le segment retenu comporte **un seul pas**, vers ce passage, distinct de la sortie [14,1].

Le nouveau Check dit « Check whether the controlled piece reaches the cell at row 8, column 5. Check whether the marked passage at row 8, column 5 remains open. » Le Why conserve l’ouverture mesurée ; le retour `8422a87cf20e8c0d` → `a78611d2f1739a1d` montre l’entrée. « 748 pixels changed. » n’en rend pas compte. Le prochain repère [5,7] appartient à A141.

### L6, A158 Left → A159 Up (24–25) : le motif du premier pas appartient au passé

L’hérité d’A158 donne l’ouverture [10,4] et le détour. Le composé la relie à l’obstacle : « The observed obstacle occupies the unselected crossing at row 4, column 12. » Sur les deux cases contrôlées [12,3] et [11,3], seule [11,3] est occupée ; aucune des deux n’est marquée comme menace prévue. La pièce part à gauche.

À A159, l’hérité indique seulement que l’ouverture suivante rapproche de la sortie. La version précédente disait encore « avoids the earlier landing ». Désormais : « The observed obstacle occupied the unselected crossing at row 4, column 12. The initial move of the selected route avoided the unselected cell at row 4, column 12. » Ce passé est utile : le retour d’A158, `8d2e7f73152a26bd` → `aac2d39538aa5525`, montre l’obstacle ailleurs. Le garde cité reste celui d’A158. La pièce monte maintenant de [10,4] à [10,3]. Les Checks pointent les arrivées successives ; 125 puis 12 pixels, ou une prédiction soutenue, n’identifient pas ces arrivées.

## Barème et preuves

**(3,5 clarté + 4 fidélité + 3 enchaînement + 4 preuves + 5 couverture) / 5 = 3,9.** La distinction entre l’option écartée et la case choisie améliore la lecture ; plusieurs clauses répétées et « earlier action » demandent encore un effort. La fidélité et la preuve progressent sur les véritables retours du mouvement, la portée temporelle du détour et le segment d’A140. La rupture d’A105 et les constats physiques manquants limitent l’enchaînement.

Le sélecteur exact retrouve 62 moments. A10 et A25 deviennent mécaniques ; A26 et A28 restent explicitement retenues pour vérifier la persistance d’un mouvement quand d’autres obstacles bougent. Avec les 22 moments éditoriaux dédoublonnés, **84/84** ont trois candidats composés, des faits et une preuve préalable. La présence des textes ne vaut pas admission.

49 couples publics et cadrés inspectés sur ce rejeu. Les 56 couples précédemment vus ont été régénérés à l’identique sur 16 planches, avec 16 actions de recoupement : 89/163 couples distincts, dont les 84 moments décisifs. Les 12 planches des 86 images d’animation antérieurement vues (A110, A139, A163) ont aussi les mêmes SHA-256. Les quatre scripts de sélection et d’extraction ont les mêmes blobs sur les deux sources.

**Suite exacte :** conserver le motif de révision du trajet entre A104 et A105 avec la cible de l’attente et les faits utilisés au recalcul. Opposer A114 → A115, où la cible reste [11,6]. En intégration commune, tester le numéro d’une action antérieure séparée par un retour immobile (A8 doit renvoyer à A6, pas A7) ; vérifier l’identité de la pièce, l’ouverture et la réserve avant de proposer un Observed physique. Les tests des résultats contradictoires, marqueurs et sorties sont répertoriés dans `commonHandoffs` du dossier.
