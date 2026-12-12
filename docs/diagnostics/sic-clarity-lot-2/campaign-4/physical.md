# Choisir une route puis vérifier les positions

Cette lecture couvre la fin de la série 1 et la série 2. Elle part des [reçus de la troisième campagne](../campaign-3/sources.json). Les [contre-épreuves](common-integration/physical-routes.test.mjs) changent les faits disponibles ou les pixels. Les 731 textes de la sélection éditoriale correspondent aux variantes signables des [rejeux natifs sur bdb3c184](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48653889696). Ils comprennent 729 nouveaux champs et deux reformulations. Hors de cette sélection, 35 signatures de M0R0 et 349 de BP35 changent à texte identique. Le [registre de revue](review-index.json) et le [décompte](account.json) font foi pour les admissions après rejeu.

| Jeu | Avant | Avis sur 5 | Sélection proposée | Motif de la note |
|---|---:|---:|---|---|
| M0R0 | 3,3 | 3,8 | 99 Why et 150 Check | On suit les deux pièces et on voit à quoi sert le déplacement de l’obstacle. Certaines prises de contrôle restent longues à lire. |
| BP35 | 3,8 | 4,1 | 177 Why, dont deux déjà blancs | Le prochain arrêt est localisé et les appuis nouveaux se distinguent des anciens. Le lecteur doit encore recaler les lignes quand la vue défile. |
| RE86 | 4,5 | 4,6 | 111 Observed | Les premiers déplacements indiquent la couleur, le sens, l’amplitude et les deux positions. Le recouvrement partiel exige encore un contrôle du contour. |
| SK48 | 4,2 | 4,4 | 80 Observed | On distingue la base du support, sa pointe et les pièces arrivées dans l’ordre demandé. Une rétraction contrariée mérite encore un récit propre. |
| CGWL | 3,8 | 4,0 | 37 Observed | On voit qui suit le transporteur et qui reste à proximité. La cause des retours au départ reste incertaine. |
| AR25 | 4,5 | 4,6 | 77 Observed | Le déplacement d’un axe et celui d’une pièce sont plus faciles à distinguer. Certaines couvertures après superposition restent difficiles à relire. |

Les comparaisons détaillées figurent dans les artefacts [M0R0 et SK48](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48653889696/artifacts/16460451199), [BP35](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48653889696/artifacts/16460795533), [RE86](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48653889696/artifacts/16461315000) et [AR25 et CGWL](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48653889696/artifacts/16460431831).

## Série 1

### M0R0

A47 donne le coût de la décision au départ. Le plan aboutit en 57 commandes. Deux autres parcours lui coûtent autant et un quatrième en demande 61. Le texte ne prétend donc pas avoir trouvé une préférence stricte. Au geste suivant, l’obstacle quitte le pixel (31, 15) pour (27, 15). La destination de rangement au pixel (15, 11) reste distincte de cette étape. La seconde pièce doit repasser par le départ 50 commandes plus tard. Le Check localise les pièces qui doivent rester fixes.

A73 puis A91 reprennent le terrain libéré. À A91, le geste Up concerne la première pièce et laisse l’autre au pixel (51, 11). Le plan de rencontre ne suffit pas à prouver que la case s’est libérée. Le retour plus ancien est cité séparément. Les points auxiliaires désignent le coin de la case en pixels, conformément au texte antérieur. Les plaques restent repérées en lignes et colonnes de la grille.

À A95, A96, A111 et A112, une pièce occupe déjà la case annoncée par la projection de traversée. Garder les Why hérités. Une position stationnaire ne démontre aucune entrée. Aux gestes de maintien et de libération, écarter aussi les textes qui omettent le rôle de la plaque, cumulent trop de répétitions ou expliquent mal un écart qui se creuse. Aux A119 et A137, le lecteur voit en revanche la distance passer de douze à dix cases, puis une seule pièce bouger pendant que l’autre reste en place.

### BP35

Les A98–99 situent la colonne visée et son arrêt. Le défilement rend le transfert vers l’image suivante délicat. A237 reste un essai d’inversion contredit, même si son résultat permet d’interpréter ensuite la propagation.

À A239, quatre supports sont prévus, mais un appui déjà visible retient la pièce. À A242, le texte antérieur demandait « Clear row 6, column 6 while building adjacent stops for the route. » La première composition répétait l’extension puis énumérait les voisins. Le nouveau Why compte trois supports et précise « The new support at row 5, column 6 may stop the upward movement at row 6, column 6. » Le lecteur retrouve chaque voisin dans Check. A273 montre l’arrêt en sens inverse. Les Why déjà blancs d’A287 et A397 précisent le sens de chute et la présence du support à côté de la sortie. L’animation finale mérite encore un rapprochement avec le terrain.

## Série 2

### RE86

À A9, le texte hérité indiquait trois pixels vers le haut. L’ancienne proposition comptait 61 pixels modifiés. La lecture retient « The selected blue piece moved 3 pixels up from pixel (37, 46) to pixel (37, 43). The other pieces stayed in place. » La sélection doit être unique, la commande mesurée, la translation visible et le contrôle conjoint positif. A19 permet de vérifier les quatre marques, alors qu’A15 n’en couvre qu’une. Garder l’hérité quand le décompte partiel serait perdu. Les contrôles de dimensions et de couleur d’A411–420 restent séparés pour les contours déformables.

### SK48

À A174, la base reste en (38, 5) pendant que la pointe passe de (38, 47) à (38, 41). Une des trois pièces correspond à l’ordre attendu sur ce support. À A204, deux positions changent mais l’ordre n’avance pas. À A220, l’hérité localisait deux des trois pièces. Les trois arrivent en colonne 44 aux lignes 11, 17 et 23 et les trois respectent la référence du support vertical. La comparaison exige les carrés source et destination, les coins de chaque marque de référence et la confirmation du contrôle natif. A261 reste orange. Le retrait du support et la limite des rails contredisent la prévision.

### CGWL

À A66, le point central et le corps qui l’entoure se déplacent ensemble. Il faut retrouver la même silhouette et le même point, tout en rejetant deux corps indépendants. À A85, le centre du transporteur passe du pixel (17, 37) au pixel (17, 33). Le passager vert à (9, 24) a son propre déplacement vérifié. À A128–129 les trois objets restent fixes dans le carré de proximité. Le texte distingue cet état du transport et ne compte chaque couleur qu’une fois. Aux dépôts A105, A113, A147 et A155, le passé de « did not carry them » risque de masquer le transport antérieur au dépôt. Le candidat reste réservé. Les remises au départ et les dernières livraisons ne sont pas déduites de la seule proximité.

### AR25

À A4, la pièce va du pixel (17, 17) au pixel (14, 17) et la couverture reste nulle sur cinq cases. A18 déplace la ligne verticale d’une case vers la gauche. A64 retrouve 14 marques couvertes sur 26. Le lecteur recalcule les masques directs et réfléchis des deux images sur le réseau mesuré et conserve la distinction entre déplacement d’une case et amplitude en pixels. La lecture à un axe vérifie le point de référence du contributeur, la sélection et la couverture avant et après. Les cas à plusieurs axes, dont la découverte de deux marques à A209, conservent leur lecture distincte.
