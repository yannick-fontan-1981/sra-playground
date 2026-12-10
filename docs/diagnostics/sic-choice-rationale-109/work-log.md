# SIC decision reasons — work in progress

This is an implementation checkpoint, not a completion report.

## Reference

- Canonical baseline engine: `0fd59fb43e7c613a619e1eee74c2c8197c44210c` (PR #316, head `de6521351e5e4c2cac71bdfb2055cc1a61939522`).
- Cohort: 109 games, 708 levels. Source catalogue of 100 plus SS01–SS09; SS10 is an additional L1–L5 witness.
- Immutable original per-level budgets are checked by the campaign manifest.
- Baseline campaign: [Actions 48218391927](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48218391927), instrumentation `22bab7af50e113e74ad49e4402d999a7665ef226`.
- Runs start at L1 with one SIC worker, learning retained between levels; 26 historical-duration-balanced serial lots, at most 20 concurrent runners.

## FT09 first inspection

Actual family: `sic_reconcile_observed_fields`, from `window-relation.ts`. The initially suspected scope-effects family is not the executed family.

Baseline L1→L2: 4 + 7 commands, both levels completed. All 11 rows lack a structured Why. Prefix after L2: `57ee1b4a11114b063e0f825eed6c87de2d2d9b8ff24e485224ae840e056370cc`.

The source chooses mismatching cells using example constraints, then ranks by supporting example count and column/row order. It probes an unknown local effect, requires a second distinct cell to replicate one observed transition, then reuses the measured transition. L1 learning constrains the pattern at L2 but does not establish the local color rewrite before it is observed.

The first instrumented candidate stopped after one command because optional grammar fields were not explicit native JSON. The certificate constructor now normalizes optional fields before entering the native ledger. This diagnostic failure is retained separately from the subsequent replay.

The second local candidate completed L1→L2 in the same 4 + 7 commands with the exact same prefix hash. It displayed 11 reasons and zero unavailable messages. These 11 remain semantic audit gaps until the source criteria and counterfactual tests are admitted by the reviewed registry. Local working-tree runs must report their dirty flag and tree fingerprint, not identify the dirty implementation with HEAD alone.

## Implementation principles

- Typed pre-command certificates carry criterion, actual arguments, a clause tree, and exact observation references.
- Unknown, malformed, non-finite, foreign-session, future, missing and semantically unreviewed evidence remains a counted gap.
- The current command return cannot rewrite its choice reason.
- Continuations cite the already observed preceding return and admitted guard; a non-contradiction is not described as confirmation.
- Full timeline audit includes every action and separately records recovery and stop events.
- Source clause validation is separate from engine trajectory comparison and semantic qualification.
- The UI retains the pre-command board and earlier evidence links, including the initial board. A missing Why is always visible in Full timeline.

## Remaining gates

Finish source-family migration from the observed campaign, independently review each criterion and its counterfactual fixtures, replay the candidate campaign at one frozen SHA, compare commands/outcomes/prefixes/recoveries with the reference, run SIC continuity and the SS10 witness, inspect English reasons and proof links in the delivered UI, then publish the full per-game before/after report. No zero-gap completion claim has been made.
