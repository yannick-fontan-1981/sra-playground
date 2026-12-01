# Public synthetic replay, phase02

This folder is a new harness. The frozen `scripts/sic-f4` harness and its old receipts remain unchanged.

## Scope

Only author-created F2/F3/F4 maps, historical synthetic controls and standalone rule kernels 10/19/23/24/25 are loaded. The worker receives public LAB0 observations, command availability and the objective. It cannot read `experiments`, this folder's fixtures, the manifest, the static registry or author traces. The parent evaluator performs physics and signature matching after execution.

No independent reserve was opened. No official SS10–SS25 level was loaded. Author qualification and import-only probes give no autonomous victory credit.

## Freeze and execute

Run commands from the checkout root. Materialize only the five authorized `experiments/sinking-star-ss{10,19,23,24,25}/src/core.ts` files from published Git objects first. The kernel loader compares their exact bytes against `657157bb5349f34ae63247e64c3a6e03c6d838be`.

Example configuration, saved before any timed replay:

```json
{
  "campaign": "SIC-phase02-public",
  "baseline": "657157bb5349f34ae63247e64c3a6e03c6d838be",
  "candidate": "REPLACE_WITH_FROZEN_40_CHARACTER_CANDIDATE_SHA",
  "checkoutReference": "REPLACE_WITH_EXACT_CHECKOUT_40_CHARACTER_SHA",
  "caseIds": [
    "f4-resource-first-public-refusal",
    "f4-local-pairs-compatible",
    "f4-local-pairs-incompatible",
    "F2-02-T0-A",
    "F2-02-T0-B",
    "F2-03-T0-B",
    "f3-goal-control-0-s0-identity",
    "f3-goal-control-1-s0-identity",
    "epistemic-same-glyph-receiver:0:identity:0",
    "epistemic-same-glyph-receiver:0:identity:1"
  ],
  "externalCases": [],
  "budget": { "actions": 96, "activeTimeMs": 85000 }
}
```

`externalCases` may contain the absolute path of a public JSON qualification document with a `fixture` member, or a bundle with a `cases` array. Each fixture must have `id`, `kernel`, `spec`, `authoredWitness` containing public commands, and optionally `roster`, `compositionId` and `expectedPhysicalWin`. Add its `id` to `caseIds`. The root's new three-circuit synthetic course uses this adapter. Only the frozen spec reaches the host kernel; metadata and author commands never reach SIC.

To reconstruct the exact seven historical winning controls from the cycle51 public receipt, without running SIC:

```sh
node scripts/sic-public-replay/extract-historical-controls.mjs local-evidence/public-historical-controls.json
```

The extractor checks the full identifier set, each generated map seal, kernel digest, exact roster and historical reference against `cycle-51-recu-passage-transmis.json`. It independently replays an author witness for each control and exports public commands for qualification. Include that bundle in `externalCases` and select `quartet-handoff-23`, `quartet-handoff-24`, `quartet-handoff-25`, `quartet-handoff-23-elbow`, `quartet-handoff-24-elbow`, `cargo-on-exit`, and `dual-circuit-visible-gate`. The last two retain their old 80/70000 receipt metadata; every fresh comparison uses the common newly frozen 96/85000 budget.

```sh
node --test --test-concurrency=1 scripts/sic-public-replay/harness.test.mjs
node scripts/sic-public-replay/cli.mjs catalog local-evidence/phase02-config.json
node scripts/sic-public-replay/cli.mjs probe local-evidence/phase02-config.json local-evidence/phase02-import-probes.json
node scripts/sic-public-replay/cli.mjs seal local-evidence/phase02-config.json local-evidence/phase02-manifest.json
node scripts/sic-public-replay/cli.mjs campaign local-evidence/phase02-manifest.json local-evidence/phase02-receipts
node scripts/sic-public-replay/cli.mjs summarize local-evidence/phase02-manifest.json local-evidence/phase02-receipts local-evidence/phase02-summary.json
```

To run one predeclared arm after the coordinator allocates the exclusive timing slot:

```sh
node scripts/sic-public-replay/cli.mjs native local-evidence/phase02-manifest.json f4-resource-first-public-refusal baseline local-evidence/phase02-receipts/f4-resource-first-public-refusal.baseline.json
```

## Guarantees and limits

- Both arms share the exact frozen budget, cases and implementation. Altering a default budget requires a reason declared in the configuration before the replay; it never changes one arm independently.
- The active clock runs continuously in the parent from the first observation delivery after worker readiness until termination. IPC, native computation, idle time, service calls, diagnostics, selection, refused actions, undo, reset and operation journaling count. Startup and verification after termination are recorded separately.
- All readable engine files are compared byte for byte with the pinned checkout Git objects, independently of Git index flags. Every changed or added executable module comes from the selected candidate's Git objects. Every changed `src` file is inventoried, including changes outside the worker-readable roots. Loaded module and policy bytes are independently attested. Deleted candidate modules cannot silently fall back to the checkout.
- Package mode and declarative policies must agree between selected engine and checkout. Candidate changes to those artifacts require extending this contract before a new seal. Engine modules under `src/sic`, `src/runtime`, and `src/logos-engine` may be added, changed or removed.
- A manifest freezes source-tree and commit-tree identities. A receipt binds the exact executable manifest, source bytes before and after, loaded bytes, public returns and native ticket chain. These are verifiable local receipts from the trusted pinned worker, not an external cryptographic execution signature.
- Existing receipts are never overwritten. A campaign verifies their engine, physics, provenance, budget and outcome before skipping them. An unqualified receipt stops automatic resumption. Per-case process state records PID/start ticks and an append-only operation journal; a stale process is checked before any new attempt. Interrupted journals remain diagnostics, never completed victories.
- Maps, declared design identifiers, declared composition families and author traces have separate counts. The five F2 template identifiers belong to **one** declared maintain–relay–release family. `selectedDeclaredCompositionIds` counts those template/design labels; `selectedCompositionFamilies` merges the F2 family. Neither counts newly demonstrated autonomous compositions: `newlyAttestedAutonomousCompositions` starts at zero and the coordinator must justify any later novelty credit. The selector prevents running multiple author variants on one physical map as though they were distinct maps.
- Strict pairs use `(static registry SHA256, game, level, pair ordinal)` keys and exact actor populations. Complete signature chains use one surviving winning trajectory, with undo/reset invalidation. They are distinct from independent transfer of an entire official level, whose count remains zero here.
- Known operation/time ceilings are bounded non-wins with explicit native stop reasons. Incidents and unknown stops remain unqualified; they cannot create wins, losses or regressions.
- The harness does not promote a candidate. A lost mandatory-control victory blocks promotion; full repository continuity requirements remain separate gates.

## Audit of `test:sic-continuity`

The published script `scripts/verify-sic-continuity.mjs` runs **26 collector invocations covering 27 game codes**. Its explicit set is:

`SS01, SS02, SS03, SS04, SS05, SS06, SS07, SS08, WA30, SIGN, GABA, LKEY, COLM, ESCT, VOIS, PORT, LS20, GRAV, DC22, CGWL, WEAV, LF52, SK48, ETAG, SNAR, AR25, HANO`.

Its static level imports are SS02–SS08, plus SS01 through `measure-ss01-manipulation.mjs`. The native dispatcher lists SS10–SS25 backend paths but imports them dynamically only after the corresponding game-code selection. The explicit continuity selector does not choose those codes. Source cases select the older Python catalog after excluding group `custom_4`; the source backend unpacks the old `custom-games.zip` and `official-games.zip` assets. Those are runtime prerequisites, not standalone SS10–SS25 TypeScript levels.

`verify-sic-continuity.mjs` arguments are receipt-file paths, **not a game subset selector**. Its final assertion requires all 27 codes. A partial collector run cannot honestly pass the complete continuity gate. Existing historical per-level ceilings are retained; this is not the 96/85 synthetic comparison.

For defense against accidental new sealed imports, use the supplied preload guard on a checkout with the allowed legacy SS01–SS08 assets:

```sh
NODE_OPTIONS="--import=$(pwd)/scripts/sic-public-replay/sealed-level-guard.mjs" npm run test:sic-continuity
```

The guard rejects SS10–SS25 backend wrappers and any experiment file other than standalone `src/core.ts` before ordinary import/read/open. It is inherited by spawned Node processes. It is an accidental-access check for trusted code, not a security sandbox. It does not relax the public worker's separate permissions.

The public runner checkout is sparse and does not contain all permitted legacy levels or the pinned Python runtime assets. The full continuity gate has **not** been run by this harness task. Materialize only the permitted legacy prerequisites, then run the complete guarded gate on the final candidate after obtaining a serial timing slot. Do not retrieve sealed SS10–SS25 level files to satisfy a missing dependency.
