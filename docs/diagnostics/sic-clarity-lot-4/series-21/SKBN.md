# SKBN · distinguer l’approche, le contact et le remplissage

Relecture des 109 actions de L1 à L6 au gel `4eb95e1c48093f22d1d696b58a31f6e85808a5b2`, [rejeu 48609588446](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48609588446). La matrice [SKBN-review.json.gz](SKBN-review.json.gz) donne pour chaque action les deux anglais, les décisions par champ, les faits au choix, les mesures au retour, les références et les empreintes. Les coordonnées des faits sont [colonne, ligne] à partir de zéro. Les explications et les repères ci-dessous comptent à partir de un.

| Champ | Blanc proposé | Orange |
| --- | ---: | ---: |
| Why | 39 | 70 |
| Check | 107 | 2 |
| Observed | 101 | 8 |
| Ensemble | 247 | 80 |

Aucune admission de production. Les 80 champs orange conservent l’hérité avec « Prewritten explanation ». Note sur ces 327 champs **3,9/5** contre 1,8 sur F. Clarté 3,5, fidélité 4, continuité 3,5, preuve 4, couverture mécanique 4,4 (15 moments complets sur 17). Les cases et les deux rôles sont identifiables. Le lien entre niveaux, la répétition du soutien technique et certaines fins de niveau restent à traiter.

## Lecture dans Playground

| Niveau | Global | Local | Ce que l’on peut vérifier dans l’ordre |
| --- | --- | --- | --- |
| L1 | A5 | 5 | La caisse descend de la ligne 3 à la ligne 4, colonne 3. Le personnage prend sa place. La cible ligne 2, colonne 6 reste libre. C’est un déplacement intermédiaire. |
| L1 | A22 | 22 | La dernière poussée est prévue. L’image suivante montre L2 et ne prouve pas la présence de la caisse sur la cible. |
| L2 | A23–28 | 1–6 | A23 remplit une première cible. Les quatre pas suivants amènent le personnage derrière la seconde caisse. A28 la pousse à droite. Une cible sur deux reste occupée. |
| L2 | A32 | 10 | Le calcul prévoit deux cibles remplies. L’image de L3 ne montre plus celle qui vient d’être visée. |
| L3 | A33, A35 | 1, 3 | A33 éloigne momentanément une caisse de sa destination ligne 5, colonne 4. A35 remplit une autre cible en ligne 3. |
| L3 | A43–46 | 11–14 | Le personnage suit la ligne 3, colonnes 4, 5 et 6. Il arrive au-dessus de la caisse déplacée à A33 et la pousse en ligne 5. |
| L3 | A50–51 | 18–19 | A50 remplit la deuxième cible en ligne 5, colonne 4. A51 vise une autre caisse en ligne 4, colonne 5. Le dernier remplissage reste invisible. |
| L4 | A52, A69 | 1, 18 | Le transfert de la règle de poussée disparaît de l’Observed de A52. À A69, le changement de niveau ne permet pas de lire la dernière case. |
| L5 | A89–90 | 20–21 | Le rôle appris prend la main. Le Check est absent. Conserver l’approche derrière la caisse et la réserve sur la troisième cible. |
| L6 | A91, A93–94, A109 | 1, 3–4, 19 | Après l’approche, la caisse passe par la colonne 3 avant d’atteindre la colonne 2. À A109, l’animation montre les quatre cibles occupées. Le statut seul perd cette preuve. |

### Pourquoi la poussée devient lisible

À L2 A24 locale 2, le choix contient déjà la position de poussée ligne 3, colonne 2, la caisse à sa droite, le premier déplacement prévu, la cible ligne 2, colonne 5 et quatre pas d’approche. Aucun résultat ultérieur ne fournit ces données. À A27 locale 5, le retour remplace “The controlled piece reached the planned position and the other bodies stayed in place.” par “The controlled piece reached row 3, column 2 and the blocks stayed in place. The controlled piece is behind the block at row 3, column 3.”

À A28 locale 6, l’hérité dit “The controlled piece and the body moved into the projected positions.” La composition donne “The block moved from row 3, column 3 to row 3, column 4. The controlled piece reached row 3, column 3. 1 of 2 marks remained occupied.” L’arrivée sur la cible reste à faire. Le Check séparait déjà les deux arrivées et la caisse qui devait rester fixe.

Sur les 65 approches directes, le Why laisse encore au lecteur le soin de déduire « derrière » des coordonnées. À A22 et A69, le minimum d’une commande disparaît. À A52, l’origine de la règle reste à rattacher au bon témoin. Ces Why restent orange, même lorsque le Check ou le retour est meilleur.

## Contrôles et limite commune

Les 109 triplets hérités et les empreintes avant et après correspondent à la [matrice de F](../series-13/SKBN-full-4f9d2632.json.gz). Les références de décision, de retour et de preuve correspondent aussi à la campagne intégrée 48607263988. Capture à la décision immédiatement antérieure, sans preuve future ou étrangère. Pour les 102 retours directs ordinaires, les positions du personnage et des caisses, les cibles et leurs occupations concordent avec les mesures publiques historiques. Les 22 arrivées derrière une caisse et les 11 remplissages intermédiaires s’appuient sur ces positions. La prévision seule ne produit aucun de ces constats.

Le rejeu depuis L1 conserve commandes, effets publics, préfixes et budgets dans SKBN et dans le témoin SK48 (348 actions sur huit niveaux). SK48 L2 A52 locale 33 relève toujours de `sic_learn_transport_access`, comme SKBN L5 A89–90. Ce rôle commun n’a pas été modifié. La note porte uniquement sur SKBN.

Prochaine action commune, ouvrir SKBN L5 A89 locale 20 avec SK48 L2 A52 locale 33 et conserver la position requise avant la poussée dans le contrôle du rôle appris. Vérifier ensuite SKBN L5 A90 locale 21 sans assimiler le niveau suivant à une mesure de la cible.
