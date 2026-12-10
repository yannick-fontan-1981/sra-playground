# G — relecture chronologique des 12 décisions prioritaires

Source native et phrases : `81e97572a31cb2b1592d21ab0f71e86de0d32066`. Registre d’admission : `6f7c4cda8648ab2e91ac9b6a4273764de80da0fc`. Cette relecture conserve les preuves existantes et ne produit ni nouveau parcours ni nouveau verdict de jeu.

**Résultat : les 36 champs attendus se répartissent en 29 blancs et 7 orange.** Why, Check et Observed ont été comparés séparément. Aucun refus n’est levé par le succès d’un champ voisin ; aucun catalogue n’est modifié.

La lecture porte sur les sept niveaux complets qui contiennent les priorités : 124 actions et leurs 372 champs, dont 321 blancs et 51 orange dans la projection. Les anciens textes maintenus en orange sont également lus dans cet ordre. Le contrôle visuel du viewer et de ses liens est une étape séparée, non revendiquée par ce document.

## Provenance vérifiée

Les 36 positions de journal (détail, commande exécutée, retour acquis pour chacune des 12 actions) ont été relues dans les archives conservées : leurs SHA-256 correspondent tous aux positions indexées dans les preuves. Les 12 captures de choix précèdent leur commande (séquence capturée = action−1). Les 36 textes affichés attendus correspondent exactement à la projection du registre figé. Le [JSON de revue](candidate-g-priority-chronological-review.json) conserve les empreintes, positions, textes candidats et références complètes.

## Actions exactes à ouvrir

| Jeu | Niveau | Action de session | Geste du niveau | Why | Check | Observed |
| --- | ---: | ---: | ---: | --- | --- | --- |
| FT09 | 6 | 63 | 1 | blanc | blanc | blanc |
| FT09 | 6 | 64 | 2 | blanc | blanc | blanc |
| FT09 | 6 | 75 | 13 | blanc | blanc | blanc |
| SPOR | 2 | 23 | 9 | orange | orange | blanc |
| SPOR | 3 | 31 | 3 | blanc | blanc | blanc |
| SPOR | 4 | 48 | 3 | blanc | blanc | blanc |
| ESCT | 3 | 40 | 7 | orange | blanc | blanc |
| ESCT | 5 | 81 | 5 | orange | blanc | blanc |
| ESCT | 5 | 82 | 6 | orange | blanc | blanc |
| ESCT | 5 | 83 | 7 | orange | blanc | blanc |
| ESCT | 5 | 84 | 8 | blanc | blanc | blanc |
| ESCT | 6 | 115 | 22 | orange | blanc | blanc |

Les numéros d’action sont ceux des sessions conservées depuis L1. Les contrôles sont attendus dans **Resolution Summary**, puis dans les images avant/après et les liens de preuve de la même action. Ce tableau donne les états à confronter au viewer, sans les déclarer déjà observés.

## Le raisonnement dans l’ordre des niveaux

### FT09 L6 — actions 63–75

63 mesure le contrôle à deux cellules ;64–68 réemploient son effet sur les configurations courantes ;69 et 70 réparent des effets secondaires de 63 et 66 ;71 et 72 créent d’autres écarts temporaires ;73 et 75 les restaurent, avec 74 corrigeant la dernière autre cellule.

- Les retours soutiennent chaque continuation, mais les restaurations 63→69,66→70,71→73,72→75 ne sont pas rappelées au moment où elles sont exécutées.
- Le rappel répétitif du plan et des motifs reste plus long que nécessaire.

### SPOR L2 — actions 15–28

15 reteste un symbole ;16–22 traitent les matières disponibles et observent les réponses ;23 constate le changement d’une tache de contrôle ;24 reteste la zone ;25–27 préparent une nouvelle matière à la sortie ;28 la libère et le niveau avance.

- À15 le symbole du coin supérieur gauche reste difficile à identifier seulement par les mots.
- Le changement noir→blanc de 23 ne figure pas dans le Why du retest 24.
- Les retours qui ne reconnaissent plus un compartiment laissent au lecteur le travail de relier sa nouvelle forme au prochain choix.

### SPOR L3 — actions 29–45

29 reteste le symbole ;30 produit les deux pixels gris ;31 observe la sortie verte sans prouver l’identité de la matière ;32 libère la sortie sans terminer ;33–44 poursuivent les compartiments disponibles ;45 libère à nouveau la sortie et termine.

- L’absence de transfert confirmé à 31 n’empêche pas 32 : la présence actuelle de vert dans une sortie reconnue est suffisante, mais ce lien se lit sur deux actions.
- Le lecteur doit suivre des compartiments dont l’identification change après certains clics.

### SPOR L4 — actions 46–62

46 vide la sortie initiale sans terminer ;47 produit du gris ;48 fait apparaître le vert dans la sortie sans établir un transfert ;49 la vide sans terminer ;50–61 traitent la matière restante ;62 donne la libération finale.

- Le même texte 31/48 ne signifie pas la même preuve : L4 possède ses propres images et reçus.
- La chaîne 47→48→49 reste lisible, mais la différence entre libération réussie et objectif du niveau achevé doit être conservée.

### ESCT L3 — actions 34–54

34–39 amènent le curseur au mur puis ouvrent la voie de la pièce.40–46 traversent vers une entrée latérale menacée ;47 la ferme.48–54 déplacent le curseur en laissant libres la pièce et sa case annoncée, jusqu’au contour.

- 40 ne relie pas l’avance relative de 5 tours au délai absolu d’arrivée du rival ni au geste Space de 47.
- Le succès ultérieur de 47 ne justifie pas rétroactivement le choix 40.

### ESCT L5 — actions 77–93

77–80 préparent le rendez-vous ;81 essaie de retenir la pièce ;82 atteint une issue voisine ;83 l’ouvre ;84 revient auprès de la pièce et observe une nouvelle marque ;85 libère la pièce ;86 ferme derrière elle ;87–93 suivent les marques vers le contour.

- Observed 81 conserve l’incertitude du maintien, mais les Why hérités 82/83 la font disparaître avec «held in place».
- Les Why candidats 82/83 améliorent la fidélité mais restent répétitifs et n’annoncent pas assez directement le déplacement puis le test immédiats.
- La chaîne 83→84→85→86 donne en revanche une progression vérifiable de prémisse observée en geste suivant.

### ESCT L6 — actions 94–118

94–100 préparent et ouvrent la route ;101–111 suivent les marques ;112–114 rejoignent puis essaient de contenir un rival ;115 rouvre le passage et observe son absence locale ;116–117 suivent la pièce ;118 rapporte la fin officielle.

- 115 ne doit pas annoncer la disparition du rival avant son retour.
- Le saut 117→118 change de famille et de repère sans explication : Why hérité parle soudain de pushing position à row 11,column 10 ; la famille de 118 utilise width 16, après la grille 12×10 des interventions. Il ne faut pas interpréter ce changement comme un repère déjà expliqué au lecteur.
- Check 118 reste hérité faute de composition. Le retour hérité 118 décrit l’arrivée physique, alors que le candidat G se réduit au verdict final et reste refusé.

## Ce que le lecteur doit pouvoir reconstruire à chaque priorité

### FT09 L6, action 63 (geste1)

**Avant le geste.** Les motifs donnent la couleur requise de la cellule jaune (48,42), tandis que la cellule jaune au-dessus doit rester différente du vert. La marque magenta suggère un effet sur deux cellules, encore non mesuré dans cette situation.

**Choix et moment.** Cliquer la cellule (48,42) avant de dérouler le plan. Le test vérifie un effet qui rendrait momentanément incorrecte la cellule supérieure, avec restauration planifiée à (48,34). Le test précède le plan de réparation : la prédiction du geste n’est pas présentée comme un effet déjà acquis.

**Retour et suite.** Les deux cellules passent au vert ; le reste du champ reste inchangé. Le reçu confirme le périmètre prédit du test. Le retour acquis autorise le réemploi du type de contrôle à 64. La réparation de la cellule supérieure est exécutée plus tard à 69 ; le texte de 69 ne rappelle pas explicitement sa dette envers 63.

**Où regarder.** Cellule (48,42), cellule supérieure (48,34), motif de référence (48,50), motif portant la contrainte grise (40,26). Repères en pixels, indexés comme le texte.

**Limite conservée.** Why est long, mais la première phrase donne le but du test. Les 13 clics et 22 contraintes restent conditionnels ; le compteur seul ne démontre pas que le plan a déjà réussi.

Preuve : [ft09-g-editorial-source-proof.json.gz](ft09-g-editorial-source-proof.json.gz), exemple `sequence=63`, positions `detail`, `executed`, `acquired`.

### FT09 L6, action 64 (geste2)

**Avant le geste.** 63 a confirmé l’effet du type de contrôle. Le motif (24,34) demande du vert pour la cellule jaune située dessous à (24,42). La marque vise ici un motif, pas une seconde cellule modifiable.

**Choix et moment.** Cliquer (24,42) pour corriger cette seule cellule, en gardant le motif supérieur intact. Le geste vient après la mesure 63 ; la différence entre un voisin cellule et un voisin motif explique pourquoi un seul changement est attendu.

**Retour et suite.** La cellule sélectionnée devient verte ; le reste du champ reste inchangé. 65 peut poursuivre le même plan après cette confirmation. La référence explicite à 63 rend le passage du test à l’emploi de l’effet facile à suivre.

**Où regarder.** Cellule jaune (24,42), petit motif directement au-dessus (24,34), sa case blanche sous le centre vert.

**Limite conservée.** La réduction de 12 à 11 cellules incorrectes est utile, mais le lecteur doit encore relier les contraintes au motif dessiné.

Preuve : [ft09-g-editorial-source-proof.json.gz](ft09-g-editorial-source-proof.json.gz), exemple `sequence=64`, positions `detail`, `executed`, `acquired`.

### FT09 L6, action 75 (geste13)

**Avant le geste.** 74 a donné le changement prévu. La dernière cellule incorrecte est verte à (8,10), alors que la case grise à gauche du centre du motif (16,10) exige une couleur différente du vert. La marque pointe hors du champ.

**Choix et moment.** Cliquer (8,10) pour rendre cette cellule jaune sans promettre de changement dans une seconde cellule hors champ. Il reste une seule discordance après 74. La fin officielle n’est utilisée que dans Observed, après l’édition physique.

**Retour et suite.** L’image 1 du retour montre le vert devenu jaune et le reste préservé ; le reçu rapporte séparément la fin du niveau 6. Le niveau se termine. Ce geste réalise aussi la restauration annoncée à 72, mais cette connexion n’est pas nommée dans Why 75.

**Où regarder.** Cellule (8,10), motif (16,10), bord supérieur du champ ; puis première image de l’animation gagnante.

**Limite conservée.** La continuation cite 74 et le plan antérieur, mais ne dit pas directement «restaurer la cellule changée à 72».

Preuve : [ft09-g-editorial-source-proof.json.gz](ft09-g-editorial-source-proof.json.gz), exemple `sequence=75`, positions `detail`, `executed`, `acquired`.

### SPOR L2, action 23 (geste9)

**Avant le geste.** Après 22, une zone marquée reste vide. À (39,49), le compartiment retenu porte encore une marque blanche sans matière visible.

**Choix et moment.** Tester son contrôle (40,53) pour chercher un changement local ou une réponse voisine. Le Why G favorable localement reste orange parce que sa garde recouvre aussi le retest 24 refusé. Il s’agit d’un premier test de la zone maintenant vide et marquée, après le traitement 22 ; la justification du retest suivant reste manquante.

**Retour et suite.** Le compartiment reste vide et sa marque blanche reste visible ; la petite tache noire au contrôle devient blanche sur 4 pixels. Aucun transfert n’est confirmé. 24 répète le clic. Son Why ne dit pas que la tache a changé à 23 ni ce que le second essai doit départager : le lecteur doit encore reconstruire ce lien.

**Où regarder.** Compartiment (39,49), petite tache du contrôle (40,53), puis zones voisines ; les seules coordonnées des régions vides ne rendent pas Check G meilleur que l’ancien.

**Limite conservée.** Why 23 et Check 23 restent orange. Observed 23 est blanc : il localise le changement utile sans inventer de matière transférée.

Preuve : [spor-g-editorial-source-proof.json.gz](spor-g-editorial-source-proof.json.gz), exemple `sequence=23`, positions `detail`, `executed`, `acquired`.

### SPOR L3, action 31 (geste3)

**Avant le geste.** 30 a laissé deux pixels gris après le traitement du mélange. La sortie (60,21) reste vide. Le compartiment gris (55,22) et celui de (8,49) ont la même priorité.

**Choix et moment.** Tester le contrôle (56,30) du compartiment plus avancé horizontalement vers la sortie. Le geste suit l’apparition du gris à 30. La priorité égale est départagée par la position vers la sortie, puis le nouveau contenu de la sortie justifie 32.

**Retour et suite.** Deux pixels gris et la marque disparaissent du compartiment ;30 pixels verts apparaissent dans la sortie. Couleur et quantité diffèrent, donc ce retour n’établit pas l’identité de la matière transférée. 32 teste la libération de la sortie désormais remplie. Ce choix repose sur la matière verte actuellement visible et sur le contrôle de sortie déjà reconnu ; il ne requiert pas d’affirmer que les deux pixels gris sont devenus les 30 verts.

**Où regarder.** Compartiment gris (55,22), contrôle (56,30), sortie (60,21), alternative plus à gauche (8,49).

**Limite conservée.** Le texte de 31 est plus court que l’ancien ; le lien causal complet se lit avec 30 puis 32. Le refus de conclure au transfert n’est pas un constat d’échec du geste.

Preuve : [spor-g-editorial-source-proof.json.gz](spor-g-editorial-source-proof.json.gz), exemple `sequence=31`, positions `detail`, `executed`, `acquired`.

### SPOR L4, action 48 (geste3)

**Avant le geste.** 46 a vidé les 14 pixels verts initiaux sans terminer L4.47 a transformé le mélange en deux pixels gris. La sortie est de nouveau vide ; le compartiment (55,22) est disponible.

**Choix et moment.** Tester le même type de contrôle à (56,30), avec le départage horizontal documenté dans cette situation de L4. Le gris est disponible après 47 et la sortie vide ; le fait nouveau observé à 48 suffit à motiver 49.

**Retour et suite.** Le compartiment perd ses deux pixels gris et sa marque ; la sortie gagne 30 pixels verts. La simultanéité ne suffit pas à prouver le transfert. 49 essaie de libérer la sortie remplie ; elle se vide sans terminer le niveau.50 reprend le traitement de matière ailleurs. Le reçu de 48 est propre à L4 malgré des textes identiques à 31.

**Où regarder.** Même région droite que 31, mais dans l’état L4 des actions 47–49 ; comparer les quantités et couleurs sur les images de cette action.

**Limite conservée.** Ne pas rattacher 48 à l’image de 31 : mêmes mots, sources et retour distincts.

Preuve : [spor-g-editorial-source-proof.json.gz](spor-g-editorial-source-proof.json.gz), exemple `sequence=48`, positions `detail`, `executed`, `acquired`.

### ESCT L3, action 40 (geste7)

**Avant le geste.** 39 a ouvert (ligne 2,colonne 5), devant la pièce verte. Le modèle prévoit au passage (5,9) une avance de 5 tours du rival brun sur la pièce ; le curseur aurait 7 déplacements à faire.

**Choix et moment.** Descendre le curseur vers (3,5) pour commencer le trajet jusqu’au passage à fermer. Le changement de plan arrive juste après l’ouverture 39, mais 5 tours d’avance relative et 7 déplacements ne donnent pas au lecteur le temps restant avant l’arrivée du rival ni le tour nécessaire pour Space.

**Retour et suite.** Le curseur atteint (3,5), la pièce verte entre en (2,5) et sa marque suivante pointe (3,5). 41–46 poursuivent le trajet ;47 ferme effectivement le passage. Ces succès ultérieurs ne remplacent pas l’échéance qui manque au choix 40.

**Où regarder.** Curseur magenta (2,5) puis (3,5), pièce verte (2,4) puis (2,5), passage lointain (5,9), rival brun et sa marque.

**Limite conservée.** Why reste orange ; la phrase candidate plus précise sur l’avance relative n’achève pas la justification temporelle. Check et Observed restent indépendamment blancs.

Preuve : [esct-g-editorial-source-proof.json.gz](esct-g-editorial-source-proof.json.gz), exemple `sequence=40`, positions `detail`, `executed`, `acquired`.

### ESCT L5, action 81 (geste5)

**Avant le geste.** 77–80 ont amené le curseur au rendez-vous (3,5) avec la pièce verte. La marque du rival rouge pointe cette case.

**Choix et moment.** Essayer Space sur la case commune pour immobiliser la pièce pendant la préparation d’une issue. Le curseur vient de rejoindre la pièce et une menace annonce cette même case ; le test intervient avant le départ vers l’ouverture voisine.

**Retour et suite.** Curseur et pièce restent en place ; aucun rival n’entre dans la case. La pièce masque le sol : son immobilité ne confirme pas le maintien par un mur. Sa marque pointe (3,6). 82 prépare l’issue voisine sous condition de maintien, encore incertaine. Observed 81 donne explicitement cette limite avant la suite.

**Où regarder.** Case commune (3,5), marque du rival visant cette case, marque verte (3,6), sol caché sous la pièce.

**Limite conservée.** Why G répète cinq fois la même case et reste orange. Observed blanc répare une certitude abusive présente dans les anciens textes.

Preuve : [esct-g-editorial-source-proof.json.gz](esct-g-editorial-source-proof.json.gz), exemple `sequence=81`, positions `detail`, `executed`, `acquired`.

### ESCT L5, action 82 (geste6)

**Avant le geste.** 81 a montré une pièce immobile, mais pas un mur visible sous elle. Le plan retient une issue voisine à (4,5), évitant parcours déjà emprunté et menaces visibles.

**Choix et moment.** Descendre le curseur à (4,5) pour préparer l’essai d’ouverture. Le déplacement prépare le prochain Space. Le maintien de la pièce est une condition du plan, pas une propriété définitivement acquise à 81.

**Retour et suite.** Le curseur atteint (4,5). La pièce verte reste en (3,5), marque vers (3,6). Aucun constat ne rend le mur masqué visible. 83 peut tester l’ouverture parce que le curseur est maintenant sur la case choisie. Le Why 83 devrait commencer par ce fait acquis.

**Où regarder.** Curseur quittant (3,5) vers (4,5), pièce verte restée à (3,5), marque vers (3,6).

**Limite conservée.** Why G décrit un minimum parmi une seule route sans exposer l’étape immédiate ; il reste orange. Le Why hérité affirme pourtant «held in place» : ce repli n’est pas certifié vrai. Check blanc nomme explicitement un mur inféré.

Preuve : [esct-g-editorial-source-proof.json.gz](esct-g-editorial-source-proof.json.gz), exemple `sequence=82`, positions `detail`, `executed`, `acquired`.

### ESCT L5, action 83 (geste7)

**Avant le geste.** 82 a amené le curseur à (4,5). La pièce reste à (3,5), avec maintien supposé. La case voisine sélectionnée est celle à ouvrir.

**Choix et moment.** Essayer Space à (4,5) pour ouvrir cette issue. Space est possible après l’arrivée 82. Why G répète le plan de route au lieu de partir de cette arrivée ; il reste orange.

**Retour et suite.** Le passage (4,5) s’ouvre. Curseur et pièce restent sur leurs cases ; la marque verte pointe encore (3,6). 84 peut revenir vers la pièce parce que l’ouverture voisine est maintenant observée. Cette ouverture est la prémisse décisive de la suite.

**Où regarder.** Case (4,5) sous le curseur et son changement mur→passage ; pièce verte à (3,5).

**Limite conservée.** Check et Observed blancs distinguent l’ouverture visible de l’hypothèse du mur caché sous la pièce. L’ancien Why conservé présente encore le maintien comme certain.

Preuve : [esct-g-editorial-source-proof.json.gz](esct-g-editorial-source-proof.json.gz), exemple `sequence=83`, positions `detail`, `executed`, `acquired`.

### ESCT L5, action 84 (geste8)

**Avant le geste.** 83 a confirmé que le passage (4,5), juste à côté de la pièce verte en (3,5), est ouvert.

**Choix et moment.** Remonter le curseur à (3,5) pour préparer l’essai de libération. L’ouverture observée à 83 précède le retour du curseur ; la marque nouvelle observée à 84 précède l’essai de libération 85.

**Retour et suite.** Le curseur rejoint la pièce restée en (3,5). La petite marque verte pointe désormais vers l’issue ouverte à (4,5). 85 peut essayer Space et vérifier le départ de la pièce dans cette issue ;86 ne referme derrière elle qu’après son départ effectif.

**Où regarder.** Passage ouvert (4,5), case de la pièce (3,5), puis nouvelle marque verte visant (4,5).

**Limite conservée.** Les trois champs sont blancs. «release» exprime le but du déplacement ; cette raison ne transforme pas rétrospectivement le maintien masqué en mesure confirmée.

Preuve : [esct-g-editorial-source-proof.json.gz](esct-g-editorial-source-proof.json.gz), exemple `sequence=84`, positions `detail`, `executed`, `acquired`.

### ESCT L6, action 115 (geste22)

**Avant le geste.** 114 a montré le rival brun immobile en (8,9), sans marque suivante, mais toujours visible et couvrant la case. Le curseur est sur cette même case ; la pièce verte et sa marque restent ailleurs.

**Choix et moment.** Essayer Space pour rouvrir le passage et vérifier l’absence locale du rival, pendant l’avance annoncée de la pièce verte vers (8,8). Le nouvel essai suit le retour 114 ambigu sur le maintien. Le Why candidat appelle à tort la case «earlier square» alors que la scène contient encore le rival.

**Retour et suite.** Le passage (8,9) s’ouvre ; le rival brun n’y est plus visible. La pièce atteint (8,8) et sa nouvelle marque pointe (8,9). 116 peut contrôler l’entrée de la pièce dans ce passage, puis 117 continue vers le contour. La disparition du rival à cet endroit est acquise après 115, jamais avant.

**Où regarder.** Case du curseur et du rival (8,9), pièce verte (7,8) puis (8,8), nouvelle marque (8,9).

**Limite conservée.** Why reste orange. Check blanc demande une ouverture, pas le maintien ouvert ; Observed blanc limite l’absence du rival à la case contrôlée.

Preuve : [esct-g-editorial-source-proof.json.gz](esct-g-editorial-source-proof.json.gz), exemple `sequence=115`, positions `detail`, `executed`, `acquired`.

## Tableau des 36 champs — texte attendu et comparaison

Le texte «actuel attendu» est celui de la projection commune figée. Un champ orange reprend exactement la phrase héritée ; sa proposition G refusée est conservée intégralement dans le JSON associé. Un champ blanc contient la phrase G admise. Les termes anglais ci-dessous sont reproduits sans correction éditoriale.

| Action / champ | État | Ancienne phrase | Texte actuel attendu | Preuve propre au champ |
| --- | --- | --- | --- | --- |
| FT09 L6 A63 — Why | blanc | The marking at row 39, column 45 suggests a control. SIC needs to verify which cells it changes to decide whether it can make the field match the examples. | SIC tests the yellow cell at pixel (48, 42) before the planned repair to verify the predicted change of 2 cells. The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The white square directly above the green center of the small pattern at pixel (48, 50) requires the yellow cell at pixel (48, 42) directly above this pattern to match green. The gray square of the pattern at pixel (40, 26) requires the yellow cell directly above the selected cell to differ from green. The magenta mark points toward the cell directly above the selected cell. The effect of this click is unknown. The yellow cell directly above the selected cell would change temporarily to green, although green does not satisfy the requirement of this cell. The planned click at pixel (48, 34) would restore this cell to yellow, while the selected cell would stay green. The predicted changes would leave 12 unmatched cells. The plan with 13 clicks can satisfy 22 requirements if tests confirm the predicted effects. | [FT09 63](ft09-g-editorial-source-proof.json.gz) · `reason` · capture avant commande |
| FT09 L6 A63 — Check | blanc | Check for predicted color changes at row 31, column 45 from yellow to green and row 39, column 45 from yellow to green. The rest of the field should stay as it was. | Check whether the yellow cell directly above the selected cell and the selected yellow cell change to green. Check that the rest of the field stays unchanged. | [FT09 63](ft09-g-editorial-source-proof.json.gz) · `expectation` · capture avant commande |
| FT09 L6 A63 — Observed | blanc | The predicted color changes appeared at row 31, column 45 from yellow to green and row 39, column 45 from yellow to green. The rest of the field stayed the same. | The yellow cell directly above the selected cell and the selected yellow cell changed to green. The rest of the field stayed unchanged. | [FT09 63](ft09-g-editorial-source-proof.json.gz) · `result` · retour acquis |
| FT09 L6 A64 — Why | blanc | The repair uses the measured effect of the control at row 39, column 21 to make the field match the examples. | SIC continues the repair plan from action 63. The white square directly below the green center of the small pattern at pixel (24, 34) requires the yellow cell at pixel (24, 42) directly below this pattern to match green. The magenta mark points toward the position directly above the selected cell. The neighbor directly above the selected cell is a pattern, so this pattern should stay unchanged. Action 63 confirmed the effect of this type of control. This click should reduce the mismatches from 12 cells to 11 cells. 1 cell would remain unmatched without this click. | [FT09 64](ft09-g-editorial-source-proof.json.gz) · `reason` · capture avant commande |
| FT09 L6 A64 — Check | blanc | Check for predicted color changes at row 39, column 21 from yellow to green. The rest of the field should stay as it was. | Check that the selected yellow cell changes to green. Check that the rest of the field stays unchanged. | [FT09 64](ft09-g-editorial-source-proof.json.gz) · `expectation` · capture avant commande |
| FT09 L6 A64 — Observed | blanc | The predicted color changes appeared at row 39, column 21 from yellow to green. The rest of the field stayed the same. | The selected yellow cell changed to green. The rest of the field stayed unchanged. | [FT09 64](ft09-g-editorial-source-proof.json.gz) · `result` · retour acquis |
| FT09 L6 A75 — Why | blanc | The repair uses the measured effect of the control at row 7, column 5 to make the field match the examples. | The return of action 74 supported the prediction. SIC continues the repair plan from the earlier explanation. The gray square directly to the left of the green center of the small pattern at pixel (16, 10) requires the green cell at pixel (8, 10) directly to the left of this pattern to differ from green. The magenta mark points toward the position directly above the selected cell. The position directly above the selected cell is outside the field. The earlier test confirmed the effect of this type of control. This click should reduce the mismatches from 1 cell to 0 cells. 1 cell would remain unmatched without this click. | [FT09 75](ft09-g-editorial-source-proof.json.gz) · `reason` · capture avant commande |
| FT09 L6 A75 — Check | blanc | Check for predicted color changes at row 7, column 5 from green to yellow. The rest of the field should stay as it was. | Check that the selected green cell changes to yellow. Check that the rest of the field stays unchanged. | [FT09 75](ft09-g-editorial-source-proof.json.gz) · `expectation` · capture avant commande |
| FT09 L6 A75 — Observed | blanc | The winning animation shows all the predicted field edits, with the other cells preserved. The game recorded another completed level. | Frame 1 shows that the selected green cell changed to yellow. The rest of the field stayed unchanged. SIC completed level 6. | [FT09 75](ft09-g-editorial-source-proof.json.gz) · `result` · retour acquis |
| SPOR L2 A23 — Why | orange | SIC tries the marked control in the chamber at row 49, column 39 to see whether it changes the chamber or makes material available farther along. | SIC tries the marked control in the chamber at row 49, column 39 to see whether it changes the chamber or makes material available farther along. | [SPOR 23](spor-g-editorial-source-proof.json.gz) · `reason` · capture avant commande |
| SPOR L2 A23 — Check | orange | Compare the material and marking of the chamber at row 49, column 39 before and after this command, and look for a response in the neighboring chambers. | Compare the material and marking of the chamber at row 49, column 39 before and after this command, and look for a response in the neighboring chambers. | [SPOR 23](spor-g-editorial-source-proof.json.gz) · `expectation` · capture avant commande |
| SPOR L2 A23 — Observed | blanc | The compartment still holds 0 visible material pixels. The measured amount of each color stayed the same. Transfer to another compartment remains unverified in this return. | The selected compartment at pixel (39, 49) stayed empty. Its white mark stayed visible. The black patch of the selected compartment at pixel (40, 53) changed to white over 4 pixels. This return did not confirm a transfer to a different compartment. The level did not advance. | [SPOR 23](spor-g-editorial-source-proof.json.gz) · `result` · retour acquis |
| SPOR L3 A31 — Why | blanc | In the earlier winning animation, the outlet at row 21, column 60 emptied after a click on the separate control at row 24, column 51. SIC tests whether the control for the chamber at row 22, column 55 can send its 2 gray pixels toward the outlet at row 21, column 60. SIC also considered the chamber at row 49, column 8. Both controls have the same priority. SIC uses the one farther along the axis toward the outlet at row 21, column 60 first. | The selected compartment at pixel (55, 22) contains gray material. SIC uses the control at pixel (56, 30) to check whether this material moves toward the confirmed outlet at pixel (60, 21). The selected compartment and the other compartment at pixel (8, 49) have the same priority. SIC uses the selected compartment first because it is farther along the horizontal axis toward the outlet at pixel (60, 21). | [SPOR 31](spor-g-editorial-source-proof.json.gz) · `reason` · capture avant commande |
| SPOR L3 A31 — Check | blanc | Compare the contents of the chamber at row 22, column 55 and the outlet at row 21, column 60 before the click and in the settled image. | Check whether the material of the selected compartment changes or the mark of the selected compartment changes. Check whether the material of the outlet at pixel (60, 21) changes during the same turn. | [SPOR 31](spor-g-editorial-source-proof.json.gz) · `expectation` · capture avant commande |
| SPOR L3 A31 — Observed | blanc | The compartment held 2 visible gray pixels before the command and 0 after it. The outlet at row 21, column 60 held 0 visible green pixels before the command and 30 after it. | The selected compartment at pixel (55, 22) became empty. It held 2 gray pixels before the command. Its white mark disappeared. The outlet at pixel (60, 21) filled with 30 green pixels. 2 gray pixels do not match 30 green pixels, so this return did not confirm a transfer to a different compartment. The level did not advance. | [SPOR 31](spor-g-editorial-source-proof.json.gz) · `result` · retour acquis |
| SPOR L4 A48 — Why | blanc | In the earlier winning animation, the outlet at row 21, column 60 emptied after a click on the separate control at row 24, column 51. SIC tests whether the control for the chamber at row 22, column 55 can send its 2 gray pixels toward the outlet at row 21, column 60. SIC also considered the chamber at row 49, column 8. Both controls have the same priority. SIC uses the one farther along the axis toward the outlet at row 21, column 60 first. | The selected compartment at pixel (55, 22) contains gray material. SIC uses the control at pixel (56, 30) to check whether this material moves toward the confirmed outlet at pixel (60, 21). The selected compartment and the other compartment at pixel (8, 49) have the same priority. SIC uses the selected compartment first because it is farther along the horizontal axis toward the outlet at pixel (60, 21). | [SPOR 48](spor-g-editorial-source-proof.json.gz) · `reason` · capture avant commande |
| SPOR L4 A48 — Check | blanc | Compare the contents of the chamber at row 22, column 55 and the outlet at row 21, column 60 before the click and in the settled image. | Check whether the material of the selected compartment changes or the mark of the selected compartment changes. Check whether the material of the outlet at pixel (60, 21) changes during the same turn. | [SPOR 48](spor-g-editorial-source-proof.json.gz) · `expectation` · capture avant commande |
| SPOR L4 A48 — Observed | blanc | The compartment held 2 visible gray pixels before the command and 0 after it. The outlet at row 21, column 60 held 0 visible green pixels before the command and 30 after it. | The selected compartment at pixel (55, 22) became empty. It held 2 gray pixels before the command. Its white mark disappeared. The outlet at pixel (60, 21) filled with 30 green pixels. 2 gray pixels do not match 30 green pixels, so this return did not confirm a transfer to a different compartment. The level did not advance. | [SPOR 48](spor-g-editorial-source-proof.json.gz) · `result` · retour acquis |
| ESCT L3 A40 — Why | orange | The model lets the interfering piece enter the corridor here 5 turns before the marked piece passes. The cursor can reach the entrance in 7 moves in time to close it. | The model lets the interfering piece enter the corridor here 5 turns before the marked piece passes. The cursor can reach the entrance in 7 moves in time to close it. | [ESCT 40](esct-g-editorial-source-proof.json.gz) · `reason` · capture avant commande |
| ESCT L3 A40 — Check | blanc | The cursor should reach row 3, column 5. The piece headed for the outline should advance to row 2, column 5. | Check whether the magenta cursor reaches row 3, column 5. Check whether the green marked piece at row 2, column 4 reaches row 2, column 5. | [ESCT 40](esct-g-editorial-source-proof.json.gz) · `expectation` · capture avant commande |
| ESCT L3 A40 — Observed | blanc | The cursor reached row 3, column 5. The piece headed for the outline moved to its announced square at row 2, column 5. | The magenta cursor reached row 3, column 5. The green marked piece reached the marked square at row 2, column 5. The small mark of the green marked piece points to row 3, column 5. | [ESCT 40](esct-g-editorial-source-proof.json.gz) · `result` · retour acquis |
| ESCT L5 A81 — Why | orange | The rival’s next-position mark points to the marked piece. The cursor is already on that square and can try holding the marked piece while preparing another way out. | The rival’s next-position mark points to the marked piece. The cursor is already on that square and can try holding the marked piece while preparing another way out. | [ESCT 81](esct-g-editorial-source-proof.json.gz) · `reason` · capture avant commande |
| ESCT L5 A81 — Check | blanc | Check whether the marked piece stays and the rival is kept out. | Check whether the green marked piece at row 3, column 5 stays in place. Check whether the rivals do not enter the square at row 3, column 5. | [ESCT 81](esct-g-editorial-source-proof.json.gz) · `expectation` · capture avant commande |
| ESCT L5 A81 — Observed | blanc | The piece headed for the outline stayed in place. The rival did not enter the held square in this return. | The magenta cursor at row 3, column 5 stayed in place. The green marked piece at row 3, column 5 stayed in place. The rivals did not enter the square at row 3, column 5. The green marked piece covers the square at row 3, column 5, so the hold of the green marked piece remains unconfirmed. The small mark of the green marked piece points to row 3, column 6. | [ESCT 81](esct-g-editorial-source-proof.json.gz) · `result` · retour acquis |
| ESCT L5 A82 — Why | orange | The marked piece is held in place. Opening this neighboring square gives it the shortest route found that avoids the earlier path and the visible rival positions and markers. | The marked piece is held in place. Opening this neighboring square gives it the shortest route found that avoids the earlier path and the visible rival positions and markers. | [ESCT 82](esct-g-editorial-source-proof.json.gz) · `reason` · capture avant commande |
| ESCT L5 A82 — Check | blanc | The cursor should reach row 4, column 5. The piece headed for the outline should stay in place. | Check whether the magenta cursor reaches row 4, column 5. The plan requires that the gray inferred wall at row 3, column 5 remains closed. Check whether the green marked piece at row 3, column 5 stays in place. | [ESCT 82](esct-g-editorial-source-proof.json.gz) · `expectation` · capture avant commande |
| ESCT L5 A82 — Observed | blanc | The cursor reached row 4, column 5. The piece headed for the outline stayed in place. | The magenta cursor reached row 4, column 5. The green marked piece at row 3, column 5 stayed in place. The small mark of the green marked piece points to row 3, column 6. | [ESCT 82](esct-g-editorial-source-proof.json.gz) · `result` · retour acquis |
| ESCT L5 A83 — Why | orange | The marked piece is held in place. Opening this neighboring square gives it the shortest route found that avoids the earlier path and the visible rival positions and markers. | The marked piece is held in place. Opening this neighboring square gives it the shortest route found that avoids the earlier path and the visible rival positions and markers. | [ESCT 83](esct-g-editorial-source-proof.json.gz) · `reason` · capture avant commande |
| ESCT L5 A83 — Check | blanc | Check whether the selected wall opens. The piece headed for the outline should stay in place. | Check whether the square at row 4, column 5 is open. The plan requires that the gray inferred wall at row 3, column 5 remains closed. Check whether the green marked piece at row 3, column 5 stays in place. | [ESCT 83](esct-g-editorial-source-proof.json.gz) · `expectation` · capture avant commande |
| ESCT L5 A83 — Observed | blanc | The target changed from a wall to an open square. The piece headed for the outline stayed in place. | The magenta cursor at row 4, column 5 stayed in place. The green marked piece at row 3, column 5 stayed in place. The passage at row 4, column 5 opened. The small mark of the green marked piece points to row 3, column 6. | [ESCT 83](esct-g-editorial-source-proof.json.gz) · `result` · retour acquis |
| ESCT L5 A84 — Why | blanc | The new passage is open. The cursor must reach the square holding the marked piece before it can release it. | The new passage at row 4, column 5 is open beside the green marked piece at row 3, column 5. The magenta cursor must reach the square at row 3, column 5 to release the green marked piece at row 3, column 5. | [ESCT 84](esct-g-editorial-source-proof.json.gz) · `reason` · capture avant commande |
| ESCT L5 A84 — Check | blanc | The cursor should reach row 3, column 5. The piece headed for the outline should stay in place. | Check whether the magenta cursor reaches row 3, column 5. Check whether the green marked piece at row 3, column 5 stays in place. | [ESCT 84](esct-g-editorial-source-proof.json.gz) · `expectation` · capture avant commande |
| ESCT L5 A84 — Observed | blanc | The cursor reached row 3, column 5. The piece headed for the outline stayed in place. | The magenta cursor reached row 3, column 5. The green marked piece at row 3, column 5 stayed in place. The small mark of the green marked piece points to row 4, column 5. | [ESCT 84](esct-g-editorial-source-proof.json.gz) · `result` · retour acquis |
| ESCT L6 A115 — Why | orange | The cursor is at the square where the rival was contained. Reopening it now tests whether the rail can be restored with the rival gone. | The cursor is at the square where the rival was contained. Reopening it now tests whether the rail can be restored with the rival gone. | [ESCT 115](esct-g-editorial-source-proof.json.gz) · `reason` · capture avant commande |
| ESCT L6 A115 — Check | blanc | Check whether the rail reopens and the rival is absent. The piece headed for the outline should advance to row 8, column 8. | Check whether the passage at row 8, column 9 opens. Check whether the brown rival is not visible. Check whether the green marked piece at row 7, column 8 reaches row 8, column 8. | [ESCT 115](esct-g-editorial-source-proof.json.gz) · `expectation` · capture avant commande |
| ESCT L6 A115 — Observed | blanc | The rail reopened and the contained rival was no longer visible there. The piece headed for the outline moved to its announced square at row 8, column 8. | The magenta cursor at row 8, column 9 stayed in place. The green marked piece reached the marked square at row 8, column 8. The passage at row 8, column 9 opened. The brown rival was not visible at the square at row 8, column 9. The small mark of the green marked piece points to row 8, column 9. | [ESCT 115](esct-g-editorial-source-proof.json.gz) · `result` · retour acquis |

## Exemples avant/après qui matérialisent le gain

### FT09 action 75 — Observed

**Avant :** The winning animation shows all the predicted field edits, with the other cells preserved. The game recorded another completed level.

**G admis :** Frame 1 shows that the selected green cell changed to yellow. The rest of the field stayed unchanged. SIC completed level 6.

### SPOR action 23 — Observed

**Avant :** The compartment still holds 0 visible material pixels. The measured amount of each color stayed the same. Transfer to another compartment remains unverified in this return.

**G admis :** The selected compartment at pixel (39, 49) stayed empty. Its white mark stayed visible. The black patch of the selected compartment at pixel (40, 53) changed to white over 4 pixels. This return did not confirm a transfer to a different compartment. The level did not advance.

### ESCT action 84 — Why

**Avant :** The new passage is open. The cursor must reach the square holding the marked piece before it can release it.

**G admis :** The new passage at row 4, column 5 is open beside the green marked piece at row 3, column 5. The magenta cursor must reach the square at row 3, column 5 to release the green marked piece at row 3, column 5.

### ESCT action 81 — Observed

**Avant :** The piece headed for the outline stayed in place. The rival did not enter the held square in this return.

**G admis :** The magenta cursor at row 3, column 5 stayed in place. The green marked piece at row 3, column 5 stayed in place. The rivals did not enter the square at row 3, column 5. The green marked piece covers the square at row 3, column 5, so the hold of the green marked piece remains unconfirmed. The small mark of the green marked piece points to row 3, column 6.

## Complément ciblé — ESCT L5, action 85 : emplacement du petit repère

Ce complément répond à une question apparue lors du contrôle du viewer par la coordination. Il porte uniquement sur **Why 85**, hors des 36 champs prioritaires déjà comptés, et ne change aucun texte, registre, score ou SHA natif. L’action 85 est le **geste 9 du niveau 5**.

Texte admis actuellement :

> The small mark of the green marked piece at row 4, column 5 points through the new passage at row 4, column 5. The last mark allows the release of the green marked piece at row 3, column 5.

**Le repère est bien en (ligne 4, colonne 5), et la pièce verte est encore en (ligne 3, colonne 5).** Le préétat capturé après 84 et avant 85 contient `grid.width=12`, `before.carrier=28` et `before.cue=40`. La conversion des indices donne respectivement (3,5) pour la pièce et (4,5) pour le repère. Le curseur est également en (3,5). Aucune arrivée anticipée de la pièce dans le passage n’est requise pour justifier ce Why.

| Élément de la clause retenue | Emplacement attaché | Lecture établie par la structure |
| --- | --- | --- |
| `clauses[0].subject`, nom `mark` | ligne 4, colonne 5 | L’emplacement appartient au petit repère. |
| `clauses[0].subject.of`, nom `piece` | aucun emplacement dans ce sous-nœud | La première phrase n’attache pas structurellement (4,5) à la pièce. |
| `clauses[1].object.of`, nom `piece` | ligne 3, colonne 5 | La seconde phrase conserve la position actuelle de la pièce à libérer. |

**Verdict : cohérence des faits et de l’AST, mais ambiguïté réelle dans la phrase anglaise rendue.** Dans «the small mark of the green marked piece at row 4, column 5», le complément final peut spontanément être rattaché au nom le plus proche, «piece». Cette lecture ferait apparaître la pièce en (4,5), puis en (3,5) dans la phrase suivante. Ce risque de lecture constitue un défaut de clarté d’un champ actuellement blanc ; l’AST seul ne suffit pas à rendre la phrase transparente pour un débutant. Le texte permet aussi la lecture correcte, où l’emplacement qualifie «mark» : les preuves ne justifient donc pas de déclarer une contradiction factuelle univoque de la source ou une pièce déjà déplacée avant le geste.

### Comparaison exacte avec l’ancien Why 85 et recommandation

Ancien texte :

> The next-position mark now points through the new opening. This is the cue SIC was waiting for before releasing the marked piece.

| Critère pour le lecteur | Ancien texte | Candidat G admis dans `6f7c4cda` |
| --- | --- | --- |
| Pourquoi libérer | Le repère de prochaine position traverse l’ouverture préparée. | Même justification visée. |
| Pourquoi maintenant | «now» et «the cue SIC was waiting for» relient directement le repère nouveau à la condition attendue. | «The last mark allows» rend moins explicite le changement qui lève l’attente. |
| Où regarder | Le texte dépend de l’ouverture et du repère décrits dans la séquence précédente. | Couleur et cases ajoutées, mais (4,5) peut être lu comme la position de la pièce, puis paraître contredit par (3,5). |
| Effort demandé | Une phrase courte nomme la prochaine position, puis son rôle dans la décision. | Le lecteur doit résoudre le rattachement du complément pour distinguer la pièce de son repère. |

**Recommandation explicite : rouvrir le jugement de Why 85 et suspendre son admission en blanc tant qu’une formulation plus claire n’a pas été qualifiée.** La fidélité de l’AST reste établie ; l’amélioration relative pour un débutant ne l’est plus après cette comparaison. L’ajout de coordonnées ne compense pas ici l’impression évitable de deux positions contradictoires et l’affaiblissement de la condition temporelle. Conserver ce champ blanc uniquement pour préserver le total de 759 ne serait pas justifié.

Le jugement antérieur `approved`, son motif et ses marqueurs `improvesExplanation=true` / `understandableWithoutProofPanel=true` sont conservés dans le JSON, à côté de cette recommandation indépendante. **Aucun changement n’est appliqué par ce rapport** : l’état blanc décrit reste celui du registre figé `6f7c4cda`. Une suspension décidée par la coordination doit recevoir sa propre provenance d’admission et des projections régénérées. Why 85 est un champ supplémentaire, distinct des 36 champs des 12 priorités.

La chaîne chronologique demeure précise dans les faits : Observed 84 fournit le nouveau repère vers le passage ouvert ; le préétat 85 garde la pièce sur sa case de départ ; Space 85 teste la libération ; Observed 85 établit ensuite son arrivée en (4,5). Une future correction du rendu devra rattacher l’emplacement directement au repère et désigner séparément la position actuelle de la pièce, puis être qualifiée sur sa nouvelle source. Aucun texte G conservé n’est corrigé rétroactivement ici.

Preuve : [source ESCT G](esct-g-editorial-source-proof.json.gz), exemple `sequence=85`, `choice.clause`, `choice.facts.before`, `choice.capturedAt`, et positions `detail`, `executed`, `acquired`. Les trois plages de journal de ce complément ont également été contrôlées par SHA-256 ; elles s’ajoutent au contrôle des 36 plages prioritaires sans en changer le dénominateur. Le JSON de revue conserve la structure exacte et les empreintes. Ce complément ne revendique aucune nouvelle inspection d’image par ce relecteur.

## Notes et prochaine action

| Jeu | Note G /5 inchangée | Source | Revue complète déjà acquise |
| --- | ---: | --- | --- |
| FT09 | 4,5 | `81e97572` | L1–L6, 75 actions, 225 champs |
| SPOR | 3,9 | `81e97572` | L1–L6, 121 actions, 363 champs |
| ESCT | 3,4 | `81e97572` | L1–L6, 118 actions, 354 champs |

Cette revue supplémentaire ne remplace pas le périmètre des notes complètes et ne note pas les 106 autres jeux. Leurs notes F, leur source et leur lecture par échantillons restent distinctes.

**Prochaine action :** confronter le viewer aux 29 champs blancs et 7 orange attendus, ouvrir les images et les preuves des 12 actions, puis consigner la version effectivement livrée. Les corrections de fond demanderaient de nouvelles phrases et une nouvelle preuve : aucune n’est simulée en réécrivant les reçus G.
