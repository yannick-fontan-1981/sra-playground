# PORT — revue native b525faab

Source **b525faabad37ac45a63c6fc51a8fb4ca7983f799**, run **48479717980**, artefact **16370232344**. Les jugements ci-dessous portent uniquement sur ce rejeu.

## Résultat et portée — 3.8/5

39 actions relues, 117 champs jugés séparément. Séquences globales : 1, 2, 3, 4, 15, 16, 17, 18, 59, 60, 61, 62, 63, 64, 79, 80, 81, 82, 83, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116.

Niveaux représentés : [1, 2, 3, 4, 5, 6]. Niveaux intégralement relus : [6]. Actions non relues : 77.

Le rejeu depuis L1 a parcouru 116 actions et 6 niveaux ; trace, effets, préfixes par niveau et budgets sont identiques à F, sans recovery. TypeScript et les 17 tests ciblés passent. Le parcours complet ne vaut pas revue éditoriale des actions hors portée.

| Champ | Éligible blanc après intégration | Héritage orange |
|---|---:|---:|
| Why | 33 | 6 |
| Check | 39 | 0 |
| Observed | 0 | 39 |

Éligibilité éditoriale seulement. Aucun registre de qualification ni rendu modifié ; aucune activation automatique du blanc.

## Comparaison à e331 et preuves d’identité

60 champs modifiés relus ; 57 jugements reconduits sur texte, héritage, faits et publics strictement identiques ; 0 erratum explicite.

L’identité est vérifiée directement sur les 116 actions pour commandes, trois héritages, Observed composé, hash avant/après, publics avant/après complets, palette, choice.facts, evidence et capturedAt. Le JSON conserve les offsets natifs b525, ceux de e331 et ceux de F. Le reçu reste attaché à b525, quelle que soit la tête ultérieure de la branche.

Les inspections e331 sont reconduites uniquement après identité exacte des publics. Les PNG présents dans les deux projections sont aussi identiques octet pour octet. Les images absentes de la nouvelle sélection de PNG restent accessibles dans l’archive e331 et sont rattachées aux publics b525 identiques.

## Cinq axes — seulement la portée indiquée

| Axe | Note | Justification |
|---|---:|---|
| clarity | 3.5/5 | Le trajet lie maintenant couverture et sortie dans une seule proposition. Les ouvertures, leurs marques, la pièce et la destination immédiate sont localisées. Les six Why préparés communs gardent une identité visuelle insuffisante. |
| fidelity | 3.5/5 | L’absence de visite restante, l’hypothèse de liaison et la présence pendant l’animation sont respectées. Observed perd encore les atterrissages, nouvelles paires et limites de stabilité ; sa convention de coordonnées diverge. |
| continuity | 3/5 | La chaîne A104→A105→A110→A111→A114–116 explique reconfiguration, franchissements, maintien des marques d’une paire connue puis sortie. Le retour générique coupe encore la confirmation entre ces étapes. |
| evidence | 4/5 | 33 Why et 27 Check modifiés relus sur le natif ; identité des 116 transitions, faits et héritages avec e331 vérifiée. Deux inspections e331 sont réutilisées par identité complète des publics et des PNG. La portée reste 39 actions. |
| decisiveCoverage | 5.0/5 | Présence mécanique des trois champs aux moments détectés dans la portée relue de ce reçu. Le nombre de moments peut changer avec les clauses ; ce comptage ne vaut ni qualité ni admission. |

Présence mécanique sur les moments inclus : 11/11. Sur le reçu complet : 18/18 ; ce dernier ratio n’étend pas la note au jeu entier.

## Actions exactes à ouvrir dans Playground

Ouvrir le rejeu du run 48479717980 / artefact 16370232344, puis le jeu et le niveau indiqués. Les numéros A sont les séquences globales de la session, pas le rang dans le niveau.

- Niveau 1, actions A1, A2, A3, A4, A15, A16 : Apprentissage des ouvertures, approche, puis sortie sans visite restante.

- Niveau 4, actions A61, A62, A63, A64 : Limite du producteur préparé commun puis reprise du plan propre.

- Niveau 6, actions A99, A100, A101, A102, A103, A104, A105, A106, A107, A108, A109, A110, A111, A112, A113, A114, A115, A116 : Chaîne entière : reconfiguration A104, traversées A105/A107/A110/A111/A113, puis sortie A114–116. A116 sépare animation et avancement.

## Exemples avant/après à action identique

### Niveau 1, A1 — Why

**Hérité exact :** The visible floor gives a route to the opening at (23, 15), with the crossing in 5 moves. The openings share a border color, border size, and an inner mark the same color as the moving piece. That suggests a link with (39, 15).

**Composé e331 :** The visible floor gives the access of the opening at pixel (24, 16). The next crossing at pixel (24, 16) requires 5 moves. The opening at pixel (24, 16) and the opening at pixel (40, 16) share the red border and the same size. The color of the internal mark of the opening at pixel (24, 16) and the opening at pixel (40, 16) matches the color of the white moving square at pixel (12, 8). 2 unverified visits remain. The shortest route of the next plan requires 5 moves to reach the unverified passage.

**Composé b525 :** The visible floor gives the access to the opening at pixel (24, 16). The next crossing at pixel (24, 16) requires 5 moves. The opening at pixel (24, 16) and the opening at pixel (40, 16) share the red border and the same size. The color of the internal marks matches the color of the white moving square at pixel (12, 8). The matching appearance suggests a connection between the openings. 2 unverified visits remain. The shortest route of the next plan requires 5 moves to reach the unverified passage.

Les marques correspondantes suggèrent explicitement une liaison à tester. L’approche garde la prochaine position et l’ouverture visée, puis relie visites restantes et sortie sans rupture entre deux phrases imbriquées.

Preuve : faits, evidence, capturedAt et receipt de cette ligne dans le JSON ; les textes proviennent tous de la même séquence native.
### Niveau 6, A105 — Why

**Hérité exact :** The opening at (31, 15) and its candidate partner at (19, 19) share the same mark. This crossing tests that transfer.

**Composé e331 :** The opening at pixel (32, 16) and the opening at pixel (20, 20) share the internal pattern. Check whether the entry at pixel (32, 16) transfers the white moving square at pixel (36, 16) beyond the opening at pixel (20, 20). 6 unverified visits remain. The shortest route of the complete plan requires 12 moves to Cover the remaining visits. Reach the gray marked exit at pixel (52, 48).

**Composé b525 :** The opening at pixel (32, 16) and the opening at pixel (20, 20) share the internal pattern. The shared pattern appears on the indicators of the passage. Check whether the entry at pixel (32, 16) transfers the white moving square at pixel (36, 16) beyond the opening at pixel (20, 20). 6 unverified visits remain. The shortest route of the complete plan requires 12 moves to cover the remaining visits and reach the gray marked exit at pixel (52, 48).

L’ouverture d’entrée, sa partenaire et l’atterrissage prévu sont distingués. Les marques servent à soutenir le lien à tester ou la paire déjà confirmée ; le but relie couverture restante et sortie dans une seule proposition.

Preuve : faits, evidence, capturedAt et receipt de cette ligne dans le JSON ; les textes proviennent tous de la même séquence native.
### Niveau 6, A114 — Why

**Hérité exact :** The confirmed visits leave a route of 3 moves to the exit while keeping the current connections.

**Composé e331 :** The earlier returns confirmed the required visits. The shortest route of the white marked exit at pixel (52, 48) requires 3 moves. The selected route preserves the current connections.

**Composé b525 :** The earlier returns confirmed the required visits. The shortest route requires 3 moves to reach the white marked exit at pixel (52, 48). The selected route preserves the current connections.

remainingVisits=0 est traduit comme visites terminées. La pièce rejoint la sortie par le plus court trajet restant, avec son nombre de gestes ; aucune visite fictive n’est ajoutée.

Preuve : faits, evidence, capturedAt et receipt de cette ligne dans le JSON ; les textes proviennent tous de la même séquence native.
### Niveau 6, A116 — Check

**Hérité exact :** Check whether the square occupies the exit and the game advances.

**Composé e331 :** Check whether the white moving square at pixel (48, 48) reaches pixel (52, 48). Check whether the game advances the level. Distinguish the arrival at the animation and the final position of the white moving square at pixel (48, 48).

**Composé b525 :** Check whether the white moving square at pixel (48, 48) occupies the white marked exit at pixel (52, 48) during the animation. Check whether the game advances the level.

La pièce et la sortie sont localisées ; occupation pendant l’animation et avancement officiel sont deux vérifications distinctes. Aucun atterrissage final stable n’est affirmé.

Preuve : faits, evidence, capturedAt et receipt de cette ligne dans le JSON ; les textes proviennent tous de la même séquence native.

## Revue chronologique complète de la portée

### Niveau 1, action globale 1

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The visible floor gives a route to the opening at (23, 15), with the crossing in 5 moves. The openings share a border color, border size, and an inner mark the same color as the moving piece. That suggests a link with (39, 15).

**Composé :** The visible floor gives the access to the opening at pixel (24, 16). The next crossing at pixel (24, 16) requires 5 moves. The opening at pixel (24, 16) and the opening at pixel (40, 16) share the red border and the same size. The color of the internal marks matches the color of the white moving square at pixel (12, 8). The matching appearance suggests a connection between the openings. 2 unverified visits remain. The shortest route of the next plan requires 5 moves to reach the unverified passage.

Les marques correspondantes suggèrent explicitement une liaison à tester. L’approche garde la prochaine position et l’ouverture visée, puis relie visites restantes et sortie sans rupture entre deux phrases imbriquées.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (11, 11).

**Composé :** Check whether the white moving square at pixel (12, 8) advances one cell to pixel (12, 12).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (11, 11) from (11, 7) along the visible floor.

**Composé :** The sprite reached pixel (11, 11). 10 pixels changed. The return supported the prediction after Down.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (11, 11) from (11, 7) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 1, action globale 2

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The visible floor gives a route to the opening at (23, 15), with the crossing in 4 moves. The openings share a border color, border size, and an inner mark the same color as the moving piece. That suggests a link with (39, 15).

**Composé :** The visible floor gives the access to the opening at pixel (24, 16). The next crossing at pixel (24, 16) requires 4 moves. The opening at pixel (24, 16) and the opening at pixel (40, 16) share the red border and the same size. The color of the internal marks matches the color of the white moving square at pixel (12, 12). The matching appearance suggests a connection between the openings. 2 unverified visits remain. The shortest route of the next plan requires 4 moves to reach the unverified passage.

Les marques correspondantes suggèrent explicitement une liaison à tester. L’approche garde la prochaine position et l’ouverture visée, puis relie visites restantes et sortie sans rupture entre deux phrases imbriquées.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (11, 15).

**Composé :** Check whether the white moving square at pixel (12, 12) advances one cell to pixel (12, 16).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (11, 15) from (11, 11) along the visible floor.

**Composé :** The sprite reached pixel (11, 15). 10 pixels changed. The return supported the prediction after Down.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (11, 15) from (11, 11) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 1, action globale 3

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The visible floor gives a route to the opening at (23, 15), with the crossing in 3 moves. The openings share a border color, border size, and an inner mark the same color as the moving piece. That suggests a link with (39, 15).

**Composé :** The return of action 2 supported the prediction. The visible floor gives the access to the opening at pixel (24, 16). The next crossing at pixel (24, 16) requires 3 moves. The opening at pixel (24, 16) and the opening at pixel (40, 16) share the red border and the same size. The color of the internal marks matches the color of the white moving square at pixel (12, 16). The matching appearance suggests a connection between the openings. 2 unverified visits remain. The shortest route of the next plan requires 3 moves to reach the unverified passage.

Les marques correspondantes suggèrent explicitement une liaison à tester. L’approche garde la prochaine position et l’ouverture visée, puis relie visites restantes et sortie sans rupture entre deux phrases imbriquées.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (15, 15).

**Composé :** Check whether the white moving square at pixel (12, 16) advances one cell to pixel (16, 16).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (15, 15) from (11, 15) along the visible floor.

**Composé :** The sprite reached pixel (15, 15). 10 pixels changed. The return supported the prediction after Right.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (15, 15) from (11, 15) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 1, action globale 4

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The visible floor gives a route to the opening at (23, 15), with the crossing in 2 moves. The openings share a border color, border size, and an inner mark the same color as the moving piece. That suggests a link with (39, 15).

**Composé :** The return of action 3 supported the prediction. The visible floor gives the access to the opening at pixel (24, 16). The next crossing at pixel (24, 16) requires 2 moves. The opening at pixel (24, 16) and the opening at pixel (40, 16) share the red border and the same size. The color of the internal marks matches the color of the white moving square at pixel (16, 16). The matching appearance suggests a connection between the openings. 2 unverified visits remain. The shortest route of the next plan requires 2 moves to reach the unverified passage.

L’ouverture d’entrée, sa partenaire et l’atterrissage prévu sont distingués. Les marques servent à soutenir le lien à tester ou la paire déjà confirmée ; le but relie couverture restante et sortie dans une seule proposition.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (19, 15).

**Composé :** Check whether the white moving square at pixel (16, 16) advances one cell to pixel (20, 16).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (19, 15) from (15, 15) along the visible floor.

**Composé :** The sprite reached pixel (19, 15). 10 pixels changed. The return supported the prediction after Right.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (19, 15) from (15, 15) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 1, action globale 15

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The confirmed visits leave a route of 2 moves to the exit while keeping the current connections.

**Composé :** The return of action 14 supported the prediction. The earlier returns confirmed the required visits. The shortest route requires 2 moves to reach the white marked exit at pixel (12, 48). The selected route preserves the current connections.

remainingVisits=0 est traduit comme visites terminées. La pièce rejoint la sortie par le plus court trajet restant, avec son nombre de gestes ; aucune visite fictive n’est ajoutée.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (15, 47).

**Composé :** Check whether the white moving square at pixel (20, 48) advances one cell to pixel (16, 48).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (15, 47) from (19, 47) along the visible floor.

**Composé :** The sprite reached pixel (15, 47). 10 pixels changed. The return supported the prediction after Left.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (15, 47) from (19, 47) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 1, action globale 16

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The confirmed visits allow a final move into the marked exit.

**Composé :** The return of action 15 supported the prediction. The earlier returns confirmed the required visits. The shortest route requires 1 move to reach the white marked exit at pixel (12, 48). The selected route preserves the current connections.

remainingVisits=0 est traduit comme visites terminées. La pièce rejoint la sortie par le plus court trajet restant, avec son nombre de gestes ; aucune visite fictive n’est ajoutée.

Méthode : `native_delta_reread`.

**Check — hérité :** Check whether the square occupies the exit and the game advances.

**Composé :** Check whether the white moving square at pixel (16, 48) occupies the white marked exit at pixel (12, 48) during the animation. Check whether the game advances the level.

La pièce et la sortie sont localisées ; occupation pendant l’animation et avancement officiel sont deux vérifications distinctes. Aucun atterrissage final stable n’est affirmé.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square leaves its previous tile. Its color fills the marked exit at the planned position in the winning animation. The game recorded another completed level.

**Composé :** SIC completed level 1.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square leaves its previous tile. Its color fills the marked exit at the planned position in the winning animation. The game recorded another completed level.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 2, action globale 17

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The visible floor gives a route to the opening at (23, 19), with the crossing in 10 moves. The openings share an interior pattern found on the indicators. That suggests a link with (39, 31).

**Composé :** The visible floor gives the access to the opening at pixel (24, 20). The next crossing at pixel (24, 20) requires 10 moves. The opening at pixel (24, 20) and the opening at pixel (40, 32) share the internal pattern. The shared pattern appears on the indicators of the passage. The matching appearance suggests a connection between the openings. 2 unverified visits remain. The shortest route of the complete plan requires 18 moves to cover the remaining visits and reach the gray marked exit at pixel (48, 8).

Les marques correspondantes suggèrent explicitement une liaison à tester. L’approche garde la prochaine position et l’ouverture visée, puis relie visites restantes et sortie sans rupture entre deux phrases imbriquées.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (11, 43).

**Composé :** Check whether the white moving square at pixel (12, 48) advances one cell to pixel (12, 44).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (11, 43) from (11, 47) along the visible floor.

**Composé :** The sprite reached pixel (11, 43). 10 pixels changed. The return supported the prediction after Up.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (11, 43) from (11, 47) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 2, action globale 18

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The visible floor gives a route to the opening at (23, 19), with the crossing in 9 moves. The openings share an interior pattern found on the indicators. That suggests a link with (39, 31).

**Composé :** The return of action 17 supported the prediction. The visible floor gives the access to the opening at pixel (24, 20). The next crossing at pixel (24, 20) requires 9 moves. The opening at pixel (24, 20) and the opening at pixel (40, 32) share the internal pattern. The shared pattern appears on the indicators of the passage. The matching appearance suggests a connection between the openings. 2 unverified visits remain. The shortest route of the complete plan requires 17 moves to cover the remaining visits and reach the gray marked exit at pixel (48, 8).

Les marques correspondantes suggèrent explicitement une liaison à tester. L’approche garde la prochaine position et l’ouverture visée, puis relie visites restantes et sortie sans rupture entre deux phrases imbriquées.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (11, 39).

**Composé :** Check whether the white moving square at pixel (12, 44) advances one cell to pixel (12, 40).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (11, 39) from (11, 43) along the visible floor.

**Composé :** The sprite reached pixel (11, 39). 10 pixels changed. The return supported the prediction after Up.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (11, 39) from (11, 43) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 3, action globale 59

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The confirmed visits leave a route of 2 moves to the exit while keeping the current connections.

**Composé :** The earlier returns confirmed the required visits. The shortest route requires 2 moves to reach the white marked exit at pixel (12, 24). The selected route preserves the current connections.

remainingVisits=0 est traduit comme visites terminées. La pièce rejoint la sortie par le plus court trajet restant, avec son nombre de gestes ; aucune visite fictive n’est ajoutée.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (15, 23).

**Composé :** Check whether the white moving square at pixel (20, 24) advances one cell to pixel (16, 24).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (15, 23) from (19, 23) along the visible floor.

**Composé :** The sprite reached pixel (15, 23). 10 pixels changed. The return supported the prediction after Left.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (15, 23) from (19, 23) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 3, action globale 60

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The confirmed visits allow a final move into the marked exit.

**Composé :** The return of action 59 supported the prediction. The earlier returns confirmed the required visits. The shortest route requires 1 move to reach the white marked exit at pixel (12, 24). The selected route preserves the current connections.

remainingVisits=0 est traduit comme visites terminées. La pièce rejoint la sortie par le plus court trajet restant, avec son nombre de gestes ; aucune visite fictive n’est ajoutée.

Méthode : `native_delta_reread`.

**Check — hérité :** Check whether the square occupies the exit and the game advances.

**Composé :** Check whether the white moving square at pixel (16, 24) occupies the white marked exit at pixel (12, 24) during the animation. Check whether the game advances the level.

La pièce et la sortie sont localisées ; occupation pendant l’animation et avancement officiel sont deux vérifications distinctes. Aucun atterrissage final stable n’est affirmé.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square leaves its previous tile. Its color fills the marked exit at the planned position in the winning animation. The game recorded another completed level.

**Composé :** SIC completed level 3.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square leaves its previous tile. Its color fills the marked exit at the planned position in the winning animation. The game recorded another completed level.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 4, action globale 61

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The same kind of marker predicted an arrival in an earlier level. This marker points to column 17, row 9. Up produced the earlier arrival and can test whether the marker still works here.

**Composé :** The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (17, 9). Up can test the observed rule at the current arrangement.

Producteur préparé commun inchangé. Le texte demande encore de retrouver un indicateur prédit qui n’est pas un élément distinct du plateau ; peers=[] ne prouve aucun pair fixe.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** Check whether the piece at column 13, row 9 covers column 17, row 9 while the matching pieces stay in place.

**Composé :** Check whether the piece at pixel (13, 9) covers pixel (17, 9).

Contrôle préparé inchangé déjà relu sur F : localisation de la pièce et destination testée, sans inventer de pair fixe absent de peers[].

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The tracked piece was at column 13, row 9 after the command. The marker at column 17, row 9 did not predict a new arrival for it. The change in animation frame 2 was temporary. A patch of 1149 connected pixels changed between row 3, column 7 and row 54, column 58. 5 other regions changed.

**Composé :** The tracked piece at pixel (13, 9) stayed in place. The mark at pixel (17, 9) did not predict a new arrival.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The tracked piece was at column 13, row 9 after the command. The marker at column 17, row 9 did not predict a new arrival for it. The change in animation frame 2 was temporary. A patch of 1149 connected pixels changed between row 3, column 7 and row 54, column 58. 5 other regions changed. La frame2 rouge est temporaire ; les frames initiale et stabilisée conservent la position du carré blanc. Ce contraste est vérifié dans les pixels natifs.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 4, action globale 62

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The same kind of marker predicted an arrival in an earlier level. This marker points to column 17, row 9. Left produced the earlier arrival and can test whether the marker still works here.

**Composé :** The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (17, 9). Left can test the observed rule at the current arrangement.

Producteur préparé commun inchangé. Le texte demande encore de retrouver un indicateur prédit qui n’est pas un élément distinct du plateau ; peers=[] ne prouve aucun pair fixe.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** Check whether the piece at column 13, row 9 covers column 17, row 9 while the matching pieces stay in place.

**Composé :** Check whether the piece at pixel (13, 9) covers pixel (17, 9).

Contrôle préparé inchangé déjà relu sur F : localisation de la pièce et destination testée, sans inventer de pair fixe absent de peers[].

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The tracked piece was at column 13, row 9 after the command. The marker at column 17, row 9 did not predict a new arrival for it. The change in animation frame 2 was temporary. A patch of 1149 connected pixels changed between row 3, column 7 and row 54, column 58. 5 other regions changed.

**Composé :** The tracked piece at pixel (13, 9) stayed in place. The mark at pixel (17, 9) did not predict a new arrival.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The tracked piece was at column 13, row 9 after the command. The marker at column 17, row 9 did not predict a new arrival for it. The change in animation frame 2 was temporary. A patch of 1149 connected pixels changed between row 3, column 7 and row 54, column 58. 5 other regions changed. La frame2 rouge est temporaire ; les frames initiale et stabilisée conservent la position du carré blanc. Ce contraste est vérifié dans les pixels natifs.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 4, action globale 63

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The nearest untested candidate is the tile at (43, 23), whose border matches the status bar. It is 5 moves away via the opening at (23, 15). Contact may change which passages connect.

**Composé :** The search did not find the complete route through the current pairing. The magenta border of the marked tile at pixel (44, 24) matches the color of the bar at pixel (53, 58). The approach of the marked tile at pixel (44, 24) requires 5 moves. The marked tile at pixel (44, 24) minimizes the distance among 2 untested sites. Check whether the contact at pixel (44, 24) changes the current pairing. The visible floor gives the access to the opening at pixel (24, 16). The next crossing at pixel (24, 16) requires 5 moves. The opening at pixel (24, 16) and the opening at pixel (40, 24) share the internal pattern. The shared pattern appears on the indicators of the passage. The matching appearance suggests a connection between the openings.

L’absence de route complète motive la tuile de reconfiguration. Le trajet immédiat, la bordure de cette tuile et l’indicateur concerné sont localisés ; la suite du plan dépend de la connexion à vérifier.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (11, 11).

**Composé :** Check whether the white moving square at pixel (12, 8) advances one cell to pixel (12, 12).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (11, 11) from (11, 7) along the visible floor.

**Composé :** The sprite reached pixel (11, 11). 10 pixels changed. The return supported the prediction after Down.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (11, 11) from (11, 7) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 4, action globale 64

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The nearest untested candidate is the tile at (43, 23), whose border matches the status bar. It is 4 moves away via the opening at (23, 15). Contact may change which passages connect.

**Composé :** The return of action 63 supported the prediction. The search did not find the complete route through the current pairing. The magenta border of the marked tile at pixel (44, 24) matches the color of the bar at pixel (53, 58). The approach of the marked tile at pixel (44, 24) requires 4 moves. The marked tile at pixel (44, 24) minimizes the distance among 2 untested sites. Check whether the contact at pixel (44, 24) changes the current pairing. The visible floor gives the access to the opening at pixel (24, 16). The next crossing at pixel (24, 16) requires 4 moves. The opening at pixel (24, 16) and the opening at pixel (40, 24) share the internal pattern. The shared pattern appears on the indicators of the passage. The matching appearance suggests a connection between the openings.

L’absence de route complète motive la tuile de reconfiguration. Le trajet immédiat, la bordure de cette tuile et l’indicateur concerné sont localisés ; la suite du plan dépend de la connexion à vérifier.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (11, 15).

**Composé :** Check whether the white moving square at pixel (12, 12) advances one cell to pixel (12, 16).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (11, 15) from (11, 11) along the visible floor.

**Composé :** The sprite reached pixel (11, 15). 10 pixels changed. The return supported the prediction after Down.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (11, 15) from (11, 11) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 4, action globale 79

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The confirmed visits allow a final move into the marked exit.

**Composé :** The return of action 78 supported the prediction. The earlier returns confirmed the required visits. The shortest route requires 1 move to reach the white marked exit at pixel (52, 48). The selected route preserves the current connections.

remainingVisits=0 est traduit comme visites terminées. La pièce rejoint la sortie par le plus court trajet restant, avec son nombre de gestes ; aucune visite fictive n’est ajoutée.

Méthode : `native_delta_reread`.

**Check — hérité :** Check whether the square occupies the exit and the game advances.

**Composé :** Check whether the white moving square at pixel (48, 48) occupies the white marked exit at pixel (52, 48) during the animation. Check whether the game advances the level.

La pièce et la sortie sont localisées ; occupation pendant l’animation et avancement officiel sont deux vérifications distinctes. Aucun atterrissage final stable n’est affirmé.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square leaves its previous tile. Its color fills the marked exit at the planned position in the winning animation. The game recorded another completed level.

**Composé :** SIC completed level 4.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square leaves its previous tile. Its color fills the marked exit at the planned position in the winning animation. The game recorded another completed level.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 5, action globale 80

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The same kind of marker predicted an arrival in an earlier level. This marker points to column 17, row 9. Up produced the earlier arrival and can test whether the marker still works here.

**Composé :** The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (17, 9). Up can test the observed rule at the current arrangement.

Producteur préparé commun inchangé. Le texte demande encore de retrouver un indicateur prédit qui n’est pas un élément distinct du plateau ; peers=[] ne prouve aucun pair fixe.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** Check whether the piece at column 13, row 9 covers column 17, row 9 while the matching pieces stay in place.

**Composé :** Check whether the piece at pixel (13, 9) covers pixel (17, 9).

Contrôle préparé inchangé déjà relu sur F : localisation de la pièce et destination testée, sans inventer de pair fixe absent de peers[].

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The tracked piece was at column 13, row 9 after the command. The marker at column 17, row 9 did not predict a new arrival for it. The change in animation frame 2 was temporary. A patch of 1228 connected pixels changed between row 3, column 7 and row 54, column 58. 5 other regions changed.

**Composé :** The tracked piece at pixel (13, 9) stayed in place. The mark at pixel (17, 9) did not predict a new arrival.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The tracked piece was at column 13, row 9 after the command. The marker at column 17, row 9 did not predict a new arrival for it. The change in animation frame 2 was temporary. A patch of 1228 connected pixels changed between row 3, column 7 and row 54, column 58. 5 other regions changed. La frame2 rouge est temporaire ; les frames initiale et stabilisée conservent la position du carré blanc. Ce contraste est vérifié dans les pixels natifs.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 5, action globale 81

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The same kind of marker predicted an arrival in an earlier level. This marker points to column 17, row 9. Left produced the earlier arrival and can test whether the marker still works here.

**Composé :** The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (17, 9). Left can test the observed rule at the current arrangement.

Producteur préparé commun inchangé. Le texte demande encore de retrouver un indicateur prédit qui n’est pas un élément distinct du plateau ; peers=[] ne prouve aucun pair fixe.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** Check whether the piece at column 13, row 9 covers column 17, row 9 while the matching pieces stay in place.

**Composé :** Check whether the piece at pixel (13, 9) covers pixel (17, 9).

Contrôle préparé inchangé déjà relu sur F : localisation de la pièce et destination testée, sans inventer de pair fixe absent de peers[].

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The tracked piece was at column 13, row 9 after the command. The marker at column 17, row 9 did not predict a new arrival for it. The change in animation frame 2 was temporary. A patch of 1228 connected pixels changed between row 3, column 7 and row 54, column 58. 5 other regions changed.

**Composé :** The tracked piece at pixel (13, 9) stayed in place. The mark at pixel (17, 9) did not predict a new arrival.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The tracked piece was at column 13, row 9 after the command. The marker at column 17, row 9 did not predict a new arrival for it. The change in animation frame 2 was temporary. A patch of 1228 connected pixels changed between row 3, column 7 and row 54, column 58. 5 other regions changed. La frame2 rouge est temporaire ; les frames initiale et stabilisée conservent la position du carré blanc. Ce contraste est vérifié dans les pixels natifs.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 5, action globale 82

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The visible floor gives a route to the opening at (19, 15), with the crossing in 4 moves. The openings share an interior pattern found on the indicators. That suggests a link with (31, 15).

**Composé :** The visible floor gives the access to the opening at pixel (20, 16). The next crossing at pixel (20, 16) requires 4 moves. The opening at pixel (20, 16) and the opening at pixel (32, 16) share the internal pattern. The shared pattern appears on the indicators of the passage. The matching appearance suggests a connection between the openings. 3 unverified visits remain. The shortest route of the complete plan requires 17 moves to cover the remaining visits and reach the gray marked exit at pixel (12, 44).

Les marques correspondantes suggèrent explicitement une liaison à tester. L’approche garde la prochaine position et l’ouverture visée, puis relie visites restantes et sortie sans rupture entre deux phrases imbriquées.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (15, 7).

**Composé :** Check whether the white moving square at pixel (12, 8) advances one cell to pixel (16, 8).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (15, 7) from (11, 7) along the visible floor.

**Composé :** The sprite reached pixel (15, 7). 10 pixels changed. The return supported the prediction after Right.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (15, 7) from (11, 7) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 5, action globale 83

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The visible floor gives a route to the opening at (19, 15), with the crossing in 3 moves. The openings share an interior pattern found on the indicators. That suggests a link with (31, 15).

**Composé :** The return of action 82 supported the prediction. The visible floor gives the access to the opening at pixel (20, 16). The next crossing at pixel (20, 16) requires 3 moves. The opening at pixel (20, 16) and the opening at pixel (32, 16) share the internal pattern. The shared pattern appears on the indicators of the passage. The matching appearance suggests a connection between the openings. 3 unverified visits remain. The shortest route of the complete plan requires 16 moves to cover the remaining visits and reach the gray marked exit at pixel (12, 44).

Les marques correspondantes suggèrent explicitement une liaison à tester. L’approche garde la prochaine position et l’ouverture visée, puis relie visites restantes et sortie sans rupture entre deux phrases imbriquées.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (19, 7).

**Composé :** Check whether the white moving square at pixel (16, 8) advances one cell to pixel (20, 8).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (19, 7) from (15, 7) along the visible floor.

**Composé :** The sprite reached pixel (19, 7). 10 pixels changed. The return supported the prediction after Right.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (19, 7) from (15, 7) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 5, action globale 97

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The confirmed visits leave a route of 2 moves to the exit while keeping the current connections.

**Composé :** The return of action 96 supported the prediction. The earlier returns confirmed the required visits. The shortest route requires 2 moves to reach the white marked exit at pixel (12, 44). The selected route preserves the current connections.

remainingVisits=0 est traduit comme visites terminées. La pièce rejoint la sortie par le plus court trajet restant, avec son nombre de gestes ; aucune visite fictive n’est ajoutée.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (15, 43).

**Composé :** Check whether the white moving square at pixel (20, 44) advances one cell to pixel (16, 44).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (15, 43) from (19, 43) along the visible floor.

**Composé :** The sprite reached pixel (15, 43). 10 pixels changed. The return supported the prediction after Left.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (15, 43) from (19, 43) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 5, action globale 98

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The confirmed visits allow a final move into the marked exit.

**Composé :** The return of action 97 supported the prediction. The earlier returns confirmed the required visits. The shortest route requires 1 move to reach the white marked exit at pixel (12, 44). The selected route preserves the current connections.

remainingVisits=0 est traduit comme visites terminées. La pièce rejoint la sortie par le plus court trajet restant, avec son nombre de gestes ; aucune visite fictive n’est ajoutée.

Méthode : `native_delta_reread`.

**Check — hérité :** Check whether the square occupies the exit and the game advances.

**Composé :** Check whether the white moving square at pixel (16, 44) occupies the white marked exit at pixel (12, 44) during the animation. Check whether the game advances the level.

La pièce et la sortie sont localisées ; occupation pendant l’animation et avancement officiel sont deux vérifications distinctes. Aucun atterrissage final stable n’est affirmé.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square leaves its previous tile. Its color fills the marked exit at the planned position in the winning animation. The game recorded another completed level.

**Composé :** SIC completed level 5.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square leaves its previous tile. Its color fills the marked exit at the planned position in the winning animation. The game recorded another completed level.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 99

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The same kind of marker predicted an arrival in an earlier level. This marker points to column 17, row 9. Up produced the earlier arrival and can test whether the marker still works here.

**Composé :** The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (17, 9). Up can test the observed rule at the current arrangement.

Producteur préparé commun inchangé. Le texte demande encore de retrouver un indicateur prédit qui n’est pas un élément distinct du plateau ; peers=[] ne prouve aucun pair fixe.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** Check whether the piece at column 13, row 9 covers column 17, row 9 while the matching pieces stay in place.

**Composé :** Check whether the piece at pixel (13, 9) covers pixel (17, 9).

Contrôle préparé inchangé déjà relu sur F : localisation de la pièce et destination testée, sans inventer de pair fixe absent de peers[].

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The tracked piece was at column 13, row 9 after the command. The marker at column 17, row 9 did not predict a new arrival for it. The change in animation frame 2 was temporary. A patch of 1286 connected pixels changed between row 3, column 7 and row 54, column 58. 1 other region changed.

**Composé :** The tracked piece at pixel (13, 9) stayed in place. The mark at pixel (17, 9) did not predict a new arrival.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The tracked piece was at column 13, row 9 after the command. The marker at column 17, row 9 did not predict a new arrival for it. The change in animation frame 2 was temporary. A patch of 1286 connected pixels changed between row 3, column 7 and row 54, column 58. 1 other region changed. La frame2 rouge est temporaire ; les frames initiale et stabilisée conservent la position du carré blanc. Ce contraste est vérifié dans les pixels natifs.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 100

Why: orange / Check: éligible / Observed: orange.

**Why — hérité :** The same kind of marker predicted an arrival in an earlier level. This marker points to column 17, row 9. Left produced the earlier arrival and can test whether the marker still works here.

**Composé :** The matching indicator predicted an arrival in an earlier level. The current indicator marks pixel (17, 9). Left can test the observed rule at the current arrangement.

Producteur préparé commun inchangé. Le texte demande encore de retrouver un indicateur prédit qui n’est pas un élément distinct du plateau ; peers=[] ne prouve aucun pair fixe.

Méthode : `reused_after_complete_native_identity`.

**Check — hérité :** Check whether the piece at column 13, row 9 covers column 17, row 9 while the matching pieces stay in place.

**Composé :** Check whether the piece at pixel (13, 9) covers pixel (17, 9).

Contrôle préparé inchangé déjà relu sur F : localisation de la pièce et destination testée, sans inventer de pair fixe absent de peers[].

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The tracked piece was at column 13, row 9 after the command. The marker at column 17, row 9 did not predict a new arrival for it. The change in animation frame 2 was temporary. A patch of 1286 connected pixels changed between row 3, column 7 and row 54, column 58. 1 other region changed.

**Composé :** The tracked piece at pixel (13, 9) stayed in place. The mark at pixel (17, 9) did not predict a new arrival.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The tracked piece was at column 13, row 9 after the command. The marker at column 17, row 9 did not predict a new arrival for it. The change in animation frame 2 was temporary. A patch of 1286 connected pixels changed between row 3, column 7 and row 54, column 58. 1 other region changed. La frame2 rouge est temporaire ; les frames initiale et stabilisée conservent la position du carré blanc. Ce contraste est vérifié dans les pixels natifs.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 101

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The nearest untested candidate is the tile at (35, 15), whose border matches the status bar. It is 4 moves away via the opening at (19, 15). Contact may change which passages connect.

**Composé :** The search did not find the complete route through the current pairing. The magenta border of the marked tile at pixel (36, 16) matches the color of the bar at pixel (53, 58). The approach of the marked tile at pixel (36, 16) requires 4 moves. The marked tile at pixel (36, 16) minimizes the distance among 2 untested sites. Check whether the contact at pixel (36, 16) changes the current pairing. The visible floor gives the access to the opening at pixel (20, 16). The next crossing at pixel (20, 16) requires 4 moves. The opening at pixel (20, 16) and the opening at pixel (32, 16) share the internal pattern. The shared pattern appears on the indicators of the passage. The matching appearance suggests a connection between the openings.

L’absence de route complète motive la tuile de reconfiguration. Le trajet immédiat, la bordure de cette tuile et l’indicateur concerné sont localisés ; la suite du plan dépend de la connexion à vérifier.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (11, 11).

**Composé :** Check whether the white moving square at pixel (12, 8) advances one cell to pixel (12, 12).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (11, 11) from (11, 7) along the visible floor.

**Composé :** The sprite reached pixel (11, 11). 10 pixels changed. The return supported the prediction after Down.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (11, 11) from (11, 7) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 102

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The nearest untested candidate is the tile at (35, 15), whose border matches the status bar. It is 3 moves away via the opening at (19, 15). Contact may change which passages connect.

**Composé :** The return of action 101 supported the prediction. The search did not find the complete route through the current pairing. The magenta border of the marked tile at pixel (36, 16) matches the color of the bar at pixel (53, 58). The approach of the marked tile at pixel (36, 16) requires 3 moves. The marked tile at pixel (36, 16) minimizes the distance among 2 untested sites. Check whether the contact at pixel (36, 16) changes the current pairing. The visible floor gives the access to the opening at pixel (20, 16). The next crossing at pixel (20, 16) requires 3 moves. The opening at pixel (20, 16) and the opening at pixel (32, 16) share the internal pattern. The shared pattern appears on the indicators of the passage. The matching appearance suggests a connection between the openings.

L’absence de route complète motive la tuile de reconfiguration. Le trajet immédiat, la bordure de cette tuile et l’indicateur concerné sont localisés ; la suite du plan dépend de la connexion à vérifier.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (11, 15).

**Composé :** Check whether the white moving square at pixel (12, 12) advances one cell to pixel (12, 16).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (11, 15) from (11, 11) along the visible floor.

**Composé :** The sprite reached pixel (11, 15). 10 pixels changed. The return supported the prediction after Down.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (11, 15) from (11, 11) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 103

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The nearest untested candidate is the tile at (35, 15), whose border matches the status bar. It is 2 moves away via the opening at (19, 15). Contact may change which passages connect.

**Composé :** The return of action 102 supported the prediction. The search did not find the complete route through the current pairing. The magenta border of the marked tile at pixel (36, 16) matches the color of the bar at pixel (53, 58). The approach of the marked tile at pixel (36, 16) requires 2 moves. The marked tile at pixel (36, 16) minimizes the distance among 2 untested sites. Check whether the contact at pixel (36, 16) changes the current pairing. The visible floor gives the access to the opening at pixel (20, 16). The next crossing at pixel (20, 16) requires 2 moves. The opening at pixel (20, 16) and the opening at pixel (32, 16) share the internal pattern. The shared pattern appears on the indicators of the passage. The matching appearance suggests a connection between the openings.

L’absence de route complète motive la tuile de reconfiguration. Le trajet immédiat, la bordure de cette tuile et l’indicateur concerné sont localisés ; la suite du plan dépend de la connexion à vérifier.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (15, 15).

**Composé :** Check whether the white moving square at pixel (12, 16) advances one cell to pixel (16, 16).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (15, 15) from (11, 15) along the visible floor.

**Composé :** The sprite reached pixel (15, 15). 10 pixels changed. The return supported the prediction after Right.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (15, 15) from (11, 15) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 104

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The current pairing gives no route through the remaining passages. The nearest reachable place to test a change is the tile at (35, 15), whose border matches the status bar. This crossing would exit at (31, 15) and land on the marked tile.

**Composé :** The search did not find the complete route through the current pairing. The magenta border of the marked tile at pixel (36, 16) matches the color of the bar at pixel (53, 58). The approach of the marked tile at pixel (36, 16) requires 1 move. The marked tile at pixel (36, 16) minimizes the distance among 2 untested sites. Check whether the contact at pixel (36, 16) changes the current pairing. The opening at pixel (20, 16) and the opening at pixel (32, 16) share the internal pattern. The shared pattern appears on the indicators of the passage. Check whether the entry at pixel (20, 16) transfers the white moving square at pixel (16, 16) beyond the opening at pixel (32, 16).

L’absence de route complète motive la tuile de reconfiguration. Le trajet immédiat, la bordure de cette tuile et l’indicateur concerné sont localisés ; la suite du plan dépend de la connexion à vérifier.

Méthode : `native_delta_reread`.

**Check — hérité :** Check which openings become partners after contact and which visits remain marked.

**Composé :** Check whether the white moving square at pixel (16, 16) reaches pixel (36, 16) beyond the opening at pixel (32, 16). Compare the marks of the openings to identify the new pairing. Check whether the marks of the confirmed visits remain visible.

Le contrôle désigne la pièce au départ et sa destination immédiate ; traversée ou reconfiguration ajoute l’ouverture de sortie et les marques à comparer, sans affirmer le résultat.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** The square reached the marked tile at (35, 15). The openings at (19, 15) and (31, 19) now share the same mark.

**Composé :** The sprite reached pixel (35, 15) and the connections changed. 148 pixels changed. The return supported the prediction after Right.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The square reached the marked tile at (35, 15). The openings at (19, 15) and (31, 19) now share the same mark.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 105

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The opening at (31, 15) and its candidate partner at (19, 19) share the same mark. This crossing tests that transfer.

**Composé :** The opening at pixel (32, 16) and the opening at pixel (20, 20) share the internal pattern. The shared pattern appears on the indicators of the passage. Check whether the entry at pixel (32, 16) transfers the white moving square at pixel (36, 16) beyond the opening at pixel (20, 20). 6 unverified visits remain. The shortest route of the complete plan requires 12 moves to cover the remaining visits and reach the gray marked exit at pixel (52, 48).

L’ouverture d’entrée, sa partenaire et l’atterrissage prévu sont distingués. Les marques servent à soutenir le lien à tester ou la paire déjà confirmée ; le but relie couverture restante et sortie dans une seule proposition.

Méthode : `native_delta_reread`.

**Check — hérité :** Look for the moving square at the planned landing (15, 19) and check whether the passage indicators change.

**Composé :** Check whether the white moving square at pixel (36, 16) reaches pixel (16, 20) beyond the opening at pixel (20, 20). Check whether the indicators of the passage change.

Le contrôle désigne la pièce au départ et sa destination immédiate ; traversée ou reconfiguration ajoute l’ouverture de sortie et les marques à comparer, sans affirmer le résultat.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** A matching square appeared at (15, 19), beyond the opening at (19, 19). The passage indicators also changed.

**Composé :** The sprite reached pixel (15, 19) and the indicators changed. 22 pixels changed. The return supported the prediction after Left.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : A matching square appeared at (15, 19), beyond the opening at (19, 19). The passage indicators also changed.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 106

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The visible floor gives a route to the opening at (19, 15), with the crossing in 2 moves. The openings share an interior pattern found on the indicators. That suggests a link with (31, 19).

**Composé :** The visible floor gives the access to the opening at pixel (20, 16). The next crossing at pixel (20, 16) requires 2 moves. The opening at pixel (20, 16) and the opening at pixel (32, 20) share the internal pattern. The shared pattern appears on the indicators of the passage. The matching appearance suggests a connection between the openings. 5 unverified visits remain. The shortest route of the complete plan requires 11 moves to cover the remaining visits and reach the gray marked exit at pixel (52, 48).

Les marques correspondantes suggèrent explicitement une liaison à tester. L’approche garde la prochaine position et l’ouverture visée, puis relie visites restantes et sortie sans rupture entre deux phrases imbriquées.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (15, 15).

**Composé :** Check whether the white moving square at pixel (16, 20) advances one cell to pixel (16, 16).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (15, 15) from (15, 19) along the visible floor.

**Composé :** The sprite reached pixel (15, 15). 10 pixels changed. The return supported the prediction after Up.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (15, 15) from (15, 19) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 107

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The opening at (19, 15) and its candidate partner at (31, 19) share the same mark. This crossing tests that transfer.

**Composé :** The opening at pixel (20, 16) and the opening at pixel (32, 20) share the internal pattern. The shared pattern appears on the indicators of the passage. Check whether the entry at pixel (20, 16) transfers the white moving square at pixel (16, 16) beyond the opening at pixel (32, 20). 5 unverified visits remain. The shortest route of the complete plan requires 10 moves to cover the remaining visits and reach the gray marked exit at pixel (52, 48).

L’ouverture d’entrée, sa partenaire et l’atterrissage prévu sont distingués. Les marques servent à soutenir le lien à tester ou la paire déjà confirmée ; le but relie couverture restante et sortie dans une seule proposition.

Méthode : `native_delta_reread`.

**Check — hérité :** Look for the moving square at the planned landing (31, 23) and check whether the passage indicators change.

**Composé :** Check whether the white moving square at pixel (16, 16) reaches pixel (32, 24) beyond the opening at pixel (32, 20). Check whether the indicators of the passage change.

Le contrôle désigne la pièce au départ et sa destination immédiate ; traversée ou reconfiguration ajoute l’ouverture de sortie et les marques à comparer, sans affirmer le résultat.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** A matching square appeared at (31, 23), beyond the opening at (31, 19). The passage indicators also changed.

**Composé :** The sprite reached pixel (31, 23) and the indicators changed. 22 pixels changed. The return supported the prediction after Right.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : A matching square appeared at (31, 23), beyond the opening at (31, 19). The passage indicators also changed.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 108

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The visible floor gives a route to the opening at (31, 35), with the crossing in 3 moves. The openings share an interior pattern found on the indicators. That suggests a link with (43, 35).

**Composé :** The visible floor gives the access to the opening at pixel (32, 36). The next crossing at pixel (32, 36) requires 3 moves. The opening at pixel (32, 36) and the opening at pixel (44, 36) share the internal pattern. The shared pattern appears on the indicators of the passage. The matching appearance suggests a connection between the openings. 4 unverified visits remain. The shortest route of the complete plan requires 9 moves to cover the remaining visits and reach the gray marked exit at pixel (52, 48).

Les marques correspondantes suggèrent explicitement une liaison à tester. L’approche garde la prochaine position et l’ouverture visée, puis relie visites restantes et sortie sans rupture entre deux phrases imbriquées.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (31, 27).

**Composé :** Check whether the white moving square at pixel (32, 24) advances one cell to pixel (32, 28).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (31, 27) from (31, 23) along the visible floor.

**Composé :** The sprite reached pixel (31, 27). 10 pixels changed. The return supported the prediction after Down.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (31, 27) from (31, 23) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 109

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The visible floor gives a route to the opening at (31, 35), with the crossing in 2 moves. The openings share an interior pattern found on the indicators. That suggests a link with (43, 35).

**Composé :** The return of action 108 supported the prediction. The visible floor gives the access to the opening at pixel (32, 36). The next crossing at pixel (32, 36) requires 2 moves. The opening at pixel (32, 36) and the opening at pixel (44, 36) share the internal pattern. The shared pattern appears on the indicators of the passage. The matching appearance suggests a connection between the openings. 4 unverified visits remain. The shortest route of the complete plan requires 8 moves to cover the remaining visits and reach the gray marked exit at pixel (52, 48).

Les marques correspondantes suggèrent explicitement une liaison à tester. L’approche garde la prochaine position et l’ouverture visée, puis relie visites restantes et sortie sans rupture entre deux phrases imbriquées.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (31, 31).

**Composé :** Check whether the white moving square at pixel (32, 28) advances one cell to pixel (32, 32).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (31, 31) from (31, 27) along the visible floor.

**Composé :** The sprite reached pixel (31, 31). 10 pixels changed. The return supported the prediction after Down.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (31, 31) from (31, 27) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 110

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The opening at (31, 35) and its candidate partner at (43, 35) share the same mark. This crossing tests that transfer.

**Composé :** The opening at pixel (32, 36) and the opening at pixel (44, 36) share the internal pattern. The shared pattern appears on the indicators of the passage. Check whether the entry at pixel (32, 36) transfers the white moving square at pixel (32, 32) beyond the opening at pixel (44, 36). 4 unverified visits remain. The shortest route of the complete plan requires 7 moves to cover the remaining visits and reach the gray marked exit at pixel (52, 48).

L’ouverture d’entrée, sa partenaire et l’atterrissage prévu sont distingués. Les marques servent à soutenir le lien à tester ou la paire déjà confirmée ; le but relie couverture restante et sortie dans une seule proposition.

Méthode : `native_delta_reread`.

**Check — hérité :** Look for the moving square at the planned landing (47, 35) and check whether the passage indicators change.

**Composé :** Check whether the white moving square at pixel (32, 32) reaches pixel (48, 36) beyond the opening at pixel (44, 36). Check whether the indicators of the passage change.

Le contrôle désigne la pièce au départ et sa destination immédiate ; traversée ou reconfiguration ajoute l’ouverture de sortie et les marques à comparer, sans affirmer le résultat.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** A matching square appeared at (47, 35), beyond the opening at (43, 35). The passage indicators also changed.

**Composé :** The sprite reached pixel (47, 35) and the indicators changed. 34 pixels changed. The return supported the prediction after Down.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : A matching square appeared at (47, 35), beyond the opening at (43, 35). The passage indicators also changed.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 111

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** An earlier crossing verified this pair. Reusing it gives access to the remaining route.

**Composé :** The earlier crossing confirmed the opening at pixel (44, 36) and the opening at pixel (32, 36). The route uses the verified transfer to reach the remaining route. 2 unverified visits remain. The shortest route of the complete plan requires 6 moves to cover the remaining visits and reach the gray marked exit at pixel (52, 48).

L’ouverture d’entrée, sa partenaire et l’atterrissage prévu sont distingués. Les marques servent à soutenir le lien à tester ou la paire déjà confirmée ; le but relie couverture restante et sortie dans une seule proposition.

Méthode : `native_delta_reread`.

**Check — hérité :** Look for the moving square at the planned landing (27, 35) and check whether the passage indicators change.

**Composé :** Check whether the white moving square at pixel (48, 36) reaches pixel (28, 36) beyond the opening at pixel (32, 36). Check whether the indicators of the passage remain unchanged.

La pièce, l’ouverture de sortie et l’atterrissage sont localisés ; le maintien des indicateurs correspond à une paire déjà visitée, contrairement à une nouvelle visite.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** A matching square appeared at (27, 35), beyond the opening at (31, 35).

**Composé :** The sprite reached pixel (27, 35). 10 pixels changed. The return supported the prediction after Left.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : A matching square appeared at (27, 35), beyond the opening at (31, 35).

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 112

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The visible floor gives a route to the opening at (31, 39), with the crossing in 2 moves. The openings share an interior pattern found on the indicators. That suggests a link with (43, 39).

**Composé :** The visible floor gives the access to the opening at pixel (32, 40). The next crossing at pixel (32, 40) requires 2 moves. The opening at pixel (32, 40) and the opening at pixel (44, 40) share the internal pattern. The shared pattern appears on the indicators of the passage. The matching appearance suggests a connection between the openings. 2 unverified visits remain. The shortest route of the complete plan requires 5 moves to cover the remaining visits and reach the gray marked exit at pixel (52, 48).

Les marques correspondantes suggèrent explicitement une liaison à tester. L’approche garde la prochaine position et l’ouverture visée, puis relie visites restantes et sortie sans rupture entre deux phrases imbriquées.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (27, 39).

**Composé :** Check whether the white moving square at pixel (28, 36) advances one cell to pixel (28, 40).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (27, 39) from (27, 35) along the visible floor.

**Composé :** The sprite reached pixel (27, 39). 10 pixels changed. The return supported the prediction after Down.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (27, 39) from (27, 35) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 113

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The opening at (31, 39) and its candidate partner at (43, 39) share the same mark. This crossing tests that transfer.

**Composé :** The opening at pixel (32, 40) and the opening at pixel (44, 40) share the internal pattern. The shared pattern appears on the indicators of the passage. Check whether the entry at pixel (32, 40) transfers the white moving square at pixel (28, 40) beyond the opening at pixel (44, 40). 2 unverified visits remain. The shortest route of the complete plan requires 4 moves to cover the remaining visits and reach the gray marked exit at pixel (52, 48).

L’ouverture d’entrée, sa partenaire et l’atterrissage prévu sont distingués. Les marques servent à soutenir le lien à tester ou la paire déjà confirmée ; le but relie couverture restante et sortie dans une seule proposition.

Méthode : `native_delta_reread`.

**Check — hérité :** Look for the moving square at the planned landing (43, 43) and check whether the passage indicators change.

**Composé :** Check whether the white moving square at pixel (28, 40) reaches pixel (44, 44) beyond the opening at pixel (44, 40). Check whether the indicators of the passage change.

Le contrôle désigne la pièce au départ et sa destination immédiate ; traversée ou reconfiguration ajoute l’ouverture de sortie et les marques à comparer, sans affirmer le résultat.

Méthode : `reused_after_complete_native_identity`.

**Observed — hérité :** A matching square appeared at (43, 43), beyond the opening at (43, 39). The passage indicators also changed.

**Composé :** The sprite reached pixel (43, 43) and the indicators changed. 50 pixels changed. The return supported the prediction after Right.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : A matching square appeared at (43, 43), beyond the opening at (43, 39). The passage indicators also changed.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 114

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The confirmed visits leave a route of 3 moves to the exit while keeping the current connections.

**Composé :** The earlier returns confirmed the required visits. The shortest route requires 3 moves to reach the white marked exit at pixel (52, 48). The selected route preserves the current connections.

remainingVisits=0 est traduit comme visites terminées. La pièce rejoint la sortie par le plus court trajet restant, avec son nombre de gestes ; aucune visite fictive n’est ajoutée.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (43, 47).

**Composé :** Check whether the white moving square at pixel (44, 44) advances one cell to pixel (44, 48).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (43, 47) from (43, 43) along the visible floor.

**Composé :** The sprite reached pixel (43, 47). 10 pixels changed. The return supported the prediction after Down.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (43, 47) from (43, 43) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 115

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The confirmed visits leave a route of 2 moves to the exit while keeping the current connections.

**Composé :** The return of action 114 supported the prediction. The earlier returns confirmed the required visits. The shortest route requires 2 moves to reach the white marked exit at pixel (52, 48). The selected route preserves the current connections.

remainingVisits=0 est traduit comme visites terminées. La pièce rejoint la sortie par le plus court trajet restant, avec son nombre de gestes ; aucune visite fictive n’est ajoutée.

Méthode : `native_delta_reread`.

**Check — hérité :** The moving square should advance one cell to (47, 47).

**Composé :** Check whether the white moving square at pixel (44, 48) advances one cell to pixel (48, 48).

La pièce avance d’une cellule jusqu’à la destination immédiate. L’ouverture ou la tuile à rejoindre reste distincte de cette prochaine position ; le contrôle ne conclut pas à une traversée avant de la mesurer.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square reached (47, 47) from (43, 47) along the visible floor.

**Composé :** The sprite reached pixel (47, 47). 10 pixels changed. The return supported the prediction after Right.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square reached (47, 47) from (43, 47) along the visible floor.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

### Niveau 6, action globale 116

Why: éligible / Check: éligible / Observed: orange.

**Why — hérité :** The confirmed visits allow a final move into the marked exit.

**Composé :** The return of action 115 supported the prediction. The earlier returns confirmed the required visits. The shortest route requires 1 move to reach the white marked exit at pixel (52, 48). The selected route preserves the current connections.

remainingVisits=0 est traduit comme visites terminées. La pièce rejoint la sortie par le plus court trajet restant, avec son nombre de gestes ; aucune visite fictive n’est ajoutée.

Méthode : `native_delta_reread`.

**Check — hérité :** Check whether the square occupies the exit and the game advances.

**Composé :** Check whether the white moving square at pixel (48, 48) occupies the white marked exit at pixel (52, 48) during the animation. Check whether the game advances the level.

La pièce et la sortie sont localisées ; occupation pendant l’animation et avancement officiel sont deux vérifications distinctes. Aucun atterrissage final stable n’est affirmé.

Méthode : `native_delta_reread`.

**Observed — hérité :** The moving square leaves its previous tile. Its color fills the marked exit at the planned position in the winning animation. The game recorded another completed level.

**Composé :** SIC completed level 6.

Texte composé et héritage strictement identiques à F pour cette action ; verdict relu et conservé. Le composé perd ce constat utile du retour hérité : The moving square leaves its previous tile. Its color fills the marked exit at the planned position in the winning animation. The game recorded another completed level.

Méthode : `reused_after_complete_native_identity`.

Preuve de la même action : `choice.facts`, `choice.evidence`, `capturedAt`, `location` et `receipt`. `baselineFLocation` et `precedingNativeLocation` conservent les références antérieures.

## Raccordement restant et reprise exacte

Les cas et tests précis sont dans `series05-common-handoff-b525faab.md/json`. Les Why/Check propres relus sont corrigés. Observed nécessite le lecteur commun et, selon le jeu, une capture ou un formatage spécifique : ce travail dépendant n’est pas déclaré terminé. Les six Why préparés PORT et les deux Why/Check préparés SC25 restent orange.

Sauvegarder cette revue liée à b525faab sur la branche du lot 4. Au rapprochement commun, traiter les cas de retours, de coordonnées et de préparation listés, puis relire ces ancres sur le SHA réellement intégré. Aucun autre rejeu privé requis pour cette remise.
