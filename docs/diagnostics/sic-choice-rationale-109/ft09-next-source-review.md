# FT09: clean source replay after the prefix-count correction

## Verified source and scope

Frozen source `c570fb3a5caaaf46a426182c676dadf97d4abff4` was replayed from level 1
with one worker and SIC only. The source was clean. All six levels complete in
75 commands (4, 7, 14, 16, 21, 13); every command, public board before it, and
public return is identical to C and the reference. The trajectory SHA-256 remains
`40f02e926de47cbfa120ca39d0e78c4c0a51de0ae9dfa039389564be36d8dbb9`.

`ft09-next-source-acceptance.json` retains all 75 pre-command choices, independently
rendered reason/expectation/result, exact journal byte locations and hashes,
source fingerprints, and the six prefix hashes. The verifier
`scripts/verify-sic-ft09-source-replay.mjs` checks those facts against the raw C
journal and the new clean replay. It never changes semantic admission flags.

The nine already reviewed level-6 variants, covering actions 63–75, are admitted
for all three channels only after their complete facts and three phrases match
the frozen C review exactly. The current catalogue is `review-ft09.json`.
`review-ft09-candidate-c.json`, `ft09-candidate-c-acceptance.json`, and
`ft09-candidate-c-browser-review.json` preserve the historical C review unchanged.
Other variants remain pending their separate semantic review. This local check is
not the final 109-game campaign qualification.

## Why the reference cell is central

The evidence originates **before action 1**. It is reused in later levels and is
not a fresh induction at action 63. The fitting code considers every position in
the pattern as a possible reference and eight orientations. It learns the symbol
roles from the other patterns, then predicts a held-out pattern.

On the retained public board, one best rule places the reference at row 2,
column 2 of the 3×3 pattern, without rotation or reflection. It predicts 28 of 32
held-out relations correctly, with three of four patterns perfectly predicted;
a constant-color baseline predicts 20 of 32. Thus the central reference is chosen
because this measured alignment predicts the other patterns best. Its location
is not hardcoded. The `anchorReview` in both acceptance packets gives the original
observation, selected rule, measured scores and exact raw-journal location.

A white symbol requires its corresponding field cell to share the reference's
color; a gray symbol excludes that color. At action 63, the captured table contains
both the gray condition on the upper neighbor and the white condition on the
clicked carrier. The magenta mark suggests that both will toggle, but the effect
has not yet been confirmed. The expectation says **Check whether**; the observed
return independently verifies the changed cells and preservation of the rest of
the field. Action 64 can then reuse the confirmed footprint and says **Check
that**. Removing the retained confirmation changes repair back to a probe.

In the resolution timeline, open global action **63** or **64** and select
**View pattern proof**. The panel shows the actual pattern glyph, highlights its
reference, maps each consumed symbol to its field cell, and shows the board used
for that command. The source-review link opens this explanation; **Open the
earlier fitted alignment · action 1** opens the earlier fitted board separately.
The click coordinates shown to readers are one-based: action 63 is pixel (48,42),
action 64 is pixel (24,42).

Changing the reference color changes the required colors and selected probe.
Moving the reference rejects the incompatible transferred alignment. A rotated,
noncentral fixture retains its own mapping. Altering an unrelated returned pixel
invalidates the observed result while leaving the prior reason and expectation
intact. These source counterexamples are in
`tests/sic-field-correspondence-causality.test.ts`.

## Corrected progress facts at actions 46–61

The native source commits 16 ordinary repair commands from the state before
action 46. C incorrectly reused the original 17-to-16 mismatch count in the reasons
for actions 47–61. The correction projects only the explanatory mismatch count
through that committed prefix; it does not change command selection or order.
The frozen replay verifies 17→16 at 46, 16→15 at 47, 15→14 at 48, through 2→1 at
61. Action 62 remains the separately planned 1→0 final repair. All other captured
facts, expected clauses and public returns are identical to C.

These corrected level-5 reasons remain unqualified until their exact variants
receive a complete independent review. Their improvement does not change the
historical candidate-C quality rating. The regression and counterexample checks
are in `tests/sic-field-prefix-rationale.test.ts`.
