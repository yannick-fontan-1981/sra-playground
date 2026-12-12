# Série 27 — reconnaître la pièce, mesurer son mouvement, vérifier sa réception

La revue porte sur **645 actions et 1 935 champs** de CN04, S5I5 et SC25. Les numéros A sont globaux dans chaque jeu. Dans Playground, ouvrir **Resolution Summary**, puis **Full timeline**. Le comptage commence à 1. Les coordonnées de CN04 sont des couples ligne et colonne de grille. Celles de S5I5 et SC25 sont des pixels, colonne puis ligne.

## Sources et décompte

Les rejeux natifs repartent du niveau 1, avec un seul travailleur. Le second vérifie deux corrections sur 35 retours. CN04 conserve le premier reçu. Les matrices rapprochent pour chaque action l’anglais hérité, le candidat de la PR #319 à `fb3ba5155ed0f95a2fd41c57be6899fd77dc68c5` et le candidat du gel. Le statut public antérieur et le jugement éditorial sont séparés. Les champs laissés en orange conservent **Prewritten explanation**. Le registre de production n’est pas modifié.

- [Rejeu 27b](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48615742940) sur `394c46804431890a7263112d01886a81541f632c`. CN04, S5I5 et SC25. SHA-256 de l’archive `0070b9e384433b2341a34bf3e066598a3aecfbc107c04c0d7b8ddcf6bd969fc2`. SHA-256 du journal d’audit `f702423503c5523b49fea551d16a6a5a515b3e51d32487951119ef82b08a0999`.
- [Rejeu 27c](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48616184057) sur `f5674073006f70b17bd1479e19c3f0e792cac9dd`. S5I5 et SC25. SHA-256 de l’archive `599cf8986475297b9aace44106afdd3428978f63fd47d916a0415a35471fc4b0`. SHA-256 du journal d’audit `682cec8ed780545f5255f1834dd1bfb029cc004b2d2fc8c311d0c245fe5ec2c3`.

TypeScript, tests ciblés et rejeux réussis. Les commandes, effets publics, préfixes de niveau et budgets sont identiques. Aucune référence future, étrangère ou introuvable. Les contrôles de chronologie comparent la capture du choix avant la commande et le couple de références du retour. Chaque comparaison de texte porte sur une même action, dans l’ordre des niveaux. Les variantes répétées sont rapprochées de leur première occurrence, avec vérification des données propres à chaque geste. Les Why et Check intégrés n’ont pas changé. Les deux Check absents en SC25 restent absents. Les décisions antérieures de ces deux colonnes sont reconduites.

Le journal identifie la mesure antérieure comme preuve principale pour **26 rotations**. Chaque référence cible le retour d’une action plus ancienne, présent parmi les preuves du choix. CN04 relie A6–7 à A5, A54–55 à A53, A79 à A78, A119–120 à A118 et A154–155, A168–170 à A153. S5I5 relie A148–149, A156 et A159 à A147, A174, A180, A194–195, A211 et A214 à A173, A219, A228 et A235–236 à A218. Dans six choix de S5I5, A194–195, A211, A214 et A235–236, la référence de la mesure rejoint celle du geste précédent. Ce contrôle porte sur les données du résumé.

Face aux **1 246 champs qualifiés de la base commune**, la revue propose **1 723 champs** sur le périmètre relu, avec **477 Observed supplémentaires**. Les trois retours déjà qualifiés sont conservés. Les 212 champs orange se répartissent en 27 Why, 20 Check et 165 Observed.

| Jeu et matrice | Niveaux | Actions | Why proposés | Check proposés | Observed proposés | Orange | Note |
|---|---:|---:|---:|---:|---:|---:|---:|
| [CN04](CN04-review.json.gz) | 6 | 240 | 215 | 222 | 186 | 97 | 3,7 → 4,2 |
| [S5I5](S5I5-review.json.gz) | 8 | 252 | 252 | 252 | 205 | 47 | 4,1 → 4,4 |
| [SC25](SC25-review.json.gz) | 6 | 153 | 151 | 151 | 89 | 68 | 4,0 → 4,2 |
| **Total** | **20** | **645** | **618** | **625** | **480** | **212** | |

[Barème](../../sic-choice-rationale-109/explainability-rubric.md) avec cinq axes de même poids. Chaque note porte sur les candidats anglais de l’ensemble du jeu. Une couverture mécanique complète peut inclure des formulations conservées en orange.

| Décisions par champ | Clarté | Fidélité | Enchaînement | Preuves | Couverture des moments décisifs |
|---|---:|---:|---:|---:|---:|
| [CN04](CN04-decisions.json) | 3,8 | 4,4 | 3,9 | 4,1 | 5,0 (43/43) |
| [S5I5](S5I5-decisions.json) | 4,1 | 4,5 | 4,2 | 4,4 | 5,0 (55/55) |
| [SC25](SC25-decisions.json) | 3,9 | 4,1 | 3,9 | 4,2 | 4,7 (37/39) |

## CN04 — un témoin pour le geste et un autre pour la position

[Revue antérieure ff6c10c2](../series-16/CN04-full-ff6c10c2.md). L’intersection de la ligne du haut et de la colonne de gauche d’une pièce peut tomber sur une case vide. En L2 A40, le coin est vide. En L3 A93, la case pleine qui identifie la pièce se trouve deux colonnes au-delà de son coin. Le retour utilise les mêmes repères que le Check et distingue cette identification de la mesure du déplacement.

| Niveau | A globales | Locales | Repère à vérifier |
|---|---|---|---|
| L1 | A1–7 | 1–7 | Déplacements dans les quatre directions, premier quart de tour en A5 et orientation prévue atteinte en A7. |
| L2 | A28–32, A39–40, A53–55 | 10–14, 21–22, 35–37 | Après deux essais communs et un déplacement inexpliqué, A39 identifie la pièce en (11, 13). Son coin part de (5, 13). Le premier tour est en A53. |
| L3 | A80–83, A92–93 | 19–22, 31–32 | Du premier recouvrement à la séparation des cellules solides. |
| L4 | A118–120 | 25–27 | La première rotation sert aux deux suivantes. |
| L5 | A153–155, A167–170 | 17–19, 31–34 | A167 change de pièce. La mesure du sens reste celle de A153. |
| L6 | A202–203, A212, A234–240 | 11–12, 21, 43–49 | La cellule de commande glisse, puis le trajet final aboutit à huit paires. |

En A93, l’ancien retour expliquait l’assemblage des trois paires et la séparation des parties solides. Le candidat intégré se limitait à « SIC completed level 3. » L’image d’animation retenue permet une comparaison géométrique des positions. Les points de connexion viennent des mesures antérieures.

> The solid cell at row 4, column 17 identified the moving piece. Its top row and its leftmost column met at row 4, column 15. This point moved to row 4, column 16. The other pieces kept their positions and their orientations. Frame 1 showed the predicted arrangement. The measured points of connection formed 3 pairs. The solid cells did not overlap. SIC completed level 3.

En A168, l’héritage signalait une rotation de « The selected piece » sans repère. Le clic précédent en A167 sélectionnait la pièce et ne mesurait aucun angle. Le retour cité par le choix est celui de A153.

> The piece containing the solid cell at row 4, column 16 rotated a quarter turn in the clockwise direction. The other pieces kept their positions and their orientations.

Les 18 essais communs de A29, A31, A62–65, A94–97, A142–145 et A197–200 disposent maintenant d’un Check sur la base commune. Sur les 17 comparaisons de pièces, la répétition des deux coordonnées à chaque étape rend la phrase plus lourde que son héritage. La formule « Right ranks first in the order of Right » en A65 obscurcit l’épuisement des autres essais. Le Check de A31 ne localise pas la pièce arrêtée. Ces Why et Check restent orange.

Les sept Why A7, A55, A120, A155 et A168–170 restent orange, malgré le lien désormais prioritaire, car la phrase dit encore « the earlier action ». Les 54 Observed orange comprennent les 18 gestes communs, A30 où aucun mouvement d’une seule pièce suivie n’explique l’image, 23 observations de sélection et 12 changements de forme. Les 186 autres observations portent sur 28 mesures de déplacement, 17 rotations et 141 translations. Pour chacune des six fins de niveau, le contrôle compare la pose prédite à la trame désignée, vérifie la séparation des parties solides et recompte les paires à partir des connecteurs connus.

## S5I5 — le point mobile explique ce que le bras vient de dégager

[Revue antérieure e09ef02a](../series-15/S5I5-native-review-e09ef02a.md). Pour chaque résultat retenu, comparer la forme de départ et celle du retour. Une rotation d’un quart de tour doit se distinguer de la rotation opposée. Un demi-tour ne départage pas à lui seul les deux sens. Aux fins de niveau, les marqueurs ont rejoint leurs cibles sur une image de l’animation.

| Niveau | A globales | Locales | Repère à vérifier |
|---|---|---|---|
| L1 | A6–8 | 6–8 | La dernière extension verte, puis le premier essai jaune, restent à décrire. |
| L2 | A14, A17, A20, A23 | 1, 4, 7, 10 | Distinguer les trois plateaux identiques et le pixel sous la zone de jeu. |
| L3 | A68–69, A80–81 | 17–18, 29–30 | Le changement de longueur inverse parfois l’axe le plus long. |
| L4 | A107–108 | 19–20 | Cinq barres jaunes réagissent ensemble. |
| L5 | A124–125, A144–146 | 6–7, 26–28 | Suivre les deux marques de la libération provisoire à l’alignement final. |
| L6 | A147–148 | 1–2 | La marque brune atteint (44, 2), puis (32, 8). |
| L7 | A173, A194–196, A214–216 | 2, 23–25, 43–45 | Mesure antérieure, demi-tour du bras bleu, puis hauteur visible du bras rouge. |
| L8 | A218–219, A228, A235–236, A246, A249–252 | 2–3, 12, 19–20, 30, 33–36 | Le bras bleu pivote autour du carré jaune. Les deux barres vertes ne sont pas également visibles. |

En A17, l’héritage préservait l’immobilité des barres et des marques. « 1 pixel changed. » ne disait pas où le changement se produisait.

> The bars stayed in place. The marker at pixel (17, 38) stayed in place. 1 pixel changed outside the field at pixel (63, 64).

En A195, l’héritage donnait les déplacements des deux barres et du marqueur. La mesure initiale de A173 doit rester distincte du retour de A194 qui autorise la suite. Le geste retenu correspond à un demi-tour.

> The linked bars rotated a half turn around pixel (14, 41). The blue bar at pixel (13, 41) moved to pixel (13, 40). The orange bar at pixel (13, 43) moved to pixel (14, 37). The brown marker at pixel (14, 44) moved to pixel (14, 38). The brown marker at pixel (23, 8) stayed in place.

En A196, l’héritage disait que la barre tournait de l’horizontale à la verticale. Le candidat initial donnait la nouvelle hauteur. La commande est une extension. La largeur reste de trois pixels. Quand la hauteur passe de deux à cinq pixels, le contour devient vertical. Cette comparaison ne constitue pas une nouvelle rotation.

> The height of the blue horizontal bar at pixel (13, 40) changed from 2 pixels to 5 pixels at pixel (13, 37). Its outline became vertical. The orange bar at pixel (14, 37) moved to pixel (14, 34). The brown marker at pixel (14, 38) moved to pixel (14, 35). The brown marker at pixel (23, 8) stayed in place.

En A214, la projection brute [12, −6, 14, 7] sort de la zone de jeu. Dans le retour, seules huit lignes sont visibles.

> The linked bar rotated a quarter turn around pixel (14, 8). The counterclockwise rotation matched the return. The visible region of the red horizontal bar at pixel (14, 7) had a width of 3 pixels and a height of 8 pixels at pixel (13, 1). Both markers stayed in place.

En A218, le bras bleu apparaît en (49, 30). Un tour dans le sens opposé l’aurait placé en (49, 37). En A219, le départ devient (49, 30) et l’arrivée (46, 33). Le texte hérité situait les deux premières barres sans couleur.

> The linked bars rotated a quarter turn around pixel (50, 34). The counterclockwise rotation matched the return. The blue horizontal bar at pixel (49, 30) became vertical at pixel (46, 33). The orange vertical bar at pixel (53, 33) became horizontal at pixel (49, 30). 2 other bars changed. The brown marker at pixel (20, 8) stayed in place.

Le premier gel donnait la largeur ou la hauteur sans expliciter le changement du grand axe pour 18 retours. Le second compare les deux dimensions avant et après. Les cas concernés sont A55, A62, A68–69, A81, A89, A94, A104, A108, A120, A123, A172, A179, A196, A202, A217, A220 et A229. Le contrôle de A195 reste indépendant. En A249, la hauteur de la barre de droite passe de 29 à 32 dans le modèle. L’image n’en montre que 27 lignes.

Les trois constats de stabilité intégrale A14, A20 et A23 restent proposés. À A17 la comparaison porte sur les 4 096 pixels. Les 201 autres mesures concernent A52–252. Les 47 Observed encore orange appartiennent aux deux premiers niveaux. Leur texte ne restitue pas encore la mesure de la longueur ou du déplacement de la marque. Les contrôles restent verbeux dans les actions qui synchronisent plusieurs barres.

## SC25 — distinguer la préparation, la taille et la réception

[Revue antérieure 0cbd3acd](../series-12/SC25-full-0cbd3acd.md). Dans les deux derniers niveaux, passer de la dernière case du panneau au changement de forme, puis au déplacement de la pièce. Une augmentation de réserve nécessite le contact et une mesure distincte de la zone remplie de la jauge.

| Niveau | A globales | Locales | Repère à vérifier |
|---|---|---|---|
| L1 | A1 | 1 | Les cases de la démonstration apparaissent temporairement. Le décompte des pixels du candidat ne suffit pas. |
| L2 | A21 | 4 | Le centre de la pièce ne se confond pas avec le coin du motif. |
| L3 | A23, A26–27 | 1, 4–5 | Le changement à distance et le départ vers la sortie restent peu explicites. |
| L4 | A39–40 | 5–6 | La réduction sert à l’alignement, sans engagement d’un transfert. |
| L5 | A62–66, A70–77, A81, A89–91, A96, A100–101, A106 | 1–5, 9–16, 20, 28–30, 35, 39–40, 45 | Comparer les deux encoches, la recharge, l’élargissement puis le changement de région. |
| L6 | A111, A115, A122–125, A130, A134, A139–142, A146, A152–153 | 5, 9, 16–19, 24, 28, 33–36, 40, 46–47 | Vérifier les deux réceptions, les ouvertures et les hausses de jauge. La condition terminale reste incertaine. |

En A64 (L5, locale 3), le Check demande de conserver la sélection de A63 (locale 2). La première version du retour composé montrait le changement de la case choisie, puis l’immobilité de la pièce. Le nouveau contrôle compare la case précédente sur les deux plateaux. Effacer la sélection précédente invalide ce résultat.

> The square at pixel (26, 56) changed from white to green. The earlier square at pixel (31, 51) kept the same color. The piece at pixel (37, 17) stayed in place.

En A71, le choix compare l’encoche en (17, 13) à celle en (5, 45), à sept et neuf mouvements respectivement. Le retour explique le déplacement immédiat. En A77, les distances avant la commande sont d’un et de trois mouvements. Le centre atteint alors le point d’alignement prévu.

> The center of the piece moved from pixel (18, 40) to pixel (18, 38). It had an upward heading. This move completed the alignment with the inset at pixel (17, 13).

En A96, l’héritage situait le changement de taille au même endroit. Le candidat intégré se limitait au nombre de pixels et à l’accord avec la prédiction. Le centre affiché de la pièce change d’un pixel sur chaque axe pendant l’élargissement. Aucun transfert à distance n’est encore attesté.

> Frame 1 showed the pattern with all 4 purple squares. The width and the height of the piece at pixel (14, 42) changed from 2 pixels to 4 pixels. Its center was at pixel (13, 41). The piece kept a leftward heading.

En A100, l’ancienne région est quittée. Les deux moitiés de la pièce sont retrouvées dans la zone d’arrivée.

> Frame 1 showed the pattern with all 3 yellow squares. The center of the piece moved from pixel (13, 41) to the linked region at pixel (53, 37). The piece kept a leftward heading.

En A122, le contrôle natif du clic reste indécis. Le trajet dans l’animation et l’ouverture sont vérifiés ensemble sur le retour. Les images sont numérotées à partir de 1, donc l’index brut 10 correspond à l’image 11. En A139 l’index brut 14 correspond à l’image 15.

> Frame 1 showed the pattern with all 3 magenta squares. The remote effect reached the inset at pixel (19, 35). Frame 11 showed the open passage at pixel (44, 39).

La jauge en (63, 32) a deux pixels de largeur. En A123–125, la hauteur remplie passe de 48 à 46 lignes, puis reste à 46 avant d’atteindre 56. Cela correspond aux 96, 92, 92 et 112 pixels verts de la première revue. A125 exige à la fois le contact avec la réserve et la hausse mesurée.

> The center of the piece moved from pixel (18, 36) to pixel (18, 34). It had an upward heading. The piece reached the supply at pixel (18, 34). The filled height of the gauge at pixel (63, 32) increased from 46 pixels to 56 pixels.

La conservation des sélections antérieures concerne A64–65, A69, A80, A88, A94–95, A99, A109–110, A114, A121, A128–129, A133, A138 et A145. Les 89 observations de A62–105 et A107–151 vérifient les poses avant de décrire la mesure. Les 64 autres restent orange.

Le Why A152 présente l’objet comme déplaçable alors que la capacité reste à tester. Le retour du motif ne situe pas les deux pièces. A153 cite A106, la fin officielle antérieure, qui ne prouve pas le contact. Les deux Check sont encore absents et les six champs restent orange. Le prochain test commun pour A152 devra exiger dans le Check les cases (4, 9) et (3, 9) de grille, puis ne confirmer le déplacement de la seconde pièce que si elle est effectivement retrouvée. Pour A153, opposer une progression seule à une animation qui montre le contact.

## Suite exacte

Ouvrir CN04 L6 A202–203 (locales 11–12). Distinguer le déplacement de la cellule blanche de (11, 8) à (11, 10) de la transformation du reste de la pièce. Sur S5I5 L1 A6–8, mesurer séparément l’extrémité de la jauge et le pas du bouton suivant. Sur SC25 L1 A1 (locale 1), suivre les quatre cases de la démonstration jusqu’au retour à la couleur initiale. Transmettre A152–153 au producteur commun des choix préparés avant d’en modifier la qualification.
