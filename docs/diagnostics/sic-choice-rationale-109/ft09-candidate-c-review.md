# FT09: frozen C review and next-source correction

## Scope and evidence

The historical candidate is `71ad8b32e1f0f18529e4221438ab02c45392f625`, run
`48314867800`, attempt 1, lot 23. Its full FT09 replay starts at level 1, completes
six levels with 75 commands, and retains the same six public command/return
prefixes as reference `0fd59fb4`. The final C report is authoritative; the earlier
progress note is not the final report.

`ft09-candidate-c-acceptance.json` binds the 13 actions of level 6 (global actions
63–75) to the frozen source, raw pre-command event, acquired return and detailed
summary. Each location records the artifact member, byte offset, byte count and
SHA-256 of the retained line. Nine factual variants were reviewed separately for
reason, expectation and result. Their source/counterexample review is recorded in
`review-ft09.json`; the frozen acceptance packet makes the previously local review
reproducible against C.

`ft09-candidate-c-browser-review.json` is a **historical test fixture**, not the
current runtime registry. This distinction matters after a source correction:
old source fingerprints must fail admission for a changed current source until a
new frozen replay has been checked. The historical C packet and its 13 reviewed
actions remain intact.

## Why the central pattern is the reference

The alignment is selected by `induceFields` from the public board before action
1. It tries every anchor position and eight orientations. For each candidate it
holds out one pattern and predicts it from the other patterns. Recomputing this
on C gives one best rule: shape `[3,3]`, anchor `[1,1]`, orientation `0`, with white
meaning equality and gray meaning inequality. It predicts 28 of 32 held-out
relations correctly across four patterns, including three perfectly predicted
patterns; the constant-color baseline predicts 20 of 32. The word *central* thus
names the measured winning anchor, not a fixed game-specific rule.

At action 63, the lower-right white instruction requires the clicked yellow cell
to match the green reference, while another pattern requires its neighboring
cell to differ from green. The marked control has no retained confirmed grouped
effect yet. The reason identifies both constraints; the expectation predicts the
two-cell change, whose captured facts preserve the 12-to-12 mismatch count; the
result checks the actual returned pixels. Action 64 reuses that acquired grouped effect and predicts
12-to-11 mismatches. The proof controls are labelled **View pattern proof · action
63** and **View pattern proof · action 64** in the resolution timeline.

Counterexamples recolor the reference, move the anchor, remove retained effect
evidence, or alter the returned pixels. A changed determining input changes the
reason or expectation; altering only the return refutes the observed result while
preserving the earlier reason and expectation. Independent noncentral and rotated
fixtures prevent the wording from relying on a fixed center.

## Additional defect found during the level 5 review

The 16-command ordinary repair prefix beginning at action 46 is chosen as one
native plan. Its later actions in C retain the original planning count: actions
47–61 incorrectly repeat “17 to 16 mismatches”, although preceding committed
commands already reduced the count. These phrases were **not admitted** merely
because their clause shape matched a reviewed level-6 branch.

The source correction in `window-relation.ts` projects the mismatch count through
the committed prefix while composing its pre-command evidence. It does not change
native candidate selection, coordinates, commands, guards, effect measurements or
execution order. The corresponding source fixture checks that all 16 commands
remain identical and that the diagnostic counts now run 17→16, 16→15, …, 2→1.
The separate final click is 1→0. A clean frozen-source replay of all six levels is
required before updating current FT09 source fingerprints or admitting these
newly corrected explanations.

## Transition display and independent audit

The UI shows qualified composed phrases only when their own channel is admitted.
An available inherited wording remains orange and carries the exact label
**Prewritten explanation**. Pending composed text is not passed off as qualified.
Session counters enumerate qualified, orange and absent reason, expectation and
result independently, including recoveries. An orange phrase remains a migration
gap.

`sic-explanation-channels-audit.mjs` computes the same three independent channels
from the 109 compact, hash-checked C game files and writes a separate derived
review and proof index. It never rewrites C receipts or substitutes a following
action for a recovery outcome. Source fingerprints are checked against the
artifact's frozen SHA as well as current registry admission. C has 19,610 actions
and five recovery operations; historical C has no retained expectation/result for
those five recoveries. New recovery instrumentation is evaluated on its own new
frozen replay.
