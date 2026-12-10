# S5I5 — revue native b525faab

Source **b525faabad37ac45a63c6fc51a8fb4ca7983f799**, run **48479717980**, artefact **16370232344**. Les jugements ci-dessous portent uniquement sur ce rejeu.

## Résultat et portée — 4.0/5

61 actions relues, 183 champs jugés séparément. Séquences globales : 1, 2, 3, 7, 8, 9, 12, 13, 14, 15, 16, 17, 25, 26, 27, 51, 52, 53, 67, 68, 69, 106, 107, 108, 109, 118, 119, 123, 124, 125, 126, 127, 144, 145, 146, 147, 148, 149, 171, 172, 173, 174, 175, 180, 181, 182, 183, 215, 216, 217, 218, 219, 220, 221, 222, 247, 248, 249, 250, 251, 252.

Niveaux représentés : [1, 2, 3, 4, 5, 6, 7, 8]. Niveaux intégralement relus : []. Actions non relues : 191.

Le rejeu depuis L1 a parcouru 252 actions et 8 niveaux ; trace, effets, préfixes par niveau et budgets sont identiques à F, sans recovery. TypeScript et les 17 tests ciblés passent. Le parcours complet ne vaut pas revue éditoriale des actions hors portée.

| Champ | Éligible blanc après intégration | Héritage orange |
|---|---:|---:|
| Why | 61 | 0 |
| Check | 61 | 0 |
| Observed | 1 | 60 |

Éligibilité éditoriale seulement. Aucun registre de qualification ni rendu modifié ; aucune activation automatique du blanc.

## Comparaison à e331 et preuves d’identité

39 champs modifiés relus ; 144 jugements reconduits sur texte, héritage, faits et publics strictement identiques ; 0 erratum explicite.

L’identité est vérifiée directement sur les 252 actions pour commandes, trois héritages, Observed composé, hash avant/après, publics avant/après complets, palette, choice.facts, evidence et capturedAt. Le JSON conserve les offsets natifs b525, ceux de e331 et ceux de F. Le reçu reste attaché à b525, quelle que soit la tête ultérieure de la branche.

Les inspections e331 sont reconduites uniquement après identité exacte des publics. Les PNG présents dans les deux projections sont aussi identiques octet pour octet. Les images absentes de la nouvelle sélection de PNG restent accessibles dans l’archive e331 et sont rattachées aux publics b525 identiques.

## Cinq axes — seulement la portée indiquée

| Axe | Note | Justification |
|---|---:|---|
| clarity | 4/5 | Jauge, boutons, barres, marqueur et cible sont identifiables. A147 contient un seul Check à deux destinations ; A218 distingue les deux sens par la même barre bleue quand le marqueur reste fixe. |
| fidelity | 4/5 | Les commandes encore inconnues, le déplacement mesuré précédent, les alternatives écartées et le rôle de cible sont conservés. Les retours de rotation et d’alignement restent trop génériques. |
| continuity | 3/5 | Test du retour, dégagement d’un autre assemblage, restauration et route vers les cibles sont reliés. Observed n’explique toujours pas les mesures qui autorisent l’étape suivante. |
| evidence | 4/5 | 29 Why et 10 Check modifiés relus ; faits et publics identiques sur 252 actions. Dix inspections e331 sont réutilisées par identité des publics ; A218 a été inspectée directement sur b525. Aucune note portée sur les 191 actions non relues. |
| decisiveCoverage | 5.0/5 | Présence mécanique des trois champs aux moments détectés dans la portée relue de ce reçu. Le nombre de moments peut changer avec les clauses ; ce comptage ne vaut ni qualité ni admission. |

Présence mécanique sur les moments inclus : 30/30. Sur le reçu complet : 49/49 ; ce dernier ratio n’étend pas la note au jeu entier.

## Actions exactes à ouvrir dans Playground

Ouvrir le rejeu du run 48479717980 / artefact 16370232344, puis le jeu et le niveau indiqués. Les numéros A sont les séquences globales de la session, pas le rang dans le niveau.

- Niveau 1, actions A1, A7, A8, A9, A12, A13 : Jauges identifiées, commandes inconnues et écrêtage de longueur.

- Niveau 2, actions A14, A15, A16, A17, A25, A26, A27, A51 : Commande sans effet, effet mesuré, test du retour puis route vers la cible.

- Niveau 5, actions A123, A124, A125, A126, A127, A144, A145, A146 : Déplacer un marqueur déjà aligné pour dégager l’autre assemblage, puis le restaurer.

- Niveau 6, actions A147, A148, A149, A171 : Pivot encore inconnu : un Check, deux destinations alternatives.

- Niveau 8, actions A217, A218, A219, A220, A221, A222, A247, A248, A249, A250, A251, A252 : Même barre bleue pour départager les sens quand le marqueur ne bouge pas ; alignement final.

## Exemples avant/après à action identique

### Niveau 2, A16 — Why

**Hérité exact :** The previous press extended the bar and moved the marker. Test its companion button before planning to use that motion in reverse.

**Composé e331 :** The earlier press extended the orange bar at pixel (11, 40). SIC tests the orange control at pixel (7, 58) to verify the reverse movement.

**Composé b525 :** The earlier press extended the orange bar at pixel (11, 40). The earlier press moved the brown mark at pixel (17, 38) to pixel (20, 38). SIC tests the orange control at pixel (7, 58) to verify the reverse movement for a later route.

La pression précédente a déplacé le marqueur selon pending.shift. Ce résultat est rappelé avec ses deux positions avant de tester le retour qui sera nécessaire au trajet suivant.

Preuve : faits, evidence, capturedAt et receipt de cette ligne dans le JSON ; les textes proviennent tous de la même séquence native.
### Niveau 3, A52 — Why

**Hérité exact :** The marked bars need a clear path. This press first changes the bar starting at row 19, column 28 to make room along the route. SIC searches by number of presses and starts with the first complete route it finds. 37 presses remain on the route to alignment. 7 of the 11 other buttons give a clear immediate move. 4 would take a bar outside its measured limits.

**Composé e331 :** The red control at pixel (11, 49) can shorten the red bar at pixel (28, 19). The projected movement gives the clearance to the route of the marked bars. The selected route requires 37 remaining presses. The search found the complete route first.

**Composé b525 :** The red control at pixel (11, 49) can shorten the red bar at pixel (28, 19). The projected movement gives the clearance to the route of the marked bars. The selected route requires 37 remaining presses. The search ranks the routes by the count of the presses. The search found the complete route first. 7 of 11 other controls give a clear move. 4 other controls would move a bar outside the measured limits.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Preuve : faits, evidence, capturedAt et receipt de cette ligne dans le JSON ; les textes proviennent tous de la même séquence native.
### Niveau 6, A147 — Check

**Hérité exact :** Compare the bars around the pivot at row 11, column 41. The moving marker would finish at row 2, column 44 in one direction or at row 20, column 38 in the reverse direction.

**Composé e331 :** Check whether the yellow bar at pixel (41, 10) has the width of 3 pixels and the height of 8 pixels at pixel (40, 4). Check whether the blue bar at pixel (49, 11) has the width of 5 pixels and the height of 3 pixels at pixel (41, 1). Check whether the brown mark at pixel (50, 14) moves to pixel (44, 2). Check whether 1 other bar remains unchanged or Check whether the yellow bar at pixel (41, 10) has the width of 3 pixels and the height of 8 pixels at pixel (40, 11). Check whether the blue bar at pixel (49, 11) has the width of 5 pixels and the height of 3 pixels at pixel (37, 19). Check whether the brown mark at pixel (50, 14) moves to pixel (38, 20). Check whether 1 other bar remains unchanged.

**Composé b525 :** Compare the bars around the center of the rotation at pixel (41, 11). Check whether the brown mark at pixel (50, 14) reaches pixel (44, 2) or the brown mark at pixel (50, 14) reaches pixel (38, 20).

La comparaison des barres précède un seul Check dont or relie les deux positions possibles du même marqueur. Les deux destinations héritées sont conservées sans une seconde suite de Check sous l’alternative.

Preuve : faits, evidence, capturedAt et receipt de cette ligne dans le JSON ; les textes proviennent tous de la même séquence native.
### Niveau 8, A218 — Check

**Hérité exact :** Compare the bars around the pivot at row 34, column 50. The same bar would occupy 3 × 2 pixels starting at row 30, column 49 in one direction or 3 × 2 pixels starting at row 37, column 49 in the reverse direction.

**Composé e331 :** Check whether the blue bar at pixel (53, 33) has the width of 3 pixels and the height of 2 pixels at pixel (49, 30). Check whether the orange bar at pixel (49, 37) has the width of 2 pixels and the height of 3 pixels at pixel (53, 33). Check whether the red bar at pixel (49, 30) has the width of 2 pixels and the height of 3 pixels at pixel (46, 33). Check whether the green bar at pixel (43, 33) has the width of 3 pixels and the height of 5 pixels at pixel (49, 37). Check whether the brown mark at pixel (20, 8) stays in place. Check whether 10 other bars remain unchanged or Check whether the blue bar at pixel (53, 33) has the width of 3 pixels and the height of 2 pixels at pixel (49, 37). Check whether the orange bar at pixel (49, 37) has the width of 2 pixels and the height of 3 pixels at pixel (46, 33). Check whether the red bar at pixel (49, 30) has the width of 2 pixels and the height of 3 pixels at pixel (53, 33). Check whether the green bar at pixel (43, 33) has the width of 3 pixels and the height of 5 pixels at pixel (49, 27). Check whether the brown mark at pixel (20, 8) stays in place. Check whether 10 other bars remain unchanged.

**Composé b525 :** Compare the bars around the center of the rotation at pixel (50, 34). Check whether the blue bar at pixel (53, 33) has the width of 3 pixels and the height of 2 pixels at pixel (49, 30) or the blue bar at pixel (53, 33) has the width of 3 pixels and the height of 2 pixels at pixel (49, 37).

Le marqueur ne départage pas les deux sens. Le contrôle compare les barres autour du pivot, puis décrit deux empreintes alternatives de la même barre bleue à (53,33), avec un seul Check. Les faits before/expected gardent toute la géométrie ; le triptyque natif confirme l’élément.

Preuve : faits, evidence, capturedAt et receipt de cette ligne dans le JSON ; les textes proviennent tous de la même séquence native.

## Revue chronologique complète de la portée

### Niveau 1, action globale 1

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** Two green marks share the color of the unfinished gauge. Both are untested, so SIC starts with the rightmost mark. The selected mark is at row 22, column 46.

**Composé :** 2 untested controls share the color of the green gauge at pixel (29, 10). The green control at pixel (46, 22) ranks first as the rightmost control with the positional order. SIC tests the green control at pixel (46, 22) to identify the control of the green gauge at pixel (29, 10).

Les deux commandes encore non testées sont dites explicitement inconnues ; le bouton, la jauge correspondante et la règle à éprouver sont localisés.

Méthode : `native_delta_reread`.

**Check — hérité :** Check whether this gauge grows while the other gauges stay fixed.

**Composé :** Check whether the green control at pixel (46, 22) extends the green gauge at pixel (29, 10). Check whether the other gauges keep the same length.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The matching gauge went from 5 to 8 pixels. The other gauges kept their lengths.

**Composé :** 11 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The matching gauge went from 5 to 8 pixels. The other gauges kept their lengths.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 1, action globale 2

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** A previous press increased this gauge by 3 pixels. It still needs 16 pixels to reach the visible mark.

**Composé :** The earlier press of the green control at pixel (46, 22) increased the length of the green gauge at pixel (29, 10) by 3 pixels. The green gauge at pixel (29, 10) needs 16 pixels to reach the mark at pixel (53, 11).

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The gauge should grow from 8 to 11 pixels. The other gauges should stay fixed.

**Composé :** Check whether the length of the green gauge at pixel (29, 10) increases from 8 pixels to 11 pixels. Check whether the other gauges keep the same length.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The matching gauge went from 8 to 11 pixels. The other gauges kept their lengths.

**Composé :** 12 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The matching gauge went from 8 to 11 pixels. The other gauges kept their lengths.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 1, action globale 3

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** A previous press increased this gauge by 3 pixels. It still needs 13 pixels to reach the visible mark.

**Composé :** The return of action 2 supported the prediction. The earlier press of the green control at pixel (46, 22) increased the length of the green gauge at pixel (29, 10) by 3 pixels. The green gauge at pixel (29, 10) needs 13 pixels to reach the mark at pixel (53, 11).

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The gauge should grow from 11 to 14 pixels. The other gauges should stay fixed.

**Composé :** Check whether the length of the green gauge at pixel (29, 10) increases from 11 pixels to 14 pixels. Check whether the other gauges keep the same length.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The matching gauge went from 11 to 14 pixels. The other gauges kept their lengths.

**Composé :** 11 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The matching gauge went from 11 to 14 pixels. The other gauges kept their lengths.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 1, action globale 7

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** A previous press increased this gauge by 3 pixels. It still needs 1 pixel to reach the visible mark.

**Composé :** The return of action 6 supported the prediction. The earlier press of the green control at pixel (46, 22) increased the length of the green gauge at pixel (29, 10) by 3 pixels. The green gauge at pixel (29, 10) needs 1 pixel to reach the mark at pixel (53, 11).

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The gauge should grow from 23 to 24 pixels. The other gauges should stay fixed.

**Composé :** Check whether the length of the green gauge at pixel (29, 10) increases from 23 pixels to 24 pixels. Check whether the other gauges keep the same length.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The matching gauge went from 23 to 24 pixels. The other gauges kept their lengths.

**Composé :** 7 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The matching gauge went from 23 to 24 pixels. The other gauges kept their lengths.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 1, action globale 8

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** Two yellow marks share the color of the unfinished gauge. Both are untested, so SIC starts with the lowest mark. The selected mark is at row 45, column 25.

**Composé :** 2 untested controls share the color of the yellow gauge at pixel (10, 29). The yellow control at pixel (25, 45) ranks first as the lowest control with the positional order. SIC tests the yellow control at pixel (25, 45) to identify the control of the yellow gauge at pixel (10, 29).

Les deux commandes encore non testées sont dites explicitement inconnues ; le bouton, la jauge correspondante et la règle à éprouver sont localisés.

Méthode : `native_delta_reread`.

**Check — hérité :** Check whether this gauge grows while the other gauges stay fixed.

**Composé :** Check whether the yellow control at pixel (25, 45) extends the yellow gauge at pixel (10, 29). Check whether the other gauges keep the same length.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The matching gauge went from 8 to 11 pixels. The other gauges kept their lengths.

**Composé :** 11 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The matching gauge went from 8 to 11 pixels. The other gauges kept their lengths.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 1, action globale 9

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** A previous press increased this gauge by 3 pixels. It still needs 13 pixels to reach the visible mark.

**Composé :** The earlier press of the yellow control at pixel (25, 45) increased the length of the yellow gauge at pixel (10, 29) by 3 pixels. The yellow gauge at pixel (10, 29) needs 13 pixels to reach the mark at pixel (11, 53).

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The gauge should grow from 11 to 14 pixels. The other gauges should stay fixed.

**Composé :** Check whether the length of the yellow gauge at pixel (10, 29) increases from 11 pixels to 14 pixels. Check whether the other gauges keep the same length.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The matching gauge went from 11 to 14 pixels. The other gauges kept their lengths.

**Composé :** 12 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The matching gauge went from 11 to 14 pixels. The other gauges kept their lengths.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 1, action globale 12

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** A previous press increased this gauge by 3 pixels. It still needs 4 pixels to reach the visible mark.

**Composé :** The return of action 11 supported the prediction. The earlier press of the yellow control at pixel (25, 45) increased the length of the yellow gauge at pixel (10, 29) by 3 pixels. The yellow gauge at pixel (10, 29) needs 4 pixels to reach the mark at pixel (11, 53).

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The gauge should grow from 20 to 23 pixels. The other gauges should stay fixed.

**Composé :** Check whether the length of the yellow gauge at pixel (10, 29) increases from 20 pixels to 23 pixels. Check whether the other gauges keep the same length.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The matching gauge went from 20 to 23 pixels. The other gauges kept their lengths.

**Composé :** 11 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The matching gauge went from 20 to 23 pixels. The other gauges kept their lengths.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 1, action globale 13

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** A previous press increased this gauge by 3 pixels. It still needs 1 pixel to reach the visible mark.

**Composé :** The return of action 12 supported the prediction. The earlier press of the yellow control at pixel (25, 45) increased the length of the yellow gauge at pixel (10, 29) by 3 pixels. The yellow gauge at pixel (10, 29) needs 1 pixel to reach the mark at pixel (11, 53).

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The gauge should grow from 23 to 24 pixels. The other gauges should stay fixed.

**Composé :** Check whether the length of the yellow gauge at pixel (10, 29) increases from 23 pixels to 24 pixels. Check whether the other gauges keep the same length.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The winning animation shows the last gauge reaching its marked length. The other gauges already had their marked lengths. The game recorded another completed level.

**Composé :** SIC completed level 1.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The winning animation shows the last gauge reaching its marked length. The other gauges already had their marked lengths. The game recorded another completed level.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 2, action globale 14

Why: éligible / Check: éligible / Observed: éligible.

**Why — hérité :** Two controls match the color of the bar at row 40, column 11. SIC tries the first detected, at row 58, column 7, to see which pieces respond.

**Composé :** 2 controls match the color of the orange bar at pixel (11, 40). The orange control at pixel (7, 58) ranks first with the order of the observation. SIC tests the orange control at pixel (7, 58) to identify the affected bars.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** Check whether a bar extends and whether the marker or other bars move with it.

**Composé :** Check whether the orange control at pixel (7, 58) extends the orange bar at pixel (11, 40). Compare the positions of the other bars. Check whether the brown mark at pixel (17, 38) moves.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bars remain in the same arrangement. The markers stay in place.

**Composé :** The board did not change after Click at pixel (7, 58).

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le plateau stable est inchangé : les empreintes de frame avant/après sont identiques (a0767c292017a306). La phrase est simple et localise le clic7,58 ; elle conserve le constat de barres et marqueurs immobiles sans déclarer un mécanisme acquis. Ce champ ne valide pas Why ou Check.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 2, action globale 15

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The first control left the bars and marker in place. Test the other matching control at row 58, column 13 to see whether its effect differs.

**Composé :** 2 controls match the color of the orange bar at pixel (11, 40). The earlier press did not change the bars and the mark. SIC tests the orange control at pixel (13, 58) to identify the affected bars.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** Check whether a bar extends and whether the marker or other bars move with it.

**Composé :** Check whether the orange control at pixel (13, 58) extends the orange bar at pixel (11, 40). Compare the positions of the other bars. Check whether the brown mark at pixel (17, 38) moves.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The selected bar extended by 3 pixels. The marker moved with that extension to row 38, column 20. 3 other bars moved by the same amount.

**Composé :** 45 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The selected bar extended by 3 pixels. The marker moved with that extension to row 38, column 20. 3 other bars moved by the same amount.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 2, action globale 16

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The previous press extended the bar and moved the marker. Test its companion button before planning to use that motion in reverse.

**Composé :** The earlier press extended the orange bar at pixel (11, 40). The earlier press moved the brown mark at pixel (17, 38) to pixel (20, 38). SIC tests the orange control at pixel (7, 58) to verify the reverse movement for a later route.

La pression précédente a déplacé le marqueur selon pending.shift. Ce résultat est rappelé avec ses deux positions avant de tester le retour qui sera nécessaire au trajet suivant.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 40, column 11 turns from horizontal to vertical. The bar starting at row 40, column 16 shifts to row 40, column 13. 2 bars also change. The marker at row 38, column 20 moves to row 38, column 17.

**Composé :** Check whether the orange bar at pixel (11, 40) has the width of 2 pixels and the height of 3 pixels at pixel (11, 40). Check whether the cyan bar at pixel (16, 40) moves to pixel (13, 40). Check whether the yellow bar at pixel (17, 37) moves to pixel (14, 37). Check whether the green bar at pixel (19, 38) moves to pixel (16, 38). Check whether the brown mark at pixel (20, 38) moves to pixel (17, 38).

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The companion button restored the original positions of the bars and the marker. This confirms that the measured motion can be reversed.

**Composé :** 44 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The companion button restored the original positions of the bars and the marker. This confirms that the measured motion can be reversed.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 2, action globale 17

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** Two controls match the color of the bar at row 40, column 13. SIC tries the first detected, at row 58, column 22, to see which pieces respond.

**Composé :** 2 controls match the color of the cyan bar at pixel (13, 40). The cyan control at pixel (22, 58) ranks first with the order of the observation. SIC tests the cyan control at pixel (22, 58) to identify the affected bars.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** Check whether a bar extends and whether the marker or other bars move with it.

**Composé :** Check whether the cyan control at pixel (22, 58) extends the cyan bar at pixel (13, 40). Compare the positions of the other bars. Check whether the brown mark at pixel (17, 38) moves.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bars remain in the same arrangement. The markers stay in place.

**Composé :** 1 pixel changed.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bars remain in the same arrangement. The markers stay in place.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 2, action globale 25

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The previous press extended the bar and moved the marker. Test its companion button before planning to use that motion in reverse.

**Composé :** The earlier press extended the green bar at pixel (16, 38). The earlier press moved the brown mark at pixel (17, 38) to pixel (17, 41). SIC tests the green control at pixel (52, 58) to verify the reverse movement for a later route.

La pression précédente a déplacé le marqueur selon pending.shift. Ce résultat est rappelé avec ses deux positions avant de tester le retour qui sera nécessaire au trajet suivant.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 38, column 16 turns from vertical to horizontal. The marker at row 41, column 17 moves to row 38, column 17.

**Composé :** Check whether the green bar at pixel (16, 38) has the width of 3 pixels and the height of 2 pixels at pixel (16, 38). Check whether the brown mark at pixel (17, 41) moves to pixel (17, 38). Check whether 3 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The companion button restored the original positions of the bars and the marker. This confirms that the measured motion can be reversed.

**Composé :** 10 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The companion button restored the original positions of the bars and the marker. This confirms that the measured motion can be reversed.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 2, action globale 26

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** A shortest route to the target at row 32, column 53 starts by extending the bar at row 40, column 11. The projected movement keeps the bars clear of the divider. 26 presses remain on the route to alignment.

**Composé :** The orange control at pixel (13, 58) can extend the orange bar at pixel (11, 40). The alignment requires the arrival of the brown mark at pixel (17, 38) at pixel (53, 32). The current press can move the brown mark at pixel (17, 38) to pixel (20, 38). The retained route would leave the brown mark at pixel (17, 38) at pixel (50, 32) if SIC does not issue the current press. The shortest route avoids the separator. The selected route requires 26 remaining presses.

Le plus court trajet évite le séparateur, vise la cible et justifie la pression actuelle. Le contrefactuel reste limité à l’omission de cette pression, sans transformer sa prévision en retour observé.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 40, column 11 turns from vertical to horizontal. The bar starting at row 40, column 13 shifts to row 40, column 16. 2 bars also change. The marker at row 38, column 17 moves to row 38, column 20.

**Composé :** Check whether the orange bar at pixel (11, 40) has the width of 5 pixels and the height of 3 pixels at pixel (11, 40). Check whether the cyan bar at pixel (13, 40) moves to pixel (16, 40). Check whether the yellow bar at pixel (14, 37) moves to pixel (17, 37). Check whether the green bar at pixel (16, 38) moves to pixel (19, 38). Check whether the brown mark at pixel (17, 38) moves to pixel (20, 38).

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 40, column 11 turns from vertical to horizontal. The bar starting at row 40, column 13 shifts to row 40, column 16. 2 bars also change. The marker at row 38, column 17 moves to row 38, column 20.

**Composé :** 45 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 40, column 11 turns from vertical to horizontal. The bar starting at row 40, column 13 shifts to row 40, column 16. 2 bars also change. The marker at row 38, column 17 moves to row 38, column 20.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 2, action globale 27

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** A shortest route to the target at row 32, column 53 starts by extending the bar at row 40, column 11. The projected movement keeps the bars clear of the divider. 25 presses remain on the route to alignment.

**Composé :** The orange control at pixel (13, 58) can extend the orange bar at pixel (11, 40). The alignment requires the arrival of the brown mark at pixel (20, 38) at pixel (53, 32). The current press can move the brown mark at pixel (20, 38) to pixel (23, 38). The retained route would leave the brown mark at pixel (20, 38) at pixel (50, 32) if SIC does not issue the current press. The shortest route avoids the separator. The selected route requires 25 remaining presses.

Le plus court trajet évite le séparateur, vise la cible et justifie la pression actuelle. Le contrefactuel reste limité à l’omission de cette pression, sans transformer sa prévision en retour observé.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 40, column 11 lengthens from 5 to 8 pixels. The bar starting at row 40, column 16 shifts to row 40, column 19. 2 bars also change. The marker at row 38, column 20 moves to row 38, column 23.

**Composé :** Check whether the orange bar at pixel (11, 40) has the width of 8 pixels and the height of 3 pixels at pixel (11, 40). Check whether the cyan bar at pixel (16, 40) moves to pixel (19, 40). Check whether the yellow bar at pixel (17, 37) moves to pixel (20, 37). Check whether the green bar at pixel (19, 38) moves to pixel (22, 38). Check whether the brown mark at pixel (20, 38) moves to pixel (23, 38).

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 40, column 11 lengthens from 5 to 8 pixels. The bar starting at row 40, column 16 shifts to row 40, column 19. 2 bars also change. The marker at row 38, column 20 moves to row 38, column 23.

**Composé :** 44 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 40, column 11 lengthens from 5 to 8 pixels. The bar starting at row 40, column 16 shifts to row 40, column 19. 2 bars also change. The marker at row 38, column 20 moves to row 38, column 23.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 2, action globale 51

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** A shortest route to the target at row 32, column 53 starts by extending the bar at row 14, column 52. The projected movement keeps the bars clear of the divider. 1 press remains on the route to alignment.

**Composé :** The green control at pixel (58, 58) can extend the green bar at pixel (52, 14). The alignment requires the arrival of the brown mark at pixel (53, 29) at pixel (53, 32). The current press can move the brown mark at pixel (53, 29) to pixel (53, 32). The retained route would leave the brown mark at pixel (53, 29) at pixel (53, 29) if SIC does not issue the current press. The shortest route avoids the separator. The selected route requires 1 remaining press.

Le plus court trajet évite le séparateur, vise la cible et justifie la pression actuelle. Le contrefactuel reste limité à l’omission de cette pression, sans transformer sa prévision en retour observé.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 14, column 52 lengthens from 17 to 20 pixels. The marker at row 29, column 53 moves to its target at row 32, column 53.

**Composé :** Check whether the green bar at pixel (52, 14) has the width of 3 pixels and the height of 20 pixels at pixel (52, 14). Check whether the brown mark at pixel (53, 29) moves to the marked target at pixel (53, 32). Check whether 3 other bars remain unchanged.

La destination projetée est appelée marked target uniquement lorsqu’elle correspond à une cible réellement capturée. Les autres barres, marqueurs et éléments fixes restent distingués.

Méthode : `native_delta_reread`.

**Observed — hérité :** The winning animation shows the moving marker between the four target marks and the linked bars in their predicted positions. The game recorded another completed level.

**Composé :** SIC completed level 2.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The winning animation shows the moving marker between the four target marks and the linked bars in their predicted positions. The game recorded another completed level.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 3, action globale 52

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The marked bars need a clear path. This press first changes the bar starting at row 19, column 28 to make room along the route. SIC searches by number of presses and starts with the first complete route it finds. 37 presses remain on the route to alignment. 7 of the 11 other buttons give a clear immediate move. 4 would take a bar outside its measured limits.

**Composé :** The red control at pixel (11, 49) can shorten the red bar at pixel (28, 19). The projected movement gives the clearance to the route of the marked bars. The selected route requires 37 remaining presses. The search ranks the routes by the count of the presses. The search found the complete route first. 7 of 11 other controls give a clear move. 4 other controls would move a bar outside the measured limits.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 19, column 28 shortens from 20 to 17 pixels. The bar starting at row 16, column 28 shifts to row 19, column 28. The markers stay in place.

**Composé :** Check whether the red bar at pixel (28, 19) has the width of 3 pixels and the height of 17 pixels at pixel (28, 22). Check whether the light gray bar at pixel (28, 16) moves to pixel (28, 19). Check whether the brown mark at pixel (8, 29) stays in place. Check whether the brown mark at pixel (50, 5) stays in place. Check whether 7 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 19, column 28 shortens from 20 to 17 pixels. The bar starting at row 16, column 28 shifts to row 19, column 28. The markers stay in place.

**Composé :** 144 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 19, column 28 shortens from 20 to 17 pixels. The bar starting at row 16, column 28 shifts to row 19, column 28. The markers stay in place.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 3, action globale 53

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The marked bars need a clear path. This press first changes the bar starting at row 22, column 40 to make room along the route. This is the next press of the complete route SIC found earlier. 36 presses remain on the route to alignment. 5 of the 11 other buttons give a clear immediate move. 2 would cause overlaps. 4 would take a bar outside its measured limits.

**Composé :** The orange control at pixel (49, 49) can shorten the orange bar at pixel (40, 22). The projected movement gives the clearance to the route of the marked bars. The retained route requires 36 remaining presses. 5 of 11 other controls give a clear move. 2 other controls would produce the overlap of the bars. 4 other controls would move a bar outside the measured limits.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 22, column 40 shortens from 17 to 14 pixels. The bar starting at row 22, column 37 shifts to row 22, column 40. The markers stay in place.

**Composé :** Check whether the orange bar at pixel (40, 22) has the width of 14 pixels and the height of 3 pixels at pixel (43, 22). Check whether the light gray bar at pixel (37, 22) moves to pixel (40, 22). Check whether the brown mark at pixel (8, 29) stays in place. Check whether the brown mark at pixel (50, 5) stays in place. Check whether 7 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 22, column 40 shortens from 17 to 14 pixels. The bar starting at row 22, column 37 shifts to row 22, column 40. The markers stay in place.

**Composé :** 109 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 22, column 40 shortens from 17 to 14 pixels. The bar starting at row 22, column 37 shifts to row 22, column 40. The markers stay in place.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 3, action globale 67

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The marked bars need a clear path. This press first changes the bar starting at row 10, column 49 to make room along the route. This is the next press of the complete route SIC found earlier. 22 presses remain on the route to alignment. 8 of the 11 other buttons give a clear immediate move. 1 would cause an overlap. 2 would take a bar outside its measured limits.

**Composé :** The orange control at pixel (49, 49) can shorten the orange bar at pixel (49, 10). The projected movement gives the clearance to the route of the marked bars. The retained route requires 22 remaining presses. 8 of 11 other controls give a clear move. 1 other control would produce the overlap of the bars. 2 other controls would move a bar outside the measured limits.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 10, column 49 shortens from 8 to 5 pixels. The bar starting at row 10, column 46 shifts to row 10, column 49. The markers stay in place.

**Composé :** Check whether the orange bar at pixel (49, 10) has the width of 5 pixels and the height of 3 pixels at pixel (52, 10). Check whether the light gray bar at pixel (46, 10) moves to pixel (49, 10). Check whether the brown mark at pixel (8, 29) stays in place. Check whether the brown mark at pixel (50, 5) stays in place. Check whether 7 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 10, column 49 shortens from 8 to 5 pixels. The bar starting at row 10, column 46 shifts to row 10, column 49. The markers stay in place.

**Composé :** 108 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 10, column 49 shortens from 8 to 5 pixels. The bar starting at row 10, column 46 shifts to row 10, column 49. The markers stay in place.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 3, action globale 68

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The marked bars need a clear path. This press first changes the bar starting at row 10, column 52 to make room along the route. This is the next press of the complete route SIC found earlier. 21 presses remain on the route to alignment. 9 of the 11 other buttons give a clear immediate move. 2 would take a bar outside its measured limits.

**Composé :** The orange control at pixel (49, 49) can shorten the orange bar at pixel (52, 10). The projected movement gives the clearance to the route of the marked bars. The retained route requires 21 remaining presses. 9 of 11 other controls give a clear move. 2 other controls would move a bar outside the measured limits.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 10, column 52 turns from horizontal to vertical. The bar starting at row 10, column 49 shifts to row 10, column 52. The markers stay in place.

**Composé :** Check whether the orange bar at pixel (52, 10) has the width of 2 pixels and the height of 3 pixels at pixel (55, 10). Check whether the light gray bar at pixel (49, 10) moves to pixel (52, 10). Check whether the brown mark at pixel (8, 29) stays in place. Check whether the brown mark at pixel (50, 5) stays in place. Check whether 7 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 10, column 52 turns from horizontal to vertical. The bar starting at row 10, column 49 shifts to row 10, column 52. The markers stay in place.

**Composé :** 108 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 10, column 52 turns from horizontal to vertical. The bar starting at row 10, column 49 shifts to row 10, column 52. The markers stay in place.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 3, action globale 69

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This press is on a collision-free route to the target at row 29, column 44. This is the next press of the complete route SIC found earlier. 20 presses remain on the route to alignment. 8 of the 11 other buttons give a clear immediate move. 3 would take a bar outside its measured limits.

**Composé :** The cyan control at pixel (36, 49) can extend the cyan bar at pixel (8, 28). The alignment requires the arrival of the brown mark at pixel (8, 29) at pixel (44, 29). The current press can move the brown mark at pixel (8, 29) to pixel (11, 29). The retained route would leave the brown mark at pixel (8, 29) at pixel (41, 29) if SIC does not issue the current press. The retained route requires 20 remaining presses. 8 of 11 other controls give a clear move. 3 other controls would move a bar outside the measured limits.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 28, column 8 turns from vertical to horizontal. The marker at row 29, column 8 moves to row 29, column 11.

**Composé :** Check whether the cyan bar at pixel (8, 28) has the width of 5 pixels and the height of 3 pixels at pixel (8, 28). Check whether the brown mark at pixel (8, 29) moves to pixel (11, 29). Check whether the brown mark at pixel (50, 5) stays in place. Check whether 8 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 28, column 8 turns from vertical to horizontal. The marker at row 29, column 8 moves to row 29, column 11.

**Composé :** 11 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 28, column 8 turns from vertical to horizontal. The marker at row 29, column 8 moves to row 29, column 11.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 4, action globale 106

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The marked bars need a clear path. This press first changes the bar starting at row 16, column 46 to make room along the route. This is the next press of the complete route SIC found earlier. 13 presses remain on the route to alignment. 7 of the 9 other buttons give a clear immediate move. 2 would take a bar outside its measured limits.

**Composé :** The red control at pixel (58, 58) can extend the red bar at pixel (46, 16). The projected movement gives the clearance to the route of the marked bars. The retained route requires 13 remaining presses. 7 of 9 other controls give a clear move. 2 other controls would move a bar outside the measured limits.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 13, column 46 shifts to row 10, column 46. The bar starting at row 16, column 46 lengthens from 8 to 11 pixels. The markers stay in place.

**Composé :** Check whether the yellow bar at pixel (46, 13) moves to pixel (46, 10). Check whether the red bar at pixel (46, 16) has the width of 3 pixels and the height of 11 pixels at pixel (46, 13). Check whether the brown mark at pixel (32, 44) stays in place. Check whether 7 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 13, column 46 shifts to row 10, column 46. The bar starting at row 16, column 46 lengthens from 8 to 11 pixels. The markers stay in place.

**Composé :** 19 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 13, column 46 shifts to row 10, column 46. The bar starting at row 16, column 46 lengthens from 8 to 11 pixels. The markers stay in place.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 4, action globale 107

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The marked bars need a clear path. This press first changes the bar starting at row 13, column 46 to make room along the route. This is the next press of the complete route SIC found earlier. 12 presses remain on the route to alignment. 7 of the 9 other buttons give a clear immediate move. 2 would take a bar outside its measured limits.

**Composé :** The red control at pixel (58, 58) can extend the red bar at pixel (46, 13). The projected movement gives the clearance to the route of the marked bars. The retained route requires 12 remaining presses. 7 of 9 other controls give a clear move. 2 other controls would move a bar outside the measured limits.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 10, column 46 shifts to row 7, column 46. The bar starting at row 13, column 46 lengthens from 11 to 14 pixels. The markers stay in place.

**Composé :** Check whether the yellow bar at pixel (46, 10) moves to pixel (46, 7). Check whether the red bar at pixel (46, 13) has the width of 3 pixels and the height of 14 pixels at pixel (46, 10). Check whether the brown mark at pixel (32, 44) stays in place. Check whether 7 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 10, column 46 shifts to row 7, column 46. The bar starting at row 13, column 46 lengthens from 11 to 14 pixels. The markers stay in place.

**Composé :** 18 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 10, column 46 shifts to row 7, column 46. The bar starting at row 13, column 46 lengthens from 11 to 14 pixels. The markers stay in place.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 4, action globale 108

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control changes 5 bars together. The projected motion keeps their paths clear. This is the next press of the complete route SIC found earlier. 11 presses remain on the route to alignment. 7 of the 9 other buttons give a clear immediate move. 2 would take a bar outside its measured limits.

**Composé :** The yellow control at pixel (35, 55) can extend the yellow bar at pixel (52, 4), the yellow bar at pixel (11, 1), the yellow bar at pixel (46, 7), the yellow bar at pixel (20, 46), and the yellow bar at pixel (31, 43). The projected movement preserves the clearance of 5 bars. The retained route requires 11 remaining presses. 7 of 9 other controls give a clear move. 2 other controls would move a bar outside the measured limits.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 4, column 52 turns from vertical to horizontal. The bar starting at row 1, column 11 turns from vertical to horizontal. 3 bars also change. The marker at row 44, column 32 moves to row 41, column 32.

**Composé :** Check whether the yellow bar at pixel (52, 4) has the width of 5 pixels and the height of 3 pixels at pixel (49, 4). Check whether the yellow bar at pixel (11, 1) has the width of 5 pixels and the height of 3 pixels at pixel (11, 1). Check whether the yellow bar at pixel (46, 7) has the width of 5 pixels and the height of 3 pixels at pixel (43, 7). Check whether the yellow bar at pixel (20, 46) has the width of 5 pixels and the height of 3 pixels at pixel (20, 46). Check whether the yellow bar at pixel (31, 43) has the width of 3 pixels and the height of 5 pixels at pixel (31, 40). Check whether the brown mark at pixel (32, 44) moves to pixel (32, 41). Check whether 4 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 4, column 52 turns from vertical to horizontal. The bar starting at row 1, column 11 turns from vertical to horizontal. 3 bars also change. The marker at row 44, column 32 moves to row 41, column 32.

**Composé :** 47 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 4, column 52 turns from vertical to horizontal. The bar starting at row 1, column 11 turns from vertical to horizontal. 3 bars also change. The marker at row 44, column 32 moves to row 41, column 32.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 4, action globale 109

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control changes 5 bars together. The projected motion keeps their paths clear. This is the next press of the complete route SIC found earlier. 10 presses remain on the route to alignment. 8 of the 9 other buttons give a clear immediate move. 1 would take a bar outside its measured limits.

**Composé :** The yellow control at pixel (35, 55) can extend the yellow bar at pixel (49, 4), the yellow bar at pixel (11, 1), the yellow bar at pixel (43, 7), the yellow bar at pixel (20, 46), and the yellow bar at pixel (31, 40). The projected movement preserves the clearance of 5 bars. The retained route requires 10 remaining presses. 8 of 9 other controls give a clear move. 1 other control would move a bar outside the measured limits.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 4, column 49 lengthens from 5 to 8 pixels. The bar starting at row 1, column 11 lengthens from 5 to 8 pixels. 3 bars also change. The marker at row 41, column 32 moves to row 38, column 32.

**Composé :** Check whether the yellow bar at pixel (49, 4) has the width of 8 pixels and the height of 3 pixels at pixel (46, 4). Check whether the yellow bar at pixel (11, 1) has the width of 8 pixels and the height of 3 pixels at pixel (11, 1). Check whether the yellow bar at pixel (43, 7) has the width of 8 pixels and the height of 3 pixels at pixel (40, 7). Check whether the yellow bar at pixel (20, 46) has the width of 8 pixels and the height of 3 pixels at pixel (20, 46). Check whether the yellow bar at pixel (31, 40) has the width of 3 pixels and the height of 8 pixels at pixel (31, 37). Check whether the brown mark at pixel (32, 41) moves to pixel (32, 38). Check whether 4 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 4, column 49 lengthens from 5 to 8 pixels. The bar starting at row 1, column 11 lengthens from 5 to 8 pixels. 3 bars also change. The marker at row 41, column 32 moves to row 38, column 32.

**Composé :** 46 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 4, column 49 lengthens from 5 to 8 pixels. The bar starting at row 1, column 11 lengthens from 5 to 8 pixels. 3 bars also change. The marker at row 41, column 32 moves to row 38, column 32.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 4, action globale 118

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control changes 5 bars together. The projected motion keeps their paths clear. This is the next press of the complete route SIC found earlier. 1 press remains on the route to alignment. 3 of the 9 other buttons give a clear immediate move. 5 would cause overlaps. 1 would take a bar outside its measured limits.

**Composé :** The yellow control at pixel (35, 55) can extend the yellow bar at pixel (22, 4), the yellow bar at pixel (11, 1), the yellow bar at pixel (16, 7), the yellow bar at pixel (20, 46), and the yellow bar at pixel (31, 13). The projected movement preserves the clearance of 5 bars. The retained route requires 1 remaining press. 3 of 9 other controls give a clear move. 5 other controls would produce the overlap of the bars. 1 other control would move a bar outside the measured limits.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 4, column 22 lengthens from 32 to 35 pixels. The bar starting at row 1, column 11 lengthens from 32 to 35 pixels. 3 bars also change. The marker at row 14, column 32 moves to its target at row 11, column 32.

**Composé :** Check whether the yellow bar at pixel (22, 4) has the width of 35 pixels and the height of 3 pixels at pixel (19, 4). Check whether the yellow bar at pixel (11, 1) has the width of 35 pixels and the height of 3 pixels at pixel (11, 1). Check whether the yellow bar at pixel (16, 7) has the width of 35 pixels and the height of 3 pixels at pixel (13, 7). Check whether the yellow bar at pixel (20, 46) has the width of 35 pixels and the height of 3 pixels at pixel (20, 46). Check whether the yellow bar at pixel (31, 13) has the width of 3 pixels and the height of 35 pixels at pixel (31, 10). Check whether the brown mark at pixel (32, 14) moves to the marked target at pixel (32, 11). Check whether 4 other bars remain unchanged.

La destination projetée est appelée marked target uniquement lorsqu’elle correspond à une cible réellement capturée. Les autres barres, marqueurs et éléments fixes restent distingués.

Méthode : `native_delta_reread`.

**Observed — hérité :** The winning animation shows every marked bar reaching its target with the other bars in their predicted positions. The game recorded another completed level.

**Composé :** SIC completed level 4.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The winning animation shows every marked bar reaching its target with the other bars in their predicted positions. The game recorded another completed level.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 5, action globale 119

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The marked bars need a clear path. This press first changes the bar starting at row 31, column 34 to make room along the route. SIC searches by number of presses and starts with the first complete route it finds. 28 presses remain on the route to alignment. 5 of the 7 other buttons give a clear immediate move. 2 would take a bar outside its measured limits.

**Composé :** The blue control at pixel (7, 58) can shorten the blue bar at pixel (34, 31). The projected movement gives the clearance to the route of the marked bars. The selected route requires 28 remaining presses. The search ranks the routes by the count of the presses. The search found the complete route first. 5 of 7 other controls give a clear move. 2 other controls would move a bar outside the measured limits.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 31, column 34 shortens from 23 to 20 pixels. The bar starting at row 31, column 31 shifts to row 31, column 34. The markers stay in place.

**Composé :** Check whether the blue bar at pixel (34, 31) has the width of 20 pixels and the height of 3 pixels at pixel (37, 31). Check whether the light gray bar at pixel (31, 31) moves to pixel (34, 31). Check whether the brown mark at pixel (11, 11) stays in place. Check whether the brown mark at pixel (38, 26) stays in place. Check whether 8 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 31, column 34 shortens from 23 to 20 pixels. The bar starting at row 31, column 31 shifts to row 31, column 34. The markers stay in place.

**Composé :** 108 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 31, column 34 shortens from 23 to 20 pixels. The bar starting at row 31, column 31 shifts to row 31, column 34. The markers stay in place.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 5, action globale 123

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control changes 2 bars together. The projected motion keeps their paths clear. This is the next press of the complete route SIC found earlier. 24 presses remain on the route to alignment. 5 of the 7 other buttons give a clear immediate move. 1 would cause an overlap. 1 would take a bar outside its measured limits.

**Composé :** The green control at pixel (43, 58) can extend the green bar at pixel (11, 19) and the green bar at pixel (55, 34). The projected movement preserves the clearance of 2 bars. The retained route requires 24 remaining presses. 5 of 7 other controls give a clear move. 1 other control would produce the overlap of the bars. 1 other control would move a bar outside the measured limits.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 31, column 37 shifts to row 28, column 37. The bar starting at row 19, column 11 turns from vertical to horizontal. 2 bars also change. The marker at row 20, column 11 moves to row 20, column 14.

**Composé :** Check whether the blue bar at pixel (37, 31) moves to pixel (37, 28). Check whether the green bar at pixel (11, 19) has the width of 5 pixels and the height of 3 pixels at pixel (11, 19). Check whether the green bar at pixel (55, 34) has the width of 3 pixels and the height of 5 pixels at pixel (55, 31). Check whether the light gray bar at pixel (34, 31) moves to pixel (34, 28). Check whether the brown mark at pixel (11, 20) moves to pixel (14, 20). Check whether the brown mark at pixel (38, 26) stays in place. Check whether 6 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 31, column 37 shifts to row 28, column 37. The bar starting at row 19, column 11 turns from vertical to horizontal. 2 bars also change. The marker at row 20, column 11 moves to row 20, column 14.

**Composé :** 154 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 31, column 37 shifts to row 28, column 37. The bar starting at row 19, column 11 turns from vertical to horizontal. 2 bars also change. The marker at row 20, column 11 moves to row 20, column 14.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 5, action globale 124

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The other assembly needs room. Move this marker off its target temporarily so the other bars can pass. This is the next press of the complete route SIC found earlier. 23 presses remain on the route to alignment. 5 of the 7 other buttons give a clear immediate move. 2 would cause overlaps.

**Composé :** The cyan control at pixel (52, 58) can shorten the cyan bar at pixel (23, 25). The current press releases the earlier alignment temporarily to give the clearance to the other assembly. The retained route requires 23 remaining presses. 5 of 7 other controls give a clear move. 2 other controls would produce the overlap of the bars.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 25, column 23 shortens from 17 to 14 pixels. The marker at row 26, column 38 moves to row 26, column 35.

**Composé :** Check whether the cyan bar at pixel (23, 25) has the width of 14 pixels and the height of 3 pixels at pixel (23, 25). Check whether the brown mark at pixel (14, 20) stays in place. Check whether the brown mark at pixel (38, 26) moves to pixel (35, 26). Check whether 9 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 25, column 23 shortens from 17 to 14 pixels. The marker at row 26, column 38 moves to row 26, column 35.

**Composé :** 7 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 25, column 23 shortens from 17 to 14 pixels. The marker at row 26, column 38 moves to row 26, column 35.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 5, action globale 125

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This press is on a collision-free route to the target at row 26, column 38. This is the next press of the complete route SIC found earlier. 22 presses remain on the route to alignment. 5 of the 7 other buttons give a clear immediate move. 2 would cause overlaps.

**Composé :** The cyan control at pixel (52, 58) can shorten the cyan bar at pixel (23, 25). The alignment requires the arrival of the brown mark at pixel (14, 20) at pixel (23, 38). The overlap of the bars would block the route of the marked target at pixel (23, 38) after 1 press if SIC does not issue the current press. The retained route requires 22 remaining presses. 5 of 7 other controls give a clear move. 2 other controls would produce the overlap of the bars.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 25, column 23 shortens from 14 to 11 pixels. The marker at row 26, column 35 moves to row 26, column 32.

**Composé :** Check whether the cyan bar at pixel (23, 25) has the width of 11 pixels and the height of 3 pixels at pixel (23, 25). Check whether the brown mark at pixel (14, 20) stays in place. Check whether the brown mark at pixel (35, 26) moves to pixel (32, 26). Check whether 9 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 25, column 23 shortens from 14 to 11 pixels. The marker at row 26, column 35 moves to row 26, column 32.

**Composé :** 10 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 25, column 23 shortens from 14 to 11 pixels. The marker at row 26, column 35 moves to row 26, column 32.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 5, action globale 126

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control changes 2 bars together. The projected motion keeps their paths clear. This is the next press of the complete route SIC found earlier. 21 presses remain on the route to alignment. 6 of the 7 other buttons give a clear immediate move. 1 would cause an overlap.

**Composé :** The green control at pixel (43, 58) can extend the green bar at pixel (11, 19) and the green bar at pixel (55, 31). The projected movement preserves the clearance of 2 bars. The retained route requires 21 remaining presses. 6 of 7 other controls give a clear move. 1 other control would produce the overlap of the bars.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 28, column 37 shifts to row 25, column 37. The bar starting at row 19, column 11 lengthens from 5 to 8 pixels. 2 bars also change. The marker at row 20, column 14 moves to row 20, column 17.

**Composé :** Check whether the blue bar at pixel (37, 28) moves to pixel (37, 25). Check whether the green bar at pixel (11, 19) has the width of 8 pixels and the height of 3 pixels at pixel (11, 19). Check whether the green bar at pixel (55, 31) has the width of 3 pixels and the height of 8 pixels at pixel (55, 28). Check whether the light gray bar at pixel (34, 28) moves to pixel (34, 25). Check whether the brown mark at pixel (14, 20) moves to pixel (17, 20). Check whether the brown mark at pixel (32, 26) stays in place. Check whether 6 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 28, column 37 shifts to row 25, column 37. The bar starting at row 19, column 11 lengthens from 5 to 8 pixels. 2 bars also change. The marker at row 20, column 14 moves to row 20, column 17.

**Composé :** 150 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 28, column 37 shifts to row 25, column 37. The bar starting at row 19, column 11 lengthens from 5 to 8 pixels. 2 bars also change. The marker at row 20, column 14 moves to row 20, column 17.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 5, action globale 127

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control changes 2 bars together. The projected motion keeps their paths clear. This is the next press of the complete route SIC found earlier. 20 presses remain on the route to alignment. 2 of the 7 other buttons give a clear immediate move. 5 would cause overlaps.

**Composé :** The green control at pixel (43, 58) can extend the green bar at pixel (11, 19) and the green bar at pixel (55, 28). The projected movement preserves the clearance of 2 bars. The retained route requires 20 remaining presses. 2 of 7 other controls give a clear move. 5 other controls would produce the overlap of the bars.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 25, column 37 shifts to row 22, column 37. The bar starting at row 19, column 11 lengthens from 8 to 11 pixels. 2 bars also change. The marker at row 20, column 17 moves to row 20, column 20.

**Composé :** Check whether the blue bar at pixel (37, 25) moves to pixel (37, 22). Check whether the green bar at pixel (11, 19) has the width of 11 pixels and the height of 3 pixels at pixel (11, 19). Check whether the green bar at pixel (55, 28) has the width of 3 pixels and the height of 11 pixels at pixel (55, 25). Check whether the light gray bar at pixel (34, 25) moves to pixel (34, 22). Check whether the brown mark at pixel (17, 20) moves to pixel (20, 20). Check whether the brown mark at pixel (32, 26) stays in place. Check whether 6 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 25, column 37 shifts to row 22, column 37. The bar starting at row 19, column 11 lengthens from 8 to 11 pixels. 2 bars also change. The marker at row 20, column 17 moves to row 20, column 20.

**Composé :** 151 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 25, column 37 shifts to row 22, column 37. The bar starting at row 19, column 11 lengthens from 8 to 11 pixels. 2 bars also change. The marker at row 20, column 17 moves to row 20, column 20.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 5, action globale 144

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control changes 2 bars together. The projected motion keeps their paths clear. This is the next press of the complete route SIC found earlier. 3 presses remain on the route to alignment. 6 of the 7 other buttons give a clear immediate move. 1 would cause an overlap.

**Composé :** The green control at pixel (43, 58) can extend the green bar at pixel (11, 37) and the green bar at pixel (55, 25). The projected movement preserves the clearance of 2 bars. The retained route requires 3 remaining presses. 6 of 7 other controls give a clear move. 1 other control would produce the overlap of the bars.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 22, column 49 shifts to row 19, column 49. The bar starting at row 37, column 11 lengthens from 11 to 14 pixels. 2 bars also change. The marker at row 38, column 20 moves to its target at row 38, column 23.

**Composé :** Check whether the blue bar at pixel (49, 22) moves to pixel (49, 19). Check whether the green bar at pixel (11, 37) has the width of 14 pixels and the height of 3 pixels at pixel (11, 37). Check whether the green bar at pixel (55, 25) has the width of 3 pixels and the height of 14 pixels at pixel (55, 22). Check whether the light gray bar at pixel (46, 22) moves to pixel (46, 19). Check whether the brown mark at pixel (20, 38) moves to the marked target at pixel (23, 38). Check whether the brown mark at pixel (32, 26) stays in place. Check whether 6 other bars remain unchanged.

La destination projetée est appelée marked target uniquement lorsqu’elle correspond à une cible réellement capturée. Les autres barres, marqueurs et éléments fixes restent distingués.

Méthode : `native_delta_reread`.

**Observed — hérité :** The bar starting at row 22, column 49 shifts to row 19, column 49. The bar starting at row 37, column 11 lengthens from 11 to 14 pixels. 2 bars also change. The marker at row 38, column 20 moves to its target at row 38, column 23.

**Composé :** 78 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 22, column 49 shifts to row 19, column 49. The bar starting at row 37, column 11 lengthens from 11 to 14 pixels. 2 bars also change. The marker at row 38, column 20 moves to its target at row 38, column 23.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 5, action globale 145

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This press is on a collision-free route to the target at row 26, column 38. This is the next press of the complete route SIC found earlier. 2 presses remain on the route to alignment. 6 of the 7 other buttons give a clear immediate move. 1 would cause an overlap.

**Composé :** The cyan control at pixel (58, 58) can extend the cyan bar at pixel (23, 25). The alignment requires the arrival of the brown mark at pixel (32, 26) at pixel (38, 26). The current press can move the brown mark at pixel (32, 26) to pixel (35, 26). The retained route would leave the brown mark at pixel (32, 26) at pixel (35, 26) if SIC does not issue the current press. The retained route requires 2 remaining presses. 6 of 7 other controls give a clear move. 1 other control would produce the overlap of the bars.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 25, column 23 lengthens from 11 to 14 pixels. The marker at row 26, column 32 moves to row 26, column 35.

**Composé :** Check whether the cyan bar at pixel (23, 25) has the width of 14 pixels and the height of 3 pixels at pixel (23, 25). Check whether the brown mark at pixel (23, 38) stays in place. Check whether the brown mark at pixel (32, 26) moves to pixel (35, 26). Check whether 9 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 25, column 23 lengthens from 11 to 14 pixels. The marker at row 26, column 32 moves to row 26, column 35.

**Composé :** 11 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 25, column 23 lengthens from 11 to 14 pixels. The marker at row 26, column 32 moves to row 26, column 35.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 5, action globale 146

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The other assembly has cleared the path. Return this marker to the target it reached earlier. This is the next press of the complete route SIC found earlier. 1 press remains on the route to alignment. 6 of the 7 other buttons give a clear immediate move. 1 would cause an overlap.

**Composé :** The cyan control at pixel (58, 58) can extend the cyan bar at pixel (23, 25). The current press restores the earlier alignment after the clearance of the other assembly. The retained route requires 1 remaining press. 6 of 7 other controls give a clear move. 1 other control would produce the overlap of the bars.

La pression choisie est reliée au dégagement ou au déplacement du marqueur concerné. Le nombre de pressions et les alternatives réellement comparées sont restitués : passage libre, chevauchement ou sortie du modèle mesuré, sans confondre ces cas.

Méthode : `native_delta_reread`.

**Check — hérité :** The bar starting at row 25, column 23 lengthens from 14 to 17 pixels. The marker at row 26, column 35 moves to its target at row 26, column 38.

**Composé :** Check whether the cyan bar at pixel (23, 25) has the width of 17 pixels and the height of 3 pixels at pixel (23, 25). Check whether the brown mark at pixel (23, 38) stays in place. Check whether the brown mark at pixel (35, 26) moves to the marked target at pixel (38, 26). Check whether 9 other bars remain unchanged.

La destination projetée est appelée marked target uniquement lorsqu’elle correspond à une cible réellement capturée. Les autres barres, marqueurs et éléments fixes restent distingués.

Méthode : `native_delta_reread`.

**Observed — hérité :** The winning animation shows every marked bar reaching its target with the other bars in their predicted positions. The game recorded another completed level.

**Composé :** SIC completed level 5.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The winning animation shows every marked bar reaching its target with the other bars in their predicted positions. The game recorded another completed level.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 147

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The route requires a turn at the pivot at row 11, column 41. Its direction is still unknown.

**Composé :** The modeled route requires the rotation of the yellow bar at pixel (41, 10) at pixel (41, 11). The direction of the rotation is unknown. The press of the yellow control at pixel (32, 49) distinguishes the clockwise rotation and the counterclockwise rotation.

Le sens du quart de tour est encore inconnu. Le pivot, les assemblages et la raison du test sont identifiés ; les deux issues restent des projections à comparer.

Méthode : `native_delta_reread`.

**Check — hérité :** Compare the bars around the pivot at row 11, column 41. The moving marker would finish at row 2, column 44 in one direction or at row 20, column 38 in the reverse direction.

**Composé :** Compare the bars around the center of the rotation at pixel (41, 11). Check whether the brown mark at pixel (50, 14) reaches pixel (44, 2) or the brown mark at pixel (50, 14) reaches pixel (38, 20).

La comparaison des barres précède un seul Check dont or relie les deux positions possibles du même marqueur. Les deux destinations héritées sont conservées sans une seconde suite de Check sous l’alternative.

Méthode : `native_delta_reread`.

**Observed — hérité :** The pivot turned by one quarter-turn and moved the attached bars.

**Composé :** 76 pixels changed.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The pivot turned by one quarter-turn and moved the attached bars.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 148

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** Turning at row 11, column 41 puts the linked bars into the orientation needed for the route around the obstacle. 24 presses remain on the route to alignment.

**Composé :** The yellow control at pixel (32, 49) can rotate the yellow bar at pixel (40, 4) around pixel (41, 11). The alignment requires the arrival of the brown mark at pixel (44, 2) at pixel (53, 35). The current press can move the brown mark at pixel (44, 2) to pixel (32, 8). The rotation changes the direction of the later extension. The border of the field would block the route of the marked target at pixel (53, 35) after 10 presses if SIC does not issue the current press. The retained route requires 24 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 4, column 40 turns from vertical to horizontal. The bar starting at row 1, column 41 turns from horizontal to vertical. The marker at row 2, column 44 moves to row 8, column 32.

**Composé :** Check whether the yellow bar at pixel (40, 4) has the width of 8 pixels and the height of 3 pixels at pixel (34, 10). Check whether the blue bar at pixel (41, 1) has the width of 3 pixels and the height of 5 pixels at pixel (31, 7). Check whether the brown mark at pixel (44, 2) moves to pixel (32, 8). Check whether 1 other bar remains unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 4, column 40 turns from vertical to horizontal. The bar starting at row 1, column 41 turns from horizontal to vertical. The marker at row 2, column 44 moves to row 8, column 32.

**Composé :** 77 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 4, column 40 turns from vertical to horizontal. The bar starting at row 1, column 41 turns from horizontal to vertical. The marker at row 2, column 44 moves to row 8, column 32.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 149

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** Turning at row 17, column 41 puts the linked bars into the orientation needed for the route around the obstacle. 23 presses remain on the route to alignment.

**Composé :** The return of action 148 supported the prediction. The green control at pixel (51, 49) can rotate the green bar at pixel (40, 13) around pixel (41, 17). The alignment requires the arrival of the brown mark at pixel (32, 8) at pixel (53, 35). The current press can move the brown mark at pixel (32, 8) to pixel (32, 26). The rotation changes the direction of the later extension. The border of the field would block the route of the marked target at pixel (53, 35) after 3 presses if SIC does not issue the current press. The retained route requires 23 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 13, column 40 turns from vertical to horizontal. The bar starting at row 10, column 34 turns from horizontal to vertical. 1 bar also changes. The marker at row 8, column 32 moves to row 26, column 32.

**Composé :** Check whether the green bar at pixel (40, 13) has the width of 5 pixels and the height of 3 pixels at pixel (37, 16). Check whether the yellow bar at pixel (34, 10) has the width of 3 pixels and the height of 8 pixels at pixel (34, 17). Check whether the blue bar at pixel (31, 7) has the width of 5 pixels and the height of 3 pixels at pixel (31, 25). Check whether the brown mark at pixel (32, 8) moves to pixel (32, 26).

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 13, column 40 turns from vertical to horizontal. The bar starting at row 10, column 34 turns from horizontal to vertical. 1 bar also changes. The marker at row 8, column 32 moves to row 26, column 32.

**Composé :** 112 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 13, column 40 turns from vertical to horizontal. The bar starting at row 10, column 34 turns from horizontal to vertical. 1 bar also changes. The marker at row 8, column 32 moves to row 26, column 32.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 171

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control lengthens 1 bar at the current alignment and keeps the remaining route clear. 1 press remains on the route to alignment.

**Composé :** The return of action 170 supported the prediction. The yellow control at pixel (35, 58) can extend the yellow bar at pixel (16, 17). The alignment requires the arrival of the brown mark at pixel (53, 32) at pixel (53, 35). The current press can move the brown mark at pixel (53, 32) to pixel (53, 35). The retained route would leave the brown mark at pixel (53, 32) at pixel (53, 32) if SIC does not issue the current press. The retained route requires 1 remaining press.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 17, column 16 lengthens from 14 to 17 pixels. The bar starting at row 31, column 17 shifts to row 34, column 17. The marker at row 32, column 53 moves to its target at row 35, column 53.

**Composé :** Check whether the yellow bar at pixel (16, 17) has the width of 3 pixels and the height of 17 pixels at pixel (16, 17). Check whether the blue bar at pixel (17, 31) moves to pixel (17, 34). Check whether the brown mark at pixel (53, 32) moves to the marked target at pixel (53, 35). Check whether 1 other bar remains unchanged.

La destination projetée est appelée marked target uniquement lorsqu’elle correspond à une cible réellement capturée. Les autres barres, marqueurs et éléments fixes restent distingués.

Méthode : `native_delta_reread`.

**Observed — hérité :** The winning animation shows the linked bars in the projected arrangement with every moving marker aligned to its target. The game recorded another completed level.

**Composé :** SIC completed level 6.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The winning animation shows the linked bars in the projected arrangement with every moving marker aligned to its target. The game recorded another completed level.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 7, action globale 172

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control lengthens 1 bar at the current alignment and keeps the remaining route clear. 45 presses remain on the route to alignment.

**Composé :** The yellow control at pixel (11, 52) can extend the yellow bar at pixel (49, 13). The alignment requires the arrival of the brown mark at pixel (56, 17) at pixel (26, 17). The current press may move the brown mark at pixel (56, 17) to pixel (56, 14). The obstacle would block the route of the marked target at pixel (26, 17) after 8 presses if SIC does not issue the current press. The selected route requires 45 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 13, column 49 turns from horizontal to vertical. The bar starting at row 10, column 50 shifts to row 7, column 50. 2 bars also change. The marker at row 17, column 56 moves to row 14, column 56.

**Composé :** Check whether the yellow bar at pixel (49, 13) has the width of 3 pixels and the height of 5 pixels at pixel (49, 10). Check whether the green bar at pixel (50, 10) moves to pixel (50, 7). Check whether the blue bar at pixel (55, 11) moves to pixel (55, 8). Check whether the orange bar at pixel (55, 16) moves to pixel (55, 13). Check whether the brown mark at pixel (56, 17) moves to pixel (56, 14). Check whether the brown mark at pixel (23, 8) stays in place. Check whether 2 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 13, column 49 turns from horizontal to vertical. The bar starting at row 10, column 50 shifts to row 7, column 50. 2 bars also change. The marker at row 17, column 56 moves to row 14, column 56.

**Composé :** 66 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 13, column 49 turns from horizontal to vertical. The bar starting at row 10, column 50 shifts to row 7, column 50. 2 bars also change. The marker at row 17, column 56 moves to row 14, column 56.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 7, action globale 173

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The route requires a turn at the pivot at row 14, column 50. Its direction is still unknown.

**Composé :** The modeled route requires the rotation of the yellow bar at pixel (49, 10) at pixel (50, 14). The direction of the rotation is unknown. The press of the yellow control at pixel (18, 52) distinguishes the clockwise rotation and the counterclockwise rotation.

Le sens du quart de tour est encore inconnu. Le pivot, les assemblages et la raison du test sont identifiés ; les deux issues restent des projections à comparer.

Méthode : `native_delta_reread`.

**Check — hérité :** Compare the bars around the pivot at row 14, column 50. The moving marker would finish at row 8, column 50 in one direction or at row 20, column 50 in the reverse direction.

**Composé :** Compare the bars around the center of the rotation at pixel (50, 14). Check whether the brown mark at pixel (56, 14) reaches pixel (50, 8) or the brown mark at pixel (56, 14) reaches pixel (50, 20).

La comparaison des barres précède un seul Check dont or relie les deux positions possibles du même marqueur. Les deux destinations héritées sont conservées sans une seconde suite de Check sous l’alternative.

Méthode : `native_delta_reread`.

**Observed — hérité :** The pivot turned by one quarter-turn and moved the attached bars.

**Composé :** 103 pixels changed.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The pivot turned by one quarter-turn and moved the attached bars.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 7, action globale 174

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** Turning at row 14, column 50 puts the linked bars into the orientation needed for the route around the obstacle. 43 presses remain on the route to alignment.

**Composé :** The yellow control at pixel (18, 52) can rotate the yellow bar at pixel (46, 13) around pixel (50, 14). The alignment requires the arrival of the brown mark at pixel (50, 8) at pixel (26, 17). The current press can move the brown mark at pixel (50, 8) to pixel (44, 14). The rotation changes the direction of the later extension. The obstacle would block the route of the marked target at pixel (26, 17) after 1 press if SIC does not issue the current press. The retained route requires 43 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 13, column 46 turns from horizontal to vertical. The bar starting at row 10, column 43 turns from vertical to horizontal. 2 bars also change. The marker at row 8, column 50 moves to row 14, column 44.

**Composé :** Check whether the yellow bar at pixel (46, 13) has the width of 3 pixels and the height of 5 pixels at pixel (49, 14). Check whether the green bar at pixel (43, 10) has the width of 5 pixels and the height of 3 pixels at pixel (46, 19). Check whether the blue bar at pixel (44, 7) has the width of 3 pixels and the height of 5 pixels at pixel (43, 16). Check whether the orange bar at pixel (49, 8) has the width of 2 pixels and the height of 3 pixels at pixel (44, 13). Check whether the brown mark at pixel (50, 8) moves to pixel (44, 14). Check whether the brown mark at pixel (23, 8) stays in place. Check whether 2 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 13, column 46 turns from horizontal to vertical. The bar starting at row 10, column 43 turns from vertical to horizontal. 2 bars also change. The marker at row 8, column 50 moves to row 14, column 44.

**Composé :** 102 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 13, column 46 turns from horizontal to vertical. The bar starting at row 10, column 43 turns from vertical to horizontal. 2 bars also change. The marker at row 8, column 50 moves to row 14, column 44.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 7, action globale 175

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control lengthens 1 bar at the current alignment and keeps the remaining route clear. 42 presses remain on the route to alignment.

**Composé :** The return of action 174 supported the prediction. The yellow control at pixel (11, 52) can extend the yellow bar at pixel (49, 14). The alignment requires the arrival of the brown mark at pixel (44, 14) at pixel (26, 17). The current press can move the brown mark at pixel (44, 14) to pixel (44, 17). The obstacle would block the route of the marked target at pixel (26, 17) after 5 presses if SIC does not issue the current press. The retained route requires 42 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 14, column 49 lengthens from 5 to 8 pixels. The bar starting at row 19, column 46 shifts to row 22, column 46. 2 bars also change. The marker at row 14, column 44 moves to row 17, column 44.

**Composé :** Check whether the yellow bar at pixel (49, 14) has the width of 3 pixels and the height of 8 pixels at pixel (49, 14). Check whether the green bar at pixel (46, 19) moves to pixel (46, 22). Check whether the blue bar at pixel (43, 16) moves to pixel (43, 19). Check whether the orange bar at pixel (44, 13) moves to pixel (44, 16). Check whether the brown mark at pixel (44, 14) moves to pixel (44, 17). Check whether the brown mark at pixel (23, 8) stays in place. Check whether 2 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 14, column 49 lengthens from 5 to 8 pixels. The bar starting at row 19, column 46 shifts to row 22, column 46. 2 bars also change. The marker at row 14, column 44 moves to row 17, column 44.

**Composé :** 66 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 14, column 49 lengthens from 5 to 8 pixels. The bar starting at row 19, column 46 shifts to row 22, column 46. 2 bars also change. The marker at row 14, column 44 moves to row 17, column 44.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 7, action globale 180

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** Turning at row 32, column 44 puts the linked bars into the orientation needed for the route around the obstacle. 37 presses remain on the route to alignment.

**Composé :** The return of action 179 supported the prediction. The blue control at pixel (40, 52) can rotate the blue bar at pixel (43, 31) around pixel (44, 32). The alignment requires the arrival of the brown mark at pixel (44, 29) at pixel (26, 17). The current press can move the brown mark at pixel (44, 29) to pixel (41, 32). The rotation changes the direction of the later extension. The obstacle would block the route of the marked target at pixel (26, 17) after 1 press if SIC does not issue the current press. The retained route requires 37 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 31, column 43 turns from horizontal to vertical. The bar starting at row 28, column 44 turns from vertical to horizontal. The marker at row 29, column 44 moves to row 32, column 41.

**Composé :** Check whether the blue bar at pixel (43, 31) has the width of 2 pixels and the height of 3 pixels at pixel (43, 31). Check whether the orange bar at pixel (44, 28) has the width of 3 pixels and the height of 2 pixels at pixel (40, 31). Check whether the brown mark at pixel (44, 29) moves to pixel (41, 32). Check whether the brown mark at pixel (23, 8) stays in place. Check whether 4 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 31, column 43 turns from horizontal to vertical. The bar starting at row 28, column 44 turns from vertical to horizontal. The marker at row 29, column 44 moves to row 32, column 41.

**Composé :** 22 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 31, column 43 turns from horizontal to vertical. The bar starting at row 28, column 44 turns from vertical to horizontal. The marker at row 29, column 44 moves to row 32, column 41.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 7, action globale 181

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control lengthens 1 bar at the current alignment and keeps the remaining route clear. 36 presses remain on the route to alignment.

**Composé :** The return of action 180 supported the prediction. The green control at pixel (11, 59) can extend the green bar at pixel (46, 31). The alignment requires the arrival of the brown mark at pixel (41, 32) at pixel (26, 17). The current press can move the brown mark at pixel (41, 32) to pixel (38, 32). The obstacle would block the route of the marked target at pixel (26, 17) after 13 presses if SIC does not issue the current press. The retained route requires 36 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 31, column 46 lengthens from 5 to 8 pixels. The bar starting at row 31, column 43 shifts to row 31, column 40. 1 bar also changes. The marker at row 32, column 41 moves to row 32, column 38.

**Composé :** Check whether the green bar at pixel (46, 31) has the width of 8 pixels and the height of 3 pixels at pixel (43, 31). Check whether the blue bar at pixel (43, 31) moves to pixel (40, 31). Check whether the orange bar at pixel (40, 31) moves to pixel (37, 31). Check whether the brown mark at pixel (41, 32) moves to pixel (38, 32). Check whether the brown mark at pixel (23, 8) stays in place. Check whether 3 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 31, column 46 lengthens from 5 to 8 pixels. The bar starting at row 31, column 43 shifts to row 31, column 40. 1 bar also changes. The marker at row 32, column 41 moves to row 32, column 38.

**Composé :** 26 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 31, column 46 lengthens from 5 to 8 pixels. The bar starting at row 31, column 43 shifts to row 31, column 40. 1 bar also changes. The marker at row 32, column 41 moves to row 32, column 38.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 7, action globale 182

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control lengthens 1 bar at the current alignment and keeps the remaining route clear. 35 presses remain on the route to alignment.

**Composé :** The return of action 181 supported the prediction. The green control at pixel (11, 59) can extend the green bar at pixel (43, 31). The alignment requires the arrival of the brown mark at pixel (38, 32) at pixel (26, 17). The current press can move the brown mark at pixel (38, 32) to pixel (35, 32). The obstacle would block the route of the marked target at pixel (26, 17) after 12 presses if SIC does not issue the current press. The retained route requires 35 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 31, column 43 lengthens from 8 to 11 pixels. The bar starting at row 31, column 40 shifts to row 31, column 37. 1 bar also changes. The marker at row 32, column 38 moves to row 32, column 35.

**Composé :** Check whether the green bar at pixel (43, 31) has the width of 11 pixels and the height of 3 pixels at pixel (40, 31). Check whether the blue bar at pixel (40, 31) moves to pixel (37, 31). Check whether the orange bar at pixel (37, 31) moves to pixel (34, 31). Check whether the brown mark at pixel (38, 32) moves to pixel (35, 32). Check whether the brown mark at pixel (23, 8) stays in place. Check whether 3 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 31, column 43 lengthens from 8 to 11 pixels. The bar starting at row 31, column 40 shifts to row 31, column 37. 1 bar also changes. The marker at row 32, column 38 moves to row 32, column 35.

**Composé :** 27 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 31, column 43 lengthens from 8 to 11 pixels. The bar starting at row 31, column 40 shifts to row 31, column 37. 1 bar also changes. The marker at row 32, column 38 moves to row 32, column 35.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 7, action globale 183

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control lengthens 1 bar at the current alignment and keeps the remaining route clear. 34 presses remain on the route to alignment.

**Composé :** The return of action 182 supported the prediction. The green control at pixel (11, 59) can extend the green bar at pixel (40, 31). The alignment requires the arrival of the brown mark at pixel (35, 32) at pixel (26, 17). The current press can move the brown mark at pixel (35, 32) to pixel (32, 32). The obstacle would block the route of the marked target at pixel (26, 17) after 11 presses if SIC does not issue the current press. The retained route requires 34 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 31, column 40 lengthens from 11 to 14 pixels. The bar starting at row 31, column 37 shifts to row 31, column 34. 1 bar also changes. The marker at row 32, column 35 moves to row 32, column 32.

**Composé :** Check whether the green bar at pixel (40, 31) has the width of 14 pixels and the height of 3 pixels at pixel (37, 31). Check whether the blue bar at pixel (37, 31) moves to pixel (34, 31). Check whether the orange bar at pixel (34, 31) moves to pixel (31, 31). Check whether the brown mark at pixel (35, 32) moves to pixel (32, 32). Check whether the brown mark at pixel (23, 8) stays in place. Check whether 3 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 31, column 40 lengthens from 11 to 14 pixels. The bar starting at row 31, column 37 shifts to row 31, column 34. 1 bar also changes. The marker at row 32, column 35 moves to row 32, column 32.

**Composé :** 26 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 31, column 40 lengthens from 11 to 14 pixels. The bar starting at row 31, column 37 shifts to row 31, column 34. 1 bar also changes. The marker at row 32, column 35 moves to row 32, column 32.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 7, action globale 215

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control lengthens 1 bar at the current alignment and keeps the remaining route clear. 2 presses remain on the route to alignment.

**Composé :** The return of action 214 supported the prediction. The cyan control at pixel (61, 52) can extend the cyan bar at pixel (28, 7). The alignment requires the arrival of the brown mark at pixel (29, 8) at pixel (23, 8). The current press can move the brown mark at pixel (29, 8) to pixel (26, 8). The retained route would leave the brown mark at pixel (29, 8) at pixel (26, 8) if SIC does not issue the current press. The retained route requires 2 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 7, column 28 lengthens from 8 to 11 pixels. The marker at row 8, column 29 moves to row 8, column 26.

**Composé :** Check whether the cyan bar at pixel (28, 7) has the width of 11 pixels and the height of 3 pixels at pixel (25, 7). Check whether the brown mark at pixel (26, 17) stays in place. Check whether the brown mark at pixel (29, 8) moves to pixel (26, 8). Check whether 5 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 7, column 28 lengthens from 8 to 11 pixels. The marker at row 8, column 29 moves to row 8, column 26.

**Composé :** 10 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 7, column 28 lengthens from 8 to 11 pixels. The marker at row 8, column 29 moves to row 8, column 26.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 7, action globale 216

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control lengthens 1 bar at the current alignment and keeps the remaining route clear. 1 press remains on the route to alignment.

**Composé :** The return of action 215 supported the prediction. The cyan control at pixel (61, 52) can extend the cyan bar at pixel (25, 7). The alignment requires the arrival of the brown mark at pixel (26, 8) at pixel (23, 8). The current press can move the brown mark at pixel (26, 8) to pixel (23, 8). The retained route would leave the brown mark at pixel (26, 8) at pixel (26, 8) if SIC does not issue the current press. The retained route requires 1 remaining press.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 7, column 25 lengthens from 11 to 14 pixels. The marker at row 8, column 26 moves to its target at row 8, column 23.

**Composé :** Check whether the cyan bar at pixel (25, 7) has the width of 14 pixels and the height of 3 pixels at pixel (22, 7). Check whether the brown mark at pixel (26, 17) stays in place. Check whether the brown mark at pixel (26, 8) moves to the marked target at pixel (23, 8). Check whether 5 other bars remain unchanged.

La destination projetée est appelée marked target uniquement lorsqu’elle correspond à une cible réellement capturée. Les autres barres, marqueurs et éléments fixes restent distingués.

Méthode : `native_delta_reread`.

**Observed — hérité :** The winning animation shows the linked bars in the projected arrangement with every moving marker aligned to its target. The game recorded another completed level.

**Composé :** SIC completed level 7.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The winning animation shows the linked bars in the projected arrangement with every moving marker aligned to its target. The game recorded another completed level.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 8, action globale 217

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control lengthens 2 bars at the current alignment and keeps the remaining route clear. 36 presses remain on the route to alignment.

**Composé :** The green control at pixel (60, 12) can extend the green bar at pixel (19, 5) and the green bar at pixel (46, 33). The projected movement preserves the clearance of 2 bars. The selected route requires 36 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 5, column 19 turns from horizontal to vertical. The bar starting at row 33, column 46 turns from vertical to horizontal. The marker at row 5, column 20 moves to row 8, column 20.

**Composé :** Check whether the green bar at pixel (19, 5) has the width of 3 pixels and the height of 5 pixels at pixel (19, 5). Check whether the green bar at pixel (46, 33) has the width of 5 pixels and the height of 3 pixels at pixel (43, 33). Check whether the brown mark at pixel (20, 5) moves to pixel (20, 8). Check whether 12 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 5, column 19 turns from horizontal to vertical. The bar starting at row 33, column 46 turns from vertical to horizontal. The marker at row 5, column 20 moves to row 8, column 20.

**Composé :** 19 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 5, column 19 turns from horizontal to vertical. The bar starting at row 33, column 46 turns from vertical to horizontal. The marker at row 5, column 20 moves to row 8, column 20.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 8, action globale 218

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The route requires a turn at the pivot at row 34, column 50. Its direction is still unknown.

**Composé :** The modeled route requires the rotation of the yellow bar at pixel (49, 33) at pixel (50, 34). The direction of the rotation is unknown. The press of the yellow control at pixel (50, 19) distinguishes the clockwise rotation and the counterclockwise rotation.

Le sens du quart de tour est encore inconnu. Le pivot, les assemblages et la raison du test sont identifiés ; les deux issues restent des projections à comparer.

Méthode : `native_delta_reread`.

**Check — hérité :** Compare the bars around the pivot at row 34, column 50. The same bar would occupy 3 × 2 pixels starting at row 30, column 49 in one direction or 3 × 2 pixels starting at row 37, column 49 in the reverse direction.

**Composé :** Compare the bars around the center of the rotation at pixel (50, 34). Check whether the blue bar at pixel (53, 33) has the width of 3 pixels and the height of 2 pixels at pixel (49, 30) or the blue bar at pixel (53, 33) has the width of 3 pixels and the height of 2 pixels at pixel (49, 37).

Le marqueur ne départage pas les deux sens. Le contrôle compare les barres autour du pivot, puis décrit deux empreintes alternatives de la même barre bleue à (53,33), avec un seul Check. Les faits before/expected gardent toute la géométrie ; le triptyque natif confirme l’élément.

Méthode : `native_delta_reread`.

**Observed — hérité :** The pivot turned by one quarter-turn and moved the attached bars.

**Composé :** 43 pixels changed.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The pivot turned by one quarter-turn and moved the attached bars.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 8, action globale 219

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** Turning at row 34, column 50 puts the linked bars into the orientation needed for the route around the obstacle. 34 presses remain on the route to alignment.

**Composé :** The yellow control at pixel (50, 19) can rotate the yellow bar at pixel (49, 33) around pixel (50, 34). The alignment requires the arrival of the brown mark at pixel (20, 8) at pixel (20, 44). The rotation changes the direction of the later extension. The obstacle would block the route of the marked target at pixel (20, 44) after 2 presses if SIC does not issue the current press. The retained route requires 34 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 30, column 49 turns from horizontal to vertical. The bar starting at row 33, column 53 turns from vertical to horizontal. 2 bars also change. The markers stay in place.

**Composé :** Check whether the blue bar at pixel (49, 30) has the width of 2 pixels and the height of 3 pixels at pixel (46, 33). Check whether the orange bar at pixel (53, 33) has the width of 3 pixels and the height of 2 pixels at pixel (49, 30). Check whether the red bar at pixel (46, 33) has the width of 3 pixels and the height of 2 pixels at pixel (49, 37). Check whether the green bar at pixel (49, 37) has the width of 5 pixels and the height of 3 pixels at pixel (53, 33). Check whether the brown mark at pixel (20, 8) stays in place. Check whether 10 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 30, column 49 turns from horizontal to vertical. The bar starting at row 33, column 53 turns from vertical to horizontal. 2 bars also change. The markers stay in place.

**Composé :** 42 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 30, column 49 turns from horizontal to vertical. The bar starting at row 33, column 53 turns from vertical to horizontal. 2 bars also change. The markers stay in place.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 8, action globale 220

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control lengthens 2 bars at the current alignment and keeps the remaining route clear. 33 presses remain on the route to alignment.

**Composé :** The return of action 219 supported the prediction. The red control at pixel (46, 12) can extend the red bar at pixel (10, 40) and the red bar at pixel (49, 37). The projected movement preserves the clearance of 2 bars. The retained route requires 33 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 40, column 10 turns from horizontal to vertical. The bar starting at row 37, column 11 shifts to row 34, column 11. 2 bars also change. The markers stay in place.

**Composé :** Check whether the red bar at pixel (10, 40) has the width of 3 pixels and the height of 5 pixels at pixel (10, 37). Check whether the cyan bar at pixel (11, 37) moves to pixel (11, 34). Check whether the red bar at pixel (49, 37) has the width of 3 pixels and the height of 5 pixels at pixel (49, 37). Check whether the light gray bar at pixel (31, 37) moves to pixel (31, 34). Check whether the brown mark at pixel (20, 8) stays in place. Check whether 10 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 40, column 10 turns from horizontal to vertical. The bar starting at row 37, column 11 shifts to row 34, column 11. 2 bars also change. The markers stay in place.

**Composé :** 153 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 40, column 10 turns from horizontal to vertical. The bar starting at row 37, column 11 shifts to row 34, column 11. 2 bars also change. The markers stay in place.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 8, action globale 221

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control lengthens 2 bars at the current alignment and keeps the remaining route clear. 32 presses remain on the route to alignment.

**Composé :** The return of action 220 supported the prediction. The red control at pixel (46, 12) can extend the red bar at pixel (10, 37) and the red bar at pixel (49, 37). The projected movement preserves the clearance of 2 bars. The retained route requires 32 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 37, column 10 lengthens from 5 to 8 pixels. The bar starting at row 34, column 11 shifts to row 31, column 11. 2 bars also change. The markers stay in place.

**Composé :** Check whether the red bar at pixel (10, 37) has the width of 3 pixels and the height of 8 pixels at pixel (10, 34). Check whether the cyan bar at pixel (11, 34) moves to pixel (11, 31). Check whether the red bar at pixel (49, 37) has the width of 3 pixels and the height of 8 pixels at pixel (49, 37). Check whether the light gray bar at pixel (31, 34) moves to pixel (31, 31). Check whether the brown mark at pixel (20, 8) stays in place. Check whether 10 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 37, column 10 lengthens from 5 to 8 pixels. The bar starting at row 34, column 11 shifts to row 31, column 11. 2 bars also change. The markers stay in place.

**Composé :** 154 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 37, column 10 lengthens from 5 to 8 pixels. The bar starting at row 34, column 11 shifts to row 31, column 11. 2 bars also change. The markers stay in place.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 8, action globale 222

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control shortens 1 bar at the current alignment and keeps the remaining route clear. 31 presses remain on the route to alignment.

**Composé :** The return of action 221 supported the prediction. The cyan control at pixel (9, 57) can shorten the cyan bar at pixel (11, 31). The alignment requires the arrival of the brown mark at pixel (20, 8) at pixel (20, 44). The overlap of the bars would block the route of the marked target at pixel (20, 44) after 4 presses if SIC does not issue the current press. The retained route requires 31 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 31, column 11 shortens from 20 to 17 pixels. The bar starting at row 31, column 31 shifts to row 31, column 28. The markers stay in place.

**Composé :** Check whether the cyan bar at pixel (11, 31) has the width of 17 pixels and the height of 3 pixels at pixel (11, 31). Check whether the light gray bar at pixel (31, 31) moves to pixel (28, 31). Check whether the brown mark at pixel (20, 8) stays in place. Check whether 12 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 31, column 11 shortens from 20 to 17 pixels. The bar starting at row 31, column 31 shifts to row 31, column 28. The markers stay in place.

**Composé :** 90 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 31, column 11 shortens from 20 to 17 pixels. The bar starting at row 31, column 31 shifts to row 31, column 28. The markers stay in place.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 8, action globale 247

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control shortens 1 bar at the current alignment and keeps the remaining route clear. 6 presses remain on the route to alignment.

**Composé :** The return of action 246 supported the prediction. The cyan control at pixel (9, 57) can shorten the cyan bar at pixel (11, 34). The alignment requires the arrival of the brown mark at pixel (20, 32) at pixel (20, 44). The overlap of the bars would block the route of the marked target at pixel (20, 44) after 2 presses if SIC does not issue the current press. The retained route requires 6 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 34, column 11 shortens from 11 to 8 pixels. The bar starting at row 34, column 22 shifts to row 34, column 19. The markers stay in place.

**Composé :** Check whether the cyan bar at pixel (11, 34) has the width of 8 pixels and the height of 3 pixels at pixel (11, 34). Check whether the light gray bar at pixel (22, 34) moves to pixel (19, 34). Check whether the brown mark at pixel (20, 32) stays in place. Check whether 12 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 34, column 11 shortens from 11 to 8 pixels. The bar starting at row 34, column 22 shifts to row 34, column 19. The markers stay in place.

**Composé :** 86 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 34, column 11 shortens from 11 to 8 pixels. The bar starting at row 34, column 22 shifts to row 34, column 19. The markers stay in place.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 8, action globale 248

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control shortens 1 bar at the current alignment and keeps the remaining route clear. 5 presses remain on the route to alignment.

**Composé :** The return of action 247 supported the prediction. The cyan control at pixel (9, 57) can shorten the cyan bar at pixel (11, 34). The alignment requires the arrival of the brown mark at pixel (20, 32) at pixel (20, 44). The overlap of the bars would block the route of the marked target at pixel (20, 44) after 1 press if SIC does not issue the current press. The retained route requires 5 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 34, column 11 shortens from 8 to 5 pixels. The bar starting at row 34, column 19 shifts to row 34, column 16. The markers stay in place.

**Composé :** Check whether the cyan bar at pixel (11, 34) has the width of 5 pixels and the height of 3 pixels at pixel (11, 34). Check whether the light gray bar at pixel (19, 34) moves to pixel (16, 34). Check whether the brown mark at pixel (20, 32) stays in place. Check whether 12 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 34, column 11 shortens from 8 to 5 pixels. The bar starting at row 34, column 19 shifts to row 34, column 16. The markers stay in place.

**Composé :** 86 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 34, column 11 shortens from 8 to 5 pixels. The bar starting at row 34, column 19 shifts to row 34, column 16. The markers stay in place.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 8, action globale 249

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control lengthens 2 bars at the current alignment and keeps the remaining route clear. 4 presses remain on the route to alignment.

**Composé :** The return of action 248 supported the prediction. The green control at pixel (60, 12) can extend the green bar at pixel (19, 5) and the green bar at pixel (49, 37). The projected movement preserves the clearance of 2 bars. The retained route requires 4 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 5, column 19 lengthens from 29 to 32 pixels. The bar starting at row 37, column 49 lengthens from 29 to 32 pixels. The marker at row 32, column 20 moves to row 35, column 20.

**Composé :** Check whether the green bar at pixel (19, 5) has the width of 3 pixels and the height of 32 pixels at pixel (19, 5). Check whether the green bar at pixel (49, 37) has the width of 3 pixels and the height of 32 pixels at pixel (49, 37). Check whether the brown mark at pixel (20, 32) moves to pixel (20, 35). Check whether 12 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 5, column 19 lengthens from 29 to 32 pixels. The bar starting at row 37, column 49 lengthens from 29 to 32 pixels. The marker at row 32, column 20 moves to row 35, column 20.

**Composé :** 11 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 5, column 19 lengthens from 29 to 32 pixels. The bar starting at row 37, column 49 lengthens from 29 to 32 pixels. The marker at row 32, column 20 moves to row 35, column 20.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 8, action globale 250

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control lengthens 2 bars at the current alignment and keeps the remaining route clear. 3 presses remain on the route to alignment.

**Composé :** The return of action 249 supported the prediction. The green control at pixel (60, 12) can extend the green bar at pixel (19, 5) and the green bar at pixel (49, 37). The projected movement preserves the clearance of 2 bars. The retained route requires 3 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 5, column 19 lengthens from 32 to 35 pixels. The bar starting at row 37, column 49 lengthens from 32 to 35 pixels. The marker at row 35, column 20 moves to row 38, column 20.

**Composé :** Check whether the green bar at pixel (19, 5) has the width of 3 pixels and the height of 35 pixels at pixel (19, 5). Check whether the green bar at pixel (49, 37) has the width of 3 pixels and the height of 35 pixels at pixel (49, 37). Check whether the brown mark at pixel (20, 35) moves to pixel (20, 38). Check whether 12 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 5, column 19 lengthens from 32 to 35 pixels. The bar starting at row 37, column 49 lengthens from 32 to 35 pixels. The marker at row 35, column 20 moves to row 38, column 20.

**Composé :** 10 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 5, column 19 lengthens from 32 to 35 pixels. The bar starting at row 37, column 49 lengthens from 32 to 35 pixels. The marker at row 35, column 20 moves to row 38, column 20.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 8, action globale 251

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control lengthens 2 bars at the current alignment and keeps the remaining route clear. 2 presses remain on the route to alignment.

**Composé :** The green control at pixel (60, 12) can extend the green bar at pixel (19, 5) and the green bar at pixel (49, 37). The projected movement preserves the clearance of 2 bars. The retained route requires 2 remaining presses.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 5, column 19 lengthens from 35 to 38 pixels. The bar starting at row 37, column 49 lengthens from 35 to 38 pixels. The marker at row 38, column 20 moves to row 41, column 20.

**Composé :** Check whether the green bar at pixel (19, 5) has the width of 3 pixels and the height of 38 pixels at pixel (19, 5). Check whether the green bar at pixel (49, 37) has the width of 3 pixels and the height of 38 pixels at pixel (49, 37). Check whether the brown mark at pixel (20, 38) moves to pixel (20, 41). Check whether 12 other bars remain unchanged.

Le contrôle identifie les barres et marqueurs, leurs positions et dimensions projetées, ainsi que les éléments fixes. La géométrie n’est pas assimilée à tort à une rotation lorsque seule la longueur change.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The bar starting at row 5, column 19 lengthens from 35 to 38 pixels. The bar starting at row 37, column 49 lengthens from 35 to 38 pixels. The marker at row 38, column 20 moves to row 41, column 20.

**Composé :** 10 pixels changed. The return supported the prediction after Click.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The bar starting at row 5, column 19 lengthens from 35 to 38 pixels. The bar starting at row 37, column 49 lengthens from 35 to 38 pixels. The marker at row 38, column 20 moves to row 41, column 20.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 8, action globale 252

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** This control lengthens 2 bars at the current alignment and keeps the remaining route clear. 1 press remains on the route to alignment.

**Composé :** The return of action 251 supported the prediction. The green control at pixel (60, 12) can extend the green bar at pixel (19, 5) and the green bar at pixel (49, 37). The projected movement preserves the clearance of 2 bars. The retained route requires 1 remaining press.

L’identité commande→barre(s), le marqueur concerné, la destination et le rôle de la pression sont explicités par les faits retenus. Le contrefactuel, quand présent, porte sur l’omission de la pression actuelle et conserve sa condition.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** The bar starting at row 5, column 19 lengthens from 38 to 41 pixels. The bar starting at row 37, column 49 lengthens from 38 to 41 pixels. The marker at row 41, column 20 moves to its target at row 44, column 20.

**Composé :** Check whether the green bar at pixel (19, 5) has the width of 3 pixels and the height of 41 pixels at pixel (19, 5). Check whether the green bar at pixel (49, 37) has the width of 3 pixels and the height of 41 pixels at pixel (49, 37). Check whether the brown mark at pixel (20, 41) moves to the marked target at pixel (20, 44). Check whether 12 other bars remain unchanged.

La destination projetée est appelée marked target uniquement lorsqu’elle correspond à une cible réellement capturée. Les autres barres, marqueurs et éléments fixes restent distingués.

Méthode : `native_delta_reread`.

**Observed — hérité :** The winning animation shows the linked bars in the projected arrangement with every moving marker aligned to its target. The game recorded another completed level.

**Composé :** SIC completed level 8.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The winning animation shows the linked bars in the projected arrangement with every moving marker aligned to its target. The game recorded another completed level.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

## Raccordement restant et reprise exacte

Les cas et tests précis sont dans `series05-common-handoff-b525faab.md/json`. Les Why/Check propres relus sont corrigés. Observed nécessite le lecteur commun et, selon le jeu, une capture ou un formatage spécifique : ce travail dépendant n’est pas déclaré terminé. Les six Why préparés PORT et les deux Why/Check préparés SC25 restent orange.

Sauvegarder cette revue liée à b525faab sur la branche du lot 4. Au rapprochement commun, traiter les cas de retours, de coordonnées et de préparation listés, puis relire ces ancres sur le SHA réellement intégré. Aucun autre rejeu privé requis pour cette remise.
