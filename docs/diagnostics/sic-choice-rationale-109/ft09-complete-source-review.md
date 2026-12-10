# FT09: semantic review of 75 explanations — publication withheld

## Semantic scope and separate clarity gate

This review was completed after candidate D was frozen. It changes review data and
tests; it does not change a command producer or require a different trajectory.
The actual reviewed recording is the clean chronological replay of
`c570fb3a5caaaf46a426182c676dadf97d4abff4`, from level 1 with one SIC worker.
Candidate D `65c352d3896eb186731cb1045c5e005e05712480` has the same reviewed
producer fingerprints. Its own raw campaign receipts still have to pass their
chronology and source checks when the derived campaign qualification is computed.

All 75 actions have separately reviewed source semantics for **Why, Check and Observed** on the retained
clean replay. **This does not grant new white display:** the user requires the composed
wording to improve clarity over the inherited explanation. That comparison is still
open, and the intermediate reasons at 31–34 have a known grammatical defect.
`ft09-semantic-review-proposal.json` is excluded from registry compilation;
`review-ft09.json` remains the frozen D catalogue of nine level-6 variants. There are six exact decision criteria and 43 combinations of clause
shapes: nine previously reviewed level-6 variants and 34 additional variants for
actions 1–62. Admission uses each criterion, an explicit factual guard and the
independent shape of each channel. It does not use a game-name rule, a criterion
prefix, or the fact that a level completed.

`ft09-complete-qualification.json` links each new variant's three English phrases
to its determining facts, source functions, factual guard, counterexamples and
exact raw-journal locations. `ft09-next-source-acceptance.json` contains all 75
complete captured choices and the prior execution/acquisition locations. The
75 before/after public boards and receipts are retained in the compressed fixture
`tests/fixtures/sic-ft09-public-returns.json.gz`, bound to the same detail-journal
hash. Historical C packets and its review catalogue remain separate; the new
source review does not retroactively approve C's incorrect level-5 counters.

## Why the central reference is selected

The induction occurs **before global action 1**. The selector compares every
possible reference position and eight orientations, learning the symbol meanings
from other patterns before predicting a held-out pattern. On the actual first
public board there is one best alignment: reference `[1,1]` in a `3×3` pattern,
orientation 0, white meaning equality and gray inequality. It predicts **28 of 32
relations**, with **three of four patterns perfectly predicted**, against **20 of
32** for a constant-color baseline. `anchorReview` retains those scores and the
original observation's artifact location.

Later levels reuse this fitted relation. The word “central” is generated because
the measured reference position is central in that pattern. The role mapping,
reference color, sampled symbol and corresponding target cell all come from the
source constraints. Recoloring the source reference changes the requirements and
selected probe; moving it invalidates the incompatible transferred alignment. A
separate rotated, noncentral fixture keeps its own reference and does not invent a
central one.

Open global action **63** or **64**, then **View pattern proof**. The proof shows
the actual glyphs and a table from each source symbol to its target carrier. The
review link opens this document. **Open the earlier fitted alignment · action 1**
shows the first fitted board separately. This is evidence transferred from earlier
observations, not a new induction at action 63. One-based displayed click positions
are (48,42) for action 63 and (24,42) for action 64.

## Six independently reviewed decision criteria

| Criterion | Reviewed actions | Determining facts and wording |
|---|---|---|
| `field.measure_unknown_cell_effect` | 1, 5, 12, 26, 37 | The selected cell violates its visible pattern constraints, but no confirmed successor is available for its current color. Why explains the mismatch and test; Check asks **whether** the cell changes. A desired color from the patterns is not presented as a measured response. |
| `field.replicate_single_cell_effect` | 2, 6, 13, 27, 38 | Exactly one distinct cell has supplied the observed successor. Why asks for a second independent observation; Check still says **whether**. Removing the single support returns to the unknown-effect branch. |
| `field.reuse_observed_cell_rewrite` | 3–4, 7–11, 14–25, 28–30, 35–36, 39–41 | At least two distinct cells support one immediate successor, and that successor satisfies the selected cell's constraints. Why distinguishes equality from exclusion and explains eligible-cell ordering. Check predicts only this measured immediate change. |
| `field.known_intermediate_rewrite` | 31–34 | The immediate blue-to-red change is measured, but red does not yet satisfy the orange requirement and the next effect is unknown. Why identifies the remaining uncertainty. Check predicts red, not the unobserved final orange state. A fully observed successor chain produces a different explanation. |
| `field.group_effect_probe` | 42, 43, 63 | A visible mark or ordinary control suggests a footprint, but that effect class has not yet been confirmed. Why describes a test and Check uses **whether** for the suggested changes. The marked effect at 42 does not also confirm the ordinary effect tested at 43. |
| `field.group_repair` | 44–62, 64–75 | The control's effect class has a retained confirming return. Why explains its contribution to the selected solving combination, including the mismatches left if that control is omitted. Check uses **that** for the supported immediate footprint. Removing confirmation returns to a probe. |

All nonbinary source votes were reconstructed from the retained public pixels.
Every cited successor sample resolves to an earlier actual return, with the stated
source address, original color and observed new color. Known successors require
at least two distinct addresses agreeing on the destination. Equality/exclusion,
source-pattern counts and the known versus intermediate distinction were checked
against the reconstructed constraint table.

Where several eligible cells remain, the source sorts by number of contributing
patterns, then column and row. The review distinguishes a strictly better count
from a tie; changing that deciding fact changes the explanation from “because
… examples exceed …” to the column-then-row ordering. No ranking is invented when
no alternative is present.

## Grouped controls and committed prefixes

Actions 42 and 43 separately measure the marked and ordinary effects. Actions 44
and 45 deliberately increase immediate mismatches, respectively **13→14** and
**14→17**. Their reasons explain why their effects belong to the lower-click
solving combination; they do not call those steps immediate improvements.

For every grouped action, the review recomputes the selected combination and both
compared click counts on the public board where that prefix was committed.
Applying all selected effects satisfies the constraints; omitting the current
control produces exactly the unmatched-cell count cited by Why. An existing
prefix's modeled click count refers to that original committed combination, while
its immediate mismatch count refers to the current pre-command board.

The ordinary prefix beginning at action 46 keeps all 16 commands. The corrected
source's immediate counts are **17→16** at 46, **16→15** at 47, **15→14** at 48,
through **2→1** at 61. Action 62 is the separate final **1→0** repair. These were
checked against the reconstructed public constraints before every command,
not only against a decrementing numeric sequence. The old C text repeating
17→16 at actions 47–61 remains historically defective.

The level-6 one-sided mark has its own effect class. Action 63 measures it; action
64 can then reuse the confirmed return. Neutral actions such as 66 and 71 preserve
the immediate mismatch count, but omitting their effect from the selected
combination leaves two unmatched cells. Their explanation states preservation
rather than falsely claiming progress.

## Independent expectations and actual results

The expected clause is captured before execution and is recomposed from exactly
the captured source facts. Unknown effects say **Check whether**; confirmed
immediate effects say **Check that**. Removing effect knowledge changes both the
decision criterion and this epistemic distinction. A valid pre-command phrase is
not obtained from the following return.

For each noncompletion action, the result is reconstructed independently from the
returned pixels. It verifies the declared affected carriers and every other pixel
inside the recorded `fieldBox`. Thus “the remaining field stayed unchanged” refers
to the observed field, not to unrelated interface counters elsewhere on the
canvas. Altering an unrelated pixel inside this field refutes the result while
leaving Why and Check unchanged. The five earlier level endings and the final
level ending use the official increase in `levelsCompleted`; removing that return
removes the completion claim. These completion variants have their own result
shape, even when their Why shape matches an ordinary repair.

A continued step also retains the current guard observation and the prior matched
return. The preceding action's result can authorize continuation; the current
action's future result cannot supply its own reason.

## Validation and remaining limits

The complete source suite checks all 75 public source/return pairs, all retained
successor samples, all binary count comparisons and all actual result clauses.
It changes knowledge facts and public returns separately. Browser admission tests
then verify every action's three channels, reject an unreviewed role mapping or
missing current observation, and prove that the ordinary level-5 prefix cannot
inherit approval merely from the older marked level-6 review.

This semantic admission does not award a perfect clarity rating. The four
intermediate-rewrite phrases contain an awkward “and The” sentence boundary, and
some multi-pattern reasons are long. The current wording faithfully separates
the known immediate change from its unknown continuation; editing the prose is a
separate source change that would require a new fingerprint and review. The
historical candidate-C score remains **3.2/5, provisional**, including its numeric
defect. A full current-source editorial score has not been assigned by this review.

The 109-game target remains open. These 43 exact variants cover this complete
FT09 replay; every other observed criterion and branch must satisfy the same
source, counterexample, chronology and independent-channel gates.
