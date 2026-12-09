# Motion, cue and material choice certificates

This is a source-review map, not a campaign verdict. The semantic audit registry remains closed until an independent reviewer approves these constructions. A readable clause and a valid observation reference are necessary but insufficient evidence of fidelity.

The production sources construct `resolutionExplanation.choice` before issuing the command. The common `choiceRationale` constructor copies the JSON values then; the native engine binds them to the current guard observation. The explanation never consults the selected command's later return. A continuation retains the projected prerequisite and is authorized separately by the preceding return and guard.

## Criterion and source map

All test names below are in `tests/sic-choice-motion-rationales.test.ts` unless another file is named.

| Criterion | Selection source | Retained arguments and proof | Fact-changing check |
| --- | --- | --- | --- |
| `cavity-access.joint-stop-and-obstacle-phase.v1` | `cavity-access.ts`: `chooseJointSlide` result, `projectedSlideChange`, selected seam witness | Current and projected joint worlds, model rules and board, goal `contact`/`settle`, vacated occupancy, obstacle phase, route distance, next placement, observed crossing reference, earlier nonwinning-contact reference | `joint slide: a nonwinning contact changes the question to a settled placement`; `joint slide: a crossing remains a test until an earlier animation supports it`; waiting and temporary vacancy check. Two native family tests change the refusal fact at different pitches and colors while preserving the selected command. |
| `cavity-access.measured-stop-or-contrasting-control.v1` | `cavity-access.ts`: strategy graph after timed/measured/probe/frontier offers | Measured stopping geometry; timed route supported by two compatible reactions; tested/unmeasured direction counts; current candidate slots; exact `inputChoiceRationale` comparison from `observedCommandFrontier` | Timing hypotheses versus stopping surfaces; first test versus inconclusive earlier tests; changed witnessed-return counts and changed frontier depth. Candidate openings remain questions. |
| `material-route.connected-floor-and-timed-clearance.v1` | `material-route.ts`: selected `Choice`, per-step walk entry and selected encounter/watch/diversion/patrol planner | Controls, measured edges, current actor, projected landing, selected guard state and alternative positions, removals with references, remaining shortest connected route | First input versus transferred movement versus return to frontier; measuring patrols versus using their phase; earlier side removal versus preparing an escape before awakening a guard. `sic-material-route-patrol.test.ts` changes patrol phase at the same player position and verifies the actual direction changes. |
| `branch-alignment.flow-geometry-and-placement-access.v1` | `branch-alignment.ts`: directed placement order, stacked placement, cost-bounded linear placement | Current and planned placements, actual minimum linear cost, movement count per continuation, source or deflection witness, reached openings in the projection, measured controls and remaining candidates | Bar selection versus launching a complete projection; same opening count with a carried source versus a corner; linear minimum cost. Placement access preservation is claimed only for the directed arrangement search that checked it. |
| `reproduce-cue.pattern-evidence-and-route-prerequisites.v1` | `reproduce-cue.ts`: ordinary cue selector, `chooseRemote`, `chooseLinkedCue` | Demonstration or visible example, exact unactivated input cells, planned work (`resize`, `launch`, `transfer`), actual footprint, measured displacement, aiming route and compared distance, already opened barriers and their references | Animated versus visible cue; one versus several remaining marks; smaller footprint for alignment versus wider footprint for transfer; shorter versus tied aiming route; unmeasured movement versus measured distance reduction; already opened passage versus unresolved remote effect. |
| `reactive-target.response-hypotheses-and-contact-prerequisites.v1` | `reactive-target.ts`: sampled pursuit, gripped route, crowd chase, tracked pair search | Current and projected piece positions, compatible response orders, exact earlier pair return, rejected forecasts, carrying/release prerequisites, blocked retreat cells, selected search score and comparisons, prior reaction revision with predicted/observed tuples | Blocking retreat versus release for independent travel; hypothesis versus measured pattern; exact earlier return versus first untested direction; all modeled replies versus fitted reply; recorded source mutation and future-reference rejection. `sic-gripped-pursuit.test.ts` changes the escape geometry and the second target's occupancy. |
| `merge-for-demand.material-compatibility-and-preservation.v1` | `merge-for-demand.ts`: single/split/protective selection; contact/mixed/joint selector results | Exact measured recipe or still-inferred production rule, color/size compatibility, pair separation and admission range, reserved stock, protected pieces, receiver assignment, real ranking components, modeled joint acceptance horizon | Measured recipe versus untested merge; separated pair versus shared click; distance assignment versus observed stock order; protection clearance; quiet autonomous movement versus a pull; complete joint forecast versus bounded-progress fallback. Source tests inspect the actual contact selector's weighted score and quiet test, and the actual joint planner's accepting return. |

## Facts previously lost at selection

The following added fields preserve values already calculated by the existing selectors. They do not change comparisons, candidate order, budgets, commands, or success conditions.

* `pursuit-composition.ts`: `PursuitChoice.choiceFacts` retains the selected score, response-model penalty, repeated-attempt penalty and all compared input/target scores. The score still uses the original expression and strict `<` comparison.
* `reactive-target.ts`: the tracked-pair search retains the breadth-first-contact or depth-and-visits criterion and its compared probe scores. A reaction revision now retains the predicted and observed pairs, whether the actor matched, and competing-order support, alongside its existing public sentence.
* `branch-alignment.ts`: retain the `cost` returned with the linear displacement plan. A continuation reports its remaining cost after its already executed prefix.
* `merge-for-demand.ts`: material selections retain exact midpoint admissibility, distances, eligible order, preserved supply and projected diversion clearance. Numeric capture does not parse the existing English alternatives.
* `contact-demand.ts`: retain the actual weighted separation or weighted receiver-distance/depth terms, or the complete joint-return depth. An isolated wait records the existing separation/visibility condition.
* `mixed-demand.ts`: retain the isolated click's distance and protected objects; the exact versus inferred square recipe; the receiver comparison including clearance penalty and retained assignment.
* `joint-demand-route.ts`: retain the complete-return horizon or the actual distance/depth heuristic. This is a bounded beam search. The explanation does **not** call it globally shortest.

## Evidence and limits

Observation references come from the same source arrays already consumed by the selected planner: measured controls and edges, earlier removal returns, learned motion/size/recipe witnesses, prior barrier-opening observations, or the actual reaction revision. The current observation supplies visible geometry and input state. A source claim's primitive data remains in `facts`, including current and projected arrangements, to permit comparison with the audit's pre-command snapshot.

The native cavity tests exercise two public geometries and the actual `propose` path, including a same-command counterexample in which the stored refusal changes the reason. The other source tests and existing mechanism tests cover pure selectors and their returned metadata. They do not certify every production branch or every game occurrence. The complete campaign, prefix comparison, and per-action semantic review remain separate gates.

The test suite calls `resolutionSentence(clause, palette, capturedChoice)`, the same source-certificate rendering boundary used by Resolution Summary. It also rejects a future proof reference and verifies that later mutation of a source object cannot rewrite the recorded reason.

## Local checks

* `node --test tests/sic-choice-motion-rationales.test.ts`: 27 passing tests, including two native cavity source cases.
* The motion suite together with access rationales, cavity animation, material patrols, gripped pursuit, pursuit composition, material demand, directed branch layouts and remote effect routes: 73 passing tests.
* `tests/sic-choice-access-rationales.test.ts` remains passing after replacing “at the behind position” with “behind the movable piece”.
* `npx tsc --noEmit --pretty false` passed before other parallel family additions; the subsequent check reported only files owned by the other active workstreams, with no errors in these sources.

No complete replay or deployment was performed by this source-migration workstream. The parent workstream owns the clean-SHA campaign, semantic qualification registry and final before/after report.


## Candidate A intermediate recipe correction

SU15 L2 action 9 had a measured recipe from color 10 / size 1 to color 6 / size 2, while the request was color 11 / size 4. The previous clause overstated the result as the required material. Composition now compares the retained recipe output with the actual request. An intermediate recipe prepares the request; only a matching output can be said to supply it. If retained, the selected and demanded ranks explain the remaining production step. A counterexample changes the requested output while preserving the earlier recipe and checks that only the exact-match reason asserts supply. The motion suite has 28 passing tests. No command or selector comparison was changed.
