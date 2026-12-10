# CASC — current resume pointer

The verified native source is **7f8293b2ffd15077414e98a827f1f7c50bc97ba4**, run **48476838310**. Six levels and all **95 actions** remain identical to F; **35/35 CI tests and the full typecheck pass**. The updated source-bound review of all 285 fields, 92 immediate typed returns and the separate A2 deferred acquisition is in [casc-7f-review.md](casc-7f-review.md) and [casc-7f-review.json](casc-7f-review.json). The earlier [source899 review](casc-899-review.md) stays unchanged as the comparison baseline.

At source7f: Why 61/95 eligible, Check 93/95, rendered Observed 0/95; all 93 own typed results pass independently (92 immediate + 1 deferred). Actual dynamic score **3.3/5**; hypothetical score with typed results **4.0/5**, without viewer credit. Existing decisive coverage is 33/35, 32 variants, score4.7. No qualification or global rating registry changed.

The two remaining own links are now prepared in [casc-control-followup.md](casc-control-followup.md) and [casc-control-followup.json](casc-control-followup.json): exactly 32 Why clauses change in offline composition; 93 Checks and 93 typed returns remain identical. Seventeen family tests and the strict targeted production typecheck pass. This unreplayed source receives no score credit.

**Next exact action:** coordinator freezes the three family source/test blobs on the dedicated branch, records the new SHA, runs full gates and replays CASC from L1. Recheck A7–17, A33–37, A43–54, A63–64 and A82–83 against source7f and the same inherited actions. Keep the 32 outstanding own Why fields orange until that receipt. A67/A68 and the typed Observed hook remain common integration work.

The following note is the preserved initial source preparation, before the native source899 review. Its historical F anchors remain useful; its earlier “pending replay” status is superseded by the current review above.

---

# CASC — lot 5, source review before the second series

Status: **source prepared; native replay and candidate field admission pending**. Branch destination: `codex/sic-clarity-lot-5`. Base inspected: main `966661d1a2537918c5bb9be20f980efafdabd2ef`; isolated working base `1f0a540`. The final branch commit SHA is to be recorded by the series coordinator after applying the blobs. No merge, publication, or admission registry change belongs to this preparation.

## Evidence read first

The existing lot inventory JSON/Markdown and the complete F native receipt were read before editing. F source: `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`. F completed six levels in 95 actions, `[6, 14, 22, 20, 11, 22]`. The exact retained comparisons cover actions L1 A1, L6 A74/A95 and L5 A67. A67 belongs to `sic_test_prepared_effects`, so it is a common producer case, not a gated-cascade edit.

The historical score **1.9/5 provisional remains unchanged**: four sampled actions, four sampled variants among sixteen observed variants, not a full reading of the 95 actions. The action order below is read from the native receipt. Detailed English and pixel comparisons for its unsampled rows still require the frozen replay; no new score is assigned to them.

## First chronological gaps

| Actions | Pending question for a new reader | Source fact retained by this patch |
|---|---|---|
| L1 A1–A3 | Which square must the cursor occupy, and why travel there before Space? | The selected guard, shared junction, competing/required branch lengths, remaining approach and targets. Each Check names this action's next square; a return confirms that landing and relates it to the remaining approach. |
| L1 A4–A6 | Did the protected branch react, did the target activate, and is another advance justified? | Changed 3×3 branch squares and individually measured target appearances. A changed branch does not prove a changed target. |
| L6 A74–A81 | Which competing arrival does this guard address? | The existing `cascadeApproachContext` now exposes its exact incoming/outgoing connection and downstream junction as structured data. It does not invent two incoming branches for every setup. |
| L6 A82–A83 | Which piece received selection; is it the requested piece? | Actual active outline, unchanged centers/positions and selected focus goal. An intermediate selection leaves the intended focus open. |
| L6 A84–A92 | Where does the relay belong, and what connection should it create? | Planned milestone, incoming connection, gap, outgoing connection and exact next cursor landing. Relay placement remains a hypothesis until an advance shows its effect. |
| L6 A93–A95 | Which targets still lack an observed active appearance now? | Current target states captured before the command, plus locations changed by the previous advance. An old aggregate remaining count cannot replace this decision's target measurements. |

## Before/after, with limits

**L1 A1, same-action F comparison.** Inherited Observed: “The cursor reached column 13, row 14.” F composed Observed: “A pattern moved from pixel (13, 18) to pixel (13, 14). The return supported the prediction after Up.” The latter loses the identified cursor and its relation to the guard. The proposed located-return form, using the retained first-step and guard coordinates, is: “The cursor reached pixel (13, 14). SIC can continue the approach toward the guard at pixel (21, 14).” This form is covered by a translated synthetic raster test; its exact native wording/admission is pending replay. Why now preserves the competing/required length comparison, locates the shared junction and guard, and names the target route. Check independently tests the immediate cursor landing.

**L6 A74.** F Why says “2 incoming branches meet at the shared junction and check whether the planned occupancy prevents the earlier arrival to preserve the required branch.” The own producer now supplies the actual incoming or outgoing directed connection at the chosen guard, and the downstream junction when the existing traversal finds it. The new text is conditional about holding an arrival. It does not assert that a guard already blocks propagation merely because the cursor moved. Exact native positions and the inherited text must be compared on the replay row before admission.

**L6 A95.** F Why says “The earlier advance changed 12 cells and 3 remaining receivers need the observed activation.” The retained sample alone does not establish whether that count was wrong. The defect is that the composed sentence cannot identify the changed branch squares or independently reconcile each current target. The replacement records current target appearances and the prior changed sites. Synthetic tests distinguish an already active target from a still unconfirmed target, and all-active targets from an official completion. F Observed is “SIC completed level 6.” The new result candidate can additionally describe only target/branch changes in the selected old-level witness; without one it preserves the official completion and leaves the target effect unconfirmed.

## Implementation boundaries and causal evidence

- Only `gated-cascade.ts` and the new `gated-cascade-clarity.ts` change production source. The selected commands, matcher, planners, action budgets, level transition and original English remain unchanged.
- `gatedCascadeChoice` captures `cascadeIntent` inside the existing choice certificate before execution: selected command/start/next, milestone, route, guard sites, junction, actual incoming/outgoing basis, current target states and prior evidence reference.
- `measureCascadeReturn` stores the measured before/after 3×3 cells, role colors, selected intent and both observation references. The reader checks coordinates, nonempty complete cells, current target states, unique sites, schema and reference binding. Missing/foreign/malformed data produces no candidate.
- A cursor landing at the wrong square cannot authorize continuation even when a supplied matcher flag says true. Focus transfer also requires unchanged piece centers/positions. A branch change remains distinct from target activation.
- A revealed connection uses the observed tip direction and measured pitch. A parallel but skipped next cell is refuted; no arrow leaves the direction open.
- Completion data uses the already selected animation witness only before `firstSceneChange`. Without a valid old-level witness, it records official completion without comparing new-level pixels at old coordinates.
- `CascadeAdvance.changedSites/otherSites` are explanatory memory only. They do not enter action selection. The existing legacy `effect` string is never parsed.

## Separate channel decisions

| Field | Prepared improvement | Current admission |
|---|---|---|
| Why | Located selected goal, actual directed connections, target route, present target states and measured previous changes. | Candidate only; compare against inherited text on every replay row before white. |
| Check | Immediate cursor destination, selection transfer with pieces fixed, exact exposed direction, or each pending target separately. | Candidate only; native Check must remain as orange fallback until review. |
| Observed | Typed actual cursor/branch/target facts; why they matter for the pending question; no target activation inferred from a changed board or score. | **Orange retained.** Shared renderer dispatch is intentionally untouched. The exported family clause is a separate candidate in the report. |

## Common integration proposal

Add a typed `sic.cascade-return.v1` case to the common result projection only after its family review: call `readCascadeReturn(value, beforeRef, afterRef)` then `composeCascadeReturn(facts)`. Reject wrong schema, missing facts and foreign action bindings. Do not replace inherited text merely because a candidate exists. Expose result alternatives separately rather than concatenating alternatives into an apparent viewer sentence.

A common integration test should bind a matched cursor step to an unreached guard, a wrong landing, an intermediate focus transfer, a branch-only change with an unchanged target, one of several targets activating, an already active target, a contrary revealed direction, an official win without a witness, and an old-level witness before a new-scene frame. The same-action Why/Check certificate must stay invariant when only return pixels change. L5 A67 remains assigned to the prepared-effects common producer; its generic pattern movement needs a located prepared contact/effect explanation there.

## Verification so far

Eight family unit tests pass locally (`node --test tests/sic-gated-cascade-clarity.test.ts`). They vary physical pixels, target states, coordinates and invalid/missing return branches. Local whole-tree typecheck is blocked by the sparse checkout's missing `experiments/sinking-star-*` and generated `public/sic-explainability-progress.json`; its log had no CASC diagnostic. This is **not** a passed full typecheck. The coordinator must run the full gate on the frozen series SHA.

No native CASC replay was started during this preparation. Raw local gate logs remain in `/tmp/sic-casc-tests.log` and `/tmp/sic-casc-tsc.log`; the serialized CI run must retain the definitive logs as artifacts.

## Next exact action / resume

1. Apply the four CASC blobs on the dedicated branch together with the next small series, record its actual commit SHA, and execute typecheck plus the family tests with pipeline failure propagation.
2. Replay CASC from L1 with one worker after the priority verification; compare 6/6 levels, 95 commands, `[6,14,22,20,11,22]` and full action/data order against F. Store audit, events, selected choice facts and measured returns in artifacts.
3. Open CASC L1 A1, A2, A3, A4, A5, A6 in that order; then L6 A74–A95. Compare Why, Check and rendered Observed independently with the inherited sentence on each action. Read the separate proposed Observed from `readCascadeReturn` / `composeCascadeReturn` without conflating it with the current panel output.
4. Assign only the score supported by those actual reviewed rows, add their exact audit offsets/hashes and before/after strings, then continue the intervening levels. Keep all uncovered/losing fields orange.

## Retained exact F anchors

### CASC:L1:action:1

- Detail artifact: `choice-rationale-lot-05-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, archive SHA256 `bb142adbe30b741c015b3affb1e803cc4689a0d19368f44f2e01ba9a428bb283`.
- Member `candidate.jsonl.audit.jsonl`, offset `168522063`, bytes `71737`, row SHA256 `54b9a2f2eae38586cc4c81c46d508f406ed64e3ad2b107a02a40bd3bd733f702`.
- Decision reference: `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:8c751a15869573d1`.
- Before raster SHA256: `6ceba6ca270c4f8f1702a203fe4eef5eb6ac0dbc2fb7967c6ec6e8e6a27c2cda`.

### CASC:L6:action:74

- Detail artifact: `choice-rationale-lot-05-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, archive SHA256 `bb142adbe30b741c015b3affb1e803cc4689a0d19368f44f2e01ba9a428bb283`.
- Member `candidate.jsonl.audit.jsonl`, offset `187176923`, bytes `352142`, row SHA256 `4884739794da21b61fe6d276dc24b7904e9293d4d8cef974f4248513e70b272c`.
- Decision reference: `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:74:frame:b1be3fcbe29d43a1`.
- Before raster SHA256: `f15d1551c0a77a22867387e93ec1f1eea07ac722b174e2fe76dede271d57faaf`.

### CASC:L6:action:95

- Detail artifact: `choice-rationale-lot-05-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, archive SHA256 `bb142adbe30b741c015b3affb1e803cc4689a0d19368f44f2e01ba9a428bb283`.
- Member `candidate.jsonl.audit.jsonl`, offset `192705008`, bytes `534204`, row SHA256 `820bd8f65e8d29ca5587f08bbada50b277d1744b278d280852910aaea8270bc3`.
- Decision reference: `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:95:frame:567c4ba3791d5498`.
- Before raster SHA256: `b9001623dabf985bb67c085fa9a2835bbbfd4157030d7b6a8e78791efb7903ab`.

### CASC:L5:action:67

- Detail artifact: `choice-rationale-lot-05-4f9d2632957dfafcb9752a870435ca91d6ac4bc4-attempt-1`, archive SHA256 `bb142adbe30b741c015b3affb1e803cc4689a0d19368f44f2e01ba9a428bb283`.
- Member `candidate.jsonl.audit.jsonl`, offset `184932785`, bytes `220388`, row SHA256 `3c156eb4e2c6ff9c88e08a23b839bff2acea6e75fd8893eea7106be19f1541ea`.
- Decision reference: `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:5:revision:67:frame:3ba70988f3ac9155`.
- Before raster SHA256: `55f4c531673d578dd2c2fa2237ae7032292de1f100071cf64dc272b5b20d7118`.



## Reprise finale CASC — source 2d56bdb4

Source `2d56bdb4a55e144d15b8ce7b8aa3588c0d9d1343`, run `48482008654`. **6 niveaux / 95 actions exacts F**, typage et **51/51 tests**. Delta de **32 Why** relu ; Why **93/95**, Check **93/95**, Observed affiché **0/95** ; **92 candidats immédiats + A2 différé** sont évalués séparément. Registre commun inchangé. Note affichée **3,7/5** sur **95 actions / 285 champs** ; hypothèse avec retours typés **4,4/5**, non attribuée au viewer. Les anciennes notes restent source liées.

Voir `casc-2d56-review.json` et `casc-2d56-review.md` pour les comparaisons exactes, preuves, limites de reprise des rasters 7f et cadrages. Prochaine action : intégration commune des retours stricts/différés ; conserver A67–68 orange. Dans Playground, ouvrir L2 A7–18, L3 A33–38, L4 A43–55, L5 A63–68, L6 A74–95. Ne pas relancer CASC sans changement de source.


## Supplément de preuve — contrôle des octets récupérés

Le run **48486866050**, job **148947813644**, exécuté sur `db100123`, a rouvert les artefacts7f et2d56. Il a rehaché les **190 lignes brutes** des95actions et comparé les matrices `proof.before/after`, les frames publiques, les palettes, les commandes et les métadonnées : **aucune différence**. La revue visuelle complète7f est donc réutilisée sur identité exacte, en plus de la relecture des32Why2d56. Ce contrôle CI ferme la réserve des octets qui était restée ouverte lors de la coupure locale. La note3,7/5, les verdicts et l'absence d'admission automatique restent inchangés. Voir [manifest des preuves](proof-recovery-manifest.json).
