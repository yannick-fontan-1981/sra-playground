# Lot 2 — cas à rapprocher pour l'intégration commune

## Portée

Ce dossier rassemble les lacunes des producteurs partagés, de la grammaire et du rendu. Les corrections actives du lot restent dans leurs familles propres. Les quatorze fichiers communs contrôlés sont identiques à la base `966661d1a2537918c5bb9be20f980efafdabd2ef` sur `3c2eb27fe0d14d11e3a36ac82033c3293d8f9257`, notamment la grammaire, le rendu, les producteurs de composition d'acteurs, de route couplée, de réparation de champ et le registre d'admission utilisé par le moteur.

La carte [producer-boundary.json](producer-boundary.json) repose sur **106 reçus F disponibles**. L'absence d'un jeu hors lot dans cet échantillon ne constitue pas une preuve générale d'exclusivité. Ne pas brancher un candidat commun par code de jeu pour contourner cette frontière.

Les candidats isolés DNOI, M0R0 et SS07 ont des tests dédiés, inclus dans le contrôle CI du lot. Ils ne sont pas utilisés par leurs producteurs natifs et ne contribuent à aucune note. Une réussite du composeur ou d'un test ne constitue pas une admission blanche.

## Règle de rapprochement

Chaque cas doit conserver le fait réellement utilisé avant le geste, sa référence acquise, la prédiction et sa portée. Après câblage commun, rejouer les familles affectées depuis L1 à budget égal, comparer trace et préfixes, puis juger **Why, Check et Observed séparément** sur la même action que l'hérité. Un avis favorable dans ce lot reste une proposition tant que le registre commun n'a pas été rapproché.

Les alternatives Observed sont exclusives dans Playground. Leur répétition dans un fichier d'audit ne signifie pas qu'elles sont concaténées à l'écran.

## Cas et contre-épreuves proposées

### 1. common-r11l-center-and-parts

**Producteur :** shared English vocabulary and result composition. **Jeux concernés :** R11L.

Explain the computed center relation (midpoint/mean) and the independently colored parts, while preserving the limit of an early official completion.

Source de l'ancrage : `046ec049d8e29055889336e6fa86f8b0a376edd1`. Actions globales R11L : A1, A2, A3, A42, A43, A44, A52, A53, A97.

- Two marker centers and four marker centers must give their distinct relationship; no inferred center from the next-level image.
- A52 official completion before predicted center must retain the unverified center.
- A completed or newly colored part must not stand for the whole shape.

Dossiers : [r11l-review.md](r11l-review.md), [r11l-proof-delta-046ec049.md](r11l-proof-delta-046ec049.md).

### 2. common-exploration-deferred-option

**Producteur :** sic_public_input_exploration. **Jeux concernés :** SEQN, CATR, UPST, COMB, RECR, SELE, CONN.

A comparison against one tested peer does not explain why another untested input is deferred; the shape/position question is lost in the generic Check.

Source de l'ancrage : `dd6b411537fe4ed755e428055e78fee84f6d0b5d`. Actions globales SEQN : A1, A3, A4.

- SEQN A3: Down has zero tests, Right also has zero but is deferred. Capture and explain the actual deferral guard.
- Keep the acquisition question about shape, position, appearance and available commands.
- Validate known evidence before the choice, with a future return rejected.

Dossiers : [seqn-review.md](seqn-review.md), [catr-review.md](catr-review.md), [upst-review.md](upst-review.md).

### 3. common-catr-reciprocity-and-branch

**Producteur :** shared relation grammar and prepared-effect plan selection. **Jeux concernés :** CATR.

Express reciprocal control and the reason to try another line after a refusal. Projected occupied frames alone do not establish victory.

Source de l'ancrage : `046ec049d8e29055889336e6fa86f8b0a376edd1`. Actions globales CATR : A35, A52, A53, A54, A55, A105, A111, A121.

- Reciprocal directions must retain which control moves which piece.
- A52 projected frames all occupied but no official completion must lead to a scoped revision, not a victory claim.
- A55 retains why this next option is selected when that fact is captured.

Dossiers : [catr-review.md](catr-review.md), [catr-field-review-046ec049.json](catr-field-review-046ec049.json).

### 4. common-bp35-plan-goal

**Producteur :** shared prepared plan and return context. **Jeux concernés :** BP35.

203 decisions still lack the plan goal; preserve the route obligation, terrain already observed and the limited scope of transferred mechanics.

Source de l'ancrage : `127b6c07d7823b3e7a0ab589dd573d70110dbf76`. Actions globales BP35 : A5, A65, A156, A184, A224, A237, A288, A395.

- Capture the selected goal node rather than adding a post-hoc game-specific purpose.
- A237 must report propagation observed instead of inversion; the returned evidence must stay scoped through L9.
- An off-screen support stays a model prediction, not a visible location.

Dossiers : [bp35-delta-127-review.md](bp35-delta-127-review.md).

### 5. common-moving-camera-proof

**Producteur :** common location and return cropping. **Jeux concernés :** BP35.

Board coordinates and screen coordinates diverge after scrolling. The new support can be outside the inherited crop.

Source de l'ancrage : `127b6c07d7823b3e7a0ab589dd573d70110dbf76`. Actions globales BP35 : A197, A242, A274, A288, A395.

- A242 retains index55 − shift(−1) × width10 =65 for the returned board.
- Static-piece camera movement must not be described as physical piece movement.
- Check duplication is distinct from exclusive Observed alternatives; one support equal to the stopping support should be checked once.

Dossiers : [bp35-delta-127-review.md](bp35-delta-127-review.md).

### 6. common-dnoi-cell-rewrite

**Producteur :** sic_field_repair. **Jeux concernés :** DNOI, SYME, TRIA.

Restore locations, equal-support tie breaking, correct agreement/difference grammar and an explicit Check. The learned rewrite has scoped preconditions; not all past outputs have the current target color.

Source de l'ancrage : `b2094b937aa7d163b4b596fdf704271511840e4f`. Actions globales DNOI : A1, A12, A14, A17, A23, A24, A42, A48, A59.

- Same initial color with distinct sites and references; at least one prior target color, not all targets required identical.
- Wrong source color, same site, same return reference and future evidence must not count as independent support.
- A42/A59 must not relabel all past rewrites as the current color pair.
- Observe the changed cell, unchanged other cells, and peripheral changes separately.

Dossiers : [dnoi-review.md](dnoi-review.md), [dnoi-common-candidate.md](dnoi-common-candidate.md), [dnoi-common-candidate-examples.json](dnoi-common-candidate-examples.json).

### 7. common-coupled-route-obligations

**Producteur :** sic_verify_coupled_route. **Jeux concernés :** M0R0, COLM, AS66, CN04, GMAP, LS19, SS01, SS04, TR87, TU93.

Name the meeting site, clearing for later use, stop geometry, simultaneous openings/closures, and the reason a held condition may be released.

Source de l'ancrage : `b2094b937aa7d163b4b596fdf704271511840e4f`. Actions globales M0R0 : A3, A5, A47, A73, A105, A111, A120, A125, A181, A198, A210.

- A181: an obstacle stops the piece; occupying a plate does not cause immobilization.
- A198: the new opening used ten commands later survives the held-member branch.
- A125: preserve predicted closure and non-use until the next opening.
- COLM shared returns with resolutionFinding refuted and matched null remain adverse; do not treat null as confirmation.

Dossiers : [m0r0-review.md](m0r0-review.md), [m0r0-candidate.md](m0r0-candidate.md), [m0r0-proposed-common-integration.patch](m0r0-proposed-common-integration.patch), [colm-native-review-c410d7e4.md](colm-native-review-c410d7e4.md).

### 8. common-pattern-identity

**Producteur :** common observed pattern tracking. **Jeux concernés :** M0R0.

A similar pattern on a different piece is not sufficient evidence of identity. The generic Observed pairs the right-hand origin with the left-hand destination.

Source de l'ancrage : `b2094b937aa7d163b4b596fdf704271511840e4f`. Actions globales M0R0 : A3.

- Two matching pieces move20→15 and40→45; never report40→15.
- Ambiguous matching must preserve uncertainty rather than fabricate a single transfer.
- A result may be admitted only when its subject and displacement match acquired evidence.

Dossiers : [m0r0-review.md](m0r0-review.md).

### 9. common-ss07-immediate-and-future-effects

**Producteur :** sic_observed_actor_composition. **Jeux concernés :** SS06, SS07, SS08, SS09.

Separate approach now, contact later, selection now and object movement later. A future effect must retain its own actor identity.

Source de l'ancrage : `a7382ae96a4e05159326c5b18dd4a37d1b59ea7c`. Actions globales SS07 : A5, A6, A7, A41, A43, A50, A221, A416, A417, A549.

- A5 Up approaches; A6 reaches contact; A7 withdrawal has no retained to target. actor_outcome_observed accepts a changed frame, while all three native frames show the brown object stationary. That guard cannot confirm the withdrawal hypothesis.
- A416 selects green; only the next Right is the projected object-moving step.
- A41 must not attribute the future orange transfer A50 to selected green merely by default.
- A221 needs the mirror actually used and the projected passage transition captured separately.

Dossiers : [ss07-common-candidate.md](ss07-common-candidate.md).

### 10. common-ss07-reflection-subject

**Producteur :** sic_observed_actor_composition and common Check/Observed. **Jeux concernés :** SS06, SS07, SS08, SS09.

The selected piece can remain fixed while another piece or object is reflected. An old foothold witness is not current availability.

Source de l'ancrage : `a7382ae96a4e05159326c5b18dd4a37d1b59ea7c`. Actions globales SS07 : A115, A162, A174, A287, A293, A320, A347, A367, A368, A392, A498.

- A347: retain reflection landing[12,2] and object[15,5]→[12,2]; do not tell the reader to reach the stationary orange position.
- A55/A498: A25 proves a prior foothold effect, not that the foothold currently exists.
- Export and inspect A347/A367/A368/A498 before finalizing exact field verdicts.
- A320: current forecast already places orange on [14,15]. Recompute unoccupied goals for the current step instead of reusing the plan-entry count.

Dossiers : [ss07-common-candidate.md](ss07-common-candidate.md).

### 11. common-memo-progress-strip

**Producteur :** common grammar for named progress indicators and observed returns. **Jeux concernés :** MEMO.

The generic indicator term loses the progress strip identity when another level indicator is present; generic Observed loses the learned matching restriction.

Source de l'ancrage : `a988df137c8d010bb5db96f8a6dd5ba161234eb3`. Actions globales MEMO : A6, A7, A32, A33, A41, A42, A43, A60.

- Name and locate the progress strip, independently of the level indicator.
- One candidate supports a matching rule; a refusal revises it. Preserve orientation-only and size-only restrictions.
- Use the retained before image that actually showed the unclicked candidate, not a duplicate of the current board.

Dossiers : [memo-delta-98-a988.md](memo-delta-98-a988.md).

### 12. common-cwse-diagonal-and-suffix

**Producteur :** shared shape vocabulary, link to selected suffix and Check. **Jeux concernés :** CWSE.

Diagonal structure and preserved peers disappear from Check. A route suffix that already succeeds does not explain why the present gesture is still selected.

Source de l'ancrage : `d693e56307b373918d39644c2491a4cbe6c23afd`. Actions globales CWSE : A9, A10, A13, A58, A73, A123, A132.

- A13/A123 describe the diagonal actually captured; horizontal/vertical rectangles are not equivalent.
- A58/A73/A132 require the fact that selected the present gesture when the suffix can already finish.
- A10 keeps the unchanged peers and A9 must have an explicit expected observation.

Dossiers : [cwse-delta-b209-d693.md](cwse-delta-b209-d693.md).

### 13. common-cgwl-refused-pair-rendering

**Producteur :** common relation rendering and physical result composition. **Jeux concernés :** CGWL.

A relation between cargo objects can render as an Action; generic completion loses the physical delivery witness.

Source de l'ancrage : `b1b076c9b4acbc7933f5737bfeaee02f15d1b74f`. Actions globales CGWL : A76, A77, A93, A94, A125, A167.

- Refused pair identity and its evidence survive A76→77 and A93→94.
- A125 uses the winning L5 frame, not the L6 entry frame.
- Retain delivery, empty carrier, protected partners and separated partners as independent observed facts.

Dossiers : [cgwl-proof-delta-b1b076.md](cgwl-proof-delta-b1b076.md).

### 14. common-observed-physical-result

**Producteur :** common result composition and per-field admission. **Jeux concernés :** R11L, UPST, CATR, AR25, BP35, CATL, CGWL, COLM, COMB, CONN, CWSE, DNOI, LOGI, M0R0, MEMO, RE86, RECR, SELE, SEQN, SK48, SNAR, SS07.

A pixel count, generic supported-prediction clause or official completion often loses the physical effect and what it permits next.

Les sources et actions sont celles des revues de chaque jeu.

- Judge each Why, Check and Observed independently against the same native action's inherited text.
- Exclusive Observed alternatives are not concatenated; do not penalize imaginary duplicates.
- A supported movement guard must not certify a different experiment (SS07 A7).
- Negative or incomplete returns must not become confirmations.
- The completed-level frame, not next-level public state, supports physical completion.

Dossiers : [seqn-review.md](seqn-review.md), [logi-review.md](logi-review.md), [cgwl-proof-delta-b1b076.md](cgwl-proof-delta-b1b076.md), [recr-delta-eac52f.md](recr-delta-eac52f.md), [r11l-proof-delta-046ec049.md](r11l-proof-delta-046ec049.md).

### 15. common-grammar-specific-nouns

**Producteur :** src/sic/reasoning-english.ts. **Jeux concernés :** R11L, DNOI, RE86, COLM, CWSE.

Add only terms needed by captured facts: midpoint/mean, cross with independent lines, named indicators, diagonal directions, correct prepositions.

Les sources et actions sont celles des revues de chaque jeu.

- Grammar tests must preserve subject, modality, location and relation; a grammatical string alone does not admit the case.
- A cross name cannot replace independent horizontal/vertical endpoints.
- Agreement and difference use correct complements, with singular/plural counterexamples.

Dossiers : [r11l-review.md](r11l-review.md), [dnoi-common-candidate.md](dnoi-common-candidate.md), [re86-corrections-d693.md](re86-corrections-d693.md), [colm-native-review-c410d7e4.md](colm-native-review-c410d7e4.md), [cwse-delta-b209-d693.md](cwse-delta-b209-d693.md).

## Séquence d'intégration proposée

1. Rapprocher les cas avec les quatre autres lots et désigner le propriétaire de chaque modification commune.
2. Capturer les faits manquants à leur producteur avant de réécrire la phrase. Ne pas déduire un motif a posteriori du succès.
3. Tester les contre-exemples des candidats et conserver les négatifs, refus et limites de visibilité.
4. Rejouer uniquement les familles affectées pour le premier contrôle. Pour la réparation de champ : DNOI, SYME et le cas TRIA ; pour les acteurs : SS06–SS09 ; pour les routes couplées : le périmètre de producer-boundary.
5. Comparer les trois champs à l'hérité, vérifier leurs images et liens dans le viewer, puis inscrire les admissions séparément.
6. La campagne des 109 jeux, l'intégration sur main et la publication du site suivent le rapprochement commun demandé par l'utilisateur.

Ce document n'exécute aucune des étapes d'intégration commune. Les fichiers JSON des revues restent l'autorité pour le verdict précis d'un champ ; cette liste regroupe les causes et les tests proposés.
