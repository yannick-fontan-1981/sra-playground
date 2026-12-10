# Série 10 — le côté de la charge, les règles compatibles et les supports temporaires

Source `a60842f246499e4317f9eb2f0bb7b9fe8f66c748`. [Run 48552165913](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48552165913/job/149171764116), [ZIP 16408907021](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48552165913/artifacts/16408907021), empreinte vérifiée `sha256:b2b8bd67b87de65dae35c65dcc87a121f55888886db3636fc427d432fd356090`. Les journaux restent dans le ZIP. [Reçu](receipt.json) avec les comparaisons, les bornes de niveau et les préfixes.

Compilation et 68 tests réussis. Rejeux indépendants depuis le niveau 1 avec un seul processus. Commandes, effets, préfixes et budgets identiques à F sur chaque jeu.

| Jeu | Niveaux | Actions | Présence aux moments repérés |
|---|---:|---:|---:|
| GABA | 6 | 447 | 47/47 |
| MIND | 6 | 93 | 36/36 |
| HANO | 4 | 60 | 44/44 |

La présence mesure le contenu disponible. Les verdicts de lecture portent séparément sur Why, Check et Observed. Aucun registre commun activé.

## Liens vérifiés sur les actions successives

- GABA L5 A281→284→285→289, puis A319→322→323→325. « This orientation fits the receiving cells later in the plan. » L'alignement horizontal ne disait pas de quel côté du pion étaient les trois tuiles. Le Why A281 dit « The group would occupy the cells directly to the right of the controlled piece, but the planned release requires the receiving cells directly to the left of the controlled piece at row 4, column 5. The plan requires 2 additional rotations at row 3, column 7. » Le calcul confronte les cellules après rotation à `placement`, `turnPath.releaseActor` et aux deux pivots figurant dans le plan avant la commande. Le test retire un pivot et interdit cette inférence. Les seuls Why modifiés depuis 09 sont A152, A240, A281, A319, A348 et A357. Les quatre autres distinguent l'approche du coût de la route complète.
- MIND L2 A9→12→13. Après « 16 answers fit the current feedback », la version 08 nommait dix règles sans expliquer le calcul. La version rejouée ajoute « The model combines the possible answers from each rule, so 16 distinct answers remain. » Le solveur retient une réponse si au moins une règle explique les marques. Le contrôle indépendant des marques donne 32 associations et 16 codes distincts. Refaire la même lecture en L4 A32→36→37, 124 associations et 62 codes.
- HANO L4 A37–42. L'hérité signalait que le support central était vide. Le rôle de l'orange de 15 pixels est désormais explicite. « This temporary placement enables a later transfer of the piece with a width of 11 pixels from the rightmost support onto the orange piece. » Les sommets des piles projetées dans `expected` et la route retenue permettent de distinguer une arrivée immédiate d'une arrivée différée. Une étape s'intercale ici.

## Prochaine action

Relire GABA L6 A356–358 pour expliquer pourquoi SIC fait un pas de côté. Vérifier le blocage de la tuile contre celle du dessous, puis le premier Down depuis la nouvelle colonne. Rejouer avec CRAF et ZIPP, en contrôlant les dépendances de recettes et les connexions imposées.
