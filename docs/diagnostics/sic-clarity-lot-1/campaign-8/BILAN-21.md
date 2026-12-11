# Lot 1 · Huitième campagne d’explicabilité

Le minimum passe de 4,6 à **4,7/5** et la moyenne des 21 notes publiées de 4,69 à **4,71/5**. EVAS, GIGO, HOLE et KEYD atteignent 4,7. DC22 rejoint G50T et SS03 à 4,8. Les seize autres notes ne changent pas.

Les 21 parcours conservent 136 niveaux, 3 886 commandes, le reset de SS04 et 3 887 triplets blancs. Les 1 306 moments décisifs restent couverts. Un champ blanc indique une composition justifiée dans la revue. La qualité de l’explication dépend encore du choix du repère et de la portée de la preuve.

Le [barème](../../sic-choice-rationale-109/explainability-rubric.md) attribue le même poids aux cinq axes. Le score individuel arrondi au dixième est la moyenne de quatre jugements éditoriaux et de la couverture mesurée. L’arrondi explique des changements de classe avec un faible écart. Par exemple, la moyenne des axes de DC22 passe de 4,74 à 4,76. Le gain de 0,1 sur l’enchaînement tient à la comparaison des trois derniers déplacements à un même bord. Il ne vaut pas une amélioration uniforme des 630 commandes. La moyenne des notes avant arrondi individuel est de 4,723 en C8.

## De C1 à C8

Le [comparatif des 168 évaluations](comparaison-C1-C8.csv) garde pour chaque jeu et chaque campagne les cinq sous-notes, les trois canaux, les triplets, les commandes et les resets. Un [historique éditorial](historique-editorial.csv) donne en plus les écarts entre campagnes, les réécritures et refus documentés, les acquis, les limites et les empreintes des sources. En C1, les repères quantitatifs renvoient à la fiche de chaque jeu pour le jugement détaillé. Une cellule vide de révision ou de refus signifie que ce compteur ne figure pas dans le registre utilisé. Les lignes de C1 à C7 reprennent le comparatif contrôlé de C7. La [mesure indépendante](mesurer.mjs) vérifie les notes historiques et recalcule les compteurs de C8. Les [notes argumentées](notes.json) lient les textes à 469 ancrages.

| Campagne | Moyenne | Why | Check | Observed | Blancs | Orange | Triplets |
|---|---|---|---|---|---|---|---|
| C1 | 2,85 | 523 | 1 430 | 17 | 1 970 | 9 691 | 1 |
| C2 | 3,47 | 914 | 1 709 | 1 316 | 3 939 | 7 722 | 476 |
| C3 | 4,01 | 3 277 | 3 529 | 2 489 | 9 295 | 2 366 | 2 150 |
| C4 | 4,37 | 3 617 | 3 724 | 3 448 | 10 789 | 872 | 3 274 |
| C5 | 4,49 | 3 761 | 3 841 | 3 628 | 11 230 | 431 | 3 569 |
| C6 | 4,63 | 3 887 | 3 887 | 3 887 | 11 661 | 0 | 3 887 |
| C7 | 4,69 | 3 887 | 3 887 | 3 887 | 11 661 | 0 | 3 887 |
| C8 | 4,71 | 3 887 | 3 887 | 3 887 | 11 661 | 0 | 3 887 |

## Évaluation par jeu

Les cinq dernières colonnes donnent les axes de C8. La couverture est mesurée sur les moments décisifs de chaque jeu.

| Jeu | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | Clarté | Fidélité | Logique | Preuves | Couverture |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| DC22 | 1,7 | 2,4 | 4,0 | 4,3 | 4,5 | 4,7 | 4,7 | 4,8 | 4,6 | 4,7 | 4,8 | 4,7 | 5,0 |
| G50T | 3,0 | 3,2 | 4,0 | 4,4 | 4,6 | 4,8 | 4,8 | 4,8 | 4,7 | 4,8 | 4,8 | 4,8 | 5,0 |
| SS03 | 3,0 | 3,2 | 3,9 | 4,3 | 4,5 | 4,7 | 4,8 | 4,8 | 4,6 | 4,7 | 4,8 | 4,8 | 5,0 |
| CD82 | 3,3 | 3,8 | 4,2 | 4,5 | 4,5 | 4,7 | 4,7 | 4,7 | 4,5 | 4,7 | 4,7 | 4,7 | 5,0 |
| ETAG | 3,1 | 4,0 | 4,2 | 4,4 | 4,6 | 4,7 | 4,7 | 4,7 | 4,6 | 4,6 | 4,7 | 4,7 | 5,0 |
| EVAS | 3,1 | 3,5 | 3,9 | 4,4 | 4,4 | 4,6 | 4,6 | 4,7 | 4,6 | 4,7 | 4,7 | 4,6 | 5,0 |
| FITE | 3,2 | 3,6 | 4,1 | 4,4 | 4,4 | 4,6 | 4,7 | 4,7 | 4,6 | 4,6 | 4,6 | 4,7 | 5,0 |
| FUIT | 1,4 | 3,3 | 3,9 | 4,5 | 4,6 | 4,7 | 4,7 | 4,7 | 4,6 | 4,7 | 4,7 | 4,7 | 5,0 |
| GIGO | 3,0 | 3,4 | 3,9 | 4,4 | 4,5 | 4,5 | 4,6 | 4,7 | 4,6 | 4,6 | 4,7 | 4,7 | 5,0 |
| GORI | 3,4 | 3,7 | 4,1 | 4,4 | 4,5 | 4,6 | 4,7 | 4,7 | 4,5 | 4,6 | 4,7 | 4,7 | 5,0 |
| HOLE | 3,6 | 3,9 | 4,2 | 4,4 | 4,5 | 4,5 | 4,6 | 4,7 | 4,5 | 4,6 | 4,6 | 4,7 | 5,0 |
| ISOS | 2,8 | 3,1 | 4,0 | 4,4 | 4,5 | 4,5 | 4,7 | 4,7 | 4,6 | 4,5 | 4,8 | 4,7 | 5,0 |
| KEYD | 2,7 | 3,3 | 4,1 | 4,4 | 4,5 | 4,5 | 4,6 | 4,7 | 4,5 | 4,6 | 4,8 | 4,6 | 5,0 |
| KLOT | 3,7 | 4,1 | 4,3 | 4,5 | 4,6 | 4,6 | 4,7 | 4,7 | 4,7 | 4,6 | 4,7 | 4,6 | 5,0 |
| REGN | 2,0 | 2,2 | 3,1 | 4,1 | 4,3 | 4,7 | 4,7 | 4,7 | 4,6 | 4,7 | 4,7 | 4,7 | 5,0 |
| SB26 | 3,0 | 3,5 | 4,2 | 4,3 | 4,4 | 4,6 | 4,7 | 4,7 | 4,6 | 4,6 | 4,7 | 4,7 | 5,0 |
| SP80 | 3,5 | 4,1 | 4,2 | 4,4 | 4,4 | 4,7 | 4,7 | 4,7 | 4,6 | 4,5 | 4,7 | 4,5 | 5,0 |
| SS04 | 2,8 | 3,6 | 4,0 | 4,4 | 4,6 | 4,7 | 4,7 | 4,7 | 4,6 | 4,7 | 4,7 | 4,7 | 5,0 |
| SWCH | 3,0 | 3,7 | 3,9 | 4,2 | 4,6 | 4,6 | 4,7 | 4,7 | 4,7 | 4,5 | 4,6 | 4,6 | 5,0 |
| THER | 2,8 | 3,8 | 4,0 | 4,2 | 4,2 | 4,5 | 4,7 | 4,7 | 4,6 | 4,6 | 4,7 | 4,7 | 5,0 |
| TU93 | 1,7 | 3,5 | 4,1 | 4,4 | 4,6 | 4,7 | 4,7 | 4,7 | 4,5 | 4,6 | 4,7 | 4,8 | 5,0 |

## Champs et révisions

Les [180 révisions acceptées](admissions.json) sont toutes des changements de texte de champs déjà blancs. Les [décisions par famille](decisions.json) conservent les motifs et les [77 refus](refus.json) gardent le texte de C7. Parmi ces refus, 32 préservent une signature admise, 26 une empreinte potentielle et 19 un texte jugé plus utile ou plus léger. Les 11 481 autres champs conservent leur enregistrement complet.

Sur les 180 champs modifiés, 128 raccourcissent, 1 garde sa longueur et 51 s’allongent. La longueur passe de 6 835 à 5 796 mots, soit une baisse de **15,2 %**. Les 96 changements d’EVAS pèsent fortement dans cette mesure. La réduction ne s’applique pas à l’ensemble des 11 661 champs.

| Jeu | Why | Check | Observed | Blancs | Orange | Triplets | Why révisés | Check révisés | Observed révisés | Refus | Moments |
|---|---|---|---|---|---|---|---|---|---|---|---|
| DC22 | 630 | 630 | 630 | 1 890 | 0 | 630 | 0 | 0 | 3 | 0 | 131/131 |
| G50T | 301 | 301 | 301 | 903 | 0 | 301 | 0 | 2 | 0 | 0 | 140/140 |
| SS03 | 491 | 491 | 491 | 1 473 | 0 | 491 | 0 | 1 | 0 | 0 | 77/77 |
| CD82 | 111 | 111 | 111 | 333 | 0 | 111 | 0 | 0 | 0 | 0 | 58/58 |
| ETAG | 274 | 274 | 274 | 822 | 0 | 274 | 10 | 0 | 0 | 0 | 91/91 |
| EVAS | 86 | 86 | 86 | 258 | 0 | 86 | 52 | 0 | 44 | 4 | 52/52 |
| FITE | 64 | 64 | 64 | 192 | 0 | 64 | 0 | 5 | 0 | 14 | 56/56 |
| FUIT | 190 | 190 | 190 | 570 | 0 | 190 | 6 | 0 | 0 | 0 | 55/55 |
| GIGO | 70 | 70 | 70 | 210 | 0 | 70 | 8 | 0 | 1 | 0 | 48/48 |
| GORI | 46 | 46 | 46 | 138 | 0 | 46 | 0 | 0 | 0 | 0 | 27/27 |
| HOLE | 78 | 78 | 78 | 234 | 0 | 78 | 1 | 0 | 2 | 9 | 64/64 |
| ISOS | 33 | 33 | 33 | 99 | 0 | 33 | 4 | 0 | 0 | 0 | 29/29 |
| KEYD | 153 | 153 | 153 | 459 | 0 | 153 | 11 | 7 | 0 | 2 | 86/86 |
| KLOT | 100 | 100 | 100 | 300 | 0 | 100 | 2 | 0 | 0 | 1 | 41/41 |
| REGN | 132 | 132 | 132 | 396 | 0 | 132 | 4 | 0 | 2 | 5 | 38/38 |
| SB26 | 124 | 124 | 124 | 372 | 0 | 124 | 0 | 0 | 0 | 17 | 49/49 |
| SP80 | 110 | 110 | 110 | 330 | 0 | 110 | 0 | 0 | 0 | 4 | 41/41 |
| SS04 | 444 | 444 | 444 | 1 332 | 0 | 444 | 6 | 0 | 0 | 0 | 75/75 |
| SWCH | 198 | 198 | 198 | 594 | 0 | 198 | 0 | 0 | 0 | 0 | 61/61 |
| THER | 47 | 47 | 47 | 141 | 0 | 47 | 0 | 0 | 9 | 0 | 26/26 |
| TU93 | 205 | 205 | 205 | 615 | 0 | 205 | 0 | 0 | 0 | 21 | 61/61 |
| Total | 3 887 | 3 887 | 3 887 | 11 661 | 0 | 3 887 | 104 | 15 | 61 | 77 | 1 306/1 306 |

## Ce que le lecteur peut vérifier

Les jeux sans révision figurent eux aussi dans le tableau. Les observations et leurs limites y justifient le maintien de la note.

| Jeu | Raisonnement vérifié | Limite restante |
|---|---|---|
| DC22 | A373–384 restent témoins. À A388–390, un même axe de référence permet de distinguer déplacement vertical, éloignement puis retour vers les ouvertures. Le nombre de retours décide du dernier essai. A405–409 séparent la liaison des marqueurs, la réponse de la pièce après sélection et les 36 pixels changés loin du bouton. | Aucune preuve de commande directe dans les trois essais de direction. À A409, le rôle du bouton reste indéterminé. |
| G50T | À A32, Down gagne deux gestes sur Up et le contact du pas 2 prépare le sol du pas 6. À A138 et A213, la projection commune permet de prévoir pourquoi une seule silhouette peut rester visible. A280 dépend toujours du pas 11. À A298, la traversée et le signal attendu au pas 14 sont vérifiables séparément. | Le passage et le bref changement de bande ne prouvent pas que ce signal est l’unique cause. |
| SS03 | A65–66 préparent la traction sans la réaliser. A161–169 maintiennent le premier appui. A170 permet de vérifier le dernier placement avant la seconde pression d’A171. A483 distingue le décalage des six pièces et le décalage supplémentaire. | Les deux ouvertures sont visibles. Le suivi de chaque pièce pendant la fermeture reste incomplet. |
| CD82 | A14 fait passer de seize à huit modèles avant l’essai de couleur. A84 prépare le geste sans changer la copie. A85 tranche entre les deux modèles en séparant les 55 pixels modifiés de la baisse de 80 à 55 écarts. | A84 répète le repère et le pigment. La position des erreurs résiduelles n’est pas donnée par le compteur. |
| ETAG | A129 distingue le recouvrement du repère et la perte de suivi du contour vert. A196–197 justifient toujours le même essai. Le premier geste remonte d’une ligne, puis la route revient sous l’ouverture pour entrer par le bas. Donner la case d’approche évite de faire croire à un détour sans but. | La seule ouverture accessible et non éprouvée n’implique aucune certitude sur la destination du passage. |
| EVAS | A47–48 relient 61, 81 puis 101 observations sans annoncer de période. A49 interrompt la série. A50 garde l’historique des expositions et distingue une route de cinq pas d’une de six. A63 exploite enfin 160 images pour prévoir une traversée de 60 images. | Le Why signé d’A63 reste dense. La rupture ne détermine pas quelle patrouille ou quel événement a interrompu l’attente. |
| FITE | A18 et A28 distinguent passage temporaire et occupation finale. Les colonnes 27 et 42 partagent les mêmes trois hauteurs, la colonne 22 en a deux autres. Les huit sites peuvent être retrouvés avant le premier mouvement. | À A32, remplissage et fin du niveau se suivent. Ce rapprochement ne suffit pas à identifier la condition de victoire. |
| FUIT | A2 conserve la position de la pièce à (8, 12) et oppose la cible observée à (28, 17) à sa prévision (23, 22). Le geste suivant éprouve un déplacement vers (28, 12). A47–48 puis A159 séparent approche, contact et libération de l’obstacle. | Les douze ordres concurrents ne sont pas douze mesures indépendantes. Le lâcher d’A159 ne prouve pas un blocage ultérieur. |
| GIGO | A27–28 donnent la destination commune de l’ouverture puis la distance restante après le déplacement du groupe des cinq salles. A52 vérifie que les parois quittent toute la bande de la ligne 32, colonnes 17 à 42, pour la salle de 28 × 17. | La prochaine position de la grande salle est prévue. Son déplacement effectif et l’optimalité de l’itinéraire ne découlent pas du dégagement. |
| GORI | A21 mesure le chevauchement temporaire à l’image 23 sans conclure au contact. A43 garde le classement des deux cibles de trente pixels à égalité, puis distingue les deux silhouettes des images 6 et 7. | La rupture de suivi interdit de relier les deux silhouettes par un trajet certain. |
| HOLE | A31 distingue la case cliquée du centre entre les lignes 60 et 61, avec le même repère pour l’arrivée. A78 relie la première image où les cinq zones concordent à la légende inchangée et limite la portée du constat collectif. | Le Why signé d’A78 répète les repères. Une seule observation collective ne tranche pas entre propagation, remplissage groupé ou autre effet. |
| ISOS | A27–28 vérifient deux montées en colonne 40, lignes 27, 21 et 15. A29 abandonne la montée parce que la cinquième partie du modèle est latérale. Le clic reste un essai sur la face exposée. | La couleur et le masque vérifient une projection locale. La suite du modèle ne se déduit pas de cette seule montée. |
| KEYD | A8 montre la première entrée avec emplacement vidé. A43 sépare le stockage de la dépense. A44 expose la réserve de 11 pour 27 commandes. A51 recharge, A54 libère la place et A60 la dépense du jaune prépare la reprise du cyan. A99 ne préjuge pas de la conservation observée à A105 puis réutilisée à A118. | Le lien A54–66 reste réparti entre plusieurs triplets. Ni la couleur seule ni le premier franchissement ne prédisent une consommation universelle. |
| KLOT | A51 distingue la sélection de la pièce jaune, le prochain déplacement qui libérerait une case et l’ouverture finale. A52 vérifie le déplacement effectif. Le décompte de huit mouvements exclut les clics. | Le surlignage seul ne confirme pas le destinataire de la commande. Une dépendance locale ne démontre pas la faisabilité de chaque déplacement restant. |
| REGN | A30–55, les contours de départ, les marqueurs et les autres motifs doivent être testés séparément. À A50 les trois autres contours ont changé. À A55 le marqueur est entre les colonnes 46 et 47. A83 et A84 reposent sur des captures distinctes. Left restitue le tableau initial et Right laisse des correspondances durables. | A38 et A50 ne permettent pas d’identifier l’objet après le changement. Une perte du suivi ne prouve aucune disparition physique. |
| SB26 | A44, A57 et A74 distinguent un jeton creux renvoyant à une séquence d’un jeton plein. À A57, le choix entre les colonnes 49 et 56 suit l’ordre d’inventaire. À A74, la colonne 4 précède la 25. Le premier clic doit laisser la case vide, le second effectue le placement. | Le lien n’explicite pas toute la séquence référencée. La sélection ne prouve pas le transfert. |
| SP80 | A69 distingue les trois ouvertures desservies maintenant des quatre visées. A96–98 opposent la descente du premier coude et le chemin encore nécessaire au dernier. A100 désigne la cellule effectivement occupée du second coude. | La position occupée peut être décalée par rapport au coin du rectangle. Le passage exact de la dernière pièce reste à retrouver. |
| SS04 | À A49–50, le point de départ corrigé survit à l’échec du geste prévu. A129 réessaie un recouvrement déjà observé sans coïncidence exacte des centres. Le repère reste visible. Le reset après A130 reste isolé. A131 repart de la marge mesurée au danger. | Un recouvrement ancien n’établit pas une règle sur toutes les marques. La série longue des hypothèses de silhouettes reste exigeante à suivre. |
| SWCH | À A96 et A157 la commande conduit vers la commande murale. A158 établit l’ouverture après l’essai. A165 la réserve gagne six unités nettes. | La hausse de la réserve ne démontre pas à elle seule que le retour empruntera le chemin envisagé. |
| THER | A10–25, à taille égale l’ordre des essais départage les deux formes. On peut comparer les nombres de pixels modifiés par couleur dans les cadres successifs et les changements extérieurs. À A24, c’est une nouvelle paire. | Une égalité des nombres ne garantit ni la même répartition spatiale ni la règle de remplissage. A25 ne prouve pas la cause unique de la réussite. |
| TU93 | A74 vérifie séparément l’arrivée et le déplacement de la patrouille. A183 oblige à contrôler trois patrouilles et un garde. La troisième patrouille aboutit au point quitté par la deuxième, ce qui exige de conserver les positions de départ et d’arrivée. | La liste des quatre trajets demeure dense. L’absence d’occupation à la fin ne prouve pas l’absence de passage pendant l’animation. |

## Comparaisons anglaises

Les exemples reprennent le champ affiché avant révision et le texte accepté. Chaque paire est vérifiée contre le registre des empreintes.

### KEYD A43 · Why

**C7** · The cyan object here at row 8, column 2 matches the passage at row 2, column 6. Press Space to store it in slot 1 (pixel row 60, column 46), which is free for this transfer.

**C8** · Press Space to store the cyan object at row 8, column 2 in slot 1 for the passage at row 2, column 6. That would leave 11 units for 27 planned commands, so the next stop is the refill at row 6, column 8.

### KEYD A99 · Check

**C7** · Check whether the yellow object at row 8, column 2 appears in slot 1 (pixel row 61, column 46) and fills that empty slot.

**C8** · Look for the yellow object to fill slot 1 at pixel row 61, column 46. That would confirm pickup only. Watch the slot again at the passage to see whether the object is spent.

### KEYD A118 · Why

**C7** · The yellow object in slot 1 (pixel row 61, column 46) matches the marking on the passage at row 2, column 6. Use Up from row 3, column 6 to row 2, column 6 to open the way forward. Another passage may need that object, so check whether it stays in the slot.

**C8** · The yellow object in slot 1 matches the passage at row 2, column 6. Use Up from row 3, column 6 to try to open it. The object stayed in the slot on an earlier crossing, so check whether it stays again.

### GIGO A52 · Observed

**C7** · The walls of the 26 × 17 room and its enclosed room shifted one cell down as planned. The overlap at row 32, column 17 is gone, leaving space for the 28 × 17 room.

**C8** · Both rooms shifted one cell down. Their walls now lie outside the planned position of the 28 × 17 room. The full strip on row 32, columns 17–42, is clear of those walls.

### HOLE A31 · Observed

**C7** · The piece at row 60.5, column 5 covered the marker at row 60.5, column 14 as predicted. Its outline and color matched at the new position. This supports using the marker to predict an arrival here.

**C8** · The piece kept its outline and color as it moved from column 5 to column 14. The piece covered the marker, still centered between rows 60 and 61. The marker predicted this arrival.

### HOLE A78 · Observed

**C7** · Frame 1 shows yellow in all 5 remaining regions, including the pocket clicked at row 36, column 18. All 25 regions now match the unchanged legend. The game confirmed level completion.

**C8** · Frame 1 shows yellow in all 5 remaining regions, including the pocket clicked at row 36, column 18. All 25 regions now match the unchanged legend. The game confirmed level completion. This one click does not establish a general rule for how color spreads.

### EVAS A48 · Observed

**C7** · The striped piece was still at row 51, column 15 at the end of the wait. The wait extended the sequence from 81 to 101 observations of the light and patrols. No repeat is confirmed yet, so SIC cannot time a crossing from this sequence.

**C8** · The striped piece ended the wait at row 51, column 15. 101 observations of the light and patrols still show no confirmed repeat.

### EVAS A50 · Why

**C7** · The route from row 47, column 11 to row 39, column 23 is unlit now, and earlier observations showed no exposure at that stop. Click that tile to resume watching the patrols after 2 failed attempts elsewhere.

**C8** · The wait at row 51, column 15 broke the sequence, so restart the count at a different stop. From row 47, column 11, click row 39, column 23 to resume watching the patrols. Its 5-step route is the shortest of 2 unlit options and no exposure was recorded at that stop.

### DC22 A390 · Observed

**C7** · A matching green shape shifted 2 pixels right and stopped at row 53, column 25. It finished outside the openings. This alone does not establish direct control.

**C8** · A matching green shape shifted 2 pixels right to row 53, column 25. The offset from the left edge of the openings in column 41 fell from 18 to 16 pixels. This does not establish direct control.

### G50T A138 · Check

**C7** · Check whether Down takes the controlled piece from row 9, column 27 to row 15, column 27. The contact at row 27, column 33 is still 3 moves away after this step. On replay step 1, look for a recorded piece at row 15, column 27.

**C8** · Check whether Down takes the piece from pixel (27, 9) to pixel (27, 15). The recording also predicts an outline there on step 1, so one outline alone cannot distinguish the two. 3 moves would remain before contact at pixel (33, 27).

### SS03 A170 · Check

**C7** · Check whether Right takes the controlled piece from row 9, column 12 to row 9, column 13. All 2 movable pieces should stay in place, keeping the control at row 12, column 7 covered.

**C8** · Check that Right takes the controlled piece from row 9, column 12 to row 9, column 13, ready for the next press. Both movable pieces should stay put so the control at row 12, column 7 stays covered.

### FUIT A2 · Why

**C7** · Down should take the controlled piece from (8, 12) to (8, 17), where the target’s response can be tested. If the target responds as predicted, the shortest route found reaches a target at (23, 7) in 16 moves.

**C8** · The piece reached (8, 12) as expected, but the target was at (28, 17) instead of (23, 22). Try Down to reach (8, 17). If the target moves to (28, 12) and keeps responding as predicted, the shortest route found reaches it at (23, 7) in 16 moves.

### ISOS A29 · Why

**C7** · The next part of the reference at row 48, column 44 branches sideways. Click the exposed red side face at row 20, column 38 to test whether it adds that branch as part 5 of 9.

**C8** · The last click raised the top, but part 5 of 9 in the reference at row 48, column 44 branches sideways. Click the exposed red side at row 20, column 38 to test that extension.

### THER A12 · Observed

**C7** · The pixel at row 22, column 33 ended as it began, black. 36 pixels changed inside the box around the shape (12 from black to white and 24 from dark gray to orange) and 72 outside. The same 7 commands remained available.

**C8** · The clicked pixel at row 22, column 33 ended as it began, black. The changes inside the box matched the counts at row 22, column 19 (12 from black to white and 24 from dark gray to orange). Outside the box, 72 pixels changed, versus 99 before. The same 7 commands remained available.

## Revue et résumé ordinaire

Les 11 661 champs de la revue sont composés. Le résumé ordinaire en compose 1 146, dont les trois du reset. Il garde 10 515 textes préécrits. Les 1 143 correspondances hors reset, les 217 revalidations et les 2 774 correspondances potentielles restent identiques. Sur les 7 741 rapprochements encore nécessaires, une expérience distincte conserve les 13 reproductions de C7 et en ajoute 29 sur SS03. Les 42 correspondances expérimentales restent hors admission.

Lire le [bilan du panneau](../../sic-clarity-integration/lot-1-campaign-8.md), les [contrôles](CONTROLES.md) et la [reprise](REPRISE.md).
