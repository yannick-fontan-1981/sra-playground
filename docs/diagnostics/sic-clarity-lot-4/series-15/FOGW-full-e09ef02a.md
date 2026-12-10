# FOGW • Identifier la demande et comprendre la reprise

Source `e09ef02afc05fd5d1d4b2817136d5da0c77a8ef0`, [rejeu 48559107195](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48559107195/job/149196295083), artefact `16411527801`. SHA-256 du ZIP vérifié `f5f44b56188f50e3a6366435901f0855909ff7407b35f55cf1310e2635793f2a`. La [matrice finale](FOGW-full-e09ef02a.json.gz) inclut pour chaque action les deux textes anglais, les trois verdicts motivés, les faits et références de décision, les empreintes et la comparaison avec la [relecture complète de d2bb9230](FOGW-full-d2bb9230.md). Elle distingue les références directement citées de celles retrouvées en remontant la suite des retours.

## Résultat vérifié

Depuis L1, les niveaux sont terminés en 18, 7, 18, 29, 38 et 63 gestes, soit **173/173** sans récupération. Mêmes trace, effets, budgets et préfixes que F. Aucune différence de commande, de critère, d’état public avant ou après, de référence de décision ni de texte hérité par rapport à d2bb9230. Les 173 emplacements du journal, les empreintes des six textes de chaque action et l’antériorité des preuves ont été contrôlés. Les contrôles visuels portent sur les trames publiques des reçus. Le typage et les 112 tests ciblés de la série sont passés. Les 33 tests locaux de réception et de navigation passent aussi.

| Champ | Textes composés modifiés | Blanc proposé avant | Blanc proposé après | Héritage orange après |
| --- | ---: | ---: | ---: | ---: |
| Why | 123 | 59 | 167 | 6 |
| Check | 51 | 136 | 167 | 6 |
| Observed | 0 | 0 | 0 | 173 |

**4,2/5 sur 173 actions**, contre 3,6/5 sur le même périmètre. Clarté 4, fidélité 4, enchaînement 3,5, preuves 4,5 et couverture mécanique 5 (40 moments sur 40, contre 36 sur 36 avant). Les retours génériques et certaines répétitions de coordonnées limitent encore la lecture. Les couleurs proposées sont des jugements éditoriaux. Aucune admission publique.

## Ce qui motive chaque changement

**La couleur d’un pas préparé.** A19 planifie sept commandes. À A24, le Check hérité demande « The controlled piece should reach (46, 26). » La composition disait « the cyan controlled piece at pixel (42, 26) ». Les quatre coins ont déjà changé de cyan (10) à blanc (0) en `ec90012cb273eed8`. Le nouveau Check est « Check whether the controlled piece at pixel (42, 26) moves from pixel (42, 26) to pixel (46, 26). » Le producteur omet la couleur du premier pas sur les 22 étapes différées des niveaux 1 à 3. Deux d’entre elles, A24 et A25, contredisaient le plateau. La couleur reste donnée lorsqu’elle est observée à nouveau, comme le blanc à A37 et A70.

**La marque puis le support.** Au niveau 4, la marque entourée est en bas à droite du champ violet. La phrase héritée « one move away » disparaissait derrière « The contact of the enclosed mark ». À A45 le Why dit désormais « The cyan controlled piece at pixel (38, 42) can reach the enclosed mark at pixel (42, 42) in 1 move. » La commande mesurée Right vaut [4, 0] et atteint exactement la marque. Le Check laisse ouverte l’issue de ce contact. La marque glisse à droite. À A46 le même test vise donc (46, 42). Seul le retour de A46, `81b7ce9d8168a0d6`, établit le bleu (9) du support en haut à droite, en (50, 10). A47 rétablit le lien perdu dans « Check whether the blue support … receives the moving piece » avec « The cyan controlled piece at pixel (46, 42) should reach the support to check whether the support receives the moving piece. » A48 et A54 restaurent l’état de début. A58 reste en (46, 42) pour décaler l’arrivée. La même image du début est revenue après deux trajets. Les références de retour conservent les deux révisions distinctes et les projections de (46, 34) au tour 5 puis (42, 34) au tour 6. Les 12 contacts et 17 étapes vers le support sont concernés.

**Deux demandes, puis une seule.** À A73 « The route of 11 commands minimizes the count of the commands among the unserved supports » omettait l’utilité de l’arrivée. L’héritage rappelait « Reaching that support lets SIC test which badge changes there. » Les 73 étapes de trajet et 19 maintiens de la séquence désignent désormais chaque demande en attente sous le plateau. Le Check à A86 précise « Check whether the request at pixel (24, 57) changes or the request at pixel (31, 57) changes. » Aucune demande n’est attribuée d’avance au support. La deuxième trame du retour A92 montre le badge gauche passer de gris et noir à blanc et vert. Le droit reste sombre. Dès A93, le Why vise le support bleu en (10, 34) pour tester la demande droite. Le Check demande séparément « Check whether the earlier change of the request at pixel (24, 57) remains visible. » La première modification est visible dans `030655fc688d0c15`. Elle persiste au retour `67427ccbdb7a012a`.

**Traverser sans prétendre voir la pièce.** À A101 puis A164, le motif des coins devient indiscernable dans le violet. Les retours A101–105 et A164–168 portent `carrier_position_unconfirmed`. Pour les dix décisions suivantes, A102–106 et A165–169, le Why marque la position projetée comme incertaine. À A102 « moves from pixel (38, 34) » cède la place à « Check whether the controlled piece reaches pixel (34, 34). » Les retours A106 et A169 rétablissent la position en (18, 34). La phrase sur l’incertitude disparaît à A107 et A170.

**Pourquoi recommencer.** A117 et A137 restaurent l’état d’entrée du niveau 6, `e8781e48f2e7f44f`. Les deux approches suivantes expliquent ce retour au départ. A118 n’avait aucune demande déjà éclairée. À A138, la phrase « The earlier change of the request at pixel (24, 57) did not remain visible » explique ce qui a été perdu. Preuves successives à A135, A136 puis A137, avec `bf878680da390a50`, `d471bab49e362c68` puis le retour à la trame initiale. Le badge gauche s’éteint à la septième trame de A137. La règle de recherche exclut un point au tour projeté de l’échec. A141 tient compte de (46, 26) au tour 4. Plus tard, A156–157 se réfèrent à l’échec de A137 en (50, 18) au tour 17. A157 tourne à gauche au lieu de continuer vers le bas. À A158 cette contrainte est passée. Aux sept gestes A124, A141–144 et A156–157, la référence de l’échec est réintroduite explicitement au-delà des dernières observations. La même distinction vaut pour A74–76 au niveau 5.

## Actions exactes à ouvrir dans Playground

Sélectionner FOGW dans la session 48559107195. Les repères de la composition sont les pixels bruts x puis y à partir de zéro. Dans l’héritage, « row 11, column 51 » désigne (50, 10).

| Niveau | Actions globales | Actions locales | Point à suivre |
| --- | --- | --- | --- |
| 1 | A1→2→3 puis A8→9→11 | 1→2→3 puis 8→9→11 | Perte du motif des coins, retour inverse puis commandes à mesurer. |
| 2 | A19→23→24→25 | 1→5→6→7 | Changement des quatre coins après A23. |
| 3 | A36→37→43 | 11→12→18 | Maintien sur le support, changement dans l’animation. |
| 4 | A45→46→47→48→54→58→70 | 2→3→4→5→11→15→27 | Marque mobile, support bleu, deux reprises, attente puis maintien. |
| 5 | A73→74→75→76 puis A86→92→93 | 1→2→3→4 puis 14→20→21 | Franchissement décalé, passage de deux demandes à une. |
| 5 | A101→102→106→107→110 | 29→30→34→35→38 | Disparition, retour de la pièce et dernier badge dans l’animation. |
| 6 | A117→118→121 puis A135→136→137→138→141 | 7→8→11 puis 25→26→27→28→31 | Comparer les deux restaurations et la perte du premier badge. |
| 6 | A155→156→157→158 puis A164→165→169→173 | 45→46→47→48 puis 54→55→59→63 | Nouvelle validation du premier badge, détour daté, dernière traversée et fin officielle. |

## Prochaine action commune

1. Ouvrir A1–3 puis A8, A9 et A11. Garder Why et Check orange tant que la grammaire ne permet pas d’identifier la pièce par ses quatre coins. Tester la perte, le retour unique et un pas exactement, sans ambiguïté sur « over 1 cell ». Comparer sur le même objet les conventions de coordonnées du rendu et du texte hérité. À A4 et A10, tester une formulation plus courte de « the measurement of the access of the support » qui conserve le point intermédiaire, le but et le nombre de pas.
2. Ouvrir A45–46, A92–93 puis A135–138. Faire distinguer au producteur de retours la marque qui bouge, le bleu du support, le changement d’un badge, sa persistance et son effacement. À A101 et A106, tester séparément position incertaine et réapparition. Un décompte de pixels ou une contradiction générique laisse ces questions ouvertes.
3. Ouvrir A110 et A173. Vérifier le changement du dernier badge pendant que le premier demeure éclairé dans l’animation. À A110, la dernière trame seule appartient déjà au niveau suivant. Garder les 173 Observed orange jusqu’à la comparaison des formulations communes.
