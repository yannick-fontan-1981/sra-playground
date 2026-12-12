# Rails, contacts et changements de référence · Série 26

La lecture utilise les reçus stricts de S25 à `086fb05d`, les lectures 0, 1 et 2 ainsi que les journaux natifs correspondants. Aucun numéro d’action ne décide de la formulation.

## LF52

Sur les 713 gestes, le critère de sélection avant saut représente 179 gestes. La destination et le centre de la case franchie sont calculés sur la grille enregistrée avant le clic. Une sélection ne prouve ni le saut ni le retrait de l’appui. La projection reste distincte du retour. Le texte hérité donnait le départ et l’arrivée en ligne et colonne. S25 citait les coordonnées du modèle. La correspondance avec les pixels du contrôle restait à faire. Les trois repères S26 sont des pixels de la même vue. Un trajet conservé sans comparaison n’hérite d’aucune revendication de coût minimal.

Sur les 19 retours chargés, le contour transporte une pièce du groupe dans 18 cas et une pièce auxiliaire à A368. Le modèle distingue celles-ci de l’appui transportable. Le rôle est lié à la colonne de l’état avant et après, vérifiée dans la même direction et avec le contenu du contour. Une couleur à elle seule ne suffit jamais.

| Geste | Déplacement attesté | Conséquence projetée |
|---|---|---|
| A29 | De (52, 18) à (58, 18), vers la droite | Il reste 17 mouvements de rail dans le plan avant le saut. A30 demeure une mesure. |
| A31–32 | Descente jusqu’en (58, 36) | Le plan prévoit encore 15 puis 14 mouvements. |
| A33–39 | Trajet vers la gauche jusqu’en (16, 36) | Le plan passe de 13 à 7 mouvements restants. |
| A40–42 | Descente jusqu’en (16, 54) | Il reste 6, 5 puis 4 mouvements. |
| A43–46 | Trajet vers la droite jusqu’en (40, 54) | A46 place la pièce au départ du saut. Il reste à la sélectionner. |
| A348 | Vers la droite de (9, 27) à (15, 27) | Sept mouvements préparent un départ en (15, 45). |
| A368 | Vers la gauche de (45, 27) à (39, 27) | Huit mouvements précèdent le saut depuis (15, 57). Rien ne permet de présenter la pièce auxiliaire comme la pièce de départ de ce saut. |

Le décompte porte sur les mouvements prévus, jamais sur un nombre garanti de commandes à exécuter. Le déplacement exige deux cadres complets dans la même vue. Une source invisible ne reçoit aucune adresse à l’écran. Les sauts avec matériel hors champ conservent la distinction entre groupe suivi et groupe visible. L’entrée dans une position libérée garde son traitement propre à A155–156.

## KA59

Les trois sélections initiales, A1, A3 et A14, gardent leurs deux centres et le changement extérieur sans explication causale. Sur les 20 autres sélections, la géométrie varie. Avec une pièce rectangulaire, la marque peut occuper deux ou quatre pixels. Le clic peut même tomber hors de la marque tout en restant dans la pièce. Le texte situe alors la pièce par son coin supérieur gauche comme dans le contrôle. Seule une vérification de toutes les formes et des centres sur les deux images permet d’affirmer un transfert de la marque. Plusieurs changements sans explication ou une encoche ambiguë empêchent cette lecture.

Pour les approches, le segment du plan qui précède un contact doit conserver l’autre pièce sur place et conduire la pièce sélectionnée à la position prévue. La projection dit ce que le contact pourrait déplacer. Aucun reçu ultérieur n’intervient. A4 prépare ainsi un essai de déplacement de l’autre pièce, alors que le résultat de cet essai appartient à A7.

## ELAS

Un déplacement correct peut provoquer une nouvelle lecture du motif de référence. A5 déplace la pièce jaune de la ligne 4, colonne 3 à la ligne 3, colonne 3. A6 la déplace d’une colonne vers la droite et montre une pièce bleue à sa place. A10 rencontre une autre divergence de lecture. Dans les trois cas la projection locale et la lecture de la référence sont à vérifier séparément. Le motif reconnu peut changer sans changement matériel démontré dans le dessin. Le texte distingue ce cas d’une erreur de destination. Un décompte de cases conformes ne remplace jamais la validation officielle du niveau.

## Relecture des champs

La [projection du premier passage](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49001779428/job/150719990971) permet de comparer séparément le texte hérité, le candidat S25 et le candidat S26. Une signature calculable et le succès de la vérification native ne suffisent pas à l’admission. Le [deuxième passage](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49002424900/job/150722059367) à `637d1f02` isole 395 formulations changées sur les trois jeux. Toutes disposent d’une signature. Aucun blanc antérieur ne change. Les 38 nouveaux Why avec comparaison de coût ont été repris entre les deux passages. Le coût et le nombre de départs comparés concordent avec l’hérité dans les 38 cas. Le contrôle par retrait de preuve couvre 1 109 variantes sur ELAS, 1 468 sur KA59 et 2 718 sur LF52. Les [11 tests S26 et TypeScript](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49002424900/job/150722059125) ont réussi, dont les trois essais sur la charge du rail, le centre rectangulaire et le saut préparé.

La relecture recommande 349 de ces textes. Les 46 réserves se répartissent entre 17 Why sur LF52 et 29 Why sur KA59. Ces propositions restent subordonnées aux signatures et au rendu final.

- **LF52**. Les 177 nouveaux Why de sélection ont les mêmes départs et arrivées que l’hérité, avec un milieu exactement à mi-distance. Proposition de retenir 139 sélections sur un trajet déjà choisi et 21 choix accompagnés d’un coût modélisé pour laisser une pièce dans le groupe. Les 17 autres, A50, A52, A54, A56, A100, A102, A104, A110, A112, A114, A116, A118, A120, A122, A260, A268 et A579, restent en réserve. Il manque la limite de la recherche ou le motif précis d’exploration. Les 19 Observed de rail chargé satisfont la comparaison des deux positions, de la couleur, du sens et de la charge. Ne modifier aucun Check.
- **KA59**. Les 27 Why de A4–5, A21–23, A31, A40, A59–68, A70–76 et A96–98 rendent le contact projeté localisable. Les 29 autres approches retiennent des positions parfois confondues entre deux pièces ou un objectif final insuffisamment expliqué. Garder notamment A78–87 en orange. Les neuf Observed de sélection de A17, A20, A26, A30, A34, A39, A43, A47 et A53 complètent les trois premiers. Vingt autres Observed localisent le déplacement d’une pièce et vérifient l’immobilité des trois autres. Les 29 adresses d’arrivée correspondent aux adresses héritées après conversion des coordonnées à partir de 1. Ne pas extrapoler à A36 ni aux sélections avec animation périodique.
- **ELAS**. Les 114 Observed proposés se répartissent entre 22 transferts mesurés, 9 mouvements de découverte, 22 placements temporaires et 61 alignements. Les 114 destinations concordent avec l’hérité et sont adjacentes à l’origine. Les 19 décomptes sur 42 cases concordent aussi. Le retour de A39 montre la pièce bleue découverte sous la pièce orange. A91 expose une pièce cyan. Garder la réserve quand le déplacement ne peut pas être isolé sur deux images de la même grille. Les 18 admissions antérieures restent indépendantes.

### ELAS · contrôles disponibles en S25

Parmi les contrôles déjà proposés, 58 sélections à partir de A34 donnent la pièce par sa couleur et sa case, le contour à surveiller et l’immobilité des autres pièces. Les coordonnées concordent avec l’hérité. La teinte et la case concordent aussi avec le Why enregistré avant l’action. Sur 98 contrôles de mouvement, la couleur et les deux adresses sont retrouvées séparément dans le retour des 114 déplacements retenus. Le contrôle distingue une case libérée, la révélation possible d’une pièce sous la première et la stabilité du reste de la grille. La destination concorde avec l’hérité dans les 98 cas. Les contrôles qui désignent seulement « the color of the top piece » restent insuffisants. Ce groupe de 156 propositions relève d’une réévaluation. Seul le catalogue final établit les admissions effectives.

Une simple suppression de la confirmation automatique après un décompte de pixels ou le mouvement d’une forme anonyme ne justifie aucun passage au blanc.
