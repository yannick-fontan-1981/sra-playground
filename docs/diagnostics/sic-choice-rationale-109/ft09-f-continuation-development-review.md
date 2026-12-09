# FT09 F continuation work — development checkpoint

This is a modified producer check on top of `9a3a70ba8a52fe6054fe237ecddf52a1bc942d22`. It is **not** a native F runtime replay or an editorial admission. The retained native E source remains `d634ed055be4d381f9fcf57d31f436cc0c84a3a8`. The JSON companion retains the modified source fingerprints, exact old/new phrases and chronological context witnesses.

## What changed

The first explanation carries the full pattern alignment and repair hypothesis. After its command is acquired, the producer retains its exact raw clause, public before/after references, field bounds, alignment and selected repair controls. Later steps may cite that context only within the same level, field and rule, while the remaining controls belong to that original plan. A new unknown control type or new field reintroduces the explanation. The ordinary second-cell repeat can reuse its alignment while still stating the independent verification it needs.

When SIC compared complete repair combinations, the first explanation states that the chosen plan uses the fewest clicks. Later steps may omit this comparison only while they continue that same plan. The main action description keeps the local motif, required color, affected neighbors, measured support, temporary losses and restoration. The panel adds a real link to the exact original action. Check and Observed are unchanged by this narrative context. If the earlier text or acquired public anchor is missing, or the field/rule/plan changes, the full explanation returns.

| Action | Native E Why words | Development F Why words |
|---:|---:|---:|
| 2 | 115 | 96 |
| 3 | 101 | 83 |
| 42 | 199 | 205 |
| 43 | 107 | 113 |
| 44 | 197 | 150 |
| 46 | 125 | 79 |
| 47 | 152 | 106 |
| 63 | 185 | 181 |
| 64 | 134 | 97 |
| 65 | 135 | 99 |
| 66 | 187 | 151 |
| 75 | 134 | 98 |

## Action 63 — exact development phrase

The earlier comparisons of the patterns gave the best fit when the center of each small pattern served as a color reference. The white square directly above the green center of the small pattern at pixel (48, 50) requires the yellow cell at pixel (48, 42) directly above this pattern to match green. The gray square of the pattern at pixel (40, 26) requires the yellow cell directly above the selected cell to differ from green. The magenta mark points toward the cell directly above the selected cell. The effect of this click is unknown. SIC tests the click at pixel (48, 42) before the planned repair to verify the predicted change of 2 cells. The yellow cell directly above the selected cell would change temporarily to green, although green does not satisfy the requirement of this cell. The planned click at pixel (48, 34) would restore this cell to yellow, while the selected cell would stay green. The predicted changes would leave 12 unmatched cells. The plan with 13 clicks can satisfy 22 requirements if tests confirm the predicted effects.

## Action 64 — exact development phrase

SIC continues the repair plan from action 63. The white square directly below the green center of the small pattern at pixel (24, 34) requires the yellow cell at pixel (24, 42) directly below this pattern to match green. The magenta mark points toward the cell directly above the selected cell. The neighbor directly above the selected cell is a pattern, so this pattern should stay unchanged. Action 63 confirmed the effect of this type of control. This click should reduce the mismatches from 12 cells to 11 cells. 1 cell would remain unmatched without this click.

## Qualification boundary

No field has been admitted by this development checkpoint. Native E judgments and their fingerprints remain unchanged. Counts of white/orange fields, five-axis scores and runtime coverage must come from the later frozen source and its separate exact reading. Lower word count is only a reading aid; it is not a quality score.

The targeted tests cover the original 75 selected commands, changed anchor colors and positions, restored and missing plan context, unavailable/future returns, changed plans, all six final animation frames, independent predictions and unchanged historical E admission. No action, budget or deciding fact is changed.

## Frozen review workflow

After integration, commit the complete F producer tree before replaying. Run the native FT09 replay from level1, then prepare a new output directory:

```sh
SIC_REPLAY_REFERENCES=docs/architecture/sic-replay-reference-levels-20261126.json node scripts/check-sic-choice-rationale.mjs FT09 auto /absolute/path/ft09-f.jsonl 1 sic
node scripts/prepare-sic-ft09-editorial-review.mjs /absolute/path/ft09-f.jsonl /absolute/path/ft09-f-editorial
```

The preparation verifies clean source fingerprints, all75 native commands and returns, the authorized pre-command snapshots, exact composition from facts, the six winning animation frames, and each shortened phrase’s original raw clause and acquired return. It creates source-proof.json, comparisons.pending.json, review-index.json and review-guide.md. All225 fields remain pending. A missing raw origin fails preparation.

Review Why, Check and Observed separately. Explicit review packets use the existing entries schema, the frozen sourceSha, sourceProofSha256 of source-proof.json, reviewer, composedText/composedTextSha256, legacyText, clauseShapeSha256, the four editorial judgments, questions, counterexamples and recommendedVerdict of accept or hold. Do not copy old verdicts to F merely because Check text is unchanged.

Compile the explicit F judgments with one or more --notes arguments:

```sh
node scripts/build-sic-ft09-editorial-catalogue.mjs /absolute/path/ft09-f-editorial/source-proof.json --candidate f --notes /absolute/path/ft09-f-review-notes.json
```

This preserves an immutable review-ft09-candidate-e.json archive when review-ft09.json still carries E, writes ft09-f-editorial-source-proof.json.gz, ft09-f-editorial-comparisons.json and review-ft09-candidate-f.json, and leaves the active review-ft09.json unchanged. Activation, validator/registry compilation and UI checks are a separate reviewed integration step. No old E producer fingerprint is refreshed.
