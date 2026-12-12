# Du premier essai à la révision du plan

Lecture des séries 4 et 5 à partir des [archives de départ](../campaign-3/sources.json). Les notes sont des appréciations éditoriales sur les passages relus dans leur ordre. Les chiffres du [registre de revue](review-index.json) distinguent les formulations retenues des propositions. Les contre-épreuves de [la série 4](common-integration/continuity.test.mjs) et de [la série 5](common-integration/concise-why.test.mjs) isolent les conditions d’emploi des nouvelles phrases.

## Contrôle des formulations sur les rejeux

Le [rejeu natif](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48653889696) a permis de vérifier les 485 emplacements retenus pour la signature. La comparaison retrouve la formulation héritée et la composition précédente. Les 424 Why et Check concordent avec la lecture des candidats. Pour les 61 Observed, les mesures indépendantes de CATR figurent ci-dessous. Les validations de signature et de rendu sont consignées séparément dans le bilan du lot.

| Archive | Jeu | Nouveaux Why | Nouveaux Check | Nouveaux Observed | Why blancs réécrits | Orange après admission |
|---|---|---:|---:|---:|---:|---:|
| 16458204205 | CATR | 62 | 0 | 61 | 0 | 31 |
| 16459728108 | COLM | 27 | 0 | 0 | 0 | 84 |
| 16459931942 | SELE | 29 | 14 | 0 | 5 | 16 |
| 16458204205 | CONN | 54 | 0 | 0 | 2 | 27 |
| 16459931942 | RECR | 10 | 0 | 0 | 69 | 65 |
| 16458629794 | MEMO | 0 | 0 | 0 | 52 | 0 |
| 16458629794 | LOGI | 0 | 0 | 0 | 19 | 0 |
| 16458204205 | SEQN | 0 | 0 | 0 | 42 | 0 |
| 16458629794 | R11L | 0 | 0 | 0 | 39 | 0 |
| **Total** | **9 jeux** | **182** | **14** | **61** | **228** | **223** |

## Série 4

| Jeu | Avant | Avis sur 5 | Progrès et réserve |
|---|---:|---:|---|
| CATR | 3,7 | 3,9 | Les essais distinguent la réponse locale du changement à distance. Le nombre de cadres occupés aide à suivre les échecs. La raison de poursuivre la recherche après remplissage reste à approfondir. |
| COLM | 3,8 | 4,0 | L’égalité sur le pire cas et la moyenne qui départage les options sont lisibles. Les descriptions des poses répètent encore la règle des alignements. |
| SELE | 4,1 | 4,2 | Les tests du panneau pointent vers le clic effectif et distinguent l’effet près du bouton et ailleurs. Certains retours très brefs restent difficiles à repérer. |
| CONN | 3,7 | 4,0 | La cellule, la profondeur et la comparaison avec les autres colonnes expliquent le choix en cours de partie. La transition des premiers clics vers le modèle adverse mérite encore un lien. |
| RECR | 4,0 | 4,1 | Le transfert d’un indice donne le niveau où il a fonctionné, la commande et les deux points à comparer. Les motifs répétés demandent toujours le contexte des essais sans résultat. |

### CATR

À A1, « The effect of Click at the gray shape at pixel (32, 21) is unknown in this arrangement » devient « Check whether the gray shape at pixel (32, 21) changes after this click or a different region changes ». La comparaison avec la forme noire en (25, 27) repose sur 141 pixels contre 104. A3 revient à l’ordre des essais. La surface ne devient jamais une promesse de résultat. Pour Why, il faut les deux commandes de même rang sur les essais, le critère réellement retenu et les faits sur la forme le cas échéant. Les formes répétées restent hors de cette variante.

A22 et A25 déplacent deux pièces. A23 et A26 prennent ensuite leur sens en comparant les places occupées, zéro puis une sur trois. Pour Observed, la nouvelle mesure demande deux références consécutives, des pièces suivies dans les mêmes salles et des centres inchangés. La ligne signale le premier cadre vide si son centre correspond à un pixel entier. Les transferts effectifs et les inversions gardent leur propre lecture. À A52–53 puis A74–75, un ensemble de cadres occupés ne garantit aucun passage de niveau.

Le [contrôle indépendant des centres sur les images publiques](common-integration/check-framed-centres.mjs) relit les 61 retours concernés dans l’archive `16458204205`. Les 532 carrés de 3 × 3 pixels centrés sur les pièces concordent avant et après le geste. Sur les 287 cadres mesurés, 214 ont un intérieur uniforme occupé et 73 conservent le motif de la place vide. Les positions correspondent à la mesure des centres. A26 précise « The frame at pixel (29, 18) was empty. » A75 constate « All 12 tracked pieces stayed in place after the click. All 6 framed positions were occupied. »

### COLM

À A18, « The selected placement ranks first among the compared placements » taisait le critère décisif. La formulation proposée conserve la rotation de jaune, rouge, vert vers vert, jaune, rouge et l’objectif en colonne 3. Les deux débuts ont un minimum de 12 cellules. « The plan with Up predicts an average of 13 cells across the compared forecasts, while the plan with Left predicts an average of 12.5 cells across the compared forecasts. » À A21, le nombre de commandes départage les placements à prévisions égales. À A68, Left mène de 4 à 3 pour préparer la colonne 2. Le geste ne prévoit aucune suppression immédiate. La moyenne vaut 12 pour Left et 11 pour Up sur les suites évaluées.

Why exige la moyenne mesurée, les deux commandes, les deux rangs et le même minimum. Les calculs par somme restent distincts. Les directions proviennent de la règle mesurée avec sa longueur minimale. Les résultats qui comptent uniquement des pixels sans confirmer l’ordre, la pose ou le nombre de cellules retirées restent orange.

### SELE

À A1, « The visible control at pixel (3, 62) has the unmeasured effect » prenait le coin du bouton. « The effect of the control at pixel (5, 62) is unknown in this arrangement » situe le clic. Le Check compare l’environnement immédiat du bouton et le reste du plateau. A2 rappelle ce même essai avant Left. A4 et A6 comparent respectivement Right et Space après les clics précédents. Pour les commandes sans point, le Check distingue les pièces, les commandes du panneau et la possibilité d’un plateau inchangé. A20 remplace « 1 test equals 1 test » par « Left and Right have 1 recorded test each in this comparison ». Les procédures d’examen locales et les autres retours temporaires demandent encore des contrôles plus précis.

### CONN

De A34 à A35, le lecteur passe de la chute observée à la comparaison des placements. À A35, la phrase qui enchaînait trois propositions avec « and » sépare dorénavant les sept possibilités, la recherche sur sept poses au plus et les lignes ouvertes. « The drop at row 6, column 4 has the highest score of 100 points. Each other drop has at most 100 points in this comparison. » Une borne de 100 n’établit aucune égalité réelle. Les pièces de la ligne 6 arrivent en colonnes 4 et 2.

À A40 et A41, la recherche s’arrête après avoir évalué une première option qui permet une ligne selon le modèle. A42 bloque, A43 poursuit la préparation et A44 fournit enfin le constat visuel. Why conserve la distinction entre le résultat du calcul et la victoire observée. Lorsque la couleur et la position d’un petit changement transitoire manquent, le seul nombre d’images ayant changé ne suffit pas à remplacer Observed.

### RECR

A71 produit un changement temporaire. À A72, « Space can test the observed rule at the current arrangement » laisse le détail à chercher. « A piece reached the matching indicator on level 3 with Space. Check whether Space moves the piece at pixel (41, 26) to the indicator at pixel (39, 26). » Le témoin contrôlé est antérieur, lié à la même commande et cité par le choix. L’absence de déplacement n’est connue qu’au retour. A74 essaie (20, 26) vers (16, 26). A75 transfère un autre témoignage, acquis au niveau 4.

Les essais de motifs répétés à A10–15 et A44–49 conservent les phrases héritées. La trace doit encore relier la série de clics et la commande sans point qui n’ont pas modifié l’image finale, puis préciser quels motifs frères sont restés stables.

## Série 5

Ces quatre jeux avaient déjà trois champs blancs sur toutes leurs actions. La lecture porte sur la fluidité de Why. Le comptage des mentions de coordonnées utilise le terme « pixel » sur les mêmes actions avant et après composition. Dans les archives `16458629794` et `16458204205`, les 152 Why révisés passent ensemble de 65 678 à 57 547 caractères, de 756 à 560 mentions de coordonnées. Les 196 mentions évitées expliquent le gain de place. La note tient aussi compte de la lisibilité des hypothèses et de la continuité des actions.

| Jeu | Avant | Avis sur 5 | Lecture |
|---|---:|---:|---|
| MEMO | 4,3 | 4,4 | Les références à la pièce laissée au tour précédent sont plus faciles à suivre. Les contrôles des indicateurs se répètent. |
| LOGI | 4,3 | 4,3 | L’écart avec la deuxième option devient chiffré. La hiérarchie des informations est encore difficile à saisir dans les longs paragraphes. |
| SEQN | 4,6 | 4,7 | Le coût et le caractère minimal du trajet tiennent dans la même phrase, y compris quand une ligne risque de repartir à zéro. |
| R11L | 4,5 | 4,5 | Le lien entre sélection et déplacement est plus court. Les descriptions des sources de couleur et du dégagement restent lourdes. |

**MEMO.** À A7, le texte répétait deux fois la position de la pièce bleue non choisie et deux fois celle du choix actuel. Après la mention du plateau précédent, « The blue piece at pixel (16, 36) matches its shape » permet de revenir directement à la pièce présente. À A32, le progrès reste compatible avec la forme seule. A34 distingue la pièce verte écartée, la pièce jaune actuelle et la rotation permise. La variante conserve la règle testée, le nombre de pièces compatibles et l’accord entre règles. Sur les 52 Why retravaillés, 85 mentions de coordonnées disparaissent.

**LOGI.** À A14, le contrôle final reste gris et neuf hypothèses passent à trois. L’activation projetée donne 74 points et le coût de deux clics supplémentaires en retranche 24. « The planned setting has an internal score of 50 points, while the competing setting has an internal score of 16 points. » Les trois boutons à ramener au gris restent situés. L’activation reste à confirmer. Le score exprime une préférence interne, sans valeur de probabilité de succès. Sur les 19 Why, le détail des indicateurs reste encombrant. À A8 et A22, la tournure « 1 of 1 recorded observations » reste à simplifier.

**SEQN.** À A5, deux phrases annonçaient le coût puis le classement. « The shortest tested route can complete both rows with 7 commands. » À A22, Right peut avancer deux lignes et faire perdre un symbole à la troisième. « The shortest tested route can complete all 3 rows with 6 commands, although it includes the possible reset. » Le retour confirme ensuite la remise à zéro. Le qualificatif « tested » limite la portée du minimum. La réécriture retire 44 phrases redondantes de 42 Why en gardant les contrôles individuels des lignes.

**R11L.** À A4, la position de la marque et celle de la pièce figurent dès la sélection. « The center of the piece would be at pixel (49, 25) if the selected mark moves to pixel (52, 15). » Le conditionnel distingue le geste envisagé et la sélection effective. Le calcul du milieu à A5, les arrondis, le refus de placement et la révision à A42–44 restent accessibles. À A55, la phrase sur la source bleue répète sa position. Les 39 sélections retouchées économisent 86 mentions de coordonnées sans résoudre ce dernier problème.

## Points à contrôler pendant l’intégration des cinq lots

La variante d’essai à rang égal utilise le nombre de retours du choix, la profondeur zéro et le pair comparé. Elle écarte les motifs répétés, les marques et les directions où le producteur peut avoir différé le sens inverse. Une autre forme ou commande doit produire une nouvelle signature. Le contrôle transversal doit relever les Why qui changent hors du lot 2, en particulier les choix `input.encounter_order`. Chaque comparaison doit garder l’ancienne phrase et le contexte qui explique l’inconnu recherché. Les essais de commandes sans point et de panneau changent aussi le certificat à la source. Il faut distinguer le renouvellement de signature à texte identique et la véritable reformulation. Le décompte des places occupées n’agit que sur le retour du clic. Aucun choix ni contrôle antérieur n’en dépend.

À CATR A68–70, la composition résume trop tôt l’expérience locale. À A109–110, le coin du site et le point cliqué sont distincts et le texte doit aider à les retrouver. À COLM A38 et A55, l’identité visuelle des deux objets suffit pour motiver une expérience. Le projet de rencontre annoncé par le candidat reste trop abstrait sans indices sur la fonction de ces deux objets. A39 doit aussi conserver le fait qu’Up n’en a déplacé aucun.
