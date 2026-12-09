# FT09: source correspondence, grouped effects and the displayed explanation

## Status and replay identity

This is an independent source and counterexample review, backed by a local chronological replay. It is not a claim that candidate B or the 109-game campaign is qualified.

The unmodified B field producer contains an explicit `successorPath: undefined` when a cell has no measured successor. FT09's first command is selected and executed, then native persistence rejects `proposal.cell.successorPath` with `Native state requires explicit JSON values`. The isolated source fixture reproduces that same rejection with `splitNativeState`. The correction omits the optional property when it is absent; the selection predicate and command are unchanged.

After that correction, FT09 starts at L1 in SIC with one worker, retains learning and completes all six levels in **4 / 7 / 14 / 16 / 21 / 13 actions**, totaling **75**. The final replay with the new correspondence, expectation and observation clauses has the same 75 commands and public effects and the same six per-level prefixes as the replay with only the JSON repair.

| Local measure | Retained result |
| --- | --- |
| Source HEAD | `5e72ec62d3a724db64000ea10923338549a0436f` |
| Working tree | Dirty; this HEAD alone does not identify the field implementation |
| Tree fingerprint | `7c087ae0b844507239742b005c1b698cae9c126624bd70248ce6e315f6fd31b0` |
| Final public trajectory hash | `40f02e926de47cbfa120ca39d0e78c4c0a51de0ae9dfa039389564be36d8dbb9` |
| Completed levels / public commands | 6 / 75 |
| Displayed structured Why | 75 |
| Missing, invalid, future, foreign or untraceable choice evidence | 0 |
| Qualified by the registry used for this replay | 0 |
| Exact L6 forms prepared for frozen-source replay | 9 variants covering 13 actions |

`ft09-local-acceptance.json` contains the source-file fingerprints, all 13 L6 choices, exact Why/Check/Observed clauses and phrases, references, journal offsets, and SHA256 of each selected journal line. `review-ft09.json` narrows every entry by factual predicates and the whole clause shape. Its `reviewed` flags, including the expectation and result channels, remain false until the frozen candidate C is replayed. A dirty local replay is not relabeled as a frozen campaign.

## What the source actually aligns

The selecting family is `sic_reconcile_observed_fields`. The field recognizer measures the repeated large cells and the small patterns inside them. `induceFields` compares candidate pattern shapes, anchor positions and orientations. `fieldConstraints` then applies the selected relation: a sample symbol either requires the reference color or excludes it at the corresponding large cell. The relationship is selected and consumed before the public command.

At L6 the retained rule is a 3 by 3 pattern, anchor `[1,1]`, orientation `0`, with symbol `0` requiring equality with the anchor color and symbol `2` requiring inequality. These happen to be the center, white and gray in this observation. Production code does not assume a central anchor, a particular color, FT09 or level 6. A separate noncentral, rotated fixture verifies that the emitted correspondence follows the actual anchor and orientation.

The control marks and the instruction patterns have different roles. `readBinaryField` identifies a carrier whose center and corners have one color, with a distinct mark at an orthogonal offset. Those carriers become candidate controls. The other 3 by 3 patterns retain their instruction role and contribute constraints. At L6 the magenta mark appears above a yellow carrier; this suggests an effect on that carrier and the carrier immediately above it. The effect is a hypothesis until the public return confirms its footprint.

The source now retains each vote where it enters the constraint table:

- `sourceBox` and the measured `glyph` identify the small pattern.
- `anchorCell`, `anchorBox` and `referenceColor` identify the actual reference inside it.
- `sampleCell`, `sampleBox` and `symbolColor` identify the sample that imposes the equality or inequality.
- `boardOffset`, `targetBox`, `actual`, `sameAsReference` and `satisfied` record the corresponding large cell and the predicate used there.

The renderer receives this record directly. It does not derive the correspondence from the eventual command or its return. For a continued grouped route, each vote's `actual` value is updated by the already selected prefix projection, before that command; the native guard still checks that projected carrier and its examples against the current public frame.

## Exact first L6 decision: action 63

The public command is **Click `(47,41)`**, with zero-based engine coordinates; the English display calls it **Click at pixel `(48,42)`**. Its criterion is `field.group_effect_probe`.

The pre-command reference is:

`sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:63:frame:f4ca1c017efff199`

Two instruction patterns constrain the hypothesized footprint:

| Pattern and sample, zero-based | Consumed relation | Large carrier |
| --- | --- | --- |
| Pattern `[36,22,41,27]`, center `[1,1]` green; sample `[2,2]` gray | Exclude the green reference color | `[44,30,49,35]`, currently yellow, already satisfies this relation |
| Pattern `[44,46,49,51]`, center `[1,1]` green; sample `[1,0]` white | Require the green reference color | `[44,38,49,43]`, currently yellow, violates this relation |

The mark predicts that the click affects both carriers. Its immediate projection fixes one constraint and temporarily violates the other, leaving 12 mismatches. SIC selects it as the unconfirmed grouped-effect probe; it does not claim that this first click reduces the mismatch count or is already a measured repair. The source preserves the distinction between the visible mark's hypothesis and the measured effect used after its return.

The generated explanation includes the following exact clauses:

> The green central cell of the pattern at pixel (45, 47) at row 2, column 2 anchors the transferred alignment.

> The white symbol of the pattern at pixel (45, 47) at row 1, column 2 requires the green color at pixel (45, 39).

> The magenta mark at pixel (48, 40) points toward the upper neighbor.

The complete clause also includes the gray sample's exclusion and explicitly calls the footprint an effect to test. The packet retains the whole phrase rather than just these excerpts.

### Check and Observed are independently bound

The retained pre-command expectation is:

> Check whether the yellow cell at pixel (45, 31) changes from the yellow color to the green color. Check whether the yellow cell at pixel (45, 39) changes from the yellow color to the green color. Check that the remaining field stays unchanged.

The actual return reference is revision 64, frame `015f0b3aaeaddbad`. The result projector verifies the public before/after pixels with `followsBinaryEffect` over the retained field bounds. Only then does it produce:

> The yellow cell at pixel (45, 31) changed from the yellow color to the green color. The yellow cell at pixel (45, 39) changed from the yellow color to the green color. The remaining field stayed unchanged.

Changing an unrelated field pixel in the counterexample changes that result to an explicit failure to match the predicted footprint. It does not change the already captured Why or Check. The production observation source also stops the grouped repair on this contradiction.

The word *field* is deliberate: the action budget display can change outside that field. This statement does not claim that every pixel of the whole screen is conserved.

## Reuse, preparation and continuation

Action 64, **Click `(23,41)`**, is `field.group_repair`. The source has recorded the actual return of action 63 as the confirmation of class `0,-1`; the certificate now includes that exact `binary.effectEvidence`. The small pattern at `[20,30,25,35]` maps its white bottom-center sample to the carrier `[20,38,25,43]`, which must be green. The measured effect predicts a decrease from 12 to 11 mismatches. Omitting that effect from the selected combination leaves one unsatisfied cell.

The following 11 actions belong to the same committed native prefix. Their continuation certificates cite the preceding admitted return. For example, action 65 begins with “The return of action 64 supported the prediction.” Its own correspondence and effect facts are retained separately from that continuation premise.

Actions 66, 71 and 72 have a neutral immediate mismatch count. Their reasons do not invent immediate progress: they describe preservation of that count and the counterfactual residual if their effect is omitted. Their current and affected neighbors can have different equality requirements; the full retained combination satisfies 22 constraints. The source facts and exact phrases are in the packet. Action 75's official completion is a distinct Observed clause shape from the ordinary local-rewrite observation, so its result review is separate even where the Why shape is shared with action 73.

## Counterexamples and validation

The source-level tests use public L1 and L6 frames captured from the chronological replay, not game source logic.

1. The L1 unknown successor must serialize through the native state graph and preserve the selected command.
2. The real L6 probe must retain exactly the two anchor/sample/target correspondences above.
3. Recoloring the 2 by 2 pixel center of pattern `[44,46,49,51]` from green to yellow changes the selected first probe from `(47,41)` to `(55,49)`, and changes the displayed requirements to yellow.
4. Moving that reference to the pattern's upper sample makes the transferred alignment inadmissible; the field family returns no proposal.
5. A noncentral anchor and a rotated sample in an independent toy field must produce their actual mapping without the word “central”.
6. Only a public return matching the predicted footprint authorizes the next grouped repair, whose certificate must cite that return. A contradictory change to another carrier in the same field stops this source family.
7. An after-image mutation changes Observed while preserving the pre-command Why and Check.

`tests/sic-field-correspondence-causality.test.ts` passes all seven new cases. Together with `tests/sic-choice-field-rationale.test.ts` and `tests/sic-binary-field-effects.test.ts`, the targeted set is **20/20**. TypeScript checking passes. The full chronological FT09 replay is recorded above. The shared integration still requires the repository's continuity gate and the frozen C campaign; no local full-cohort campaign was launched.
