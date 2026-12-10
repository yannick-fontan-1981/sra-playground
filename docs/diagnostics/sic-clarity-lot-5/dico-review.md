# DICO — lot 5 — navigation and conditional feedback

## Evidence read before replay

F source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run48395000648: 6levels,71actions. Existing provisional note3.5/5 covers actions1,29,71. Exact source action/member offsets, sizes and hashes are in `remaining-inventory.json` (DICO entry). No historical score is changed by a source patch.

- L1#1: dynamic Observed “168 pixels changed” drops visible scope8→6 and unchanged8possible answers. Old account preserves both.
- L5#29: dynamic143pixels drops visible scope128→120 with64possible answers retained. The acquired navigation receipt is from L3#16; a view change cannot remove candidates.
- L6#71: dynamic completion drops frame2 response onset at the selected cell and frame8 propagation across360cells. The prior local response left28of29 candidates before this action; it is not evidence that the final cell was already the only candidate.

## Producer change

`subset-experiment.ts` retains typed return facts in the exact navigation and sealed-feedback branches that already update memory. No selection, command, ranking, candidate update or stopping condition changes. The new family module `subset-experiment-clarity.ts` keeps a view change separate from elimination under the one-cell hypothesis. It names the control, counts of visible and still-possible cells, an example from the first responding group, animation frame order, mismatched group, model contradiction and official completion. A completed level does not tell the reader to test the just-finished cell again.

Candidate navigation result built from F1 quantities: “The control at pixel (17, 4) changed the visible group from 8 cells to 6 cells. SIC kept all 8 candidates after the change of the view. SIC can use the control at pixel (17, 4) to change the view.” This is a producer preview until its own native replay.

Why and Check use the existing common scope producer. Their samples preserve navigation/measurement distinctions and actual rank. They are not rewritten by this lot. Dense first-control questions and any common wording changes remain integration cases. Partial propagation and unresolved feedback retain the inherited orange result; they cannot receive this complete-result schema.

## Separate checks and integration contract

Five new tests cover navigation without elimination, conditional LOCAL/GLOBAL consequences, source/target relocation, animation order, preserved candidates after a contradiction, completion without a redundant next test, and malformed/foreign returns. Existing scope rationale tests retain exact141public choices and temporal evidence, including color/position transfer. Synthetic test coordinates are not native screenshots.

For common integration: import readSubsetExperimentReturn and composeSubsetExperimentReturn into resolution-reasoning.ts; accept only matching before/after anchors; set findingCoversObservation only for a complete accepted return. Test8→6and128→120navigation retaining8and64candidates; testLOCAL/GLOBAL/group mismatch, partial spread retaining all candidates, and final onset2→fullspread8. Compare the unchanged Why/Check independently.

## Exact next action

Freeze the series source, replay CASC→DICO→GMAP serially from L1, compare all public effects and level prefixes to F. Read DICO L1#1–4, L5#28–30, then the full71-action order and final#71. Check every candidate Observed against the measured view or frame pair. Update a note only for that read scope and SHA; no white admission before common integration.

## Ownership check before integration

The 109 F receipts show that sic_subset_experiment also executed35actions on LP85, outside lot5. Therefore the producer wiring is **deferred to common integration**, as requested. The active subset-experiment.ts file is restored unchanged. Proposed wiring is preserved as shared-integration/dico-subset-producer.patch, with the standalone composer and tests. No DICO replay or higher rating is claimed from an uninstalled proposal. The next active source series replays CASC and GMAP only; DICO remains the documented shared case between them.
