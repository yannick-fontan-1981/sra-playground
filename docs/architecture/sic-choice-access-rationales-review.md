# SIC access and preparation choice review

This table is a source review input. These criteria remain unqualified by the audit registry until review of the source, counterexamples and actual campaign sentences. All facts are attached by the proposing native family before dispatch; a returned frame cannot rewrite them.

| Criterion | Selecting source | Preserved facts | Tests in `sic-choice-access-rationales.test.ts` |
|---|---|---|---|
| `seated-contact.contact-return-and-access-prerequisites.v1` | `seated-contact.ts`: `plan`, `nextRoomStep`, current contact and room state | Same-level contact, direction entering/leaving frame, recorded rooms, route length, reserve, refused edges, dark-floor probe, room purpose | Two `seated access:` tests change prior contact, refusal, surveyed/unknown room and capacity/refill purpose. |
| `band-alignment.measured-transfer-and-passage-thresholds.v1` | `band-alignment.ts`: `findBandPath` or `findPassage`, retained transfer sense and door proof | Before/forecast amounts, required thresholds, compatible remaining route length, measured limits and marker count | Two `band alignment:` tests change a measured passage into a trial and a beneficial transfer into a temporary increase in mismatch. |
| `inventory-access.object-match-slot-and-reserve.v1` | `inventory-access.ts`: `planInventoryRoute`, next non-walk milestone, `reusableKeyAt`, or legacy complementary-shape choice | Actual before/forecast inventory state, free slots, matching future crossing, remaining reserve, later milestone, retained-key proof | Two `inventory:` tests distinguish pick/deposit and test/proved retention, plus replenishment. Merely recalling a shape is never treated as proof that a key remains in inventory. |
| `glyph-editing.derived-target-and-measured-edit-route.v1` | `glyph-editing.ts`: `chooseRuleEdits`, `wordVisitPlan`, open-cycle-first probe order | Current and forecast symbols/focus, target derivation, next required edit, exact compared route lengths, unmeasured controls and specific rule-side probe | Two `glyph editing:` tests contrast partially measured cycle/unmeasured control, derived word/synthesized table, and cursor prerequisite. |
| `material-assembly.retained-marks-and-compatible-delivery.v1` | `material-assembly.ts`: unique matching fringe, retained core-to-frame association, `matchOrientedDeliveries` | Marked/replacement state, color counts on edges, retained marks, rotation proof, total and per-piece turn cost, open requests | Two `assembly:` tests change measured rotation into a test, preserve global turn cost, and distinguish combining compatible borders from opening a replacement retaining their marks. |
| `transport-contact.push-stance-and-joint-occupation.v1` | `transport-contact.ts`: `exactJointPath` or induced contact route, `tracePlannedPushes` | Behind-piece stance, next push, source/destination/final marked site, occupied counts before/forecast, remaining shortest route and rejected starts | Two `transport:` tests contrast approach/fill/temporary vacancy. An independent `exactJointPath` fixture preserves blocked versus legal-but-unproductive starts before constructing the reason. |

## Verification

The 12 new tests use `resolutionSentence(clause, palette, capturedChoice)` through the real source-aware Resolution Summary rendering boundary. Their assertions check changed factual criteria and epistemic wording, not only AST presence.

The targeted command passes 183 tests, including the new tests, band passage, inventory route observation/planning and original source parity, transport explanations and landing, and legend recoloring. Missing files in the partial checkout were restored byte-for-byte from Git HEAD; every restored inventory reference was checked against its fixture SHA-256. This also resolves the previously reported missing legend diagnostic fixture; its existing native tests now pass.

No campaign is replayed or certified by these constructor tests. Command/result/prefix comparisons and actual rendered reasons remain the campaign gate. The common audit registry is deliberately unchanged.


## Candidate A inventory distinction

KEYD L1 actions 1–3 showed that the legacy producer combined a known walking direction with a known inventory transfer. It now records `interaction` and `knownDisplacement` separately, along with the current and expected locations. An approach explains the matching object and the contact needed for the transfer test; an unmeasured direction remains a movement test. Neither sentence claims that walking has already established pickup. A counterexample keeps the object and route fixed while changing direction knowledge, then changes the operation to an actual contact test. The access suite has 13 passing tests. Candidate A retains the earlier defect and needs a fresh replay.
