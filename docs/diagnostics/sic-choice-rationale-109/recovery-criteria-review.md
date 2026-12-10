# Recovery decisions: source cause, host operation and prior evidence

This independent review covers the four exact operation criteria needed by the five retained resets. The source review alone does not qualify a reset. `review-recovery.json` keeps every operation pending until its receipt-verified native record, English sentence and pre-operation evidence have been read.

The source examined is candidate B, `97d663a4b4cf4d57d5f3b48d1db9785eeda5af57`. Its engine files are unchanged from `50a77b842b33fbd280639a93b38aceca4eadb3ed`; only the campaign request changed.

## Where the justification comes from

The family captures `requestedStopRationale` at the moment it refuses to continue. `NativeV6Runtime` records `sic_recovery_choice` both for a stop following acquisition and for a blocking refusal during the next selection. The latter is the route used by the previously missing SS09 L6 recovery after action 398. A reason emitted only during the earlier acquisition cannot describe that later search result.

`V6Agent.retainRecoveryChoice` selects the source event for the actual stop reason. `selectRecoveryRationale` captures the available host operation before invoking Undo or Reset, retains the source facts under `facts.cause`, and gives the operation its own exact criterion. Consequently `recovery.source_actor_support_recovery` and `recovery.reset.actor_support_recovery` are different review entries. Reviewing only the source criterion cannot qualify the executed reset.

## Exact causes and counterexamples

| Executed criterion | Determining source facts | Counterexample and boundary |
| --- | --- | --- |
| `recovery.reset.transport_deadlock` | The observed push removes access under a closed support model. The current arrangement has an exhaustive closure proof; an earlier arrangement supplied a usable projected route. The failed edge survives the reset. | A still available independent transfer of the support invalidates the closure proof. Reaching the search limit remains undecided. A proof from an earlier observation is not a current reset cause. |
| `recovery.reset.official_loss` | The public return is `GAME_OVER` after the captured command, the fatal choice is newly recorded, and both remaining action and time budgets are positive. | An unfinished return, an already rejected fatal choice or exhausted time produces no retry certificate. Disabling the host Reset capability also blocks the operation certificate. |
| `recovery.reset.actor_revision_restart` | At least two arrangements were checked without a retained route; the reflector arrangement changed; independently measured gate laws are retained for the search after Reset. | Repeated movement has a separate `actor_motion_cycle` cause and sentence. The test verifies that the actual reset-state constructor keeps the measured laws and their old references. |
| `recovery.reset.actor_support_recovery` | The present relay search exhausted its reachable modeled states. A route was already found from the recorded entry. Its command cost includes actor selections and fits the remaining action budget. | An available route from the current state needs no reset. A search cut off by `maxNodes` is not a negative reachability proof. An entry without a route cannot license recovery. Missing cost metadata remains a gap rather than becoming zero. |

`findRelayPlan.onExhausted` is called only when its queue is empty and execution was not aborted. Hitting the node limit with a nonempty queue does not call it. `recoverExperimentRoute` independently requires either that exhaustion or a disconnected-destination proof before looking for the route from the entry. The English phrase “cannot reach … with the measured model” is therefore scoped to the retained model; it does not claim impossibility in the real game or with an undiscovered action.

## Chronology

The before-reset observation and earlier law/entry observations are captured before the host operation. `captureChoiceRationale` rejects foreign or future evidence. The tests also mutate the original source facts after capture and verify that the retained sentence continues to name the actual earlier fatal command. A successful reset or later completed level must not supply a missing premise for the decision to reset.

The six dedicated checks in `tests/sic-choice-recovery-causality.test.ts` pass. The existing actor, recovery, experiment-grammar and cumulative-support suites add 39 passing checks. These local tests are counterexamples and source-contract checks; they are not a replay of the 109 games.

## Native records to inspect

The five baseline positions are SS01 L6 after action 279, SS04 L4 after action 130, SS08 L7 after action 379, and SS09 L6/L8 after actions 398/648. Their positions, before/after returns and outcomes must still be compared with the reference at the frozen campaign SHA. Native review status and exact examples are recorded in the JSON catalogue after the candidate artifacts have been checked.
