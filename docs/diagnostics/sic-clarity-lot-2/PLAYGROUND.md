# Playground · Contrôle de la troisième campagne

## Contrôle après intégration de main

Le [contrôle après la PR #320](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48644790579) sur [dfc9453d](https://github.com/yannick-fontan-1981/sra-playground/commit/dfc9453d1c973d88ac7532e786c061facee5f08d) utilise le registre de la fusion [ee25188f](https://github.com/yannick-fontan-1981/sra-playground/commit/ee25188fd76ad129dad35f9a6eaae93462fd54e6). Les [captures et relevés du lot 2](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48644790579/artifacts/16456757582) et le [reçu consolidé](campaign-3/post-main.json) confirment les mêmes décomptes pour chacun des 22 jeux. R11L lancé depuis L1 termine les six niveaux en 97 gestes. Les neuf actions ciblées ont été inspectées en direct. Les 11 664 champs de la relecture dans Chromium conservent leur texte attendu, leur couleur et leur statut. Les 11 656 comparaisons de pixels portent sur les images de décision et les images avant et après présentes dans les reçus. Le nombre d’images disponibles varie selon le geste.

En dehors du lot, les [preuves de la PR #320](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48644790579/artifacts/16456642025) couvrent SS01 A37, 41, 56, 376, 434, 438, 439, 440 et SS05 A90, 139, 140. Sur ces onze gestes, 31 champs blancs et deux orange, 33 images et 73 liens concordent. Les quatre témoins de CASC A67–68 et SC25 A152–153 ne déclenchent pas la nouvelle justification. Ces nombres sont exclus des totaux du lot 2.

## Contrôle avant synchronisation

Le [contrôle Chromium](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48642399265) porte sur le registre de [8e8e62bf](https://github.com/yannick-fontan-1981/sra-playground/commit/8e8e62bfe27d3a11ce58c4e096d0c4fb77dd167c) avec le code de [7576efdb](https://github.com/yannick-fontan-1981/sra-playground/commit/7576efdb6a6cf08755e43a14c8e11c0f26736b0a). Les [résultats par jeu](campaign-3/browser.json) séparent la session exécutée dans la version compilée et l’affichage de toutes les actions à partir des journaux. Les [captures et le relevé détaillé](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48642399265/artifacts/16453634552) restent dans les artefacts GitHub Actions.

## Session exécutée en direct

Sur la version compilée de la branche, ouvrir R11L dans Playground, sélectionner SIC et lancer **Solve All** depuis le niveau 1. Ouvrir ensuite **Resolution Summary** et saisir le numéro d’action dans le niveau correspondant. La session part de zéro et termine les six niveaux en 97 gestes. Les neuf repères ci-dessous contrôlent 27 champs composés, leur couleur et leur signature.

| Niveau | Actions | Ce que le lecteur peut vérifier |
|---|---|---|
| 1 | 3 | Le centre des marqueurs coïncide avec la cible pointillée à l’image 4. |
| 2–3 | 15, 35 | Le contact change la nuance, le précédent reste stable. |
| 4 | 42–44 | Le milieu calculé est encore une prévision. Le retour refuse un placement et le choix suivant exclut celui-ci. |
| 4 | 52 | Neuf marques changent. La projection en recouvre quatre. Le niveau avance sans preuve de la position finale. |
| 5–6 | 71, 97 | L’animation et la réussite officielle sont distinguées. |

## Composant de production sur les reçus des 22 jeux

Le contrôle charge dans Chromium les niveaux issus des exécutions natives, les feuilles de style du projet et le composant de production de Resolution Summary. Chaque page de la chronologie complète est parcourue. Les textes, signatures et couleurs sont comparés pour **11664 champs sur 3888 actions**. Le résultat est de **8421 blancs** en RVB (227, 225, 223) et **3243 orange** en RVB (232, 149, 56) portant le libellé « Prewritten explanation ».

Le test compare les pixels de 11656 images de décision et de preuve avec la palette du reçu. Il utilise 617 sauts vers une action et réalise 43 captures ciblées. Parmi 33095 destinations de liens contrôlées dans les chronologies, 435 liens sont aussi activés. Les clics couvrent les repères ciblés et des débuts de niveau. Le contrôle vérifie le niveau, l’action et le focus. Une preuve de motif doit ouvrir son panneau et présenter les correspondances attendues.

Les décomptes rendent compte de la concordance du rendu et du journal. L’évaluation de la cohérence entre les gestes figure dans les [22 notes de lecture](campaign-3/lecture.md). Le contrôle des journaux n’exécute pas une seconde session de jeu par titre. La référence publiée au début de la campagne était la v382. Cette campagne ne publie aucune version.

## Autres passages à examiner

* SS07 A7, A320, A446 et A498 pour distinguer le mouvement testé, la libération, l’obligation de maintien et la transformation attendue.
* BP35 A237 et A242 pour distinguer supports nouveaux et changement de repère. M0R0 A198 pour séparer action de la plaque et traversée future.
* RE86 A419, SK48 A12–13 et CWSE A39–42 pour repérer les changements inattendus, les corrections et les pertes temporaires.
* SNAR A121–126 pour la patrouille, SELE A82 pour le signal partiellement visible, DNOI A42 puis A59 pour le motif et la fin de niveau.
* SEQN A1–4 pour l’ordre des essais. UPST A28 et A38–41 pour la différence entre accès, croissance et rencontre.

| Jeu | Actions | Blancs | Orange | Images | Liens activés |
|---|---:|---:|---:|---:|---:|
| BP35 | 397 | 772 | 419 | 1191 | 20 |
| SEQN | 46 | 138 | 0 | 138 | 14 |
| MEMO | 60 | 180 | 0 | 180 | 12 |
| SS07 | 549 | 881 | 766 | 1647 | 79 |
| RE86 | 561 | 1269 | 414 | 1683 | 22 |
| COLM | 103 | 198 | 111 | 309 | 14 |
| R11L | 97 | 291 | 0 | 291 | 22 |
| LOGI | 30 | 90 | 0 | 90 | 12 |
| SELE | 117 | 292 | 59 | 351 | 22 |
| CWSE | 195 | 549 | 36 | 585 | 25 |
| M0R0 | 210 | 171 | 459 | 630 | 14 |
| COMB | 90 | 254 | 16 | 266 | 8 |
| RECR | 134 | 327 | 75 | 402 | 8 |
| CGWL | 167 | 294 | 207 | 501 | 13 |
| DNOI | 59 | 175 | 2 | 177 | 17 |
| SK48 | 348 | 832 | 212 | 1040 | 17 |
| SNAR | 163 | 473 | 16 | 489 | 36 |
| UPST | 72 | 172 | 44 | 216 | 24 |
| AR25 | 255 | 641 | 124 | 765 | 14 |
| CATL | 48 | 96 | 48 | 144 | 6 |
| CATR | 121 | 209 | 154 | 363 | 24 |
| CONN | 66 | 117 | 81 | 198 | 12 |

## Historique des campagnes 1 et 2

# Playground — où regarder dans les 22 jeux du lot 2
## Deuxième campagne · Rendu contrôlé sur la branche du lot

Le [run 48608536952](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48608536952) sur `ea1d227e` a vérifié le composant de Playground sur les reçus des 22 jeux et une partie complète de R11L lancée avec **Solve All** depuis L1. Les [21 captures et les contrôles détaillés](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48608536952/artifacts/16437228007) concernent la version compilée de la branche. La publication v382 reste inchangée.

Les [592 repères vérifiés](campaign-2/browser.json) donnent la couleur de Why, Check puis Observed dans cet ordre. W désigne le blanc et O l’orange avec **Prewritten explanation**. Les 1 163 blancs et 613 orange concordent avec le registre. Les 1 772 comparaisons d’images et 3 846 vérifications de liens ont réussi. L’[index par jeu](campaign-2/review-index.json) sépare les contrôles du rendu et les admissions sur le parcours complet.

- **R11L L4 A42–44** · Sur le retour d’A42, chercher le centre prévu en (33, 56). Le placement du marqueur en (20, 59) a été refusé. A43 sélectionne l’autre marqueur. À A44, le lien de preuve ramène à A42 et le nouveau calcul donne (25, 44) après arrondi vers le bas. Les neuf champs sont blancs. À A52, Observed reste orange car la position finale ne peut pas se déduire du plateau suivant.
- **UPST L4 A40–41** · La pièce rouge en (39, 42) passe de 9 à 13 pixels. Elle atteint la taille de la référence violette. Le passage en (50, 42) reste fermé, ce qui explique le prochain essai.
- **CATR A52–55** · Les cinq cadres connus ont été occupés sans progression officielle. A54 a libéré le cadre en (53, 21). À A55, distinguer le retour attendu de la pièce dans le cadre et la validation du niveau par le jeu.

## Archive du premier passage · Navigation et repères de la v382

Les indications sur les limites des contrôles et les propositions en attente ci-dessous décrivent la première revue, avant l’intégration commune.

**Les numéros A sont les numéros à saisir dans Action number.** Le nombre entre parenthèses donne seulement le rang à l’intérieur du niveau. Exemple : CATR, L5 **A111** (64) signifie saisir **111**, et non 64.

1. Sur la version à examiner, choisir le jeu, puis **SRA Agent → Planning SIC → Solve All** depuis L1, dans une seule session. Les paramètres de session indiqués par jeu s’ajoutent à l’URL du Playground ; `runThrough` désigne le niveau à atteindre, jamais l’action. Éviter un départ direct en milieu de jeu.
2. Ouvrir **Current decision → Resolution summary → Review level**. Choisir le niveau, saisir le numéro global dans **Action number**, puis **Go to action**. Pour une série, lire dans l’ordre, en commençant par le retour précédent.
3. Vérifier **Why** sur l’image avant, **Check** sur l’effet attendu du seul geste, puis **Observed** sur le retour, y compris l’animation de fin si nécessaire. En cas de victoire, le plateau du niveau suivant ne prouve pas la position finale.
4. Pour comparer les formulations, consulter la revue liée ou le fichier `review.html` de l’artefact du rejeu correspondant, s’il existe. Les avis du lot ne modifient pas le registre d’admission. Une proposition favorable peut donc encore être affichée en orange, sous **Prewritten explanation**. Les notes sont attachées aux sources dans [le bilan](BILAN.md).

**Contrôle effectué :** 342 repères recalculés à partir des coûts par niveau des reçus et de la navigation définie dans `src/main.ts` et `src/sic/panel.ts`. Aucun essai de navigation dans un navigateur ni déploiement du site n’est revendiqué. [Repères au format JSON](playground-actions.json).

Les huit phrases d’essai des trois priorités sont dans le [comparatif anglais](common-candidates/observed-priority/candidate-review.json). Le Playground garde sa sélection actuelle tant que le lecteur commun et le registre ne sont pas intégrés.

### R11L

L1 A1–3 : geste sur le marqueur, sélection, puis effet lié. L4 A42–44 : refus, nouvelle sélection et déplacement suivant. A52 conserve la réserve sur le centre final ; A53 et A97 montrent les acquisitions de couleur et contacts.

L1 **A1–3** (1–3) · L4 **A42–44** (7–9) · L4 **A52** (17) · L5 **A53** (1) · L6 **A97** (26).

[Revue](r11l-proof-delta-046ec049.md) · [Rejeu 4373f85f](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550034475) · [Essai Observed](common-candidates/observed-priority/review.md) · `?game=R11L&runThrough=6`.

### UPST

A28 : accessibilité nouvellement créée, sans annoncer une rencontre immédiate. A38–39 : pièces de même taille, pas une pièce plus petite. A40 : avancer le temps sans couper la route. A50/A62 : tailles égales mais passages encore à préparer ; A72 : rencontre finale.

L3 **A28** (5) · L4 **A38–40** (4–6) · L5 **A50** (9) · L6 **A62** (7) · L6 **A72** (17).

[Revue](upst-delta-046-review.md) · [Rejeu 4373f85f](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48550034475) · [Essai Observed](common-candidates/observed-priority/review.md) · `?game=UPST&runThrough=6`.

### CATR

A33 et A35 montrent le sens des commandes du panneau. À A44–46 puis A49–50, comparer les cadres connus avant chaque clic avec la découverte du cadre suivant. A52–55 et A74 montrent l’absence de progression même quand tous les cadres connus sont occupés. A105–106 demandent encore un lien avec la reprise. À A111, le bleu et l’orange s’écartent sans permuter. A121 montre la fin.

L2 **A33** (1) · L2 **A35** (3) · L4 **A43–46** (2–5) · L5 **A49–50** (2–3) · L5 **A52–55** (5–8) · L5 **A71** (24) · L5 **A74** (27) · L5 **A105–106** (58–59) · L5 **A111** (64) · L5 **A113** (66) · L6 **A114** (1) · L6 **A121** (8).

[Revue](catr-review.md) · [Rejeu cb1edcea](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48551471206) · [Essai Observed](common-candidates/observed-priority/review.md) · `?game=CATR&runThrough=6`.

### AR25

A225→226 : après Espace, le marqueur est en (41, 41) au lieu de (23, 23). Le déplacement vers la gauche vise donc (38, 41). Le retour générique perd la pièce concernée.

L2 **A19** (2) · L3 **A33** (5) · L4 **A79** (11) · L6 **A132–133** (14–15) · L8 **A209–210** (1–2) · L8 **A225–226** (17–18) · L8 **A255** (47).

[Revue](ar25-delta-127b6c07-98fad8da.md) · [Rejeu 98fad8da](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48480804182) · session : `?game=AR25&runThrough=8`.

### BP35

A237 : le témoin de propagation réfute l’inversion. A288–395 : portée du témoin conservé pendant le niveau. A242 : origine de caméra 55→65 ; ne pas prendre une coordonnée locale pour une position du monde.

L1 **A5** (5) · L3 **A65** (2) · L4 **A100** (3) · L6 **A156** (8) · L6 **A184** (36) · L7 **A197** (7) · L8 **A237** (1) · L8 **A242** (6) · L8 **A274** (38) · L9 **A288** (1) · L9 **A395** (108) · L9 **A397** (110).

[Revue](bp35-delta-127-review.md) · [Rejeu 127b6c07](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48475960666) · session : `?game=BP35&runThrough=9`.

### CATL

A39 : le motif rouge–jaune–rouge rompt la continuité. Deux règles compatibles désignent le repère orange (57, 53). Vérifier le septième repère, sans prétendre voir la séquence suivante.

L1 **A1** (1) · L1 **A8** (8) · L3 **A17** (1) · L3 **A24** (8) · L5 **A39** (7) · L6 **A41** (1) · L6 **A48** (8).

[Revue](catl-review.md) · [Rejeu dcbcd84b](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48475070372) · session : `?game=CATL&runThrough=6`.

### CGWL

A76→77 et A93→94 : la paire refusée doit être lisible. A105/A113/A128/A129/A147/A155 : garder les partenaires protégés dans le cadre. A125/A167 : vérifier l’animation de fin conservée.

L2 **A31** (16) · L4 **A58** (12) · L4 **A64** (18) · L5 **A76–77** (12–13) · L5 **A93–94** (29–30) · L5 **A105–106** (41–42) · L5 **A113** (49) · L5 **A125** (61) · L6 **A128–129** (3–4) · L6 **A147** (22) · L6 **A155** (30) · L6 **A167** (42).

[Revue](cgwl-proof-delta-b1b076.md) · [Rejeu b1b076c9](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48488819982) · session : `?game=CGWL&runThrough=6`.

### COLM

A27 : aucun effacement annoncé lorsqu’il n’est pas prévu. A38–43 : réfutations et reprise. A73 : compléter le groupe déjà à sa destination. A103 : distinguer l’animation et le niveau suivant.

L1 **A1** (1) · L1 **A7** (7) · L1 **A9** (9) · L2 **A18** (1) · L2 **A20–21** (3–4) · L2 **A27** (10) · L3 **A42–43** (8–9) · L4 **A73** (19) · L6 **A103** (16).

[Revue](colm-delta-c410d7e4-eac52f90.md) · [Rejeu eac52f90](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48487463707) · session : `?game=COLM&runThrough=6`.

### COMB

A9 : début du plan après exploration. A90 : comparaison finale et animation. Le focus du plateau de décision est élargi ; les images de retour conservées ne sont pas prétendues modifiées.

L2 **A9** (1) · L6 **A90** (26).

[Revue](comb-review.md) · [Rejeu d693e563](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48482544000) · session : `?game=COMB&runThrough=6`.

### CONN

A44 : trois coups gagnent. La recherche depuis le centre examine la colonne 3 avant 2 et 6. Chercher la diagonale jaune dans l’animation ; « SIC completed level 3 » ne la décrit pas.

L3 **A42** (8) · L3 **A44** (10) · L6 **A66** (9).

[Revue](conn-delta-5eeb12da.md) · [Rejeu 5eeb12da](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48479635078) · session : `?game=CONN&runThrough=6`.

### CWSE

A39–42 : quantités de récepteurs effectivement visées. A13/A123 : géométrie diagonale encore commune. A58/A73/A132 : la continuation simulée peut réussir sans le geste actuel ; ne pas le présenter comme indispensable.

L2 **A8** (4) · L3 **A13** (4) · L3 **A39–42** (30–33) · L4 **A58** (9) · L4 **A64** (15) · L4 **A73** (24) · L5 **A93** (13) · L6 **A123** (7) · L6 **A132** (16) · L6 **A195** (79).

[Revue](cwse-delta-b209-d693.md) · [Rejeu d693e563](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48482544000) · session : `?game=CWSE&runThrough=6`.

### DNOI

A42 et A59 : transformations de couleurs différentes ; ne pas généraliser une réécriture précédente à toute paire. Le candidat de producteur commun est isolé et n’est pas crédité à la note native.

L1 **A1** (1) · L3 **A12** (3) · L3 **A14** (5) · L3 **A17** (8) · L4 **A23–24** (6–7) · L5 **A42** (13) · L6 **A48** (1) · L6 **A59** (12).

[Revue](dnoi-review.md) · [Rejeu b2094b93](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48477801292) · session : `?game=DNOI&runThrough=6`.

### LOGI

A19–21 : révision des hypothèses. A29→30 : la cible semble atteinte mais reste grise ; les hypothèses passent de quatre à deux avant la décision suivante.

L5 **A19–21** (3–5) · L6 **A27–30** (6–9).

[Revue](logi-review.md) · [Rejeu a988df13](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48483478029) · session : `?game=LOGI&runThrough=6`.

### M0R0

A3 : identité de motif (20→15 et 40→45). A181 : obstacle, pas plaque. A198 : l’ouverture est utilisée plus tard et ne doit pas être masquée par le seul maintien courant. Candidat commun isolé.

L1 **A3** (3) · L1 **A5** (5) · L1 **A19** (19) · L3 **A47** (1) · L3 **A73** (27) · L4 **A105** (2) · L4 **A111** (8) · L5 **A120** (6) · L5 **A125** (11) · L6 **A181** (18) · L6 **A198** (35) · L6 **A210** (47).

[Revue](m0r0-review.md) · [Rejeu b2094b93](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48477801292) · session : `?game=M0R0&runThrough=6`.

### MEMO

A6→7, A32→33 et A41–43 : acquisition puis réutilisation des règles. Le Check doit distinguer la bande de progression de l’indicateur de niveau. Observed doit nommer la règle apprise.

L1 **A6–7** (6–7) · L4 **A32–33** (2–3) · L5 **A41–43** (1–3) · L6 **A60** (10).

[Revue](memo-delta-98-a988.md) · [Rejeu a988df13](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48483478029) · session : `?game=MEMO&runThrough=6`.

### RE86

A5 montre l’ultime commande non mesurée. À A33, regarder la case qui exclut Left. A79 et A82 montrent deux exclusions distinctes. A155–163 et A201 distinguent approche et arrivée. À A186 et A262, le niveau suivant est déjà affiché, consulter la dernière image de l’animation. Comparer A266 à A411–412. Le changement de taille prépare le contact magenta de A430. À A419, on voit du vert avant le cyan de A420. A448–452 préparent le passage A458–466. A494–496 préparent le jaune. À A533, vérifier la largeur de quatre pixels. A560–561 distinguent dernier mouvement et couverture.

L1 **A5–8** (5–8) · L1 **A20** (20) · L1 **A25–26** (25–26) · L2 **A33** (7) · L2 **A51** (25) · L3 **A79** (6) · L3 **A82** (9) · L4 **A140** (6) · L4 **A143** (9) · L4 **A154–155** (20–21) · L4 **A163–164** (29–30) · L4 **A179–180** (45–46) · L4 **A186** (52) · L5 **A191–192** (5–6) · L5 **A201** (15) · L5 **A214–215** (28–29) · L5 **A238** (52) · L5 **A262** (76) · L6 **A263** (1) · L6 **A266** (4) · L6 **A288** (26) · L7 **A387** (79) · L8 **A407** (1) · L8 **A411–412** (5–6) · L8 **A419–420** (13–14) · L8 **A430** (24) · L8 **A448–452** (42–46) · L8 **A458–466** (52–60) · L8 **A489–490** (83–84) · L8 **A494–496** (88–90) · L8 **A533** (127) · L8 **A560–561** (154–155).

[Revue](re86-review-bd7359e1.md) · [Rejeu bd7359e1](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48549146496) · [Contrôle Observed](common-candidates/re86/README.md) · `?game=RE86&runThrough=8`.

### RECR

A24/A34 et A90/A116 : préparer une absence puis le réapprovisionnement. A63/A67/A81 : conserver tous les objets ordonnés, y compris les occurrences répétées. A134 : retour final.

L1 **A1–3** (1–3) · L2 **A4–5** (1–2) · L2 **A10** (7) · L2 **A24** (21) · L3 **A34** (2) · L3 **A56** (24) · L3 **A63** (31) · L4 **A67** (4) · L4 **A72–74** (9–11) · L5 **A75** (1) · L5 **A81** (7) · L5 **A86** (12) · L6 **A90** (1) · L6 **A116** (27) · L6 **A134** (45).

[Revue](recr-delta-eac52f.md) · [Rejeu eac52f90](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48487463707) · session : `?game=RECR&runThrough=6`.

### SELE

A44 : sélection réciproque entre relais. A45–46 : orientation du relais courant encore à mesurer. A49–50 : rattacher l’essai antérieur réellement acquis. A74/A77/A79 : Check sur le relais nouvellement choisi. A82 : deux segments observés sur quatre prédits, réserve conservée.

L1 **A14** (14) · L2 **A44–46** (8–10) · L3 **A49–50** (2–3) · L4 **A74** (4) · L4 **A77** (7) · L4 **A79** (9) · L4 **A82** (12) · L6 **A117** (21).

[Revue](sele-review.md) · [Rejeu eac52f90](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48487463707) · session : `?game=SELE&runThrough=6`.

### SEQN

A21–23 et A29–31 : la commande peut réinitialiser une autre ligne avant la suite. A22 : [0,3,1]→[1,4,0] ; A30 : la première ligne est réinitialisée. Les crops doivent montrer toutes les lignes, pas seulement la tuile actionnée.

L2 **A5** (1) · L2 **A8** (4) · L4 **A21–23** (3–5) · L5 **A29–31** (2–4) · L6 **A42** (5) · L6 **A46** (9).

[Revue](seqn-review.md) · [Rejeu dd6b4115](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48491114876) · session : `?game=SEQN&runThrough=6`.

### SK48

A12→13 : les trois pièces se déplacent ensemble. A43 : distinguer geste, futur contact et simulation sans commande. A92–98 : témoins d’autres niveaux, deux essais différents. A124 : guides de réception. A255 : support mobile, pièce fixe. A261→262 : la pointe rentre sans les cubes. A307 et A348 : deux supports, puis deux ordres. A172, A213, A249, A290, A327 et A343 : voir le retrait prévu après l’extension. A261 prépare un retrait sur un autre support. A102 et A120 : vérifier que les pièces restent en place. A105 : la bleue change de ligne. A162 : déplacer le support vers la droite, puis préparer son allongement.

L1 **A1** (1) · L1 **A4–5** (4–5) · L1 **A11–13** (11–13) · L1 **A19** (19) · L2 **A43** (24) · L2 **A52** (33) · L2 **A58** (39) · L3 **A91** (33) · L4 **A92–98** (1–7) · L4 **A102** (11) · L4 **A105** (14) · L4 **A120** (29) · L4 **A124** (33) · L5 **A125** (1) · L5 **A157** (33) · L6 **A158–159** (1–2) · L6 **A161–162** (4–5) · L6 **A172** (15) · L6 **A213** (56) · L6 **A226** (69) · L7 **A249** (23) · L7 **A255** (29) · L7 **A261–262** (35–36) · L7 **A290** (64) · L7 **A306** (80) · L8 **A307** (1) · L8 **A311–313** (5–7) · L8 **A322** (16) · L8 **A327** (21) · L8 **A343** (37) · L8 **A348** (42).

[Revue](sk48-review-24cb2043.md) · [Rejeu 24cb2043](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48506315389) · session : `?game=SK48&runThrough=8`.

### SNAR

A8–11 relient le mouvement passé au retour immobile. A33–34 montrent le refus puis le détour. À A103–106, comparer le passage supérieur qui reste occupé et celui qui vient de s’ouvrir à droite après Space. À A114–115, la cible reste la même. Vérifier les passages écartés à A123, A140, A149, A158–159, puis l’arrivée A163.

L1 **A6–12** (6–12) · L1 **A16** (16) · L2 **A33–34** (17–18) · L5 **A103–106** (4–7) · L5 **A110–111** (11–12) · L5 **A114–115** (15–16) · L5 **A123** (24) · L6 **A139–140** (5–6) · L6 **A142** (8) · L6 **A144** (10) · L6 **A149** (15) · L6 **A158–159** (24–25) · L6 **A162–163** (28–29).

[Revue](snar-review-8216c070.md) · [Rejeu 8216c070](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48548855768) · [Contrôle Observed](common-candidates/snar/README.md) · `?game=SNAR&runThrough=6`.

### SS07

A5–7 : approche, contact puis retrait ; l’objet reste fixe. A41–50 : l’effet futur appartient à un autre acteur. A221/A347 : miroir et sujet réellement réfléchi. A367–368 : occupation puis libération. A416–417 : sélection maintenant, mouvement ensuite. A498 : appuis chargés avant libération ; un ancien témoin ne prouve pas leur présence actuelle.

L1 **A1** (1) · L1 **A5–7** (5–7) · L1 **A41** (41) · L1 **A43** (43) · L1 **A50** (50) · L2 **A55** (1) · L3 **A115** (2) · L4 **A162** (21) · L4 **A174** (33) · L5 **A221** (7) · L6 **A287** (4) · L6 **A293** (10) · L6 **A320** (37) · L7 **A347** (19) · L7 **A367–368** (39–40) · L7 **A392** (64) · L8 **A416–417** (1–2) · L8 **A498** (83) · L8 **A549** (134).

[Revue](ss07-review.md) · [Rejeu a7382ae9](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48487009279) · session : `?game=SS07&runThrough=8`.
