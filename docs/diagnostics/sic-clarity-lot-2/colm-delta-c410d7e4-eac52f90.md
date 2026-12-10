# COLM — delta c410d7e4 → eac52f90

## Résultat vérifié

Rejeu natif de niveau 1 à la fin sur **eac52f907d0e1985727129e0da75be1443ff4f21** : **6 niveaux, 103 actions**, préfixes **17 / 17 / 20 / 23 / 10 / 16**, trace identique à F. Run [48487463707](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48487463707), job 148951761401, artefact 16373466549, SHA-256 `ab481c64c16be5644ba07a6d1323d2aaf34de3372d4272389a482e523a207241`. Aucun choix invalide ni référence future, étrangère ou introuvable ; aucune raison dynamique absente.

La revue compare chronologiquement les **75 Why et 32 Check modifiés** à leur candidat c410 et à l’hérité de la même action. Les **202 autres champs** réutilisent les jugements c410 après égalité exacte des textes, faits et références. Les **103 Observed sont inchangés**. Le [JSON complet](colm-delta-c410d7e4-eac52f90.json) conserve les 309 jugements, les textes avant/après, les faits, les hashes, les offsets des reçus et les preuves de retour.

Les 103 hashes des faits ont été recalculés ; chaque référence citée appartient aux références connues du choix natif. Les faits, preuves, commandes et textes hérités restent identiques à c410. Cette revue documentaire ne nécessite pas un nouveau rejeu.

## Verdicts indépendants

| Champ | Proposition de blanc pour l’action relue | Hérité maintenu en orange |
| --- | ---: | ---: |
| Why | 67 | 36 |
| Check | 94 | 9 |
| Observed | 0 | 103 |

Le registre commun et les couleurs du Playground ne sont pas modifiés. Ces propositions restent limitées aux actions relues ; elles ne qualifient pas automatiquement une famille entière. Les candidats Observed sont des **alternatives exclusives** : le rendu sélectionne une proposition admise ou conserve l’hérité. Leur présence en tableau dans l’artefact ne constitue pas un doublon de l’interface.

## Ce que le nouveau texte explique

### A1 — donner au premier essai un objet compréhensible

Hérité :

> Up comes first in the order for testing unmeasured controls on the group in column 4. Before planning a placement, SIC needs to know which controls move the group, change its order, or make it settle.

Candidat natif eac52f :

> Up ranks first among 5 unmeasured controls. Measure the effect of Up on the group of 3 cells at row 1, column 4 to prepare the placement. Identify the controls to move the group of 3 cells at row 1, column 4 or change the order of the group of 3 cells at row 1, column 4 or complete the placement of the group of 3 cells at row 1, column 4.

Le groupe et la commande sont localisés. Les trois possibilités de l’essai — mouvement, ordre des couleurs, achèvement du placement — sont conservées. La planche A1 confirme l’ordre local avant/après ; le cadre complet est nécessaire pour voir le champ fixe. Why peut être proposé en blanc, Check conserve son jugement antérieur, Observed reste orange.

### A9 — placer maintenant malgré zéro effacement

Hérité Why :

> Place the prepared group in column 4. This continues the placement chosen before preparing the group. Across the tested clearing rules and readings of the next groups, the lowest forecast clears 9 cells for the current group and up to 2 later groups.

Candidat natif eac52f :

> The return of action 8 supported the prediction. Down continues the selected placement. The column and the order of the group of 3 cells at row 1, column 4 match the requirements of the selected placement. Use Down to complete the selected placement at the landing at row 5, column 4. The current placement should clear 0 occupied cells. The selected placement prepares the field for 2 later groups. The lowest forecast of the selected placement predicts the removal of 9 cells over 3 visible groups.

Le fait `display.immediateClears=[0]` est rapproché de `rank[0]=9` et `display.lookedAheadGroups=3` : le gain concerne aussi les deux groupes suivants. La phrase nomme ce rôle de préparation au lieu de laisser le lecteur l’inférer.

Ancien Check composé c410 :

> Check whether the group of 3 cells at row 1, column 4 reaches the landing at row 5, column 4 during the animation. Check whether the cell at row 5, column 4 is yellow before the clear and the cell at row 6, column 4 is yellow before the clear and the cell at row 7, column 4 is green before the clear. 0 occupied cells should clear.

Nouveau Check composé :

> Check whether the group of 3 cells at row 1, column 4 occupies the landing at row 5, column 4 during the animation. Check whether the cell at row 5, column 4 is yellow during the animation and the cell at row 6, column 4 is yellow during the animation and the cell at row 7, column 4 is green during the animation. 0 occupied cells should clear.

Le temps d’observation devient l’animation ; aucun effacement n’est présupposé. L’arrivée et chaque couleur restent ancrées dans `display.landing`. Why et Check sont proposés en blanc. Le retour hérité distingue encore mieux le placement acquis et le champ final que le compteur de pixels candidat : Observed reste orange.

### A18 — ne pas donner le blanc au départage incomplet

La modification rend le passage **yellow/red/green → green/yellow/red** et le concurrent Left lisibles, mais le fait de choix est `rank=[12,13,-3]` contre `alternativeRank=[12,12.5,-3]`. Les minimums sont égaux ; la **moyenne 13 contre 12.5** départage.

Hérité :

> Change the group from yellow, red, green to green, yellow, red for the planned placement in column 3. Across the tested clearing rules and readings of the next groups, the lowest forecast clears 12 cells for the current group and up to 2 later groups. Starting with Left ties on the lowest forecast and has a lower average across the evaluated futures.

Candidat :

> Up changes the order of the group of 3 cells at row 1, column 4 from yellow, red, and green to green, yellow, and red to prepare the selected placement in the column at row 1, column 3. The lowest forecast of the selected placement predicts the removal of 12 cells over 3 visible groups. The lowest forecast of the selected placement and the lowest forecast of the competing plan with Left tie. The selected placement ranks first among the compared placements.

Why reste orange : « ranks first » ne dit toujours pas pourquoi. Le cas A68 présente la même lacune avec moyennes 12 contre 11 après un minimum égal à 11. Une extension commune du vocabulaire de moyenne et ses tests sont requises ; aucune somme ou fausse mesure n’est substituée.

### A73 — achever un placement déjà à son arrivée

Ancien Why composé :

> The return of action 72 supported the prediction. Down continues the selected placement. The group of 3 cells at row 1, column 2 matches the selected placement. Use Down to move the group of 3 cells at row 1, column 2 to the landing of the column at row 1, column 2. The lowest forecast of the selected placement predicts the removal of 13 cells over 2 visible groups.

Nouveau Why composé :

> The return of action 72 supported the prediction. Down continues the selected placement. The column and the order of the group of 3 cells at row 1, column 2 match the requirements of the selected placement. Use Down to complete the selected placement at the landing at row 1, column 2. The current placement should clear 0 occupied cells. The selected placement prepares the field for 1 later group. The lowest forecast of the selected placement predicts the removal of 13 cells over 2 visible groups.

Le groupe est déjà **rangée 1, colonne 2**. `display.landing` commence à `[1,0]`. « Complete » décrit l’achèvement du placement, et Check demande qu’il « occupies » cette arrivée pendant l’animation. Aucun déplacement vertical fictif n’est ajouté. Le plateau après montre le même groupe dans sa colonne et le groupe suivant en tête ; Why et Check sont proposés en blanc.

### A103 — séparer fin prévue et fin observée

Nouveau Check :

> Check whether the group of 3 cells at row 1, column 4 occupies the landing at row 3, column 4 during the animation. Check whether the cell at row 3, column 4 is cyan during the animation and the cell at row 4, column 4 is red during the animation and the cell at row 5, column 4 is purple during the animation. Check whether the occupied cells clear.

Les faits ne retiennent pas de nombre immédiat (`immediateClears=[]`) : le texte vérifie l’arrivée et les couleurs pendant l’animation, puis demande si les cellules s’effacent. L’animation native comporte huit trames montrant l’arrivée, les effacements successifs et la fin du niveau 6. Le candidat Observed générique perd toujours cette chronologie physique : orange maintenu.

## Lecture chronologique et réserves restantes

Les actions A1–5 sont des mesures nommées ; les premières préparations puis réceptions A6–17 distinguent désormais intention, arrivée et gain futur. Au niveau 2, le départage par moyenne A18 reste incomplet, tandis que l’incertitude **3 à 5 effacements** d’A20 demeure explicite et le retour natif en constate 5.

Aux actions **A38–42**, les producteurs communs changent de modèle, suivent une paire puis une partie préparée. Les attentes composées manquent, les trois retours A40–42 sont réfutés malgré `matched=null`, et A43 reprend le modèle de groupe sans expliquer cette révision. Le correctif propre aux groupes ne réécrit pas cette logique commune.

Le niveau 4 montre un départage intégralement égal **A59** : le concurrent Right est maintenant nommé et l’ordre de recherche reste la raison, sans prétendre qu’il est meilleur dans le jeu. La moyenne **A68**, la réception sans déplacement **A73** et les transitions de niveau restent des ancres distinctes. Les niveaux 5–6 conservent l’ordre de couleurs, la destination, le concurrent et l’horizon ; les réceptions **A90/93/96/98/100/103** ne supposent plus d’effacement immédiat lorsque ce nombre n’est pas retenu.

Les Why orange liés à la règle d’alignement perdent encore un détail utile de l’hérité : minimum trois mêmes couleurs, en ligne, colonne et deux diagonales. Les Check absents restent **A38/39/40/41/42/55/56/57/58**. Les 103 Observed orange conservent les constats hérités de déplacement, d’ordre, de placement et de variation du champ.

## Preuves réellement inspectées

Les dix comparaisons **A1/7/9/18/20/21/42/43/73/103** ont été vues sur l’export de la source eac52f, run [48489912881](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48489912881), job 148957994418. Colonnes des planches : B/R = plateaux publics avant/après ; P/Q = images de la preuve retenue. Les crops ne sont pas assimilés aux plateaux complets.

- [A1, A7, A9, A18](colm-eac-A1-18.png) : ordre local et réceptions.
- [A20, A21, A42, A43](colm-eac-A20-43.png) : intervalle, réfutation, reprise.
- [A73, A103](colm-eac-A73-103.png) : arrivée déjà occupée et fin.
- [Animation A42](colm-eac-A42-animation-0.png) : une trame acquise.
- [Animation A103](colm-eac-A103-animation-0.png) : huit trames acquises.

Les crops 5×15 de mesure/réorganisation prouvent l’ordre local, mais pas l’invariance du champ fixe. Les cadres de réception contiennent le champ et souvent le groupe suivant ; il faut consulter l’animation pour distinguer ce dernier du groupe reçu. A103 conserve le retour du bon niveau. Les 93 autres comparaisons ne sont pas déclarées inspectées visuellement ; leurs métadonnées et leur égalité avec c410 ont été contrôlées.

## Note limitée au périmètre relu

| Axe | Note / 5 | Motif |
| --- | ---: | --- |
| Clarté, vocabulaire compris | 3,5 | Groupe, ordre, arrivée et horizon explicites ; répétition et mécanismes communs incomplets. |
| Fidélité au choix | 4,0 | Faits inchangés, comparaisons exactes, zéro/inconnu et arrivée occupée respectés ; détails perdus gardés en orange. |
| Enchaînements | 3,5 | Préparation des groupes suivants expliquée ; réfutations/reprise et résultats génériques restent incomplets. |
| Utilité des preuves | 3,0 | Faits et liens vérifiés, dix comparaisons et neuf trames vues ; crops étroits et futurs calculés limitent l’autonomie du lecteur. |
| Couverture décisive | 4,2 | 28/33 moments avec triplet candidat, faits retenus et preuve préalable liée. |

**(3,5 + 4,0 + 3,5 + 3,0 + 4,2) / 5 = 3,64 → 3,6/5.** Le score est provisoire pour la migration et ne remplace pas la qualification indépendante de toutes les variantes. La note historique F **1,6** et la note c410 **3,0** restent inchangées.

Le dénominateur est recalculé sur eac52f : **21 variantes**, entrées/fins des six niveaux et trois réfutations, soit **33 moments**. Les cinq lacunes canoniques sont A38/A40/A41/A42/A55. La source c410 avait 15 variantes et 27 moments ; son 22/27 n’est pas recyclé. Cet indicateur mesure la présence mécanique de candidats et ne donne pas d’admission sémantique.

## Cas pour l’intégration commune

| Cas | Fait/problème | Test proposé |
| --- | --- | --- |
| Moyenne A18/A68 | `rank[1]` contre `alternativeRank[1]` après minimum égal | Nommer moyenne, unité et portée ; modifier seulement la moyenne doit changer le motif. |
| Règle d’alignement | `display.clearingRule.minimum=3`, quatre directions | Restituer la règle ; retirer une direction doit retirer cette seule orientation. |
| Paire A38/39, A55–58 | Identité et positions des deux objets, attente absente | Déplacer un autre groupe sans faire croire que la paire suivie bouge ; conserver l’incertitude de correspondance. |
| Préparation A40–43 | Trois réfutations puis changement de modèle | Suivre positions prédites/réelles, compter `experimentVerdict=refuted` même avec `matched=null`, expliquer la révision avant le prochain essai. |
| Observed | Variation physique perdue derrière pixels/soutien générique | Comparer chaque alternative exclusive à l’hérité et exiger identité, déplacement/ordre, variation du champ et preuve du même niveau. |
| Cadrage | Crop local utile mais contexte incomplet | Garder un cadre contenant toutes les entités de Check et distinguer explicitement crop/plateau complet. |

## Actions exactes à ouvrir dans Playground

Sélectionner **COLM**, la session/relecture native de **eac52f907d0e1985727129e0da75be1443ff4f21**, puis :

| Action globale | Niveau / action dans le niveau | À examiner |
| --- | --- | --- |
| A1 | L1 / 1 | Premier essai et ses trois questions. |
| A9 | L1 / 9 | Pourquoi poser sans effacement immédiat. |
| A18 | L2 / 1 | Départage par moyenne encore orange. |
| A20 | L2 / 3 | Prévision 3–5, retour réel 5. |
| A38–43 | L3 / 4–9 | Modèles communs, trois réfutations, reprise. |
| A59 | L4 / 5 | Égalité avec Right et ordre de recherche. |
| A68 | L4 / 14 | Moyenne manquante et horizon. |
| A73 | L4 / 19 | Groupe déjà à l’arrivée. |
| A103 | L6 / 16 | Check et huit trames de fin. |

**Prochaine action exacte :** Rapprochement commun : ouvrir COLM A18/A68 pour la moyenne, A38–43 pour les réfutations/reprise, A59 pour l’égalité, A73 pour l’arrivée déjà occupée et A103 pour la fin animée. Produire et tester les clauses communes avant tout changement d’admission ; conserver ces propositions action par action. Aucun nouveau rejeu COLM requis pour ce delta documentaire.
