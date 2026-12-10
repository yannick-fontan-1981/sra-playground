# Recovery return channels — source review for the next frozen candidate

The five retained C resets have been read at SS01 L6 after action279, SS04 L4 after130, SS08 L7 after379, and SS09 L6/L8 after398/648. Their immediate public returns match the board recorded at the start of the same level. This is an observation about C's public returns, not a claim that C emitted the new result clauses.

## Independent channels

The source cause remains captured before the host operation. `selectRecoveryRationale` now also retains an expectation: Reset targets the initial arrangement; Undo targets the arrangement before the previous command. The available host capability is a precondition. The observed return is never inserted into the earlier reason.

`ResolutionHistory` retains the first pre-command board and the latest pre-command board for each level. After the actual host operation, `describeRecoveryReturn` compares the immediate returned frame with the appropriate target. The result states whether those pixels match and identifies the returned level. Its facts retain changed-pixel count, target availability, target match, returned level and official state. A matching board alone never claims an official victory.

The UI and audit receive the same `resultClause`, `resultFacts`, before/after boards and target board/action. Without target evidence, the result is limited to whether the board changed. Without a public return, the result remains absent. Neither case borrows evidence from the next action.

## Counterexamples and limits

The 15 targeted recovery tests pass. They cover the four causal recovery families, chronology, host availability, missing target/return, altered returned pixels, Undo versus Reset, and a return on a different level. Changing the returned pixel reverses the observed-match sentence while preserving the pre-operation reason. A changed official state is retained as data and is never inferred from pixel equality.

The new clauses require a clean frozen replay before their independent expectation/result review can be admitted. The original C report and its five unqualified recoveries remain unchanged. The remaining source review is tracked in `review-recovery.json`.

Only two extra full boards are retained per level during capture; recovery snapshots preserve their own proof. This metadata does not select a command, alter a guard, raise a budget or change search ordering.
