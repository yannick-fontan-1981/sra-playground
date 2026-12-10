# Lot 5 — VALV: retained choice and measured field returns

## Identity and exact scope

- Work branch: codex/sic-clarity-lot-5.
- Starting source: main 966661d1a2537918c5bb9be20f980efafdabd2ef, PR #318.
- Historical replay reused: F at 4f9d2632957dfafcb9752a870435ca91d6ac4bc4, run 48395000648.
- Native receipt: ../sic-choice-rationale-109/candidate-f-native-receipts/VALV.json.
- Existing editorial comparison: ../sic-choice-rationale-109/candidate-f-sampled-quality-review.md#valv.
- F finished six levels in 57 actions: 10, 8, 8, 3, 13, 15; no recovery. All 57 actions lacked a captured composed Why.
- Historical dynamic rating remains 0.4/5 provisional. Its two reviewed samples are VALV:L1:action:1 and VALV:L6:action:57. This change does not relabel that historical rating or broaden its scope.
- Read in this series: the existing receipt's entire action order; the existing two exact field comparisons; the selecting and recording branches in field-isolation.ts and supply-distribution.ts. A complete channel-by-channel native candidate reading is pending the frozen replay. The environment went offline during editing, so the source and tests were preserved through GitHub blobs; no unexecuted local test is claimed as passed.

## Why the older Observed still matters

At action 1 the F candidate said “72 pixels changed.” The inherited sentence identifies three measured fields and spans: 0 to 4 pixels at column 15,row 25; 0 to 4 at column 51,row 24; 21 to 13 at column 51,row 61. These are the comparisons SIC retains before choosing to repeat the control. A global pixel count removes both the location and the experimental answer.

At action 57 the F candidate said “SIC completed level 6.” The inherited text says that the animation shows material leaving storage and reaching three receiving areas. The selecting branch had retained three open receivers and nine empty storage pixels, equal to the width of one row. The release remains a test until the animation independently shows storage loss and receiver gain.

The candidate producer now preserves those measurements as structured data. Its first field-return sentence has the grammar “The filled span of the field at pixel (15, 25) changed from 0 pixels to 4 pixels.” A separate clause relates that observed comparison to repeating the same click. Native exact candidate strings and hashes are to be taken from the frozen replay artifact, not from this illustrative construction.

## Chronological reading and decisive openings

| Level | Global actions | Link the reader needs |
| --- | --- | --- |
| 1 | 1, 2 | A distinctive smallest framed square is an unknown control candidate; compare each distant field, then repeat the same input to separate a recurring direction of change from a content-dependent appearance. |
| 1 | 3, 4 | The same-sized contrasting control is a reversal candidate; its first return matches the earlier post-click state, so another reversal can restore the initial comparison state. |
| 1 | 5, 6 | One field had a new color. The gate aligned with the other field is turned while contents stay fixed; only then does the repeated supply test compare active changes with preservation of that other field. |
| 1 | 10 | Official completion must retain the field-preservation animation; the exact winning condition remains open. |
| 2 | 11, 12 | Reuse the acquired relay role, open the remaining receiver, then deliver through prepared access. |
| 2 | 17, 18 | Close the full receiver before sending the next supply, preserving delivered material. |
| 3 | 19–26 | Prepare receivers, accumulate supply in storage, then test a release when remaining room is at most one row. |
| 4 | 27–29 | Open a receiving area before opening the outlet of a store that still contains material. |
| 5 | 30–42 | Isolate the branch leading to a grate before delivery; some returns consume source material without a resolved rise in storage. Their destination must remain unconfirmed. |
| 6 | 43–57 | Close the loss branch, prime the relay, prepare receivers, then fill storage. A source decrease alone does not establish arrival; the final animation must show release into the three receivers. |

The action numbers above come from F's chronological native receipt. Candidate route identity must be checked before reusing them as candidate delivery anchors.

## Implementation boundary

Changes owned by this lot:

- field-isolation.ts attaches a choice certificate at selection time for each isolation and supply strategy. It retains the current observation and earlier learning evidence, the compared fields and snapshots, selected control, open/full receiver state, source contents, empty storage count and row-width threshold.
- The family retains the decision image and highlights the selected control and receiving fields.
- field-isolation-clarity.ts composes Why and Check from these facts using the existing typed English grammar. It never parses legacy wording.
- The recording branch measures field spans, opaque replacements, preserved appearances, source contents and receiver room from the returned board. At an official boundary it measures the already-selected old-level animation witness, not the next level's board.
- The return schema binds both public observation references. A standalone reader/composer provides an independently reviewable Observed candidate.
- No selector, state transition, action order, native guard, common grammar, common renderer or admission registry is changed.

## Separate channel review

| Channel | Current status | Required gate |
| --- | --- | --- |
| Why | New candidate certificates; not admitted | Read every frozen candidate action next to inherited Why and retained selection facts. |
| Check | New candidate clauses; not admitted | Confirm each comparison covers the old check, including fixed fields and peer inlets. |
| Observed | Rich measured candidate; live inherited text stays orange | Common adapter integration, independent field review, frozen proof and admission. |

Known textual limits kept open:

1. The common noun vocabulary has no “grate” or “storage”. Current candidates use a located outlet or compartment. The inherited loss-branch text remains more specific at actions 30 and 43; do not admit those Why fields until the common vocabulary retains that landmark.
2. Exact-range wording is reviewable but less natural than a measured single span. Nonuniform intervals need an editorial case in common integration.
3. A count of empty pixels must be tied to the named compartment/receiver and to its fill change. Candidate returns now expose each measured region, but their narrative usefulness still requires chronological reading.
4. A confirmed overall level score does not establish a physical release without measured source loss and receiver gain. The candidate composer deliberately does not manufacture this transfer from completion alone.
5. The first acquisition's exact winning condition remains open; preserving one field plus official success must not be presented as a discovered universal objective.

## Common integration proposal — no shared source edit here

In src/sic/resolution-reasoning.ts:

1. Import readFieldIsolationReturn and composeFieldIsolationReturn from ./field-isolation-clarity.ts.
2. When the captured criterion starts with field_isolation. or field_supply., read receipt.nativeCheck.observationFacts with the captured before observation and actual after observation.
3. Compose a finding only from that accepted return. Use it before the generic board-change fallback; include it in findingCoversObservation.
4. Retain inherited Observed while no independent editorial admission for that exact channel exists.

Required integration tests:

- A native action 1 return renders all three measured spans, names their locations and explains the repeat comparison.
- A changed or missing field cannot reproduce the old finding; an opaque replacement keeps its span unconfirmed.
- Action 57 retains the nine-pixel pre-action release threshold independently of its actual outcome, and its measured animation establishes storage loss and three receiver gains.
- A score change without physical measurements cannot produce a release.
- Foreign before/after references and non-finite counts are rejected.
- Why, Check and Observed admission remains independent; adding a new criterion never turns an unreviewed field white.
- MOTO and GLOB readers can coexist without altering this family's observations or importing another game's facts.

Family-level tests are in tests/sic-field-isolation-clarity.test.ts. They check location transfer, actual raster-span measurement, opaque returns, pre-choice invariance, the release threshold, actual source/receiver pixel changes, and foreign/malformed returns.

## Next exact action

Freeze the lot's source SHA, execute the four family tests and typecheck, then replay VALV from L1 to L6 with one worker and audit output. Compare commands, scores, per-level action counts and complete parcours against the F receipt above. Save native logs as artifacts. Read candidate actions 1–10 in order, then 11–18, 19–26, 27–29, 30–42 and 43–57, comparing all three fields separately. Record a new rating only for the candidate actions actually read.

Useful Playground delivery anchors after route verification: VALV L1 actions 1,2,3,4,5,6,10; L2 11,17,18; L3 25,26; L4 28,29; L5 30,34,41,42; L6 43,44,48,56,57. They are review targets, not a claim that the site has already been updated.
