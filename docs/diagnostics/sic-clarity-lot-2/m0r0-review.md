# M0R0 — revue native du producteur partagé actif, source b209

## Résultat et périmètre

**6 niveaux / 210 actions vérifiés depuis L1**, source `b2094b937aa7d163b4b596fdf704271511840e4f`. Trace F exacte : `d52f4f1d457c15cef26f2e207f68d5aa33b6df93ca2d756f9a095580200dfa53`. Les préfixes de niveau sont identiques ; 19, 27, 57, 11, 49 et 47 actions. Zéro Why manquant, choix invalide, preuve future, étrangère ou non acquise. Le défaut de qualité n’est pas une panne de parcours.

Run [48477801292](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48477801292), artefact `16369423354`, SHA-256 `a292aae87e86704cdc8255d491e22c56a3752cb9b407c46fc4428a6c907d27bf`. Journal natif complet `M0R0/native.jsonl.audit.jsonl.gz`, SHA-256 `24c8a9189e2bef016599ab767887ffb684fc28c4b056bb50c9dec639ab18ac8b`.

Les **210 actions / 630 champs** ont été lus, au moyen de 82 groupes conservant les textes complets et des 210 valeurs parcourues ensuite dans l’ordre. Les 22 variantes natives de Why ont toutes été couvertes. Chaque alternative Observed est évaluée séparément : le viewer en sélectionne une seule, il ne concatène pas les deux phrases parfois identiques. Aucune pénalité n’est attribuée à un faux doublon d’affichage.

Les faits, cadres et preuves préalables ont été vérifiés directement dans les 210 lignes natives. Les cinq échantillons F A1, A5, A125, A164 et A210 ont exactement les mêmes certificats source, paquets avant, commandes, faits, Why et absence de Check que b209. Cette comparaison utilise le SHA du **paquet avant complet**, comme l’index F, et non le seul SHA de l’image. La revue historique limitée à A1/A125/A210 peut donc être réutilisée sans attribuer des textes futurs à F.

Le producteur actif `sic_verify_coupled_route` est partagé par M0R0, COLM, TR87, LS19, GMAP, TU93, AS66, SS04, SS01 et CN04. Il n’a pas été raccordé au candidat du lot. Le composeur isolé, ses exemples et son patch documentaire sont décrits dans [m0r0-candidate.md](m0r0-candidate.md) ; **ils sont entièrement exclus des verdicts et de la note ci-dessous**, y compris sur A3.

## Verdicts indépendants

| Champ actif | Blanc proposé | Orange, héritage conservé |
|---|---:|---:|
| Why | 0/210 | 210/210 |
| Check | 0/210 | 210/210 |
| Observed | 0/210 | 210/210 |

Les 210 Checks composés sont absents. La validité du choix et les bonnes références ne compensent pas cette absence. Les Why gardent souvent le but global et le nombre de commandes, mais perdent un lieu, une relation ou une explication utile de l’hérité. Les résultats composés réduisent les effets aux pixels, au verdict de garde, à un motif déplacé ou à la complétion officielle. Aucun registre commun n’est modifié.

## Lecture du parcours, du premier lien manquant au dernier

**L1, A1–19.** Les quatre essais doivent d’abord identifier les deux pièces de même apparence et dire ce que chacun apprend. A1 omet leurs positions ; A2–4 perdent aussi le rappel du dernier essai. A5 entreprend un détour sans réduire l’écart. Les faits prévoient le maintien d’un membre à A6 et la première diminution par rapport à l’écart initial après 12 commandes ; la phrase conserve seulement des nombres et appelle les pixels « cells ». Le rendez-vous pixel (30, 10) disparaît. A19 doit montrer la fusion des deux formes à cet endroit.

**L2, A20–46.** Les essais recommencent sur une nouvelle géométrie. Le parcours rejoint pixel (27, 47) après un long détour. Les phases où l’écart grandit, stagne ou diminue restent chiffrées mais ne nomment pas le futur arrêt qui rend le détour nécessaire. A44 augmente encore l’écart alors qu’il ne reste que trois gestes : le rendez-vous et les arrêts observés sont essentiels pour comprendre ce timing. A46 ne conserve plus la preuve physique de réunion dans Observed.

**L3, A47–103.** Trois obstacles sont déplacés vers des emplacements de stationnement avant que les pièces reprennent la route. A47 doit relier la sélection de l’obstacle pixel (31, 15), son stationnement pixel (15, 11) et le passage ultérieur sur sa case libérée. À A73, le terrain préparé est maintenant utilisé ; l’hérité nomme ce lien, le composé retombe sur « measured controls support the modeled meeting ». Les 34 raisons qui utilisaient une case précédemment dégagée perdent cette continuité.

**L4, A104–114.** L’obstacle sert maintenant d’arrêt physique. A105–108 le placent pixel (20, 35) afin de bloquer le membre à pixel (20, 30), pendant que l’autre peut avancer. La phrase générique de dégagement de passage ne décrit pas ce rôle. A111–112 doivent nommer l’obstacle et le membre retenu. Le dernier geste réunit les pièces pixel (30, 30).

**L5, A115–163.** Les essais mesurent les commandes, les pièces et les marques qui contrôlent les passages. A120 ouvre une relation comprenant deux bandes distinctes à droite ; A123 utilise effectivement l’une des ouvertures. A125 quitte la marque : la fermeture doit être dite, ainsi que la raison permettant de fermer maintenant sans emprisonner l’autre pièce. Les raisons de libération conservent une dépendance future utile, mais « retained suffix » reste opaque et ne remplace pas l’état physique des portes. Les autres ouvertures/libérations conduisent à la réunion ligne 2, colonne 8.

**L6, A164–210.** La préparation du stop et les relations de plaques se combinent. A181–184 attribuent l’immobilisation à une plaque alors que l’obstacle placé juste dessous bloque le membre. A181 ferme simultanément l’autre passage. A198 ouvre de nouveau une relation qui sera utilisée après dix commandes ; cet effet retenu dans `passageDependency` est masqué par la branche de texte consacrée au membre immobile. A199–205 déplacent le stop sous le rendez-vous final. À A210, il ne reste aucun franchissement futur : l’obstacle maintient un membre ligne 11, colonne 5 et l’autre le rejoint. La formule « keep the passage open » détourne du geste décisif.

## Hérité et composé sur les mêmes gestes

### A3 — L1, étape 3, Observed

**Hérité :** The piece at column 20, row 50 moved to column 15, row 50. The piece at column 40, row 50 moved to column 45, row 50.

**Composé actif b209 :** A pattern moved from pixel (40, 50) to pixel (15, 50). (alternatives exclusives)

La phrase associe le motif de la pièce droite à la destination de la pièce gauche. La paire d’images montre les deux mouvements locaux opposés : (20, 50) → (15, 50) et (40, 50) → (45, 50). Une ressemblance de motifs ne prouve pas le transfert annoncé. Les alternatives restent orange ; aucun texte du candidat isolé n’est crédité.

Preuve avant : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:3:frame:014b65adf2c6358f` ; SHA-256 des faits `b0c3798835a21fe7f0d85a6774345a219caa2d68a964f79de866b61d8d0b833c`.

### A5 — L1, étape 5, Why

**Hérité :** The spacing stays the same on this move. The projected route first brings the pieces closer than they are now after 12 moves, including this one. The route leads to column 30, row 10 in 15 moves from here.

**Composé actif b209 :** 20 cells equal 20 cells and the projected route can reduce the spacing after 12 commands and the selected route projects the meeting over 15 remaining commands.

Les faits retiennent `gapBefore=gapAfter=20`, `approachAfter=12` et un rendez-vous pixel (30, 10) dans la route. Le nombre 20 est une distance en pixels entre boîtes, pas une mesure de vingt cases. Le lieu du rendez-vous et le rôle du maintien futur sont nécessaires à la lecture du détour.

Preuve avant : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:5:frame:fe53d78df592f831` ; SHA-256 des faits `1202ebab310e303a1374b5086313e8dd5acb0f2684c3680a036a18fabaabd2db`.

### A47 — L3, étape 1, Why

**Hérité :** Selecting the obstacle at column 31, row 15 lets SIC test whether it can move independently. The plan parks the obstacle at column 15, row 11. A piece is projected to cross the tile currently occupied by the obstacle at column 31, row 15 in 51 more commands. The route projects the two pieces meeting at column 23, row 27 in 57 commands, including this one.

**Composé actif b209 :** The modeled route requires the movement of the obstacle so the selection can test the control of the obstacle and the selected route projects the meeting over 57 remaining commands.

La sélection inconnue reste bien présentée comme un test. Elle perd pourtant l’obstacle, sa destination de stationnement et le moment où sa case dégagée sera utilisée : le pourquoi de cette option reste à deviner.

Preuve avant : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:3:revision:47:frame:22bd386f3711ee58` ; SHA-256 des faits `132e2b8fede73a827d9cb16cc544392ff6b41d048691076b875a008e074a4c19`.

### A125 — L5, étape 11, Why

**Hérité :** This move takes a piece off the mark at column 4, row 13. The matching passage is predicted to close. The model projects a meeting at column 8, row 2 in 39 commands, including this one.

**Composé actif b209 :** The projected meeting at row 2, column 8 requires the departure of the held piece at row 13, column 4 and the retained suffix does not use the passage before the next opening and the held piece may release the plate at row 13, column 4 to reach the projected meeting at row 2, column 8 and the selected route projects the meeting over 39 remaining commands.

La dépendance réellement consommée est conservée : ne pas utiliser le passage avant sa réouverture. Le nouveau texte perd en revanche la fermeture attendue et l’étendue de la relation. Les faits de la relation 0 et les images montrent deux bandes liées, aux lignes 6 et 10, colonne 11. Why et Check restent orange.

Preuve avant : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:125:frame:e15b3a0d31c9554e` ; SHA-256 des faits `61ac93be3cad9ff3e2900b0a939be599928401787b3c865f34648507edb64f18`.

### A181 — L6, étape 18, Why

**Hérité :** The obstacle at column 5, row 5 holds the piece at column 5, row 4 while the other advances. The plan projects a meeting at column 5, row 11 in 30 commands, including this one.

**Composé actif b209 :** The plate may hold the piece to keep the passage open while the other piece can change the spacing and the selected route projects the meeting over 30 remaining commands.

Les faits `held=0`, `holder=49` et le premier pas de route avec `heldMember=0`, `pose.cell=64` distinguent la pièce sur la plaque de l’obstacle une case dessous. L’image confirme l’arrêt par l’obstacle et la fermeture de l’autre passage : l’occupation d’une plaque ne cause pas une immobilisation.

Preuve avant : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:181:frame:26b4509c15d87ad0` ; SHA-256 des faits `6cba7f6dfbb093ab368cd66d2c4143e349a13c5ac7a0ab9e362572f48186666f`.

### A198 — L6, étape 35, Why

**Hérité :** The obstacle at column 6, row 7 holds the piece at column 5, row 7 while the other advances. The plan projects a meeting at column 5, row 11 in 13 commands, including this one.

**Composé actif b209 :** The model may hold the piece while the other piece can change the spacing and the selected route projects the meeting over 13 remaining commands.

Le fait `passageDependency` est `crossing`, avec la marque ligne 11, colonne 5, le passage ligne 8, colonne 5 et un usage après 10 commandes. La raison générique de maintien masque cette ouverture au moment où elle prépare le retour de l’autre membre. Test commun : les branches « held » et « passage changed » doivent pouvoir toutes deux contribuer, sans refaire le choix.

Preuve avant : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:198:frame:6d657ba2ef5c06bd` ; SHA-256 des faits `366a1298bfabfb944cf2c19d5d8d2f411d551635c4d9fdc3d1e1bf0f055eb8a7`.

### A210 — L6, étape 47, Observed

**Hérité :** The moving piece’s starting tile at column 5, row 10 shows floor again. One piece shape is visible at the projected meeting tile at column 5, row 11. The obstacle stays at column 5, row 12. The return supports the planned meeting at that tile. The game recorded another completed level.

**Composé actif b209 :** SIC completed level 6. (alternatives exclusives)

La planche complète confirme le départ rendu au sol, une seule forme au rendez-vous et l’obstacle inchangé juste en dessous. L’alternative de complétion officielle seule perd ces trois faits utiles. Le Check composé est absent ; le candidat isolé ne change pas ce constat natif.

Preuve avant : `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:210:frame:5713826b07e905c3` ; SHA-256 des faits `611c8b8808a2f1412f267a37bea5d7679fca68c51af1379907f6d9b0089b57dc`.

## Défauts persistants et rapprochement commun

Les comptes se recoupent : un champ peut garder plusieurs défauts.

| Cas | Actions concernées | Test proposé |
|---|---:|---|
| Rendez-vous sans lieu | 189 | Deux routes avec le même premier geste et des rendez-vous différents doivent garder leurs destinations retenues. |
| Écart pixel appelé « cells » | 28 | Deux boîtes séparées de 20 pixels, de taille 5, ne produisent aucune conversion en cases sans grille mesurée. |
| Cause du maintien attribuée à la plaque | 25 | Une pièce occupe une plaque et bute contre un obstacle distinct : décrire séparément collision et ouverture de passage. |
| Position/rôle du déplacement d’obstacle perdu | 43 | Conserver cible et futur usage ; 21 de ces gestes préparent un stop, pas seulement du terrain libre. |
| Ancien dégagement perdu dans le Why | 34 | Citer le retour qui a libéré la case, puis son usage prévu ; ne pas reconstituer une preuve après le geste. |
| Libération sans fermeture explicite | 5 | Retenir toutes les bandes de la relation et la dépendance avant réouverture/réunion. |
| Changement simultané masqué | A181, A198 | Un membre immobile n’exclut pas une autre porte ouverte ou fermée sur le même geste. |
| Résultat réduit à un motif | 27 | Deux formes identiques exigent une correspondance contrainte par les déplacements appris ; conserver l’ambiguïté en cas d’égalité. |
| Check composé absent | 210 | Donner les deux positions attendues, sélection ou obstacle immobile et passages affectés. |

Les 27 résultats de motif ne sont pas tous déclarés physiquement faux : la revue constate que ce motif seul ne suffit pas à établir l’effet de la paire. A3 est le contre-exemple visuel explicite d’identité. Une alternative de verdict de garde correcte peut également rester orange lorsqu’elle est moins précise que le retour hérité.

Le candidat isolé déjà livré traite les lieux et plusieurs dépendances, mais son existence ne vaut ni intégration ni admission. Le rapprochement devra également examiner A181/A198, les preuves Observed et les autres consommateurs de la famille. Aucun aiguillage par code de jeu ne doit contourner ce périmètre partagé.

## Inspection visuelle réellement réalisée

Douze paires ont été examinées : A3, A5, A19, A47, A73, A105, A111, A120, A125, A163, A181 et A210. A19 et A163 utilisent la première image de l’animation gagnante ; les dix autres paires utilisent le plateau retourné. Les trois planches conservent les cadres complets. Cette revue ne prétend pas avoir regardé toutes les images de toutes les animations.

![M0R0 A3 A5 A19 A47, cadres avant et retour](m0r0-contact-1.png)

![M0R0 A73 A105 A111 A120, cadres avant et retour](m0r0-contact-2.png)

![M0R0 A125 A163 A181 A210, cadres avant et retour](m0r0-contact-3.png)

## Note limitée au périmètre actif relu

| Axe | Note / 5 | Justification |
|---|---:|---|
| Clarté | 2,0 | But global et longueurs présents, mais sujets et lieux souvent perdus ; plusieurs clauses restent abstraites. |
| Fidélité | 2,0 | Choix et références exacts, mais unités erronées et confusion entre plaque occupée et stop ; le motif ne garantit pas l’identité. |
| Continuité | 1,5 | Tous les Checks manquent ; les déblaiements, futurs arrêts et retours physiques perdent leurs liens. |
| Preuves | 2,5 | 210 sources et références vérifiées, cinq ancrages F identiques et douze paires inspectées ; phrases et crops guident encore mal vers la bonne relation. |
| Couverture décisive | 0,0 | 0/33 triplets : aucun Check composé. 30 moments mécaniques et 3 ajouts distincts issus de 10 annotations. |

**1,6/5 provisoire** = (2,0 + 2,0 + 1,5 + 2,5 + 0,0) / 5, uniquement **M0R0 A1–210, source b209 active**. La note historique F 1,8/5 portait sur A1/A125/A210 ; elle reste inchangée sur ce périmètre. La différence est une extension de lecture, pas une régression attribuée au lot. Le candidat isolé est exclu de tous les axes.

## Reprise et actions Playground

Le fichier [m0r0-actions-review.json.gz](m0r0-actions-review.json.gz) conserve les textes complets, les 630 décisions de champ, les alternatives exclusives, les raisons action par action, les 82 groupes, les valeurs ordonnées, les faits, leurs empreintes et les observations visuelles. Les journaux complets restent dans l’artefact du run.

À ouvrir en mode SIC depuis L1 :

| Action | Niveau / étape | Commande exacte | Pourquoi l’ouvrir |
|---|---|---|---|
| A3 | L1 / 3 | Left | Association incorrectement interprétable entre formes identiques |
| A5 | L1 / 5 | Up | Détour sans réduction immédiate de l’écart |
| A19 | L1 / 19 | Right | Réunion dans la bonne image gagnante |
| A47 | L3 / 1 | Click x32 y16 | Sélection et stationnement du premier obstacle |
| A73 | L3 / 27 | Up | Utilisation du terrain dégagé |
| A105 | L4 / 2 | Click x31 y31 | Préparer un stop pour un seul membre |
| A111 | L4 / 8 | Down | Collision physique et mouvement de l’autre pièce |
| A120 | L5 / 6 | Left | Ouverture de deux bandes liées |
| A125 | L5 / 11 | Left | Fermeture maintenant et réouverture plus tard |
| A181 | L6 / 18 | Down | Obstacle qui retient et autre passage qui se ferme |
| A198 | L6 / 35 | Right | Nouvelle ouverture masquée par la branche de maintien |
| A210 | L6 / 47 | Down | Réunion finale, case libérée et obstacle fixe |

Prochaine action exacte : sauvegarder cette revue sur `codex/sic-clarity-lot-2`, conserver l’actif partagé et les champs orange, puis relire RECR sur le reçu natif de la série 5 publiée à `34d8d42b9bde2754275a3bee7fe292e4da349b3f`. Le rapprochement commun évaluera séparément l’activation du candidat M0R0 et ses cas supplémentaires. Aucun nouveau rejeu M0R0 n’est demandé pour qualifier b209 déjà vérifié.
