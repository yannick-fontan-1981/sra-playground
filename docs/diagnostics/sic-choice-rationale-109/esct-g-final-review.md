# ESCT G — revue finale des 354 champs

## Résultat et périmètre

**Source G inchangée : `81e97572a31cb2b1592d21ab0f71e86de0d32066`.** La lecture a repris d’abord les actions demandées 40,81–84 et115, puis toutes les actions1–118 dans l’ordre des six niveaux. Chaque Why, Check et Observed a été comparé séparément au texte orange de la même action et aux faits retenus avant le geste ou dans son retour. Aucun nouveau rejeu n’a été lancé.

La projection isolée du catalogue final donne **230 champs blancs, 124 orange, zéro absent**. Cela comprend **40 Why**, **101 Check** et **89 Observed** admis. Les **17 Check sans phrase composée** (actions1–16 et118) restent orange grâce à leur ancien texte ; ils ne deviennent pas des phrases dynamiques. Ces chiffres concernent la projection documentée ici. Le contrôle du viewer de livraison et l’activation globale sont consignés séparément par la coordination.

| Canal | Champs relus | Textes dynamiques présents | Admis | Orange |
| --- | ---: | ---: | ---: | ---: |
| Why |118|118|40|78|
| Check |118|101|101|17|
| Observed |118|118|89|29|
| Total |354|337|230|124|

Preuves : [reçu natif propre](candidate-g-esct-native-quality-receipt.json), [faits et positions des journaux](esct-g-editorial-source-proof.json.gz), [354 jugements](esct-g-editorial-review-notes.json), [354 comparaisons](esct-g-editorial-comparisons.json), [projection isolée finale](esct-g-final-admission-projection.json). La source F et son résultat sur 109 jeux restent distincts de ces six niveaux G locaux.

## Note sur cinq

La relecture complète confirme **3,4/5, provisoire**, pour les textes dynamiques de G : clarté 2,5 ; fidélité 3,5 ; enchaînement 3 ; preuves 4 ; couverture décisive 3,9. La moyenne vaut 3,38, arrondie à 3,4. La note F 3,3 reste attachée à la source F. Les blancs ne servent pas de multiplicateur dans le calcul.

| Axe | Note | Motif |
| --- | ---: | --- |
| Clarté |2,5|Les objets colorés et les cases permettent de suivre Check/Observed. Les Why d’accompagnement, de coût et de confinement sont encore répétitifs ; plusieurs phrases anglaises restent peu naturelles.|
| Fidélité |3,5|Les20 escortes corrigent des faux repères pixel/grille. Les retours 69, 81, 114 gardent l’incertitude d’une case masquée ;115 distingue ouverture et maintien ouvert. Des raisons candidates restent trompeuses ou incomplètes et sont refusées.|
| Enchaînement |3,0|37–39 et96–100 citent le retour précédent ;84–86 rendent lisible la chaîne ouverture, retour, libération et fermeture. L’échéance40 et l’articulation82–83 restent insuffisantes.|
| Preuves |4,0|Les 118 choix, captures et retours sont rattachés aux reçus G, aux empreintes et aux faits. Cette revue n’atteste pas l’ouverture de tous les panneaux du viewer.|
| Couverture décisive |3,9|36/46 moments du corpus qualité courant possèdent les trois textes candidats et leurs preuves. Ce calcul mesure la présence des textes, pas leur clarté ni leur admission.|

Le dénominateur 46 vient du [corpus qualité G](candidate-g-native-quality-corpus.json.gz), qui recalcule les variantes sur les clauses de choix natives. Le paquet d’extraction antérieur contient 47 moments parce qu’il distinguait en plus l’enveloppe de continuation de l’action 3. Cette différence de métadonnées ne justifie ni une nouvelle victoire ni une réécriture de la preuve native.

## Comparaisons prioritaires

Les numéros d’action ci-dessous sont ceux de la session complète depuis le niveau 1. Le numéro local est donné pour éviter de chercher une action 40 dans un niveau de 21 coups. « G candidat » reproduit exactement le texte proposé ; « orange conservé » signifie que ce texte candidat ne remplace pas l’ancien dans cette livraison.

### Niveau 3 — action 40

À ouvrir : **ESCT, niveau 3, action globale 40 (geste 7 du niveau)**.

Le choix change juste après l’ouverture de l’action 39. Le moteur prévoit une menace brune dans le passage (ligne5,colonne9), mais son avance de cinq tours sur la pièce verte et les sept déplacements du curseur ne donnent pas au lecteur l’échéance absolue du rival. Il manque aussi le moment exact du geste de fermeture. Le Why reste orange : G n’explique pas encore pourquoi cette intervention reste possible à temps. Check et Observed nomment séparément le curseur magenta, la pièce verte et sa nouvelle marque.

**Why — orange conservé**

Ancien :

> The model lets the interfering piece enter the corridor here 5 turns before the marked piece passes. The cursor can reach the entrance in 7 moves in time to close it.

G candidat :

> The model predicts that the brown rival leads the green marked piece at row 2, column 4 by 5 turns at the passage at row 5, column 9. The magenta cursor can reach the passage at row 5, column 9 within 7 moves. The magenta cursor approaches the square at row 5, column 9 to check whether Space may close the square at row 5, column 9 to block the entry of the brown rival.

**Check — blanc admis**

Ancien :

> The cursor should reach row 3, column 5. The piece headed for the outline should advance to row 2, column 5.

G candidat :

> Check whether the magenta cursor reaches row 3, column 5. Check whether the green marked piece at row 2, column 4 reaches row 2, column 5.

**Observed — blanc admis**

Ancien :

> The cursor reached row 3, column 5. The piece headed for the outline moved to its announced square at row 2, column 5.

G candidat :

> The magenta cursor reached row 3, column 5. The green marked piece reached the marked square at row 2, column 5. The small mark of the green marked piece points to row 3, column 5.

Preuve : [comparaison exacte](esct-g-editorial-comparisons.json), entrées `ESCT:3:40:reason`, `:expectation` et `:result` ; [capture et retour](esct-g-editorial-source-proof.json.gz), exemple `sequence=40`, sous `locations.detail`, `locations.executed` et `locations.acquired`.
### Niveau 5 — action 81

À ouvrir : **ESCT, niveau 5, action globale 81 (geste 5 du niveau)**.

La marque du rival vise la case occupée par la pièce verte et le curseur. Space essaie de la maintenir pendant la préparation d’une issue voisine. La raison composée répète la même case cinq fois et reste moins facile à suivre. En revanche, Observed évite une fausse conclusion : l’immobilité et l’absence d’entrée du rival sont observées, mais la pièce masque la case et le maintien reste non confirmé. Cette incertitude est utile pour lire la suite.

**Why — orange conservé**

Ancien :

> The rival’s next-position mark points to the marked piece. The cursor is already on that square and can try holding the marked piece while preparing another way out.

G candidat :

> The small mark of the red rival at row 3, column 5 points to the green marked piece at row 3, column 5. The magenta cursor and the green marked piece at row 3, column 5 share the square at row 3, column 5, so check whether Space may close the square at row 3, column 5 to keep the green marked piece at row 3, column 5 in place during the preparation of the new route.

**Check — blanc admis**

Ancien :

> Check whether the marked piece stays and the rival is kept out.

G candidat :

> Check whether the green marked piece at row 3, column 5 stays in place. Check whether the rivals do not enter the square at row 3, column 5.

**Observed — blanc admis**

Ancien :

> The piece headed for the outline stayed in place. The rival did not enter the held square in this return.

G candidat :

> The magenta cursor at row 3, column 5 stayed in place. The green marked piece at row 3, column 5 stayed in place. The rivals did not enter the square at row 3, column 5. The green marked piece covers the square at row 3, column 5, so the hold of the green marked piece remains unconfirmed. The small mark of the green marked piece points to row 3, column 6.

Preuve : [comparaison exacte](esct-g-editorial-comparisons.json), entrées `ESCT:5:81:reason`, `:expectation` et `:result` ; [capture et retour](esct-g-editorial-source-proof.json.gz), exemple `sequence=81`, sous `locations.detail`, `locations.executed` et `locations.acquired`.
### Niveau 5 — action 82

À ouvrir : **ESCT, niveau 5, action globale 82 (geste 6 du niveau)**.

Le curseur va vers la case voisine (ligne4,colonne5) pendant que le plan suppose que la pièce verte reste à (ligne3,colonne5). G distingue enfin cette condition du constat. Le Why reste en attente : « minimizes the length among 1 compared route » ne fait pas comprendre le choix de cette issue et la phrase ne commence pas par l’étape immédiate. L’ancien Why est plus court, mais il présente le maintien comme acquis ; son maintien orange est une solution transitoire, pas une validation de cette affirmation. Check G indique explicitement « inferred wall » et Observed ne prétend pas voir sous la pièce.

**Why — orange conservé**

Ancien :

> The marked piece is held in place. Opening this neighboring square gives it the shortest route found that avoids the earlier path and the visible rival positions and markers.

G candidat :

> The plan keeps the green marked piece at row 3, column 5 in place during the preparation of the new route. The hold of the green marked piece at row 3, column 5 remains unconfirmed. The selected route at the passage at row 4, column 5 avoids the visited squares and the visible rivals and the marks of the rivals. The selected route minimizes the length among 1 compared route.

**Check — blanc admis**

Ancien :

> The cursor should reach row 4, column 5. The piece headed for the outline should stay in place.

G candidat :

> Check whether the magenta cursor reaches row 4, column 5. The plan requires that the gray inferred wall at row 3, column 5 remains closed. Check whether the green marked piece at row 3, column 5 stays in place.

**Observed — blanc admis**

Ancien :

> The cursor reached row 4, column 5. The piece headed for the outline stayed in place.

G candidat :

> The magenta cursor reached row 4, column 5. The green marked piece at row 3, column 5 stayed in place. The small mark of the green marked piece points to row 3, column 6.

Preuve : [comparaison exacte](esct-g-editorial-comparisons.json), entrées `ESCT:5:82:reason`, `:expectation` et `:result` ; [capture et retour](esct-g-editorial-source-proof.json.gz), exemple `sequence=82`, sous `locations.detail`, `locations.executed` et `locations.acquired`.
### Niveau 5 — action 83

À ouvrir : **ESCT, niveau 5, action globale 83 (geste 7 du niveau)**.

Le curseur est arrivé à la case voisine ; Space teste maintenant son ouverture. Le Why G répète la justification de la route au lieu de partir de cette arrivée et de nommer directement l’essai. Il reste orange pour cette lacune d’enchaînement. Le Check distingue l’ouverture visible à vérifier et le mur supposé sous la pièce ; Observed confirme uniquement l’ouverture de la case voisine. Comme à82, l’ancien maintien certain reste une limite déclarée du repli orange.

**Why — orange conservé**

Ancien :

> The marked piece is held in place. Opening this neighboring square gives it the shortest route found that avoids the earlier path and the visible rival positions and markers.

G candidat :

> The plan keeps the green marked piece at row 3, column 5 in place during the preparation of the new route. The selected route at the passage at row 4, column 5 avoids the visited squares and the visible rivals and the marks of the rivals. The selected route minimizes the length among 1 compared route.

**Check — blanc admis**

Ancien :

> Check whether the selected wall opens. The piece headed for the outline should stay in place.

G candidat :

> Check whether the square at row 4, column 5 is open. The plan requires that the gray inferred wall at row 3, column 5 remains closed. Check whether the green marked piece at row 3, column 5 stays in place.

**Observed — blanc admis**

Ancien :

> The target changed from a wall to an open square. The piece headed for the outline stayed in place.

G candidat :

> The magenta cursor at row 4, column 5 stayed in place. The green marked piece at row 3, column 5 stayed in place. The passage at row 4, column 5 opened. The small mark of the green marked piece points to row 3, column 6.

Preuve : [comparaison exacte](esct-g-editorial-comparisons.json), entrées `ESCT:5:83:reason`, `:expectation` et `:result` ; [capture et retour](esct-g-editorial-source-proof.json.gz), exemple `sequence=83`, sous `locations.detail`, `locations.executed` et `locations.acquired`.
### Niveau 5 — action 84

À ouvrir : **ESCT, niveau 5, action globale 84 (geste 8 du niveau)**.

Le retour83 établit que le passage voisin est ouvert. Ce fait préalable est donné dès le début du Why G et localisé à côté de la pièce verte. Le curseur doit donc revenir à cette pièce avant d’essayer de la libérer. Le retour84 indique ensuite la nouvelle marque vers le passage ouvert ; c’est elle qui autorise l’essai85. Les trois champs sont admis indépendamment.

**Why — blanc admis**

Ancien :

> The new passage is open. The cursor must reach the square holding the marked piece before it can release it.

G candidat :

> The new passage at row 4, column 5 is open beside the green marked piece at row 3, column 5. The magenta cursor must reach the square at row 3, column 5 to release the green marked piece at row 3, column 5.

**Check — blanc admis**

Ancien :

> The cursor should reach row 3, column 5. The piece headed for the outline should stay in place.

G candidat :

> Check whether the magenta cursor reaches row 3, column 5. Check whether the green marked piece at row 3, column 5 stays in place.

**Observed — blanc admis**

Ancien :

> The cursor reached row 3, column 5. The piece headed for the outline stayed in place.

G candidat :

> The magenta cursor reached row 3, column 5. The green marked piece at row 3, column 5 stayed in place. The small mark of the green marked piece points to row 4, column 5.

Preuve : [comparaison exacte](esct-g-editorial-comparisons.json), entrées `ESCT:5:84:reason`, `:expectation` et `:result` ; [capture et retour](esct-g-editorial-source-proof.json.gz), exemple `sequence=84`, sous `locations.detail`, `locations.executed` et `locations.acquired`.
### Niveau 6 — action 115

À ouvrir : **ESCT, niveau 6, action globale 115 (geste 22 du niveau)**.

Le retour114 laissait le rival immobile, sans marque, mais masquant la case. Le Why G est refusé : « earlier square » est trompeur puisque la scène courante contient encore le rival à cet endroit, et « check whether … to check whether » alourdit le but. Le Check G pose bien un changement « opens », et non le maintien d’une ouverture. Observed confirme l’ouverture effective, l’absence locale du rival et la nouvelle marque de la pièce verte vers ce passage. L’absence locale ne devient pas une disparition universelle.

**Why — orange conservé**

Ancien :

> The cursor is at the square where the rival was contained. Reopening it now tests whether the rail can be restored with the rival gone.

G candidat :

> The magenta cursor occupies the earlier square of the brown rival at row 8, column 9. Check whether Space may open the gray wall at row 8, column 9 to check whether the brown rival disappears from the track of the green matching outline at row 8, column 11.

**Check — blanc admis**

Ancien :

> Check whether the rail reopens and the rival is absent. The piece headed for the outline should advance to row 8, column 8.

G candidat :

> Check whether the passage at row 8, column 9 opens. Check whether the brown rival is not visible. Check whether the green marked piece at row 7, column 8 reaches row 8, column 8.

**Observed — blanc admis**

Ancien :

> The rail reopened and the contained rival was no longer visible there. The piece headed for the outline moved to its announced square at row 8, column 8.

G candidat :

> The magenta cursor at row 8, column 9 stayed in place. The green marked piece reached the marked square at row 8, column 8. The passage at row 8, column 9 opened. The brown rival was not visible at the square at row 8, column 9. The small mark of the green marked piece points to row 8, column 9.

Preuve : [comparaison exacte](esct-g-editorial-comparisons.json), entrées `ESCT:6:115:reason`, `:expectation` et `:result` ; [capture et retour](esct-g-editorial-source-proof.json.gz), exemple `sequence=115`, sous `locations.detail`, `locations.executed` et `locations.acquired`.

## Vingt raisons d’escorte réévaluées

Les Why 87–93, 101–111, 116–117 sont désormais admis. Il ne s’agit pas d’une généralisation à partir d’un type de clause : chacun des vingt anciens/nouveaux textes a été relu. L’ancien disait par exemple à 87 :

> A small mark at row 30, column 24 signals the marked piece’s next square. The cursor follows toward the matching outline while SIC checks that move.

La grille fait 12 colonnes sur 10 lignes. Le lecteur ne peut donc pas retrouver la marque à cette ligne 30. Le candidat G dit :

> The small mark of the green marked piece at row 6, column 5 indicates the next position of the green marked piece at row 5, column 5. The magenta cursor approaches the green matching outline at row 8, column 3 to check whether the green marked piece at row 5, column 5 advances to row 6, column 5.

Ce texte est plus long, mais il permet réellement de retrouver la marque, la pièce et son but, conserve le test du déplacement suivant et corrige le repère erroné. La répétition réduit la note de clarté ; elle ne rend pas l’ancien repère préférable. Les verdicts antérieurs restent dans `finalReviewPreviousJudgment` de chaque entrée. Aucun texte produit par le moteur n’a été retouché pour obtenir ce résultat.

## Vérifications et limites

Le compilateur ESCT accepte maintenant une candidate explicite et sépare les chemins de F et G. Il rejette la réattribution d’un reçu F à une candidate ultérieure, l’emploi d’un SHA différent comme F et l’absence de nouveaux jugements natifs. Les trois artefacts G sont recompilables avec les empreintes des producteurs figés.

Sept tests ciblés passent : provenance des candidates ; admission des 354 champs avec refus conservés ; vingt contre-épreuves d’escorte avec marque modifiée ou absente et preuve retirée ; cinq tests existants sur les continuations d’ouverture, retours physiques, retours étrangers/absents, score sans arrivée et rendez-vous conditionnel. Le test d’escorte vérifie une propriété de sûreté de la revue : une nouvelle phrase n’emprunte pas le blanc d’un texte exact relu. Il ne remplace pas la lecture humaine.

Aucune victoire supplémentaire, aucune amélioration chronométrique et aucune campagne complète G ne sont revendiquées ici. La provenance F des 109 jeux et 708 niveaux reste inchangée.

## Prochaine correction de fond

1. Retenir pour 40 les échéances absolues du rival, de la pièce et du curseur, puis nommer le tour où fermer. L’avance relative de cinq tours ne suffit pas.
2. Réécrire le choix local 81–83 avec la condition encore incertaine : le maintien est supposé, le curseur arrive à une issue précise, puis Space teste son ouverture. Ne pas appeler « comparaison » un minimum parmi une seule route sans exposer ce que le moteur a écarté.
3. À 115, désigner le rival encore présent dans la scène et la case fermée que le curseur va rouvrir. Attendre Observed pour dire qu’il n’y est plus visible.
4. Donner un Check composé aux 16 premières actions et à118 ; conserver pour les fins le changement physique utile au lieu du seul verdict de niveau.
5. Raccourcir les escortes après la première explication en donnant seulement la nouvelle marque, le déplacement utile du curseur et le contrôle qui autorise la continuation.

Ces corrections changeraient les producteurs ; elles demanderaient une nouvelle source et de nouvelles preuves, sans rebaptiser les reçus G réutilisés ici.
