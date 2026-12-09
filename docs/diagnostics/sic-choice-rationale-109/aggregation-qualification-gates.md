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

`qualification.gaps` lists the failing gates and affected games. A changed level
or recovery includes its first differing compact record. Recovery frames remain
in the raw journals; their public hashes are now also retained in the report.
Displayed reasons and qualified reasons are reported separately.

The focused report/archive tests include unchanged victories with altered
commands, public returns, level results, route prefixes, action positions or
reset returns. They also verify that zero explanation gaps cannot waive failed
continuity, incomplete levels, missing receipts, projection errors or an
unqualified recovery. These are aggregation checks, not substitute game runs.
