# Approcher, pousser et vérifier la destination

Source `59a57c18af80d2e2f5abcbf2029f437d7ab4aa61`, [série 31b](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752). Les actions globales partent du niveau 1. Les coordonnées de SS02 sont des pixels (colonne, ligne) à partir de un. Les repères de SKBN et SK48 sont les cases de la grille.

| Jeu | Niveaux | Gestes | Why | Check | Observed | Orange | Note |
|---|---:|---:|---:|---:|---:|---:|---:|
| SS02 | 8 | 546 | 282 | 506 | 263 | 587 | 1,9 → 3,9 |
| SKBN | 6 | 109 | 108 | 109 | 102 | 8 | 3,9 → 4,3 |

Les trois colonnes de lecture comptent exclusivement les propositions. Le registre ne change pas. Sur les actions visitées, le viewer de cette source conserve les trois libellés « Prewritten explanation ». [SS02](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005406) couvre 21 champs et 21 images. [SKBN avec le témoin SK48](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005457) couvre 30 champs et 28 images. Aucun renvoi cliquable n’a été testé sur ces deux groupes. SK48 ajoute 348 gestes et huit niveaux au contrôle de transfert, hors note et total du lot.

## SS02

Les [contre-épreuves](../series-21/README.md) distinguaient déjà la longueur du plan et les commandes engagées. La nouvelle mesure utilise les deux tableaux du geste et les empreintes des rôles connus. Les positions issues du plan restent des hypothèses jusqu’à la lecture du retour. La prochaine commande ne fournit aucune mesure au geste actuel.

| Playground | Lecture et décision |
|---|---|
| L5 A226/40 | Le bloc atteint la plaque (33, 21). Le passage en (39, 39) reste fermé. Le seul dépôt ne permet pas de conclure à l’ouverture. |
| L5 A227/41 | Le bloc reste sur la plaque pendant que le personnage rejoint (33, 27). La direction de la prochaine poussée manquait dans « The planned push uses the measured direction. » La nouvelle raison situe la case à atteindre en (15, 39), juste au-dessus du bloc en (15, 42). Elle prévoit Down vers (15, 45), après 25 déplacements sur 86 commandes. La poussée dépasse les 16 gestes engagés. |
| L5 A242/56 et A243/57 | Dix pas restent avant A242. Au nouveau départ A243, neuf pas restent sur les 70 commandes. Les deux Observed hérités gardent la réserve sur l’identité de la forme rouge. |
| L5 A252/66 | « The movable pieces shifted to the predicted arrangement. » devient « The controlled piece moved from pixel (15, 39) to pixel (15, 42). The block moved from pixel (15, 42) to pixel (15, 45). The plate at pixel (33, 21) remained occupied. » Le Check et le retour sont proposés. Le Why compte 61 commandes, poussée comprise. L’hérité comptait les gestes suivant cette poussée dans le préfixe, soit zéro. Il manque encore la distinction explicite entre les deux durées. |
| L8 A525/63 et A526/64 | Le personnage rejoint (45, 18), le bloc atteint (45, 15), les plaques (15, 15) et (30, 45) restent occupées et le passage (27, 30) s’ouvre. A526 constate que les trois plaques restent occupées après le départ. |

La revue chronologique distingue 265 approches, 168 poussées et 73 pas vers la destination après la dernière poussée. Les 506 projections situent toutes l’arrivée du personnage et, en cas de poussée, celle du bloc de tête. Les 499 retours mesurés distinguent le déplacement du personnage et les positions des blocs, dont 18 créations d’appui et 13 dépôts sur plaque. Six ouvertures sont mesurées à A93, A179, A295, A401, A454 et A525. La présence d’un bloc sur une même plaque avant et après apparaît dans 285 retours. Une file peut changer de composition pendant qu’une plaque reste occupée.

- **Why** retenus sur les approches sauf L2 A45/5 (deux coordonnées introduites par « at »), L5 A187/1 et L6 A313/1 (la seconde recherche favorise les appuis, sans en garantir l’usage). Ajouter les 13 dépôts, le dégagement de la destination à L2 A67/27 et les six arrivées à A106, A186, A312, A408, A462 et A546. Les autres déplacements simples restent proches de l’hérité. Les poussées ordinaires ne montrent pas assez l’origine de l’effet appris ou la portée du trajet. Les créations d’appui perdent la mention des essais antérieurs.
- **Check** retenus de A41 à A546. Les 35 absences restantes se situent à L1 A6–40.
- **Observed** retenus parmi les 499 mesures, sauf les 236 retours dont l’hérité précise encore une incertitude sur le contrôle direct des formes. Les sept fins de niveau gardent la preuve d’animation du texte hérité. Les 40 premiers gestes restent orange dans les trois champs.

[Barème](../../sic-choice-rationale-109/explainability-rubric.md) de SS02, clarté 3,5, fidélité 4, enchaînement 3,5, preuves 4,5 et couverture 4 (34/43). Les rôles sont situés mais les raisons du début de niveau et les réserves sur l’identification pèsent encore sur la lecture.

## SKBN et le témoin SK48

La première correction de la [série 29](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48631332344) conservait les deux raisons imprécises pour l’accès appris. La seconde distingue l’existence d’un trajet et la preuve d’un minimum. Le minimum n’est annoncé que lorsque le planificateur le donne. Les 65 approches directes indiquent le côté à atteindre, la case de la caisse, le déplacement et la cible. Les contrôles des appuis ne peuvent pas valider un changement de niveau comme une image du dépôt.

| Playground | Lecture et décision |
|---|---|
| L2 A23–28/1–6 | Après la première cible, les quatre pas visent la case à gauche de la seconde caisse. Le dernier pas ne la déplace pas encore. A28 la pousse de la colonne 3 à la colonne 4 en ligne 3. Une cible sur deux reste occupée. |
| L2 A32/10 | La seconde cible est prévue. Le plateau suivant ne montre pas sa dernière occupation. |
| L5 A89/20 | Le personnage atteint la ligne 4, colonne 5, juste à droite de la caisse de la colonne 4. Le Check manquait. Il vérifie désormais aussi les caisses immobiles. |
| L5 A90/21 | « The model predicts all 3 occupied slots after the push. » devient « The controlled piece at row 4, column 5 should push the block at row 4, column 4 onto the mark at row 4, column 3. All 3 marks should be occupied after this push. » Le Check vérifie les deux arrivées. Le dernier remplissage reste invérifiable sur l’image du niveau suivant. |
| SK48 L2 A52/33 | Le trajet prévoit deux pas vers la ligne 5, colonne 3. La première arrivée prévue en colonne 4 est démentie. Aucune confirmation de déplacement n’est produite par le nouveau lecteur. Conserver la raison de l’abandon de la route dans l’hérité. |

Les 327 textes hérités concordent avec la revue précédente. Les 75 compositions modifiées comprennent 72 Why, deux Check et un Observed. En orange, conserver Why et Observed de L4 A52/1 pour le transfert depuis le niveau précédent et Observed des six fins à A22, A32, A51, A69, A90 et A109. Le dernier retour de L6 A109/19 contient une preuve d’animation que le seul statut de victoire omet. Clarté 4, fidélité 4,5, enchaînement 4, preuves 4 et couverture 5 (17/17). Les longues répétitions de la justification des préfixes restent à raccourcir.

## Empreintes de comparaison

Les matrices compactes non compressées sont identifiées par SHA-256 dans les artefacts des deux groupes. SS02 porte `ecd9506b10fa1080d0c20b20c5250cf94a6a0ea672e3627bb775fdf661cc657f`, SKBN `7062aebb89085209e49c8d82f87c88686a178cf1858b947e510cd2a41e89d43b` et SK48 `cfceba498ad5d07e2d376c4097672206a679d359180bb5ba5651624b038276d0`.
