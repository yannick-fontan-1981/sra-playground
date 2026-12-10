# FT09 — prepare the separate editorial readings from the frozen native replay

The preparation tool produces reading material. It never approves a phrase, changes the qualification catalogue or compiles the browser registry. Run it only after a clean native SIC replay has started at level 1, completed all six levels in 75 actions, and retained its detailed and raw audit journals.

## Command

From the checkout whose explanation producers match the replay's frozen SHA:

```sh
node scripts/prepare-sic-ft09-editorial-review.mjs /absolute/path/candidate.jsonl /absolute/path/ft09-editorial-e
```

The tool reads `candidate.jsonl`, `candidate.jsonl.audit.jsonl` and `candidate.jsonl.audit-events.jsonl`. It requires source-clean provenance and checks the producer files against `git show SOURCE_SHA:path`. The result must have one worker, SIC mode, start level 1, all six completed levels, and the same 75-command trace and six public prefixes as the retained c570fb3a baseline. A differently sourced or incomplete result is refused.

It checks every command and public before/after observation against the retained return fixture; verifies that the detailed decision equals the raw executed decision and the acquired return; recomposes Why and Check from the pre-command facts; checks that cited evidence was already known at execution; and independently reconstructs Observed from the acquired public return. Only the randomly generated session name is normalized when comparing the deciding facts of two native runs. Epoch, observation revision and frame hash remain exact.

## Outputs and scope

| File | Contents | Editorial status |
|---|---|---|
| `source-proof.json` | Frozen source fingerprints, journal receipts, exact line offsets and hashes, 75 retained choices, separate clauses/texts, induction receipt and public return hashes | Machine/source checks only |
| `comparisons.pending.json` | 225 exact comparisons: one Why, one Check and one Observed per action; legacy text stays exact or explicitly absent | Every verdict pending; every quality judgment unset |
| `review-index.json` | Criterion × channel × clause-shape reading groups, plus triples of shapes and every member action | No admission inferred from a group |
| `review-guide.md` | Actual group table, review priorities and the approval procedure | Reading instructions |

The group count is calculated from the newly acquired clauses. Do not assume that the 43 semantic groups in D, or an earlier E source proposal's group count, describes the frozen E replay. Review the exact wording of the members: numbers, colors, coordinates, continuation references, and constraint types can affect clarity even when the clause shape is shared.

## Read these branches first

| Actions | What must be understandable from the main text |
|---|---|
| 63 | Why earlier comparisons support the central color reference; how the small square maps to the large cell; why a still-unknown group effect is being tested; why temporarily changing the upper cell to green is acceptable and which planned control restores it |
| 64 | The actual confirmation by action 63, the pattern neighbor that must stay unchanged, and the current 12→11 progress within the earlier complete plan |
| 66, 71, 72 | Why an immediately neutral or temporarily adverse step belongs to the repair, what it preserves, and what later projected control restores the affected cell |
| 42, 44, 45 | Multiple-cell changes and restorations remain readable and complete, without a repeated paragraph or an ambiguous list |
| 31–34 | The known intermediate color permits the next experiment; the unknown next color is not promised to satisfy the final requirement |
| 6, 13, 26–30 | Contributing patterns constrain this selected cell and the next candidate; the priority count is not mislabeled as a count of conflicts |
| 47–61, 75 | The earlier full plan's click count is distinct from current progress and does not suggest that all those clicks still remain |
| 4, 11, 25, 41, 62, 75 | Observed distinguishes the measured return from official level completion |

Counterexample pointers accompany each channel, including the actual test names. They cover changed reference colors and positions, removal of measured effect support, a change in selection priority, intermediate-versus-complete successor knowledge, altered restoration facts, and contradictory public returns. These checks support causal fidelity; they do not replace the English and clarity reading.

## Retrieve the induction and action 63/64 proof

The root `induction` object in `source-proof.json` is recomputed from the native public board before action 1. It contains `sourceRef`, `sourceLevel`, `windowCount`, `correct`, `checks`, `perfectPatterns`, `baselineCorrect`, `equivalentFits`, the fitted `rule`, and the raw/detail/acquired line locations for that original observation. Values are read from the actual induction result, never copied from the previous report.

The action-63 and action-64 entries each retain `choice.facts.alignment.proof` with that same origin reference, `choice.facts.correspondences` with the sampled square/anchor/target relationship, `choice.facts.binary` with projected changes and any temporary restoration, and their own journal locations. The original observation is **before action 1**; action 63 reuses that learning. Action 64's group-effect confirmation is a different proof: the actual acquired return of action 63.

Each location gives its journal member, uncompressed byte offset, length including the newline, and SHA-256 of the exact line. Open that line in the retained journal to obtain the full public boards and the recorded decision. The live proof panel can use `sourceRef` to jump to the original observation; its cell coordinates use the same 1-based interior pixels as the explanation.

## Qualification after an actual reading

Copy the pending comparison document to a final review document. Read each proposed channel in its three-channel context and compare it with its exact legacy text. For each reviewed entry, explain the applicability and answer to why/how/where/when, record the four quality judgments, and give specific review notes. A companion channel supplying essential context must be identified by exact example ID and words. Approve only if the composed text is faithful, grammatical, understandable without opening the proof panel and improves the explanation.

After a satisfactory review, link the immutable comparison file, its SHA-256 and the exact example ID from the corresponding catalogue channel's `editorialReview`. Keep the original source and factual branch checks as separate gates. The compiler must match the approved text against the phrase retained for the actual native action; a self-consistent invented comparison is insufficient. A pending, partial or inferior explanation stays orange with its available legacy text.
