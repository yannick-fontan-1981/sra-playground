# Lot 2 — R11L: choice and chronological review

## Reprise

- Branch: `codex/sic-clarity-lot-2`.
- Reviewed source: `966661d1a2537918c5bb9be20f980efafdabd2ef` (main after PR #318).
- Producer blobs: `linked-midpoint.ts` = `cde028169376ca9d0f81dcdd17cd59d52d0a7b29`; `linked-group-route.ts` = `ace6c4b8c65e3a394ec83a1927d2521240ecb098`.
- Candidate source SHA: the commit containing this file; the lot resume records its explicit SHA after commit.
- Current status: producer patch prepared; targeted tests and full R11L replay from L1 are pending CI. The local executor became offline before any replay.
- Admission: no change. The legacy wording remains orange; no score is replaced.
- Exact next action: run `node --experimental-strip-types --test tests/sic-linked-clarity.test.ts tests/sic-linked-group-route.test.ts`; freeze the source SHA and run R11L from L1 with the frozen reference budgets, then compare all 97 commands and public returns to F.

## Existing receipts read first

The frozen F receipt is [candidate-f-native-receipts/R11L.json](../sic-choice-rationale-109/candidate-f-native-receipts/R11L.json), source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`. It records six levels and 97 actions: **3, 12, 20, 17, 19, 26**, without reset or undo. The former sampled review read A1 and A97 only and scored 0.4/5; that historical score is unchanged.

The complete F indexed journal was available as `/workspace/scratch/4429860ada02/audit-f/extracted/by-game/R11L.jsonl.gz`. The legacy Why, Check and Observed were read chronologically for A1–A97. This is a reading of F's text and retained evidence locators, not a claim of viewing every board in Playground. No rerun was started before that reading.

The exact main files were then read through GitHub. Main has no linked choice composer and no `choice` in either R11L producer. A similarly named composer in an old dirty checkout was not used as a source baseline.

## First missing links for a newcomer

| Action to open | Missing connection | Source facts and evidence |
| --- | --- | --- |
| L1 A1 | The marker movement tests a hypothesis; a successful rule is not yet established. | actor/active/passive positions, target, projected center, `local.coupling === null`, current observation. |
| L1 A2 → A3 | A2 selects the farther marker without moving any piece; A3 performs the movement. | `intent`, distance comparison in `proposalPoint`, measured `local.coupling`, selected marker and target. |
| L2 A4 → A5 | Selecting the required marker now must not promise the following displacement now. | `selecting`, `anchor`, `move.point`, current center vs `nextCenter`, remaining route. |
| L4 A42 → A43 → A44 | The rejected color pattern invalidates one placement; the next selection prepares another route. | Actual `verifyMove` mismatch, `deniedKey` already consumed by route search, refusal observation reference, new move. |
| L4 A52 | Official completion occurs before the planned centers align. | F animation: nine destination marks change, two earlier contacts preserve their shades; final position remains unverified. |
| L5 A53/A56/A61/A66 | A color source is visited because it contributes colors required by the destination, while earlier colors must survive. | Selected pickup quadrants, current pattern quadrants, neutral color, destination, pickup order, previous acquisition references. |
| L6 A73/A74/A77/A84/A87/A92 | The chain of acquisitions must retain its purpose and earlier colors. | Same facts, bound to each pre-command observation. |
| L6 A96 → A97 | Selecting the last marker and reaching the last destination are distinct actions. | Selection flag, proposed center, earlier measured movement, completed contacts, winning animation. |

## Producer changes

`choice-linked-marker-rationale.ts` builds typed candidate clauses from the selected facts, with no game code, level number or fixed route used in production. Both native producers call it before the command.

For selection, the candidate starts with selecting the located marker and explains that the pieces stay in place during this step; the conditional projection belongs to the next movement. It retains the chosen source, final destination, route length and the other groups preserved. Color-source candidates retain the source quarters, pre-command quarters and neutral color used by the existing source/target matching.

The new Check distinguishes selection, approach, color acquisition and destination reaction. Color acquisition checks the supplied colors and previously acquired colors independently. Earlier contacts are located explicitly.

`lastRejected` is explanation metadata only. It records the return reference and placement that the existing `denied` list already excludes; it survives selection and is cleared after a successful movement. It does not change route search, the command, the native verdict or the learning rule. The next reason can link A43 to A42 without inventing successful learning.

Decision-board focus names the marker selected now, the central piece, the projected center, the destination and the color source when present. Current selection and next movement use different labels.

## Before / candidate after, with separate channel verdicts

These after descriptions identify what the new AST is intended to render. The exact native rendered strings and their hashes must be appended after CI. They are not a completed native review.

### L2 A4, then A5

- **Legacy Why A4:** “SIC chose the marker at column 55, row 49 because moving it to column 52, row 15 projects the piece at column 49, row 25.” It then gives two remaining moves and preserves other groups.
- **Candidate Why:** starts by selecting the marker at pixel (55,49), says the pieces stay in place during selection, and places the conditional next center at (49,25) after a move to (52,15). It retains two remaining marker moves to (58,19).
- **Why verdict:** pending; retain orange. The precise mean-position rule still needs common vocabulary.
- **Legacy Check:** selected marker changes, central pieces stay in place.
- **Candidate Check:** the located marker becomes active and the pieces stay in place; no movement/acquisition is promised now.
- **Check verdict:** candidate ready for native comparison, not yet admitted.
- **Observed verdict:** unchanged orange; no generic pixel count can replace the physical result.

### L4 A42 → A43

- **Legacy Observed A42:** the expected pattern is missing at projected center (33,56); SIC excludes that placement and searches again.
- **Candidate Why A43:** cites the refusal return, states that it did not confirm the projected placement, excludes the tried marker landing and identifies the newly selected marker and projection.
- **Evidence:** the same return that made `retained` true and added `deniedKey(group.anchors, move)`; no future observation is read.
- **Verdict:** retain orange until the native rendered link and board evidence are read. Do not replace the refusal with generic success.

### L5 A53 and later color acquisitions

- **Legacy Why:** moves toward “the next source of color”, without naming which needed colors that source contributes.
- **Candidate Why/Check:** names the colors supplied by the source and required by the destination; Check asks for those colors on the returned pattern and retention of already acquired colors.
- **Evidence:** `pickup.quarters`, `uniformQuarters(group.bodyPattern, radius)`, neutral `group.color`, source/target compatibility in `pickupCandidates`, and the decision observation.
- **Verdict:** independent native comparison still required; per-quarter spatial detail is retained in facts, not claimed as fully explained by the candidate sentence.

### L4 A52 and L6 A97

- A52 remains a critical negative control: the plan expected an intermediate center but the level advanced early. The final position is unverified despite the visible destination reaction.
- A97's old Observed describes the final destination changing shade while earlier contacts remain.
- **Observed verdict:** orange for both. Neither official completion nor a nonempty candidate reason qualifies this field.

## Common integration requests

1. **Grammar vocabulary.** Main's `reasoning-english.ts` lacks the noun `midpoint` and modifier `average`. Add them centrally and test rendering plus capture of “the midpoint of [two located markers]” and “the average position of N marks”. This patch records `rule` and `grammarDependency` facts but does not bypass the vocabulary types, cast an unknown predicate or admit a paraphrase that loses the mechanism. Test candidate hypothesis vs measured reuse, two and three markers, and different coordinates.
2. **Observed projection.** The common `resolution-reasoning.ts` has no linked-family return-facts reader. Proposed addition: source-bound schema with before/after references, actual marker/piece positions, pickup colors, preserved contacts and checked animation-frame index. Required negative tests: refused A42, early completion A52 (no confirmed final center), missing animation, next-level frame and foreign/future evidence. The display must keep the legacy physical result until this is complete.
3. **Independent admission.** Review Why, Check and Observed separately against the exact legacy text and source facts. No criterion-wide white admission should be inferred from this producer test or the 97-action victory.

## Validation and scope

- Existing F receipt and all 97 legacy narrative actions read: yes.
- Exact main producers, grammar and choice-capture boundary read: yes.
- Static inspection of new vocabulary: only published nouns, verbs and modifiers.
- New test file: `tests/sic-linked-clarity.test.ts`, covering epistemic timing, selection vs movement, acquisition vs approach, preservation, refusal causality, foreign/future evidence and immutable facts.
- Tests executed locally: no, executor offline.
- New native replay: pending.
- Viewer verification: pending.
- New score /5: not assigned.
- Shared grammar, renderer, admission registry, public rating report and main: unchanged by this patch.
