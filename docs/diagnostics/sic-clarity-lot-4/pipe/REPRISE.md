# PIPE — reprise après validation du SHA 822f7bb7

## État confirmé et prochaine action

- Branche : `codex/sic-clarity-lot-4`.
- SHA source vérifié : `822f7bb72ed008baf0704e9d6761283b1546147c`.
- Rejeu : run `48469574987`, depuis le niveau 1 ; PIPE termine 6/6 en 84 actions, sans récupération. Les 50 tests ciblés du lot (dont 18 PIPE), le typecheck et les trois replays passent.
- Parcours : trace, préfixes de niveaux et budgets identiques à F. Les effets publics (indices 0–8) sont identiques ; le comparateur complet avec F reste faux parce que `evidence.length` (indice 9) diffère sur 43 lignes. Les tuples d’effets complets sont identiques à `6148e78e`.
- Relecture : 84 actions, 252 champs, dans l’ordre, au nouveau SHA ; 13 triptyques visuels. Les 12 images précédentes sont identiques octet pour octet et leur jugement est repris avec cette preuve ; A13 a été inspectée pour la première fois.
- Résultat éditorial : **Why 12 éligibles / 72 orange ; Check 83 éligibles / 1 orange ; Observed 0 éligible / 84 orange.** Aucune admission blanche de production n’a été ajoutée.
- Note **3,3/5**, uniquement ces 84 actions au SHA indiqué. Clarté 3,5 ; fidélité 3,5 ; continuité 2,5 ; utilité des preuves 2 ; couverture mécanique décisive 4,9 (47/48, A13 manquant). La couverture mesure la présence, pas la qualité.
- Prochaine action exacte pour PIPE : intégrer en commun le cas A50 (témoin rotation A42 distinct du soutien immédiat A49), le transfert par index des faits de retour, puis le rendu Observed radial et le cas animation A13. Utiliser les reçus présents ; aucun nouveau replay requis tant qu’aucune correction ne change ces chemins. Après correction commune, tester les cas ci-dessous, puis rejouer PIPE depuis L1 et relire les champs modifiés.
- Prochaine action dans le lot : terminer la série 6 SERI, SKBN, SS02 avec les historiques F inchangés.

## Ce qui change depuis 6148e78e

Les 28 Why modifiés sont A1, A5, A11, A14, A17, A18, A20, A24, A28, A29, A35, A38, A40, A42, A46, A48, A51, A54, A57, A59, A61, A65, A67, A70, A74, A79, A81, A83. Les 84 textes Check et les 84 Observed sont identiques. Les commandes, les trois textes hérités, les plateaux avant/après, les reçus, les références de décision et les faits/preuves des choix sont identiques aux 84 lignes de 6148e78e.

Les trois défauts du producteur radial sont résolus et vérifiés :

1. A1/A5/A14/A28/A42/A61 : Why garde maintenant l’incertitude sur le sens et le but d’un réseau connecté.
2. Les 22 tours intermédiaires disent que le nombre de clics part de l’orientation actuelle. Le clic en attente appartient donc à ce total.
3. A11/A40/A59/A83 : le dernier élément est décrit par « 1 tile remains unmatched. » sans classement artificiel parmi un seul élément.

Why est éligible aux A1, A2, A5, A6, A14, A15, A28, A29, A42, A43, A61, A62. Les 71 autres raisons radiales contiennent encore « the earlier action » pour un témoin ancien. A13 n’a toujours pas de Why composé.

### Avant / après et preuve

**PIPE L1 A1** — ancien : « The tile at row 29, column 17 opens up, right. The connected layout needs openings facing right, down here. » Nouveau : « Test a quarter turn of the tile at row 2, column 1 with Click at pixel (17, 29). … The direction of the rotation is unknown. The connected layout needs a rightward opening and a downward opening on this tile. »

La phrase distingue la vraie case du plateau (ligne 2, colonne 1) du point de clic en pixels. Preuve : `choice.facts.grid=[0,1]`, `point=[16,28]`, `before=[0,1]`, `target=[1,2]`, `turn=null`, `selectedCell=3`, `unmatchedCells=[3,5,6,8]`, `scanOrder=rows_then_columns`. Le triptyque A1 confirme la position. Pourquoi/Check sont éligibles séparément ; Observed reste orange.

**PIPE L4 A29 (action 2 du niveau)** — ancien : « The measured clockwise turn brings it through openings facing up, right, down on the way to that orientation. » Nouveau : « The return of action 28 confirmed a clockwise rotation, so this turn should supply an upward opening, a rightward opening, and a downward opening to this tile. … The planned orientation of this tile requires 2 clicks from the current orientation of this tile. »

La tuile ligne 1, colonne 2 commence avec haut/droite/gauche ; A29 prévoit haut/droite/bas ; la cible droite/bas/gauche est atteinte par le clic suivant A30. Les faits, le témoin A28 et les plateaux A29/A30 sont inchangés. Le total de deux clics est désormais explicitement compté avant A29. Why devient éligible ; Check était déjà éligible ; Observed demeure orange.

**PIPE L6 A83→A84 (actions 23→24 du niveau)** — le dernier élément est identifié ligne 5, colonne 4. A83 donne haut comme orientation intermédiaire ; A84 prévoit droite et la connexion des 25 tuiles. Le nouveau « 1 tile remains unmatched » décrit le choix sans classement inutile. Le témoin de rotation reste A61, dont le rendu commun doit encore afficher le numéro. Ces Why restent orange jusqu’à résolution de ce lien, même si le défaut propre au producteur est corrigé.

## Cas communs restant ouverts

- **A50 L5 (action 9 du niveau)** : la première phrase cite A49 comme retour soutenant le préfixe ; le sens horaire a été départagé par A42. `rotationProofRef` conserve A42, y compris après une rotation symétrique et le retour d’une autre famille. Le rendu commun ne doit jamais transformer cette référence en A49. Test proposé : deux références historiques distinctes, résolution par la table vérifiée observation→action, valeur absente conservée incertaine/orange. Le test de producteur préserve déjà le témoin.
- **48 retours radiaux intermédiaires sans `receipt.nativeCheck.observationFacts`** : mêmes indices que 6148e78e, listés dans le JSON. Test commun : lot natif de trois commandes ; chaque ligne doit recevoir ses propres faits, son index, sa famille et ses références avant/après. Variante contradiction au milieu et variante complétion finale. Interdire la copie des faits du dernier retour sur une ligne précédente.
- **Observed radial** : ni le compte de pixels ni « supported the prediction » ne rendent la rotation et l’invariance des autres tuiles. Les six fins de niveau omettent l’image gagnante mesurée. Composer seulement depuis les faits `sic.radial-return.v1` et la frame de complétion retenue ; vérifier sens opposé, symétrie, voisin modifié, preuve étrangère/future et tous les ports appariés.
- **A12→A13→A14** : A13 est bien `sic_animation_contact`, clic natif `(20,16)`, un retour, `matched=null`, 152 pixels dans `box=[11,16,31,28]`. Le triptyque ne transforme pas ce test exploratoire en preuve d’un sens de rotation. L’agenda invoque un point au-dessus de l’écart entre deux pièces comparables ; Why et Check composés sont absents. Le premier retour radial discriminant est A14. Conserver le test exploratoire et son incertitude ; dériver la transition de ses vrais faits, pas de la réussite future.
- La grammaire/résolution et les registres d’admission restent à l’intégration commune.

## Actions exactes à ouvrir dans Playground

Afficher PIPE avec l’artefact du run `48469574987`, source `822f7bb72ed008baf0704e9d6761283b1546147c`, trace `daf90fdb077f94f49d6845e5789191a2d28fb188c1e829d8aeb99cb69ab4c6d9`.

| But | Action globale | Niveau / action locale |
|---|---:|---|
| Trouver la tuile, distinguer case et pixel, mesurer le sens | A1→A2 | L1 / 1→2 |
| Comprendre le passage exploration → rotation | A12→A13→A14→A15 | L2 / 8 puis L3 / 1→3 |
| Comprendre deux clics pour une orientation cible | A28→A29→A30 | L4 / 1→3 |
| Distinguer témoin ancien et soutien immédiat | A42 puis A49→A50→A51 | L5 / 1 puis 8→10 |
| Voir l’étape intermédiaire puis la connexion finale | A83→A84 | L6 / 23→24 |

## Fichiers de preuve

- `review-822f7bb7.json.gz` : jugement des 252 champs, textes exacts, faits, preuves, hashes/offsets natifs et identité avec 6148e78e.
- Archive natif : `priority-822f7bb7.zip`, 21 441 754 octets, SHA256 `6841d0bcd8bbc555c56f62930eb631d67b5422891782e253692e6f6a5e74e73c`. `PIPE-review.json` conserve tous les plateaux.
- Note précédente et rapport `review-6148e78e.json` restent des historiques au SHA qui leur correspond.

---

## Historique de travail conservé

# PIPE — lot 4, reprise et preuves

## État vérifié et prochaine action

- Branche : `codex/sic-clarity-lot-4`, base main/PR #318 `966661d1a2537918c5bb9be20f980efafdabd2ef`.
- **SHA rejoué et relu : `6148e78ed7574c5b6a00d4ff17d9d289f8783249`**.
- Run natif : [48466933820](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48466933820), job `148881220470`.
- Résultat : **6 niveaux sur 6, 84 actions depuis L1, aucune récupération**. Tests ciblés et typecheck réussis.
- Revue terminée : **84 actions dans l’ordre, 252 champs séparés** ; images vues uniquement pour A1, A2, A3, A14, A15, A29, A30, A49, A50, A51, A83 et A84, avec avant/premier retour/retour stabilisé.
- Trace, préfixes de niveau et budgets identiques à F. Le comparateur global `sameEffects` vaut false : le rapprochement parent trouve seulement `evidence.length` (indice 9) différent sur 43 lignes PIPE. Les indices 0–8 des effets publics sont identiques. Ne pas présenter le booléen global comme true.
- Trace SHA-256 : `daf90fdb077f94f49d6845e5789191a2d28fb188c1e829d8aeb99cb69ab4c6d9`.
- Journal natif SHA-256 : `32682c9e143d8477d692ab29e4c65cf437c976d6a34458d36c2676aced88c5c8`. Journaux et frames complètes restent dans l’artefact du run.
- **Prochaine action exacte** : intégrer les deux blobs de correction ci-dessous au gel groupé ; exécuter les 18 tests PIPE et le typecheck ; rejouer PIPE depuis L1 sur ce nouveau SHA, puis relire les 6 premiers essais et les 22 tours intermédiaires touchés. Ne pas recopier les verdicts du SHA `6148e78e` comme verdicts du nouveau SHA.

Blobs prêts pour ce contrôle :
- `src/sic/choice-radial-rationale.ts` : `b0397a28a31fa7050676f6bc584c1382ed21aa19`.
- `tests/sic-choice-radial-rationale.test.ts` : `6c6c487d90facc7e82d596193c5d6f658e6c7ef7`.

La revue exacte, tous les textes hérités/composés, les faits, les références, les offsets et le verdict de chaque champ sont dans [review-6148e78e.json](review-6148e78e.json). Ce fichier décrit le SHA exécuté, **pas** la correction suivante.

## Résultat éditorial par champ

| Champ | Candidat jugé éligible au blanc | Garder l’héritage orange | Motif principal du maintien |
| --- | ---: | ---: | --- |
| Why | 5 | 79 | 71 liens disent seulement « the earlier action » ; essais initiaux et compte de clics demandent une correction ; A13 absent. |
| Check | 83 | 1 | Seul A13 n’a aucun candidat. Les 83 attentes radiales gardent les ouvertures exactes et localisent la tuile. |
| Observed | 0 | 84 | Les pixels ou la seule complétion officielle perdent la rotation, la conservation des autres ouvertures ou la frame du raccord final. |

Les 5 Why éligibles sur `6148e78e` sont **A2, A6, A15, A43 et A62**. Ils nomment la bonne action de mesure, localisent la tuile, distinguent les ouvertures actuelles/prédites et gardent le lien au plan. A29 nomme aussi le bon témoin, mais conserve le compte de clics ambigu.

**Aucune admission commune ni couleur en production n’a été modifiée.** « Éligible » est un verdict de revue, distinct du registre d’admission. Les champs en attente restent orange. La présence de phrases composées ou un reçu sans défaut structurel ne vaut pas admission.

## Note limitée au périmètre effectivement relu

**3,1/5 sur `6148e78e` : 84 textes d’action, 252 champs, 12 triptyques vus.**

| Axe | /5 | Justification |
| --- | ---: | --- |
| Clarté | 3,0 | Le repère de grille et les Check sont utilisables. Les Why intermédiaires restent longs, et le point de départ du compte de clics n’est pas dit. |
| Fidélité | 3,5 | Les 77 témoins de rotation sont antérieurs, discriminants et cités. Les commandes et effets publics sont conservés. Les premiers Why et tous les Observed perdent encore des détails hérités ; A13 n’a ni Why ni Check. |
| Enchaînement | 2,0 | État actuel, continuation projetée et dernier raccord sont distingués. Le lecteur doit encore deviner 71 actions de mesure, et le passage A12→A13→A14 n’est pas expliqué. |
| Utilité des preuves | 2,0 | Les faits, géométries et images permettent la vérification, mais la prose ne nomme pas 71 témoins ; 48 reçus radiaux intermédiaires n’exposent pas leurs faits mesurés ; Observed reste générique. |
| Couverture décisive | 4,9 | 45/46 moments ont les trois contenus candidats et leurs ancrages ; A13 manque. C’est une mesure de présence, sans effet sur le verdict de qualité. |

Moments décisifs calculés par le corpus/AST du reçu : 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 27, 28, 29, 30, 35, 36, 41, 42, 44, 45, 46, 49, 50, 51, 52, 54, 55, 60, 61, 62, 74, 78, 84.
La moyenne non arrondie est 3,08. La note F **1,5/5 sur 3 actions** reste historique et inchangée. La correction suivante n’obtient aucun crédit avant son contrôle propre.

## Ce qui a été relu avant le premier rejeu

Source F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.
Ancien échantillon : L1 A1, L5 A50, L6 A84 ; 3 actions/84 et 3 variantes/39.
Empreinte : `7def373d50f6b567635b984f35476d3739afff9914ff975229a704d492536872`.

Sources relues : `candidate-f-explainability.md`, `candidate-f-sampled-quality-review.md/json`, `explainability-rubric.md`, producteur radial, ancienne composition radiale, capture/grammaire communes, observations de ports et résolution native. La première porte sur `b4fda2d2` a réussi les 17 tests PIPE, puis échoué au typecheck GRIL sur le nom grammatical `projection` ; aucun rejeu n’a eu lieu sur ce SHA. Le contrôle réussi appartient à `6148e78e`.

## Corrections propres à PIPE présentes dans le reçu

1. Le Why sépare geste, état visible ou projeté, effet attendu, orientation cible et priorité réelle du balayage.
2. La tuile possède un repère de grille (ligne/colonne) distinct des coordonnées du clic en pixels. Les images A14/A15 et A49/A50 montrent pourquoi cette distinction aide : le cadre blanc d’avant retour marque encore la tuile du clic précédent.
3. `selectedCell`, `unmatchedCells` et `scanOrder='rows_then_columns'` conservent le critère effectivement employé. La priorité n’est annoncée que pour le premier écart du balayage.
4. Les Check séparent les deux quarts de tour possibles au premier essai. Un objet symétrique ne permet pas d’établir un sens unique. Après mesure, le Check conserve l’orientation suivante et le contrôle des autres tuiles.
5. Les tours intermédiaires, l’arrivée à l’orientation cible et le dernier raccord de toutes les tuiles sont distingués.
6. `rotationProofRef` conserve **le premier retour qui départage les deux sens**. Il reste cité après des rotations symétriques, même hors de la fenêtre des derniers retours et après l’intervention d’une autre famille. Un ancien snapshot sans ce témoin garde le nouveau Why absent.
7. Les voisins du panneau de situation sont les vrais voisins orthogonaux, pas les trois premières autres tuiles du tableau.
8. `sic.radial-return.v1` enregistre les ouvertures avant/après, le sens unique ou les possibilités restantes, les autres tuiles, les raccords et la frame de fin. Le rendu commun d’Observed n’a pas été changé.

La garde `returnedTurn` relit toutes les tuiles et rejette le retour lorsqu’une autre tuile a changé **d’ouvertures**. Le Check n’exige pas la conservation des couleurs : les images montrent que la zone cyan peut s’étendre sans changer les ouvertures des autres tuiles.

### Correspondance vérifiée des témoins

| Niveau | Témoin qui a départagé les sens | Actions qui le réutilisent |
| --- | --- | --- |
| 1 | A1 | A2–A4 |
| 2 | A5 | A6–A12 |
| 3 | A14 | A15–A27 |
| 4 | A28 | A29–A41 |
| 5 | A42 | A43–A60 |
| 6 | A61 | A62–A84 |

Les **77** réutilisations citent effectivement le retour indiqué, qui possède `uniqueQuarterTurn:1`. A13 n’est jamais rebaptisé en preuve radiale.

## Comparaisons et liens décisifs

### L1 A1→A2 : découvrir puis réutiliser

A1, Why hérité :
> The tile at row 29, column 17 opens up, right. The connected layout needs openings facing right, down here. This is the first tile in the scan that needs to turn. The click tests which quarter-turn the control applies.

A1, Why composé `6148e78e` :
> Test a quarter turn of the tile at row 2, column 1 with Click at pixel (17, 29). This tile has an upward opening and a rightward opening. The planned layout needs a rightward opening and a downward opening on this tile. The scan ranks this tile first among 4 unmatched tiles.

Le repère « row 2, column 1 » correspond au coude à gauche du milieu sur l’image. La nouvelle phrase doit toutefois garder explicitement le sens encore inconnu et l’objectif de raccord ; le blob suivant ajoute « The direction of the rotation is unknown » et « The connected layout needs… ». Verdict du Why exécuté : orange en attente de ce contrôle.

A1, Check composé :
> The tile at row 2, column 1 would have a rightward opening and a downward opening if it rotates 1 quarter turn in the clockwise direction. The tile at row 2, column 1 would have an upward opening and a leftward opening if it rotates 1 quarter turn in the counterclockwise direction. Compare the returned openings with these predictions. Check that the other tiles keep their openings.

Le retour montre haut/droite→droite/bas ; la mesure discrimine le sens horaire. A2 le nomme « action 1 » et donne la tuile ligne 2, colonne 3. Check est éligible ; Observed reste orange puisqu’il dit seulement `113 pixels changed. The return supported the prediction after Click.` au lieu de nommer cette rotation et les autres ouvertures conservées.

### L3 A12→A13→A14 : changement de famille encore ouvert

A12 termine L2. A13 entre en L3 avec `sic_animation_contact`, clique au point source `(20,16)` et cherche une relation de mouvement entre deux pièces comparables.

Why hérité A13 :
> This visible point is above the gap between a single pair of comparable pieces. Test whether it controls motion between them.

Check hérité A13 :
> Look for a moving object and track where it starts and ends in the animation.

Observed hérité A13 :
> A patch of 152 connected pixels changed between row 17, column 12 and row 29, column 32.

Les nouveaux Why/Check sont absents ; Observed est seulement `152 pixels changed.`. Les trois champs restent orange. A14 teste ensuite la tuile ligne 1, colonne 4 et établit lui-même le sens de rotation. Les images A14/A15 montrent la sortie droite→bas→gauche de cette tuile. Le lien narratif entre le test de contact et le test radial doit être établi par les faits de famille réellement consommés, jamais par une hypothèse ajoutée après coup.

### L4 A29→A30 : ne pas compter le clic courant deux fois

A29, passage composé :
> The planned orientation of this tile requires 2 clicks.

La cible a droite/bas/gauche ; A29 produit encore haut/droite/bas, A30 atteint la cible. Le calcul vaut deux clics **depuis l’orientation avant A29**, pas deux clics restant après A29. Le blob suivant compose :
> The planned orientation of this tile requires 2 clicks from the current orientation of this tile.

Le test couvre également trois clics et le cas d’une seule tuile restante. À A11/A40/A59/A83, « first among 1 unmatched tile » devient :
> 1 tile remains unmatched.

Ces formulations sont des corrections préparées ; seule leur exécution au nouveau SHA pourra les qualifier.

### L5 A49→A50→A51 : preuve du pas précédent et preuve du sens sont différentes

A50, Why hérité :
> The tile at row 29, column 43 opens up, right, down. It is the first tile in the scan that still needs to turn for the planned layout, which needs openings facing right, down, left here. This click should put the tile in its planned orientation.

A50, Why composé :
> The return of action 49 supported the prediction. Rotate the tile at row 3, column 4 with Click at pixel (43, 29). The retained plan predicts that this tile has an upward opening, a rightward opening, and a downward opening. The return of the earlier action confirmed a clockwise rotation, so this turn should supply a rightward opening, a downward opening, and a leftward opening to this tile. The predicted orientation matches the planned orientation of this tile. The scan ranks this tile first among 7 unmatched tiles.

A49 confirme le préfixe qui autorise la continuation ; **A42** a établi le sens horaire. `facts.rotationProofRef` reste A42 et figure dans `evidence`. Le rendu commun dit encore « the earlier action » au lieu de nommer A42, tandis que sa phrase d’ouverture nomme A49. La trace est correcte, mais le lecteur doit deviner le second lien : Why reste orange. Les images confirment que A50 vise ligne 3, colonne 4, et non le cadre blanc laissé en ligne 2, colonne 5 par A49.

Check A50 :
> Check that the tile at row 3, column 4 has a rightward opening, a downward opening, and a leftward opening. Check that the other tiles keep their openings.

Il préserve les trois ouvertures attendues et le contrôle des autres tuiles : éligible indépendamment du Why. Observed `122 pixels changed. The return supported the prediction after Click.` perd la rotation réelle : orange.

### L6 A83→A84 : dernier tour et preuve visuelle de raccord

A83 mène gauche→haut sur la tuile ligne 5, colonne 4 ; A84 donne droite. L’image A84 montre le dernier raccord cyan. Les faits de sa frame 0 donnent `tilesMatchingPlan=25`, `connectedTileCount=25`, `everyOpeningPaired=true`.

A84, Why composé :
> Rotate the tile at row 5, column 4 with Click at pixel (43, 49). This tile has an upward opening. The return of the earlier action confirmed a clockwise rotation, so this turn should supply a rightward opening to this tile. This turn should connect all 25 tiles.

Le dernier raccord reste prospectif, mais la preuve horaire est encore appelée « earlier action » (A61). Why reste orange jusqu’au lien lisible ; Check est éligible.

Observed hérité :
> The winning animation shows every tile in the projected orientation, with each opening joined to a neighboring opening. The game recorded another completed level.

Observed composé :
> SIC completed level 6.

La complétion officielle ne remplace pas la frame montrant les ouvertures jointes. Observed reste orange.

## Cas et tests à intégrer en commun

### Résoudre le bon témoin en numéro public

Dans `captureChoiceRationale`, `evidenceActionRef` devient `action N` uniquement quand il égale l’observation courante avant commande. Le certificat garde le vrai témoin, mais **71 Why** affichent seulement « earlier action ». Test commun : A50 doit nommer A49 pour le préfixe et A42 pour le sens, conserver A42 après des tours symétriques et une autre famille, refuser tout témoin futur/étranger et ne jamais substituer l’action courante lorsqu’un ancien lien n’est pas résolu.

### Garder les faits de chaque retour intermédiaire

Seulement **35/83** reçus radiaux exposent `row.receipt.nativeCheck.observationFacts`. Actions sans faits :

3, 6, 7, 8, 9, 10, 15, 16, 19, 21, 22, 23, 25, 26, 30, 31, 32, 33, 34, 36, 37, 39, 43, 44, 45, 47, 49, 50, 52, 53, 55, 56, 58, 62, 63, 64, 66, 68, 69, 71, 72, 73, 75, 76, 77, 78, 80, 82.

La famille fournit `resolutionObservation` ; le runtime produit `sic_resolution_observation` avec family/index/observation_ref ; `native-resolution.ts` rapproche ces clés. La revue n’attribue pas une cause non démontrée à leur absence par ligne.

Test proposé : un batch natif de trois clics, comparaison pour **chaque** index de ses références avant/après, cellule et ouvertures propres ; variante avec contradiction au deuxième clic, puis variante avec frame de complétion au dernier clic. Interdire le report des faits du dernier retour sur les premières lignes. Les images A3/A49/A50 montrent un vrai tour malgré cette lacune de reçu.

### Composer Observed depuis les mesures

Le dispatcher commun doit exploiter `sic.radial-return.v1` avec correspondance des références, pas reconstruire le résultat depuis la prédiction. Il doit garder la localisation, les ouvertures avant/après, le sens unique ou la compatibilité symétrique, et les autres tuiles. Pour les six fins (A4/A12/A27/A41/A60/A84), utiliser la frame de raccord réellement retenue. Tous ces reçus ont l’ensemble connecté et chaque ouverture appariée.

Tests proposés : sens contradictoire, voisin modifié, retour symétrique, fait futur ou étranger, simple prédiction présentée comme mesure, complétion officielle sans frame de raccord, et raccord final réellement visible. Aucun Observed blanc avant cette intégration et sa revue.

### Autres points communs

- A13 `sic_animation_contact` : composer à partir du point, du couple de pièces et de son écart réellement utilisés ; conserver l’attente de mouvement et les bornes du changement observé, sans inventer un acquis radial.
- L’ordre natif est lignes puis colonnes. Le lexème commun `boardOrder` signifie actuellement colonnes puis lignes ; il n’est pas réutilisé abusivement. Si la prose doit détailler cet ordre, ajouter et tester le terme exact en commun.

## Actions exactes à ouvrir dans Playground

Utiliser **PIPE**, reçu du SHA `6148e78e`, puis ouvrir les numéros **globaux** ci-dessous. Le numéro local est donné pour lever toute ambiguïté du sélecteur.

| Niveau | Actions globales | Actions du niveau | Ce qu’il faut relire |
| --- | --- | --- | --- |
| 1 | A1, A2, A3, A4 | 1, 2, 3, 4 | Essai, preuve horaire, batch, premier raccord. |
| 2 | A11, A12 | 7, 8 | Une seule tuile, deux clics puis fin. |
| 3 | A13, A14, A15 | 1, 2, 3 | Contact commun puis vraie mesure radiale. |
| 4 | A29, A30 | 2, 3 | Le clic courant est inclus dans le total. |
| 5 | A42, A49, A50, A51 | 1, 8, 9, 10 | Témoin du sens, préfixe et changement de tuile. |
| 6 | A61, A83, A84 | 1, 23, 24 | Preuve conservée, tour intermédiaire et dernier raccord. |

Après le gel suivant, refaire ces ouvertures sur son propre reçu ; garder `6148e78e` comme comparaison historique. La prochaine série confiée à l’agent PIPE est **CRAF** ; la revue prioritaire est sauvegardée avant ce passage.
