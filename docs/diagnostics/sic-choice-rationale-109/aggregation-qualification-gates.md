# Final campaign qualification gates

The campaign source and the aggregation code have different roles. Candidate B is
frozen at `97d663a4b4cf4d57d5f3b48d1db9785eeda5af57`, run `48309172103`.
Its raw receipts remain authoritative. The hardened aggregator can reread those
same archives without replaying a game. `aggregationInstrumentation` records the
exact report and archive-reader file hashes used for that later check.

The earlier report's `qualified` boolean only required complete candidate
receipts and zero action/recovery explanation gaps. It did not require unchanged
trajectories, all 708 completed levels, successful continuity, or zero projection
errors. The report already retained several of those observations, but they did
not prevent a false final PASS.

The final qualification now independently requires:

- The frozen 109-game, 708-level catalogue and complete verified receipts for both
  the reconstructed reference and the candidate.
- Every declared level completed, with chronological per-level results. Missing
  or unsuccessful level rows remain failures even if aggregate totals claim 708.
- Identical public command and return hashes, action positions, per-level results
  and route prefixes, and recovery positions and public states before/after.
- No missing full timeline, projection error, or receipt-integrity error.
- Every candidate action and recovery qualified, with zero explanation failure
  counters. Baseline explanations may remain unqualified: this does not prevent
  their verified public trajectories from serving as the reference.
- The unchanged SIC continuity job succeeded on the frozen candidate source.
  An unknown or absent continuity result cannot produce PASS.
- Each independent explanation channel (reason, expectation, result) covers every
  action and recovery with `composed_qualified`, zero `prewritten`, zero `absent`
  and zero pending structured qualification. A Why admission never substitutes
  for an expectation/result review.

`qualification.gaps` lists the failing gates and affected games. A changed level
or recovery includes its first differing compact record. Recovery frames remain
in the raw journals; their public hashes are now also retained in the report.
Displayed reasons and qualified reasons are reported separately.

The focused report/archive tests include unchanged victories with altered
commands, public returns, level results, route prefixes, action positions or
reset returns. They also verify that zero explanation gaps cannot waive failed
continuity, incomplete levels, missing receipts, projection errors or an
unqualified recovery. These are aggregation checks, not substitute game runs.

## Independent channel review input

The aggregator optionally reads three files from its artifact input directory:

- `explanation-channels-review.json`: schema `sic.explanation-channels-review.v1`,
  candidate `sourceSha`, integer `actions`, `recoveries`, `operations`,
  `channels.reason`, `channels.expectation`, `channels.result`, and the two
  SHA-256 fields `proofIndexSha256` / `registrySha256`.
- `explanation-channels-proof-index.json`: the retained per-operation proof index,
  with the same `sourceSha`, `counts.actions`, `counts.recoveries`, and exact
  three-channel counters in `channels` (or `fields` as in the extraction index).
  The index must be generated from every operation, including resets; a hash
  does not itself review a clause.
- `explanation-channels-registry.json`: the exact compiled semantic registry
  used for those verdicts, schema `sic.choice-reviewed-registry.v1`.

For each channel the three mutually exclusive integer counters are
`composed_qualified`, `prewritten`, `absent`; their sum must equal `operations`.
The optional diagnostic `structured_qualification_pending` must agree between
the proof index and declaration, and must be zero for final PASS. Both declared
hashes are checked against the actual retained files. The candidate SHA and all
action/recovery totals must agree with the fully verified campaign. Missing,
foreign, stale, malformed or inconsistent files fail closed. Every expectation
and result still needs its exact independent source/counterexample review in the
registry before the proof index can assign `composed_qualified`.

Absent files yield `channel_qualification_not_verified`. A matching hash only
binds the report to evidence already reviewed; it never supplies causal review.
Historical B field counts are explicitly identified as frozen B audit verdicts
and are not submitted as a new semantic qualification declaration.
