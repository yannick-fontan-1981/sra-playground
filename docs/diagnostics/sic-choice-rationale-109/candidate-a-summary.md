# Candidate A: complete retained campaign, still unqualified

Source and audit instrumentation: `f3442e3993889cb0327c83308f1fa7008748bc29`.
GitHub Actions run: `48226420233`. Every game starts at L1, uses SIC and one worker, and retains the original budgets. All26 replay jobs completed successfully.

The complete reconstruction verifies all26 candidate archives against their per-file receipts, including the raw journals read in a stream. It compares them with the repaired baseline: engine `0fd59fb43e7c613a619e1eee74c2c8197c44210c`, four lots from run `48222169718` (instrumentation `47ce366164c7403af5b11d258c1974cd810c4d8f`) and22 retained lots from run `48218391927` (instrumentation `22bab7af50e113e74ad49e4402d999a7665ef226`). The full report records every selected artifact and archive digest.

| Retained measure | Baseline | Candidate A |
| --- | ---: | ---: |
| Games with verified receipts |109|109|
| Official completed levels |708|708|
| Public actions |19,768|19,768|
| Unavailable messages / missing Why |19,509|2,414|
| Nonempty Why |259|17,354|
| Invalid choice / future, foreign or untraceable evidence |0|0|
| Semantically unreviewed public actions |19,768|19,768|
| Qualified public actions |0|0|
| Reset operations |5|5|
| Qualified resets |0|0|

All19,768 command hashes and all19,768 public-return hashes are identical between baseline and candidate A. Every level prefix, official result and reset position also matches. No game is incomparable and the reconstructed report has zero integrity errors.

Four resets have structured reasons still awaiting semantic review; the SS09 L6 reset after public action398 lacks a reason. Thus2,415 operations have a known restitution gap (2,414 public actions plus one reset), while all19,773 operations remain unqualified until semantic review. Lexical plan-repetition counters do not replace the baseline semantic review, which identified137 plan reformulations and103 coordinate-only explanations among the259 nonempty baseline reasons.

## Aggregation repair

The original report job contained only74 candidate games. Its download step started27 archives but logged only19 successful completions; eight lot directories (04,05,06,15,20,23,24,26) were absent. The report correctly rejected them instead of treating them as zero gaps. The underlying download failure is not established by those logs. Every missing archive was acquired separately and retained locally with its digest; no game was replayed to repair aggregation.

`candidate-a-report.json.gz` is the complete reconstructed report. `candidate-a-per-game.csv` contains all109 per-game comparisons. The historical incomplete GitHub report remains unchanged.

## Timing and limits

The retained baseline lots account for7,626.268 replay seconds. Candidate A accounts for7,278.508 replay seconds. The complete report sums both sets (14,904.776 seconds); this is not candidate-only compute. The peak was20 concurrent replay lots. Its manifest-to-final-check interval also includes the later local reconstruction and must not be presented as the workflow replay duration.

Candidate A was frozen before later source families, wording corrections and explicit semantic qualification. Its2,414 missing reasons are intermediate findings, not the final project result. The full reasons and facts are retained in the hashed artifacts; source review and causal counterexamples determine qualification.
