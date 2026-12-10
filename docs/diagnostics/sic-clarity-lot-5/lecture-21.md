# Lot 5 · bilan après la fusion de main

Le lot a remplacé **258 des 7 504 phrases préécrites** du départ, soit 3,44 %. Les renouvellements de signatures sont exclus du gain net.

Les trois nombres par cellule suivent **Why / Check / Observed**. Une phrase produite peut rester en attente. La colonne des admissibles ne concerne que les actions relues pendant cette campagne. Elle inclut les formulations déjà qualifiées et conservées. Le registre des décisions de la campagne distingue les nouvelles qualifications et les renouvellements. Les blancs et les orange portent sur le jeu entier, mesurés sur toutes les pages du panneau.

## Sources et vérifications

**4 421 blancs, 7 246 orange, aucun absent** sur 11 667 champs. La campagne remplace 258 phrases préécrites, soit 63 Why, 66 Check et 129 Observed. Le blanc passe de 35,68 % à 37,89 %. Le registre confirme aussi 45 reconductions dans le lot et 23 Check de SS07. Les notes portent sur 226 décisions de 61 niveaux. Sur ces 678 champs, 580 sont blancs. Les autres gestes restent à relire dans leur contexte.

**Synchronisation** — La branche `codex/sic-clarity-lot-5` contient `1e48ce6c03513fe87ef14be3f751fe5031a7fd01` (PR 320) sans retard. La fusion `7baa1590` puis la restauration `79486372` conservent les travaux des deux parents. Le registre qualifié et le panneau sont vérifiés sur `d368b727`. Le générateur commun a été contrôlé sur `da9e5805`. Les commits suivants ne portent que sur les documents. Aucune fusion du lot vers main. Aucune publication du site. La version v382 citée au départ ne représente pas cette branche.

**Vérifications** — Les [parcours natifs](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) reprennent depuis L1 sur `79486372`, un worker par groupe. Les 21 jeux couvrent 134 niveaux et 3 889 actions. Les 11 témoins ajoutent 79 niveaux et 3 628 gestes. Les reçus concordent avec F pour les actions, les effets et les préfixes, dans les budgets. La comparaison publique supplémentaire avec les archives de départ porte sur les 21 jeux et les sept témoins communs à ces archives. Le [contrôle final du panneau](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48648455906) réutilise ces mêmes reçus après la mise à jour de deux signatures, avec 758 tests, le typage et la continuité des 175 entrées archivées. Les [147 tests ciblés](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959206) et le rejeu de GLOB, CATR, REGN et DC22 passent également.

**Échec initial du contrôle de couleur** — Le premier rendu de SS01 A37 avait deux signatures invalidées. Le fait `gesture` figure désormais dans le choix de contrôle de la position indiquée. Retirer ce seul fait pour la comparaison restitue exactement les trois empreintes précédentes. L’activation utilise le choix complet. Le Why reste orange. Les Check et Observed retrouvent le blanc. Les 33 champs des onze témoins de SS01 et SS05 respectent la PR 320. Les deux signatures renouvelées sont hors lot et hors gain net.

**Comparaison avant et après** — La [régénération du registre](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48648829205) contrôle les 326 décisions et les 31 champs blancs de la PR 320. Les 29 parcours comparables conservent leurs couleurs. Les phrases affichées n’ont pas changé pendant la synchronisation. Chromium a vérifié les textes et les styles des 11 667 champs du lot, les 672 images de l’échantillon pixel par pixel et 226 liens effectivement suivis. Le contrôle ouvre le panneau de production en chargeant les reçus conservés. Il ne constitue pas une publication du site ni une campagne neuve des 109 jeux.

**Prochaine action** — SS08 L6 A336. Comparer l’image 3 et le retour complet à la prévision des deux supports. Identifier le premier choix qui la révise. Puis LS20 A295 et A347, RSWP A62, A64, A66 et A109. [Comparaison des textes](reader-field-review.json) · [Décisions signées](reader-admissions.json) · [Contrôle de fusion](synchronisation-finale.json).

Les quinze groupes de la source fusionnée totalisent environ 3115 s de rejeu natif. Le pic mesuré atteint 10 groupes en même temps. Du premier démarrage de groupe au dernier contrôle natif, 843 s se sont écoulées. Jusqu’au dernier contrôle, comparaison de données comprise, le temps mural est de 1239 s. Le début d’un rejeu suit le dernier message de préparation Python et sa fin précède le début de l’étape suivante. La file initiale et les essais sur les arbres antérieurs sont exclus. Le registre des durées conserve les fenêtres de mesure.

## Revue humaine et rendu intégral

| Jeu | Note initiale → extrait actuel / 5 | Revue initiale | Niv. / actions relus | Niv. / actions joués | Produits | Admis sur extrait | Activés dans la campagne | Blancs mesurés | Orange | Absents | % blanc | Gain net | % orange remplacé | Source native |
|---|---|---|---:|---:|---|---|---|---|---:|---:|---:|---:|---:|---|
| RSWP | 1,5 → 3,7 | extrait F | 1 / 10 | 6 / 110 | 110/80/110 | 10/9/6 | 10/9/6 | 10/9/6 = 25 | 305 | 0 | 7,58 % | 25 | 7,58 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| REWI | 2,0 → 3,6 | extrait F | 2 / 8 | 6 / 31 | 31/31/31 | 2/2/8 | 2/2/8 | 2/2/8 = 12 | 81 | 0 | 12,90 % | 12 | 12,90 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| LS20 | 2,2 → 3,9 | extrait F | 2 / 7 | 7 / 393 | 393/57/393 | 6/7/6 | 6/7/6 | 6/7/6 = 19 | 1160 | 0 | 1,61 % | 19 | 1,61 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| SS06 | 2,2 → 4,0 | extrait F | 2 / 4 | 8 / 405 | 405/208/405 | 4/4/4 | 4/4/4 | 4/4/4 = 12 | 1203 | 0 | 0,99 % | 12 | 0,99 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| SS09 | 2,4 → 3,9 | extrait F | 1 / 3 | 8 / 739 | 739/305/739 | 3/3/3 | 3/3/3 | 3/3/3 = 9 | 2208 | 0 | 0,41 % | 9 | 0,41 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| SS08 | 2,7 → 3,5 | extrait F | 1 / 3 | 8 / 463 | 463/248/463 | 3/3/2 | 3/3/2 | 3/3/2 = 8 | 1381 | 0 | 0,58 % | 8 | 0,58 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| GMAP | 2,9 → 3,2 | intégrale | 1 / 4 | 6 / 69 | 69/69/69 | 0/0/3 | 0/0/3 | 60/60/63 = 183 | 24 | 0 | 88,41 % | 3 | 11,11 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| TRIA | 3,0 → 3,2 | intégrale | 1 / 4 | 6 / 119 | 119/118/119 | 0/1/1 | 0/1/1 | 104/105/105 = 314 | 43 | 0 | 87,96 % | 2 | 4,44 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| ONDE | 3,4 → 3,9 | intégrale | 6 / 22 | 6 / 44 | 44/44/44 | 18/18/22 | 17/7/18 | 32/32/34 = 98 | 34 | 0 | 74,24 % | 5 | 12,82 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| DICO | 3,5 → 3,8 | extrait F | 3 / 8 | 6 / 71 | 71/71/71 | 3/3/7 | 3/3/7 | 3/3/7 = 13 | 200 | 0 | 6,10 % | 13 | 6,10 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| CASC | 3,7 → 3,7 | intégrale | 2 / 4 | 6 / 95 | 95/93/95 | 2/2/1 | 0/0/0 | 93/93/92 = 278 | 7 | 0 | 97,54 % | 0 | 0,00 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| GRAV | 3,7 → 3,7 | intégrale | 3 / 4 | 6 / 80 | 80/71/80 | 1/1/0 | 0/0/0 | 58/58/38 = 154 | 86 | 0 | 64,17 % | 0 | 0,00 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| KATA | 3,8 → 3,8 | intégrale | 5 / 6 | 6 / 144 | 144/144/144 | 6/6/2 | 0/0/0 | 144/144/52 = 340 | 92 | 0 | 78,70 % | 0 | 0,00 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| TRCP | 3,8 → 4,1 | intégrale | 6 / 77 | 6 / 240 | 240/240/240 | 74/77/77 | 14/5/56 | 237/240/240 = 717 | 3 | 0 | 99,58 % | 75 | 96,15 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| MOTO | 3,9 → 3,9 | intégrale | 3 / 4 | 6 / 57 | 57/57/57 | 4/4/4 | 0/0/0 | 57/57/57 = 171 | 0 | 0 | 100,00 % | 0 | — | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| GLOB | 3,9 → 4,2 | intégrale | 2 / 18 | 6 / 79 | 79/79/79 | 18/17/15 | 14/13/13 | 67/66/64 = 197 | 40 | 0 | 83,12 % | 40 | 50,00 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| VC33 | 3,9 → 4,0 | intégrale | 5 / 7 | 7 / 192 | 192/192/192 | 7/7/7 | 0/0/5 | 192/192/48 = 432 | 144 | 0 | 75,00 % | 5 | 3,36 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| TEQU | 4,0 → 4,2 | intégrale | 5 / 9 | 6 / 106 | 106/106/106 | 9/9/9 | 4/4/4 | 106/106/106 = 318 | 0 | 0 | 100,00 % | 12 | 100,00 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| TR87 | 4,0 → 4,1 | intégrale | 3 / 12 | 6 / 199 | 199/199/199 | 8/12/4 | 8/12/4 | 195/199/96 = 490 | 107 | 0 | 82,08 % | 16 | 13,01 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| VALV | 4,1 → 4,1 | intégrale | 3 / 4 | 6 / 57 | 57/57/57 | 4/4/4 | 0/0/0 | 57/57/57 = 171 | 0 | 0 | 100,00 % | 0 | — | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| VOIS | 4,1 → 4,1 | intégrale | 4 / 8 | 6 / 196 | 196/196/196 | 8/8/8 | 0/0/2 | 196/196/68 = 460 | 128 | 0 | 78,23 % | 2 | 1,54 % | [79486372](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48645959230) |
| **Lot** | — | 14 intégrales, 7 extraits F | 61 / 226 | 134 / 3 889 | 3889/2665/3889 | 190/197/193 | 88/73/142 | 1629/1636/1156 = 4421 | 7246 | 0 | 37,89 % | 258 | 3,44 % | [d368b727](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48648455906) |

Chaque note actuelle est une appréciation éditoriale de l’extrait, sur cinq. La précision du choix, la place du geste dans le plan, le repérage visuel et le moment où la preuve est disponible comptent davantage que la couleur. Les deux colonnes de notes portent sur des périmètres différents. La note initiale de TR87 est 4,0 dans le registre de référence, 4,1 dans la consigne. Le tableau conserve le registre et indique 4,1 pour la lecture actuelle.

Le [registre chiffré](lecture-21.json) fournit la répartition par niveau et par champ. Le [comparatif éditorial](reader-field-review.json) associe aux gestes relus le texte hérité, la composition précédente, la nouvelle, le verdict, la couleur et le texte effectivement rendu. Les [décisions signées](reader-admissions.json) conservent leurs sources éditoriales. La colonne de droite identifie le rejeu sur la fusion. Les archives du [contrôle final](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48648455906) contiennent les comparaisons intégrales, les références citées, les vérifications du panneau et les dates de publication.

## Décisions, réserves et prochaine action

### RSWP · 3,7/5

Niveaux 6 · A61, A62, A63, A64, A65, A66, A67, A68, A109, A110 · source initiale `4f9d2632`.

A61–66 préparent le tour, A67 donne les trois opérations et distingue les motifs des récepteurs. A68 prépare déjà le prochain transfert. A109 règle le panneau 3. A110 sépare la disponibilité avant Space, les salles vides à l’image 2, les clignotements aux images 18 et 20 et l’arrêt aux images 21–28.

A67 Check accumule les conjonctions. A62, A64, A66 et A109 Observed perdent le lien entre le réglage et son emploi.

**À reprendre** — A62, A64, A66, A109, rappeler l’opération préparée sans la déclarer exécutée.

### REWI · 3,6/5

Niveaux 1, 6 · A1, A2, A3, A27, A28, A29, A30, A31 · source initiale `4f9d2632`.

A1–3 et A27–31 montrent la vue mobile et le témoin fixe. A30 trouve une seule fenêtre parmi 1 749. A31 place le coin à (8, 6), le clic à (12, 10) et constate le passage de cinq à six niveaux terminés.

Le Why de navigation et le Check de recherche restent en orange quand ils perdent le départage et l’hypothèse d’un déplacement sans effet. A31 cite bien A27 et A30 dans la preuve du choix.

**À reprendre** — A27–30, expliquer le départage des directions en conservant les quatre vues antérieures.

### LS20 · 3,9/5

Niveaux 1, 7 · A8, A295, A345, A346, A347, A392, A393 · source initiale `4f9d2632`.

A8 distingue la pièce du motif qui tourne. A295 permet de repérer la sortie rouge. A345 établit la couleur. A346 conditionne les deux contacts à la répétition de la rotation, situe la recharge et sépare les vingt gestes prévus du premier pas. A392 prépare l’arrivée. A393 mesure la position et les huit unités restantes.

A295 Observed emploie l’entrée du transfert comme origine du mouvement et perd le lien réutilisable. A347 Why peut faire croire à un rapprochement géométrique immédiat.

**À reprendre** — A295 Observed et A347 Why, distinguer l’entrée, l’origine et l’étape d’itinéraire.

### SS06 · 4,0/5

Niveaux 3, 8 · A103, A104, A105, A405 · source initiale `4f9d2632`.

A103 prépare la projection. A104 déplace la marque sans déplacer les pièces. A105 montre la pièce orange à sa destination à l’image 3 et la rouge fixe. A405 part de la colonne 13 et atteint la colonne 14, ligne 16, avant la clôture du niveau 8.

Le déplacement du réflecteur dans Check n’a pas de constat distinct à A103. Le résultat limite sa portée aux deux pièces.

**À reprendre** — A103, vérifier aussi le réflecteur et sa date de preuve.

### SS09 · 3,9/5

Niveaux 6 · A448, A449, A450 · source initiale `4f9d2632`.

A448 sépare partenaire mobile et appui. A449 décrit la marque et le pixel (48, 9) sans annoncer le départ. A450 donne l’arrivée de la pièce orange à l’image 3. Le contrôle interroge le maintien du passage.

Le changement de position ne prouve pas à lui seul que le support a disparu. La mesure immédiate provient de l’image 3, l’inscription dans la trace a lieu à A465.

**À reprendre** — A450, établir la première preuve du changement de support.

### SS08 · 3,5/5

Niveaux 6 · A334, A335, A336 · source initiale `4f9d2632`.

A334 maintient l’appui. A335 prépare Up par la sélection de la pièce violette. A336 teste séparément le déplacement et les deux supports.

A336 Observed se limite à 24 pixels. Le contrôle natif ne confirme pas la prédiction. Aucune conclusion favorable sur les deux supports.

**À reprendre** — A336, nommer le fait contredit et le premier geste de révision.

### GMAP · 3,2/5

Niveaux 3 · A13, A14, A15, A16 · source initiale `db100123`.

A13–15 situent les deux pièces restées en place à (32, 22) et (38, 34). L’immobilité concerne uniquement ces témoins.

A16 ne résout pas la correspondance. Les Why perdent les essais déjà faits et les Check répètent les positions.

**À reprendre** — A16, montrer les correspondances encore possibles.

### TRIA · 3,2/5

Niveaux 1 · A1, A13, A14, A15 · source initiale `72ce3f1f`.

A1 vérifie la couleur à (28, 20) et distingue les deux couleurs observées du remplissage noir prévu. Le reste du motif est stable.

A13–15, le nombre de pixels modifiés ne suffit pas à décrire le remplissage. Aucun Check composé en A14.

**À reprendre** — A13–15, contrôler l’intérieur, l’extérieur et la disponibilité du résultat.

### ONDE · 3,9/5

Niveaux 1, 2, 3, 4, 5, 6 · A1, A2, A8, A9, A18, A24, A25, A26, A27, A28, A29, A30, A31, A33, A34, A35, A39, A40, A41, A42, A43, A44 · source initiale `72ce3f1f`.

A1 et A2 situent les décalages opposés d’une colonne. A8–9 montrent les deux jauges de part et d’autre de la cible. Pour les 37 champs déjà qualifiés d’A24 à A44, la comparaison avec le texte relu à 72ce3f1f n’a trouvé que le remplacement des fractions impossibles par la mesure et sa cible. A43 conserve la condition sur l’effet du bouton de gauche.

L’écart de hauteur ne détermine pas à lui seul la prochaine commande. Le Why d’essai doit aussi expliquer le choix du motif et du sens.

**À reprendre** — A8–9, relier les deux déplacements aux cibles sans déduire le choix d’une mesure ultérieure.

### DICO · 3,8/5

Niveaux 1, 5, 6 · A1, A2, A3, A4, A28, A29, A30, A71 · source initiale `4f9d2632`.

Les témoins A1–4 et A28–30 distinguent le groupe visible, la zone de réponse initiale et le nombre de candidats gardés. A29 conserve les 64 hypothèses malgré le changement de groupe. A71 explicite le test.

A71 Why perd l’ordre ligne-colonne. Son Observed rend moins bien l’effet de la soumission. Les premières commandes sont encore longues.

**À reprendre** — A71, relier le départage à la propagation et au verdict.

### CASC · 3,7/5

Niveaux 1, 5 · A2, A3, A67, A68 · source initiale `2d56bdb4`.

A3 garde le curseur sur la garde et laisse son effet ouvert. La provenance du résultat est décisive pour les commandes d’un préfixe.

A2, A67 et A68, le motif déplacé ne nomme pas le curseur. A67–68 n’ont ni nouveau Check ni recadrage convaincant.

**À reprendre** — A67–68, retrouver la première publication de l’effet.

### GRAV · 3,7/5

Niveaux 1, 2, 5 · A1, A3, A21, A66 · source initiale `599f4c67`.

Les essais A1, A3 et A21 permettent de vérifier quand les commandes de direction deviennent pertinentes. A66 fournit le contrôle final.

Le déplacement générique perd la forme rouge et les deux contacts antérieurs. A21 reste sans Check composé.

**À reprendre** — A1–3 et A21, conserver les essais infructueux et l’incertitude sur le mouvement.

### KATA · 3,8/5

Niveaux 1, 3, 4, 5, 6 · A1, A6, A22, A50, A102, A143 · source initiale `2d56bdb4`.

A1 et A102 conservent la distinction entre sélection et rotation. Le test impose les deux observations pour réutiliser un effet.

En A6, A22, A50 et A143, un constat disponible plus tard ne justifie pas une description détaillée au retour immédiat.

**À reprendre** — A6, dater la première observation appariée puis vérifier A22, A50 et A143.

### TRCP · 4,1/5

Niveaux 1, 2, 3, 4, 5, 6 · A1, A2, A3, A4, A5, A6, A7, A8, A9, A10, A11, A12, A13, A14, A15, A16, A17, A18, A19, A20, A21, A22, A23, A24, A25, A26, A27, A28, A29, A30, A31, A32, A33, A34, A35, A36, A37, A38, A39, A40, A41, A42, A43, A44, A45, A46, A47, A48, A49, A50, A51, A52, A53, A54, A65, A72, A76, A77, A101, A102, A120, A121, A123, A126, A131, A138, A143, A145, A148, A150, A163, A169, A206, A211, A216, A220, A224 · source initiale `8c289c99`.

A1–54 couvrent les deux premiers niveaux. Pour les 48 ouvertures intermédiaires, la case suivante est repérée au centre et le nombre restant concorde avec le trajet. A6, A18, A24, A32, A43 et A54 terminent une connexion. La couleur mesurée et les sorties déjà remplies restent distinctes. Les mélanges d’A72 et A131 différencient désormais bleu clair, vert clair et cyan.

Les Why d’A145, A148 et A216 restent longs et répètent plusieurs fois la destination des deux sorties. Il reste aussi à raccourcir la comparaison de couleur dominante.

**À reprendre** — A145, A148 et A216, alléger le trajet à deux sorties en conservant la recette lorsqu’elle est connue.

### MOTO · 3,9/5

Niveaux 1, 2, 3 · A3, A7, A9, A14 · source initiale `b60b274e`.

A3, A7, A9 et A14 distinguent la pose de la prochaine sélection. Les 171 champs du jeu sont contrôlés dans le panneau.

La couverture complète en blanc ne constitue pas une note de 5 sur 5.

**À reprendre** — Recontrôler la distinction pose et sélection à toute modification du lecteur commun.

### GLOB · 4,2/5

Niveaux 5, 6 · A13, A14, A19, A31, A32, A37, A38, A39, A59, A60, A61, A69, A70, A72, A73, A74, A75, A79 · source initiale `05dd2061`.

A13 relie le trait vert à la sélection sans conclure sur une sélection invisible. A19, A37, A39 et A61 comparent la taille et précisent les cinq ou six couleurs. A59 rétablit la disposition. A60 et A61 distinguent le clic du test antérieur de Space. A69 puis A70 séparent le rétablissement des essais immobiles. Aux deux victoires, l’image et les deux déplacements sont nommés sans attribuer la cause du gain.

A13 Observed perd l’intérêt du test de mouvement. A69 Check décrit moins clairement un changement fugitif. A72 et A73 Observed répètent l’immobilité.

**À reprendre** — A13 puis A72–73, conserver le test suivant et alléger les retours immobiles.

### VC33 · 4,0/5

Niveaux 1, 3, 4, 5, 7 · A1, A26, A27, A55, A92, A155, A190 · source initiale `8c8add9f`.

A26–27, A55, A92 et A190 nomment le transfert avant la clôture du niveau. Les contrôles A1 et A155 gardent leur portée antérieure.

Seuls les cinq retours localisés disposent ici d’une nouvelle admission. La publication tardive ne suffit pas pour les autres.

**À reprendre** — A155, relire le transfert autour de l’image 37 sans anticiper la finalisation.

### TEQU · 4,2/5

Niveaux 1, 2, 3, 4, 6 · A1, A23, A27, A28, A40, A50, A51, A66, A106 · source initiale `8c289c99`.

A27–28 et A50–51 réutilisent la mesure antérieure. A28 montre une arrivée en x=60 au lieu de la position visée en x=44. A51 distingue la pièce restée en place.

Une indication de destination ne vaut pas constat. Conserver le contrôle négatif d’A28.

**À reprendre** — A28 et A51, maintenir le témoin de prédiction démentie et la pièce fixe.

### TR87 · 4,1/5

Niveaux 1, 2, 6 · A1, A2, A3, A4, A27, A28, A29, A30, A161, A163, A165, A166 · source initiale `8c289c99`.

A1–4, A161, A163, A165 et A166 conservent les Why vérifiés et localisent les deux pièces à mesurer. A27–30 interrogent puis constatent l’immobilité du couple, sans l’étendre à tout le plateau.

A27–30 Why n’explique pas suffisamment la succession des essais immobiles. Les autres résultats génériques restent réservés.

**À reprendre** — A27–30, relier la nouvelle direction à l’échec de la précédente.

### VALV · 4,1/5

Niveaux 1, 3, 6 · A4, A25, A26, A48 · source initiale `a59347e0`.

A4, A25–26 et A48 gardent la séparation entre la réception et la baisse de stock, avec les images 6 et 7.

Aucun gain éditorial établi sur ces témoins déjà qualifiés.

**À reprendre** — Conserver A25–26 comme contrôle de chronologie.

### VOIS · 4,1/5

Niveaux 1, 2, 5, 6 · A1, A27, A91, A180, A181, A182, A185, A196 · source initiale `a59347e0`.

A181 et A185 situent la nouvelle sélection, gardent neuf pièces fixes et présentent Right ou Up comme un essai possible.

Les inscriptions dans la trace du préfixe arrivent à A182 puis à A196. Seules les mesures immédiatement disponibles justifient les deux résultats.

**À reprendre** — A180–182, vérifier le premier déplacement après la sélection.

## Témoins extérieurs

| Jeu | Niveaux / gestes | Blancs avant | Blancs vérifiés | Écarts de rendu |
|---|---:|---|---|---:|
| UPST | 6 / 72 | 50/59/15 | 50/59/15 | 0 |
| CATR | 6 / 121 | 38/101/36 | 38/101/36 | 0 |
| REGN | 6 / 132 | 1/0/0 | 1/0/0 | 0 |
| DC22 | 6 / 630 | 1/0/0 | 1/0/0 | 0 |
| SS01 | 8 / 444 | hors mesure initiale | 6/8/8 | 0 |
| SS05 | 8 / 393 | hors mesure initiale | 3/3/3 | 0 |
| WA30 | 9 / 613 | 517/592/0 | 517/592/0 | 0 |
| LS19 | 8 / 332 | 0/0/0 | 0/0/0 | 0 |
| LP85 | 8 / 189 | hors mesure initiale | 20/23/0 | 0 |
| SC25 | 6 / 153 | hors mesure initiale | 151/151/0 | 0 |
| SS07 | 8 / 549 | 2/340/0 | 2/340/0 | 0 |

LP85, SC25, SS01 et SS05 sont comparés à F. Ils ne figurent pas dans la double captation publique de départ. Les 23 Check de SS07 reconduits à prédiction identique sont hors total du lot.

## Lire les enchaînements

Les coordonnées en pixels commencent à zéro. Les lignes et colonnes d’une case sont numérotées à partir de un. Les numéros d’images commencent à un dans le texte du panneau. Les extraits anglais ci-dessous sont tirés du rendu vérifié. Les phrases complètes figurent dans [le comparatif des champs](reader-field-review.json).

### Essais et retours sur une disposition connue

Sur GLOB A13, le trait vert reste à (3, 62). Cela laisse ouverte une sélection invisible. Le Why et le Check situent les deux pièces et l’emplacement attendu du trait. Le repli d’Observed garde la possibilité d’un essai de mouvement. A14 et A32 ont chacun une image de retour vérifiée. A19 compare 34 formes de cinq couleurs. A37, A39 et A61 en comparent autant en six couleurs. La ressemblance retenue porte sur la taille.

A60 et A61 citent A59, qui vient de rétablir la disposition par un clic, et A32, où Space l’avait laissée intacte. A69 rétablit cette même disposition par Space. La comparaison d’A70 cite directement A69 et A32. La formulation antérieure commençait par « Space and 4 earlier clicks left this settled board unchanged ». Le lecteur voit désormais « Space restored the earlier layout. Space left this layout unchanged on an earlier visit. » A72 et A73 donnent les tailles en concurrence et demandent si le changement touche la forme cliquée ou une région éloignée. Les deux retours restent en orange, car leur version composée répète l’absence de changement. A74–75 ont six champs vérifiés.

A31 montre à l’image 32 la forme magenta de (29, 18) à (32, 3) et la blanche de (3, 41) à (3, 53). A79 montre à l’image 56 la magenta de (23, 6) à (29, 18) et la blanche de (3, 41) à (53, 53). Les deux images sont choisies avant la transition de niveau. « The winning condition remains unknown. »

### Préparer le tour et reconnaître une fenêtre

Sur RSWP, A61–66 préparent les commandes. A67 distingue la transformation du violet en orange dans la salle cyan, celle de l’orange en marron dans la jaune et la consommation d’une pièce marron dans la magenta. A68 prépare le tour suivant. A109 règle le troisième panneau pour la salle jaune. À A110 les récepteurs sont disponibles avant Space. Le texte hérité « ready stations » décrivait mal le retour. Le repli lui-même a été corrigé. La composition précédente « SIC completed level 6. » est devenue « All 3 rooms were empty by frame 2. Frame 18 shows the planned assignments of the panels. All 3 receivers flashed together in frame 18 and frame 20. The receivers stayed dark from frame 21 through frame 28. The game recorded the completion of level 6. »

Sur REWI, A27 change la vue en gardant le témoin fixe. A30 conserve les comparaisons de A26 à A29 et établit une correspondance unique sur 1 749 positions. A31 cite directement A27 et A30. La preuve côté soumission repose sur le motif avant le clic puis sur l’avancement officiel. « The window with the upper left corner at pixel (8, 6) matched the reference sample before the click at pixel (12, 10). The number of completed levels increased from 5 to 6. » UPST et CATR gardent leurs champs vérifiés.

### Approche, contact et arrivée

Sur LS20, le retour d’A8 au niveau 1 montre le quart de tour du motif à (6, 58). A295 au niveau 7 révèle la cible rouge à (30, 51). Les cinq décisions A345, A346, A347, A392 et A393 citent ces deux acquisitions. La rotation reste une prévision conditionnelle tant qu’un contact comparable ne la reproduit pas. A345 change la couleur sans changer la silhouette. A346 vise deux contacts, une rencontre planifiée en vingt gestes à (55, 36) et une recharge à (55, 51). La phrase précédente « A pattern moved from pixel (10, 41) to pixel (10, 36). » donne maintenant « The piece reached pixel (10, 36). The red motif stayed unchanged. The reserve changed from 15 moves to 14 moves. » A392 approche à (30, 46). A393 montre l’arrivée à (30, 51) à l’image 1 et le passage de neuf à huit mouvements restants.

### Moment de la preuve

La mesure après le geste est liée au reçu immédiat, à ses deux références et à l’image publique. Le champ `firstTraceRecord` indique le premier événement dans lequel un retour apparaît dans `recorded_returns`. Une valeur nulle indique qu’aucune entrée n’a été trouvée dans la trace conservée. Cette colonne est calculée après le rendu. Aucune raison de choix ne s’en sert.

| Jeu | Sélection et observation | Geste et première image retenue | Première inscription dans la trace |
|---|---|---|---|
| SS06 | A104, image 1, marque blanche de l’orange à la rouge. Les deux pièces restent en place. | A105, Space, image 3, orange de L9 C4 à L8 C5. A405, image 3, rouge de L16 C13 à L16 C14. | A104, A105 et A405 respectivement |
| SS09 | A449, image 1, sélection orange et pixel (48, 9) modifié. | A450, Up, image 3 sur 6. La pièce orange quitte L12 C7 pour L11 C7. Le maintien du support reste à vérifier. | A449 pour la sélection, A465 pour A450 |
| SS08 | A335, image 1, la marque passe à la pièce violette. | A336, image 3 sur 7. Le contrôle renvoie `matched=false`. Le décompte de 24 pixels ne permet pas d’identifier la cause de l’écart. | A335 et A336 |
| VC33 | A26, A27, A55, A92 et A190, faits de transfert appariés. | Image 1 pour chaque retour mesuré. | A30, A30, A55, A98 et A192 |
| VOIS | A181 et A185, neuf pièces fixes, seule la sélection est établie. | Image 1. Le mouvement suivant reste un essai. | A182 et A196 |

SS07 garde 342 blancs. Les 23 Check associés à un changement de critère ont conservé leur arbre attendu, leur texte hérité et composé, les références citées et la capture antérieure. Les signatures ont été renouvelées sous le nouveau critère. Une différence de texte, de prédiction ou de références fait échouer le contrôle.

### Teintes et objectifs de hauteur

La palette de TRCP distingue le bleu clair #68ACEB, le vert clair #88CEA3 et le cyan #76DBD8. A54 demandait « light gray ». Le texte corrigé dit « Check whether the marked outlet at pixel (28, 25) shows light green. » Les trois sorties portent les couleurs prévues à l’image 3. La lecture de la teinte utilise la couleur publique jusque dans le repli.

Sur ONDE A8, « 6 of 4 pixels » devient « 6 pixels (target 4) ». La hauteur mesurée peut dépasser la cible. Les 37 champs précédemment qualifiés des niveaux suivants ont été vérifiés contre les formulations archivées. Seuls les dépassements changent.

