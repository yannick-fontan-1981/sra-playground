# FT09 — source proposal for readable causal explanations

## Status and scope

This proposal follows the user's requirement that composed explanations improve understanding. It does not admit a phrase merely because its facts or syntax are correct. The source was developed on the frozen D base `65c352d3896eb186731cb1045c5e005e05712480`, in an isolated worktree. The shared D producers and its recorded campaign were not changed.

`ft09-clarity-e-comparison.md` compares the actual inherited wording, D's composed wording and this proposal for actions 1, 2, 3, 31, 42, 44, 63, 64 and 66, separately for Why, Check and Observed. These are the unknown effect, repetition, known rewrite, intermediate rewrite, grouped probe, grouped repair and temporary tradeoff cases. No entry in this proposal supplies an editorial approval to the live catalogue.

`ft09-clarity-e-prefix.json` records all 75 explanations produced by the native field selector against the chronological public before/after observations retained from the clean source replay `c570fb3a5caaaf46a426182c676dadf97d4abff4`. Every command, precondition, public return check and original deciding fact matches that replay. Added data records earlier evidence and projections of the already selected plan. This is a source-family replay over retained public returns, **not** a new game-runtime campaign or a newly observed official victory. The packet records the actual dirty flag and source-file hashes; its HEAD alone does not identify the proposed implementation.

## What changed

The main explanation now identifies a concrete pattern, its visual reference, the sample square's relative position, the corresponding large cell and its required color relationship. Coordinates identify the same interior pixel used to click a cell; a pattern and a target use that same convention. The highlighted rectangles remain the complete measured boxes.

The reference is explained from its actual earlier induction. `window-relation.ts` retains the fit returned by `induceFields`, stores it with the selected rule, carries it through level transfer and includes its observation reference in the choice evidence. It does not rerun a fit to manufacture an explanation or copy numbers from a report. The structured receipt is:

```text
choice.facts.alignment.proof
  sourceRef, sourceLevel, windowCount, correct, checks,
  perfectPatterns, baselineCorrect, equivalentFits
```

For these public observations the receipt really originates before action 1: four patterns, 28 of 32 checked relationships, three perfect held-out patterns, a 20-of-32 constant baseline and one best fit. The main sentence explains the selection of the reference without repeating all those numbers. The proof retains them. Without a retained receipt, the wording only describes the current rule; it does not invent an earlier comparison.

Unknown effects remain explicit tests. The repetition case names the earlier change, tests it at a second cell and explains why two distinct cells are needed before reuse. A known intermediate step says which color this click should produce and why the next click will still need a test. It does not promise the unknown next color.

Grouped repairs retain an important distinction between immediate improvement and a necessary temporary loss. The source now projects the remaining effects of its already selected combination. A temporary tradeoff records the cell changed from a satisfied to an unsatisfied requirement, the planned control that restores it, and the newly matched cells that this control leaves unchanged. Those records live at:

```text
choice.facts.binary.tradeoffs[]
  box, from, to
  restoration?
    controlBox, from, to, affectsOnlyRestoredCell,
    keepsNewMatches, preserved[{box, to}]
```

For action 63, the model predicts that the upper yellow cell temporarily becomes green, even though its pattern excludes green. The already selected combination includes a later click centered at `(48, 34)` that restores that upper cell to yellow while leaving the current cell green. The analogous restoration for action 66 is centered at `(16, 26)`. The probe's account stays conditional on the predicted effects being confirmed. No later observed action is consulted when composing either reason.

Equivalent temporary changes are grouped when each restoration affects only its own cell and preserves the same newly matched cells. Other restorations stay separate. Expected and observed multi-cell changes use grammatical lists or a verified four-neighbor grouping; no changed cell is omitted from the stored facts.

An AST noun can cite `evidenceActionRef`. Capture validates that reference with the rest of the choice evidence. Only when it equals the just-received public observation does capture bind it to the host's actual completed-action count. This makes the reason for action 64 say “Action 63 confirmed…” without subtracting one from an observation revision. Revisions may also include recoveries. Older returns keep their earlier-test description unless an actual action binding is available. The two clause-shape functions treat this retained reference as a bound parameter, while keeping its structural presence and all predicates in the shape.

## Grammar and compatibility

The common grammar gains plain color terms, structured relative positions, grammatical term lists, copular agreement, clause complements, optional causal punctuation, ordinary modal verbs and a few shared words. It includes the already delivered scope additions and the requested `batch`, `unused`, `farther`, `process`, `along` and `no` support. Existing clauses have their previous rendering. All 225 stored D phrases for this game are checked verbatim. The new action-evidence validation uses the existing AST validation pass; clauses without such a reference incur no extra binding traversal.

Observed clauses still come from an independently checked public return. Grouping is applied only after the actual field footprint has matched. Altering another field pixel changes Observed to a contradiction while preserving Why and Check. Official completion remains a distinct return form.

## Validation and remaining gates

The targeted set passes **25 tests**: the nine field-rationale tests, seven native correspondence tests, four prefix tests and five new clarity/proof tests. The new tests replay all 75 native selections and guards, retain the real induction, independently reconstruct temporary regressions/restorations from public pixels, vary restoration facts, reject unsupported action references, preserve historical wording and validate the new structured grammar. Existing color/reference mutations and the noncentral rotated field continue to change the actual selection or explanation. TypeScript checking passes.

The source proposal still needs integration with the other E producers, a single clean frozen SHA, the repository continuity gate and a new full game-runtime FT09 replay from level 1. The emitted English then needs a real separate reading and editorial attestation for each accepted variant and channel. The semantic proposal for D remains historical evidence; it is not silently promoted to E's editorial approval. A retained legacy explanation remains orange until those gates are satisfied.

## Integration boundaries

This patch owns the field producer, shared grammar additions, action-reference capture, field return grouping, the two narrow shape-normalization changes and their tests. It does not change the panel, campaign request, generated review registries, KA59 correction, scoring data, or another family's planning. The public-return fixture already staged with the historical semantic review is required by the new source-family test.
