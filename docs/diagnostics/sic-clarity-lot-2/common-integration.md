# SIC — lot 2 : cas pour l’intégration commune

Les corrections actives du lot restent dans ses producteurs propres. Les cas ci-dessous demandent un rapprochement avec les autres lots ; les candidats isolés ne comptent ni comme phrases admises ni comme amélioration de la source native.

## common-r11l-center-and-parts

Jeux : R11L. Source : `046ec049d8e29055889336e6fa86f8b0a376edd1`.

Explain the computed center relation (midpoint/mean) and the independently colored parts, while preserving the limit of an early official completion.

Producteur : `shared English vocabulary and result composition`.

Actions : A1, A2, A3, A42, A43, A44, A52, A53, A97.

Dossiers : [r11l-review.md](r11l-review.md), [r11l-proof-delta-046ec049.md](r11l-proof-delta-046ec049.md).

Tests proposés :

- Two marker centers and four marker centers must give their distinct relationship; no inferred center from the next-level image.
- A52 official completion before predicted center must retain the unverified center.
- A completed or newly colored part must not stand for the whole shape.

## common-exploration-deferred-option

Jeux : SEQN, CATR, UPST, COMB, RECR, SELE, CONN. Source : `dd6b411537fe4ed755e428055e78fee84f6d0b5d`.

A comparison against one tested peer does not explain why another untested input is deferred; the shape/position question is lost in the generic Check.

Producteur : `sic_public_input_exploration`.

Actions : A1, A3, A4.

Dossiers : [seqn-review.md](seqn-review.md), [catr-review.md](catr-review.md), [upst-review.md](upst-review.md).

Tests proposés :

- SEQN A3: Down has zero tests, Right also has zero but is deferred. Capture and explain the actual deferral guard.
- Keep the acquisition question about shape, position, appearance and available commands.
- Validate known evidence before the choice, with a future return rejected.

## common-catr-reciprocity-and-branch

Jeux : CATR. Source : `046ec049d8e29055889336e6fa86f8b0a376edd1`.

Express reciprocal control and the reason to try another line after a refusal. Projected occupied frames alone do not establish victory.

Producteur : `shared relation grammar and prepared-effect plan selection`.

Actions : A35, A52, A53, A54, A55, A105, A111, A121.

Dossiers : [catr-review.md](catr-review.md), [catr-field-review-046ec049.json](catr-field-review-046ec049.json).

Tests proposés :

- Reciprocal directions must retain which control moves which piece.
- A52 projected frames all occupied but no official completion must lead to a scoped revision, not a victory claim.
- A55 retains why this next option is selected when that fact is captured.

## common-bp35-plan-goal

Jeux : BP35. Source : `127b6c07d7823b3e7a0ab589dd573d70110dbf76`.

203 decisions still lack the plan goal; preserve the route obligation, terrain already observed and the limited scope of transferred mechanics.

Producteur : `shared prepared plan and return context`.

Actions : A5, A65, A156, A184, A224, A237, A288, A395.

Dossiers : [bp35-delta-127-review.md](bp35-delta-127-review.md).

Tests proposés :

- Capture the selected goal node rather than adding a post-hoc game-specific purpose.
- A237 must report propagation observed instead of inversion; the returned evidence must stay scoped through L9.
- An off-screen support stays a model prediction, not a visible location.

## common-moving-camera-proof

Jeux : BP35. Source : `127b6c07d7823b3e7a0ab589dd573d70110dbf76`.

Board coordinates and screen coordinates diverge after scrolling. The new support can be outside the inherited crop.

Producteur : `common location and return cropping`.

Actions : A197, A242, A274, A288, A395.

Dossiers : [bp35-delta-127-review.md](bp35-delta-127-review.md).

Tests proposés :

- A242 retains index55 − shift(−1) × width10 =65 for the returned board.
- Static-piece camera movement must not be described as physical piece movement.
- Check duplication is distinct from exclusive Observed alternatives; one support equal to the stopping support should be checked once.

## common-dnoi-cell-rewrite

Jeux : DNOI, SYME, TRIA. Source : `b2094b937aa7d163b4b596fdf704271511840e4f`.

Restore locations, equal-support tie breaking, correct agreement/difference grammar and an explicit Check. The learned rewrite has scoped preconditions; not all past outputs have the current target color.

Producteur : `sic_field_repair`.

Actions : A1, A12, A14, A17, A23, A24, A42, A48, A59.

Dossiers : [dnoi-review.md](dnoi-review.md), [dnoi-common-candidate.md](dnoi-common-candidate.md), [dnoi-common-candidate-examples.json](dnoi-common-candidate-examples.json).

Tests proposés :

- Same initial color with distinct sites and references; at least one prior target color, not all targets required identical.
- Wrong source color, same site, same return reference and future evidence must not count as independent support.
- A42/A59 must not relabel all past rewrites as the current color pair.
- Observe the changed cell, unchanged other cells, and peripheral changes separately.

## common-coupled-route-obligations

Jeux : M0R0, COLM, AS66, CN04, GMAP, LS19, SS01, SS04, TR87, TU93. Source : `b2094b937aa7d163b4b596fdf704271511840e4f`.

Name the meeting site, clearing for later use, stop geometry, simultaneous openings/closures, and the reason a held condition may be released.

Producteur : `sic_verify_coupled_route`.

Actions : A3, A5, A47, A73, A105, A111, A120, A125, A181, A198, A210.

Dossiers : [m0r0-review.md](m0r0-review.md), [m0r0-candidate.md](m0r0-candidate.md), [m0r0-proposed-common-integration.patch](m0r0-proposed-common-integration.patch), [colm-native-review-c410d7e4.md](colm-native-review-c410d7e4.md).

Tests proposés :

- A181: an obstacle stops the piece; occupying a plate does not cause immobilization.
- A198: the new opening used ten commands later survives the held-member branch.
- A125: preserve predicted closure and non-use until the next opening.
- COLM shared returns with resolutionFinding refuted and matched null remain adverse; do not treat null as confirmation.

## common-pattern-identity

Jeux : M0R0. Source : `b2094b937aa7d163b4b596fdf704271511840e4f`.

A similar pattern on a different piece is not sufficient evidence of identity. The generic Observed pairs the right-hand origin with the left-hand destination.

Producteur : `common observed pattern tracking`.

Actions : A3.

Dossiers : [m0r0-review.md](m0r0-review.md).

Tests proposés :

- Two matching pieces move20→15 and40→45; never report40→15.
- Ambiguous matching must preserve uncertainty rather than fabricate a single transfer.
- A result may be admitted only when its subject and displacement match acquired evidence.

## common-ss07-immediate-and-future-effects

Jeux : SS06, SS07, SS08, SS09. Source : `a7382ae96a4e05159326c5b18dd4a37d1b59ea7c`.

Separate approach now, contact later, selection now and object movement later. A future effect must retain its own actor identity.

Producteur : `sic_observed_actor_composition`.

Actions : A5, A6, A7, A41, A43, A50, A221, A416, A417, A549.

Dossiers : [ss07-common-candidate.md](ss07-common-candidate.md), [ss07-review.md](ss07-review.md), [ss07-actions-review.json](ss07-actions-review.json).

Tests proposés :

- A5 Up approaches; A6 reaches contact; A7 withdrawal has no retained to target. actor_outcome_observed accepts a changed frame, while all three native frames show the brown object stationary. That guard cannot confirm the withdrawal hypothesis.
- A416 selects green; only the next Right is the projected object-moving step.
- A41 must not attribute the future orange transfer A50 to selected green merely by default.
- A221 needs the mirror actually used and the projected passage transition captured separately.

## common-ss07-reflection-subject

Jeux : SS06, SS07, SS08, SS09. Source : `a7382ae96a4e05159326c5b18dd4a37d1b59ea7c`.

The selected piece can remain fixed while another piece or object is reflected. An old foothold witness is not current availability.

Producteur : `sic_observed_actor_composition and common Check/Observed`.

Actions : A115, A162, A174, A287, A293, A320, A347, A367, A368, A392, A498.

Dossiers : [ss07-common-candidate.md](ss07-common-candidate.md), [ss07-review.md](ss07-review.md), [ss07-actions-review.json](ss07-actions-review.json).

Tests proposés :

- A347: retain reflection landing[12,2] and object[15,5]→[12,2]; do not tell the reader to reach the stationary orange position.
- A55/A498: A25 proves a prior foothold effect, not that the foothold currently exists.
- A347/A367/A368/A498 et leurs preuves ont été relus. Conserver la distinction acteur sélectionné / objet réfléchi et occupation / libération ; chaque champ garde son propre verdict.
- A320: current forecast already places orange on [14,15]. Recompute unoccupied goals for the current step instead of reusing the plan-entry count.

## common-memo-progress-strip

Jeux : MEMO. Source : `a988df137c8d010bb5db96f8a6dd5ba161234eb3`.

The generic indicator term loses the progress strip identity when another level indicator is present; generic Observed loses the learned matching restriction.

Producteur : `common grammar for named progress indicators and observed returns`.

Actions : A6, A7, A32, A33, A41, A42, A43, A60.

Dossiers : [memo-delta-98-a988.md](memo-delta-98-a988.md).

Tests proposés :

- Name and locate the progress strip, independently of the level indicator.
- One candidate supports a matching rule; a refusal revises it. Preserve orientation-only and size-only restrictions.
- Use the retained before image that actually showed the unclicked candidate, not a duplicate of the current board.

## common-cwse-diagonal-and-suffix

Jeux : CWSE. Source : `d693e56307b373918d39644c2491a4cbe6c23afd`.

Diagonal structure and preserved peers disappear from Check. A route suffix that already succeeds does not explain why the present gesture is still selected.

Producteur : `shared shape vocabulary, link to selected suffix and Check`.

Actions : A9, A10, A13, A58, A73, A123, A132.

Dossiers : [cwse-delta-b209-d693.md](cwse-delta-b209-d693.md).

Tests proposés :

- A13/A123 describe the diagonal actually captured; horizontal/vertical rectangles are not equivalent.
- A58/A73/A132 require the fact that selected the present gesture when the suffix can already finish.
- A10 keeps the unchanged peers and A9 must have an explicit expected observation.

## common-cgwl-refused-pair-rendering

Jeux : CGWL. Source : `b1b076c9b4acbc7933f5737bfeaee02f15d1b74f`.

A relation between cargo objects can render as an Action; generic completion loses the physical delivery witness.

Producteur : `common relation rendering and physical result composition`.

Actions : A76, A77, A93, A94, A125, A167.

Dossiers : [cgwl-proof-delta-b1b076.md](cgwl-proof-delta-b1b076.md).

Tests proposés :

- Refused pair identity and its evidence survive A76→77 and A93→94.
- A125 uses the winning L5 frame, not the L6 entry frame.
- Retain delivery, empty carrier, protected partners and separated partners as independent observed facts.

## common-observed-physical-result

Voir le [rapprochement des cinq dossiers](rapprochement-observed.md), le [comparatif des huit actions](common-candidates/observed-priority/review.md), les contrôles [SNAR](common-candidates/snar/README.md) et [RE86](common-candidates/re86/README.md). Les trois producteurs prioritaires ont été rejoués. Les lecteurs et tests communs restent isolés.

Jeux : R11L, UPST, CATR, AR25, BP35, CATL, CGWL, COLM, COMB, CONN, CWSE, DNOI, LOGI, M0R0, MEMO, RE86, RECR, SELE, SEQN, SK48, SNAR, SS07. Sources distinctes dans [le registre](review-index.json).

A pixel count, generic supported-prediction clause or official completion often loses the physical effect and what it permits next.

Producteur : `common result composition and per-field admission`.

Actions : voir les dossiers par jeu.

Dossiers : [seqn-review.md](seqn-review.md), [logi-review.md](logi-review.md), [cgwl-proof-delta-b1b076.md](cgwl-proof-delta-b1b076.md), [recr-delta-eac52f.md](recr-delta-eac52f.md), [r11l-proof-delta-046ec049.md](r11l-proof-delta-046ec049.md).

Tests proposés :

- Judge each Why, Check and Observed independently against the same native action's inherited text.
- Exclusive Observed alternatives are not concatenated; do not penalize imaginary duplicates.
- A supported movement guard must not certify a different experiment (SS07 A7).
- Negative or incomplete returns must not become confirmations.
- The completed-level frame, not next-level public state, supports physical completion.

## common-grammar-specific-nouns

Jeux : R11L, DNOI, RE86, COLM, CWSE. Source : `null`.

Add only terms needed by captured facts: midpoint/mean, cross with independent lines, named indicators, diagonal directions, correct prepositions.

Producteur : `src/sic/reasoning-english.ts`.

Actions : voir les dossiers par jeu.

Dossiers : [r11l-review.md](r11l-review.md), [dnoi-common-candidate.md](dnoi-common-candidate.md), [re86-corrections-d693.md](re86-corrections-d693.md), [colm-native-review-c410d7e4.md](colm-native-review-c410d7e4.md), [cwse-delta-b209-d693.md](cwse-delta-b209-d693.md).

Tests proposés :

- Grammar tests must preserve subject, modality, location and relation; a grammatical string alone does not admit the case.
- A cross name cannot replace independent horizontal/vertical endpoints.
- Agreement and difference use correct complements, with singular/plural counterexamples.

## SS07 : quatorze cas détaillés

Les textes exacts, faits, hashes, offsets et contre-épreuves figurent dans [ss07-actions-review.json](ss07-actions-review.json) et [ss07-review.md](ss07-review.md). La revue source a738 est complète ; le candidat commun reste isolé.

- **calibration_not_yet_measured** — A1, A2, A3, A4. Une commande absente des mesures doit rester présentée comme inconnue ; A2 peut rattacher Down à l’aller Up, sans prétendre que Down est déjà mesuré.
- **preparation_before_withdrawal** — A5, A6, A7, A8, A9. Conserver A5→A6→A7 et A8→A9 ; refuser d’attribuer l’effet terminal à la commande d’approche. Vérifier l’identité de la commande future et le nombre de gestes avant le test.
- **guard_scope_not_effect_confirmation** — A7, A9, A26, A56, A181, A205, A273, A315, A332. A7 : acteur déplacé, objet immobile ⇒ ne jamais émettre une confirmation du suivi de l’objet. Ajouter les contre-exemples de changement de marque seul et d’acteur arrivé avec objet inchangé ; une garde négative doit conserver la différence observée.
- **retained_priority_requires_actual_selection_reason** — A11, A29, A43, A416. Continuité après sélection confirmée, deux scores égaux, option conservée de score inférieur, cible différente : verbaliser seulement le critère réellement utilisé ; ne pas trier à nouveau les options pour inventer une raison.
- **future_effect_actor_identity** — A12, A41, A42, A56, A59, A233, A499, A509, A543. Capturer l’acteur de l’événement futur depuis le vrai RelayStep avant le choix. Un événement après changement de pièce ne doit pas être attribué à la pièce actuellement sélectionnée. Ne jamais utiliser les observations futures pour composer le Why courant.
- **backtrack_for_reflector_preparation** — A64, A70, A71, A91, A92, A153, A154, A286. Quand l’acteur revient à sa case précédente mais le réflecteur se déplace, nommer ce déplacement préparatoire et son lien à la prochaine réflexion ; un simple aller-retour sans effet de réflecteur ne doit pas recevoir cette raison.
- **reflection_subject_and_reciprocal_effects** — A115, A162, A172, A174, A287, A293, A347, A371, A392. Séparer sujet sélectionné, sujet réfléchi, objet et positions réciproques. A347 doit attendre l’objet en [12,2] et l’orange immobile [15,4]. A172/A371/A392 doivent conserver chaque arrivée appariée ou déclarer l’appariement inconnu.
- **reflection_geometry_capture** — A40, A72, A115, A122, A172, A221, A232, A283, A542, A548. Capturer le miroir et la transition de passage réellement utilisés avant action. Absence de miroir : ne pas composer la géométrie. Absence de transition de passage : ne pas en annoncer la fermeture. Garder les deux blocages séparés.
- **current_pose_vs_plan_start_goal_count** — A208, A320, A390. Comparer le compteur à la pose courante retenue avant l’étape ou qualifier explicitement sa portée initiale. Contre-exemples : but occupé puis quitté, autre pièce sur un but, changement de niveau. Ne pas modifier le choix ni utiliser le retour de l’action actuelle.
- **control_approach_vs_current_test** — A329, A346, A347, A349, A366, A367, A368, A444. Approche, arrivée et libération doivent avoir des phrases distinctes. control.release=true doit produire libération ; le test d’occupation ne doit pas être annoncé comme réalisé avant l’arrivée.
- **selection_is_not_future_motion** — A10, A17, A29, A43, A142, A215, A284, A416, A431, A497. Capturer les deux poses visibles pour la sélection ; vérifier la marque et l’immobilité. A416 : clic actuel sans déplacement, puis Right vert [3,3]→[4,3], objet [2,3]→[3,3]. Le zéro future.remaining n’annule pas ce décalage.
- **load_before_release_and_prior_support_scope** — A25, A55, A179, A180, A204, A249, A272, A314, A430, A445, A451, A496, A497, A498. A498 : contrôle tenu avant, relâché après, trois emplacements chargés [8,5],[9,5],[10,5] ; demander si les appuis persistent. A497 est seulement une sélection. Un témoin ancien doit être présenté comme tel, avec son niveau et sa portée, sans conclure à la présence actuelle.
- **composed_check_coverage** — A5, A7, A22, A25, A28, A216, A329, A367, A368, A416, A431, A445, A498. Étendre dans l’intégration commune avec des contrats propres aux essais inconnus et aux actions de sélection ; ne pas projeter automatiquement la garde de route sur une expérience inconnue. Tester chaque critère et chaque champ séparément.
- **observed_identity_and_completion_geometry** — A1, A2, A3, A4, A7, A22, A54, A113, A141, A214, A283, A328, A347, A415, A417, A498, A549. Composer chaque alternative indépendamment, sans concaténation. Préserver le retour au point de départ A2, la marque sans déplacement A3, l’objet immobile A7, les positions réciproques A417 et l’occupation conjointe dans un unique frame gagnant aux huit fins.


## common-sk48-transfer-and-reentry

SK48, L4 A92–98 (locales 1–7), source `a7382ae96a4e05159326c5b18dd4a37d1b59ea7c`. [Comparaisons et preuves](sk48-field-review-a738-L4.json) · [Synthèse](sk48-review-a738.md).

A92 reuses Up without saying which observed effect was carried forward. An empty preview.peers list does not prove that neighbours stay fixed. A93–97 repeat the earlier-level, one-move rationale without locating the subject tested; A98 resumes the contact plan without the deciding link.

- A92: require the earlier Up witness and its original scope; preview.peers=[] forbids a claim of preserved neighbours. Qualify the measurable landing independently from Why.
- A93–97: one preparation per actor, explicit destination and immediate test. An absent Check remains pending.
- A96→97: same pixels and Right, distinct actor, marker and contactBoxes. Do not merge choices, copy explanations or use the following return as prior evidence.
- A98: cite the observation or limitation that actually restored the local model. Without a retained transition fact, leave the handover unqualified.

## common-snar-previous-motion-link

SNAR, source `65c45cd3bc8b6a6478d74b39f79c4425c78a0988`. [Dossier](snar-review-65c45cd3.md) · [Verdicts](snar-field-review-65c45cd3.json).

The displayed prior motion must cite the return that actually registered a displacement, even if a newer stationary frame or a recalled obstacle intervenes.

- A8: the earlier action link must lead to A6, not the stationary A7. Repeat after another stationary return and after recall.
- A158→159: keep the initial occupied crossing distinct from the current detour; do not present a prior obstacle as still present.
