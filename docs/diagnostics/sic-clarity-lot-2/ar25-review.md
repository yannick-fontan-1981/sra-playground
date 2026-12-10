# Lot 2 — AR25: name the selected piece or reflection axis

## Reprise

- Branch: `codex/sic-clarity-lot-2`.
- Source inspected: `966661d1a2537918c5bb9be20f980efafdabd2ef`.
- Producer: `src/sic/reflected-placement.ts`, blob `f58d81259b9cde39bd85715c41e0917a01cc81a0`.
- Status: prepared candidate; tests, AR25 native replay and viewer reading pending.
- Source SHA for measurement: freeze the commit containing these changes and record its SHA in the lot resume before running the game.
- Next action: run `tests/sic-reflection-clarity.test.ts` and `tests/sic-choice-route-rationales.test.ts`; replay AR25 from L1 with the frozen budgets, compare its 255 public commands/returns to F, then read A1, A4, A32, A209 and A255 in sequence with the new fields and images.
- Admission and score: unchanged. No native quality score is assigned from this source inspection.

## Reused F evidence

The F receipt [candidate-f-native-receipts/AR25.json](../sic-choice-rationale-109/candidate-f-native-receipts/AR25.json) is attached to `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. It records **8 levels and 255 actions**, without recovery: **17, 11, 40, 22, 28, 53, 37, 47**. All actions came from `sic_reflected_placement`; none lacked a candidate Why, but all remained unreviewed for admission.

The [F sampled quality review](../sic-choice-rationale-109/candidate-f-sampled-quality-review.json) covers **A1, A4, A32, A209 and A255**, five of 255 actions and five of ten clause forms. Its dimensions remain historical: clarity 1.5, fidelity 3, continuity 1.5, evidence 3, decisive dynamic coverage 0/24. This work does not relabel that review as a complete current-source review.

## Problem reconstructed from the actual selecting branch

The common `reflectionChoiceRationale` receives the selected `focus`, requested `desired`, before/expected worlds, complete-cover solution and control roles. Its sentence nevertheless says only “measured displacement”, “modeled placement” and “matching role”. The information needed to say **which piece or axis, which immediate position and which required final position** is already available.

In `coveragePlan`, the complete-cover solution first selects the axis when its position differs, otherwise an unfinished piece. When the desired contributor is unselected, the command tests selection. Once selected, controls are filtered for direction and distance, with matching-role controls sorted before compatible piece controls. The native branch distinguishes measuring, transferring a learned displacement and using a confirmed displacement. The explanation must preserve those distinctions.

The orthogonal branch separately identifies a horizontal line, vertical line or individual selected piece, then plans the axis positions or piece translation. Its count of projected covered cells is already computed for each step.

## Candidate correction

A separate `choice-reflected-placement-rationale.ts` names the selected and requested contributors, their current, projected and required positions, and a marked target newly covered by the projection when one exists. The complete native solution and controls stay in the retained facts.

The source derives those display facts from the same native worlds and solution. For a committed sequence, the immediate positions come from that step's previous and predicted worlds. The required final position is derived from the original selected solution, so the solution's displacement is not applied twice to later prefix steps.

The extra coverage facts use the existing `reflectCoverPoints` operation, without changing the plan or controls. They include a sample of newly covered and retained targets and counts of newly covered/lost targets.

The new composer is used only for `sic_reflected_placement`. The other entry point in the same file, `sic_coordinate_observed_motion`, retains the common composer; its new display derivation is lazy and is not evaluated there. No game identifier gates the production explanation.

New criteria use `reflection_detail.*`. They cannot inherit a broad admission for the former `reflection.*` sentence. No admission registry, shared grammar, renderer or public rating file is changed.

## Separate channels and examples

The following are source-level comparisons. Exact rendered native text and hashes must be added after the replay.

### L3 A32 — line selection and movement

- **Legacy Why:** “The cover plan moves the line of reflection from row 14 to 13 on this step. The projected coverage changes from 0 to 4 of 26 marked cells.”
- **F composed Why:** a measured displacement supports required alignment; complete cover requires a modeled placement; coverage changes from 0 to 4; Up wins among two controls by a “matching role”.
- **Candidate Why:** names the horizontal/vertical reflection line from the native world, its current and next pixel positions, the final position needed by the complete-cover solution, the 0→4/26 coverage projection and one newly covered marked cell. The priority sentence refers to the role of that named contributor.
- **Candidate Check:** check the named line's next position, unchanged direct pieces, four of 26 marked cells covered and the located example target.
- **Evidence:** `world.focus`, `world.dim`, `axis`, `plan.choice.axis`, `plan.choice.eligibleControls`, before/expected worlds and current/prior observation references.
- **Verdict:** both candidate fields await exact native reading and independent admission.

### L8 A209 — horizontal axis, not an anonymous pattern

- **Legacy Observed:** “The selected horizontal line reached its predicted position. The measured layout accounts for 0 of 60 marked cells under pieces or reflections.”
- **F composed Observed:** “A pattern moved from pixel (1, 16) to pixel (1, 19). The return supported the prediction after Down.”
- **Candidate Why/Check:** identify the selected horizontal reflection line and the position expected after Down, explain the final line position required by the cover plan, and preserve the check that the pieces stay in place.
- **Observed:** unchanged orange. Naming the contributor before the action does not repair the common generic return projector.

### L8 A255 — complete cover

- **Legacy Observed:** the winning animation shows a piece or reflection covering every marked cell, followed by official completion.
- **F composed Observed:** only “SIC completed level 8.”
- **Candidate Check:** names the contributor's final movement and asks for all 60 marked cells covered by the pieces and reflected copies.
- **Observed:** remains orange; official completion cannot replace the physical coverage proof.

### Initial measurement, selection, and temporary loss

The candidate never describes an unmeasured direction as a measured displacement. A selection checks whether the marker transfers to the requested piece or line while the arrangement stays fixed; it does not promise movement during selection. A transferred control remains a question until its current-instance displacement is confirmed. A temporary decrease in coverage is explicitly reported rather than called progress.

## Common integration request: the return must keep the contributor's identity

The common result projector reduces the selected axis to “a pattern”, and final coverage to official completion. Proposed return schema should retain:

- selected contributor kind/orientation/color and before/actual positions;
- measured or unverified actual displacement;
- physical target coverage in the returned frame and the exact checked animation-frame index;
- preserved axes/pieces, and a bounded example of a newly covered or still-uncovered target;
- before/after observation references and whether the final arrangement was actually observed.

Tests proposed for common integration: horizontal and vertical axes vs a piece, a selection-only command, same command with a different selected contributor, transferred displacement contradicted by return, coverage decreasing temporarily, incomplete/wrong winning animation, and next-level frame rejection. Keep Why, Check and Observed independently qualified.

## Validation scope and remaining reading

- Existing F receipt and five historical sample notes read before any new replay: yes.
- Current selection/planning branches and the common composer read: yes.
- Common grammar vocabulary used by the new composer checked statically: yes.
- Local execution: unavailable (executor offline).
- New targeted tests: `tests/sic-reflection-clarity.test.ts`, for contributor identity, current/required position, target coverage, selection timing, unknown vs transferred controls, temporary loss and immutable evidence.
- New native replay, source-bound path comparison and viewer reading: pending.
- Remaining scope: read the whole native action order after the initial five anchors, including transitions between piece and axes and all prefix steps. No complete narrative review or new /5 score is claimed.
