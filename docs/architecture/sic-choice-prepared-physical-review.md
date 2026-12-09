# Prepared SIC choices: physical premises and chronological receipts

This review concerns the corrected construction of reasons for contact preparation,
relative-access mechanisms and territorial experiments. It does not qualify a game
campaign. The matching catalogue is
`docs/diagnostics/sic-choice-rationale-109/review-prepared-audit.json`.
All corrected variants remain pending a newly rendered action review.

## Defects established by reading the original source and candidate A

The candidate-A examples were produced by
`f3442e3993889cb0327c83308f1fa7008748bc29`. They showed the following losses:

| Actual decision | Lost fact | Correction |
| --- | --- | --- |
| CASC L5 action 67, approach a push | `Step.to` is the object's old cell and the actor's future cell; `Step.placed` is the new object cell | The reason names `placed` and explains the required position behind the object and free landing beyond it |
| CASC L5 action 68, displace the object | The occupied actor landing and free next object cell were dropped | The cause states this geometry and keeps the displacement a test |
| SS01 L2 action 49, read prepared access | The selector had already checked the visible indicator at the predicted arrival | The actual pre-command guard, source model and evidence are retained |
| SS01 L2 action 50, use the arrival | `use` fell through the same branch as `read` | A separate reason cites the acquired matching read return; an anticipated prefix remains conditional |
| REGN L5 action 91, try a boundary crossing | The reason only repeated the proposed arrival | The selected hypothesis now retains shape/size similarity, a measured relative offset, or independently prepared placement, together with its actual ranking factors |

These old examples are defects, not evidence that the new construction was replayed.

## Contact preparation

`contact-frontier-search.ts` now retains a receipt of the comparison it actually
performs: first reachable goal, measured support before unknown support and then
path length, or shortest reachable contact among the generated contacts. This
receipt does not change the search queue, pruning, priority, tie ordering or result.
The text only compares the candidates the search retained; it does not claim a
global optimum beyond the search budget.

`contactDecisionPremises` follows the selected steps without searching again. It
records the actor's stance, the object's current and projected cells, whether the
destination is occupied or floor, the connecting gap, the refused-edge check and
the relevant support prerequisite. It updates its local copy of the object layout
in chronological step order. A passenger transfer uses `step.passenger.source`,
not the stationary actor's `step.to`, as the object source.

The clause distinguishes a physical push from an isolated passenger transfer. For
a push, the actor must first stand behind the object and the object must have an
available destination. A gap placement may supply a foothold; only the later
entry can confirm support. For a passenger, the proposed actor remains stationary
and the transfer can make the retained push options available. Neither passage
describes a projected displacement as an already observed effect.

The captured support, contact, passenger and landing witnesses are included in
the certificate's evidence. They are subject to the common strict chronology
check. An invalid or future reference prevents qualification; it is not replaced
with a current coordinate.

## Relative-access mechanism

`plan-witnessed-mechanism.ts` keeps the factors used in its existing rank formula:
independent accessible surface, preparation already available, earlier realized
placement, geometry/calibration support, unvisited arrival, accessible-cell gain
and command count. `reconfigure-local-mechanism.ts` retains the exact candidate
ranks and the comparison set, including the complete opening comparison that was
previously reduced to the winning plan before `choose`.

The existing formulas and order of operations are unchanged. The source also
retains the factors for consistent remote movement, conditional movement,
unmeasured inverse contact, geometric contact opening and preview-access gain.
These latter subfamilies still need their own rendered action review and direct
counterexamples before admission.

At `offer`, the indicator guard is preserved with the current observation and
step index. Its result is attached only after the same original guard accepts.
The helper uses it only for that exact step. A later read in an initially captured
prefix therefore cannot claim that a future indicator was already checked.

At `finishMechanism`, a matching return is attached to the next active trial.
The old selected trial is not mutated. The subsequent use action can say that the
earlier return confirmed arrival. If that read did not arrive as expected, the
existing reconciliation closes the plan and no confirmed use is offered. The
open neighboring cell comes from the planner's retained continuation, not from a
later successful outcome.

The clauses now distinguish three dependencies: reaching the contact/launch
needed for the experiment, changing a reference placement to open access, and
testing the arrival indicated by the relative model. Recovery means the modeled
contact can restore the object placement; it is not mislabeled as a measured
return route for the actor.

## Territorial crossing

The proposal keeps the actual base score, its existing length penalty, source
features and all compared proposal scores. The ordinary six-row presentation
shortlist remains unchanged and is no longer treated as the full comparison set.

The reason distinguishes:

- A measured relative-offset rule with matching actor/reference roles. It places
  the forecast inside the other region; this still predicts a new crossing.
- A reachable near-side marker and an opposite marker sharing a shape or only a
  size. This suggests a connection and does not establish one.
- A measured control moving a reference while the actor stays still. A bare
  probe is described as unsuccessful only if that return was retained. The new
  placement then tests a conditional effect.
- A different command before re-testing an experimentally failed border, and
  controlled comparisons that preserve the actor position while changing the
  reference placement.

`recordTerritory` attaches the observed actor/marker return to the next trial.
`actorMatched` and `markerMatched` are separate from the broad existing success
flag: an unspecified interaction that merely remained live is not called a
confirmed contact. A matching marker displacement confirms the preparation, not
the crossing.

Territorial positions use ordinary native pixel coordinates. Their text no
longer divides them by two using the mechanism-centre conversion. This correction
changes the reported coordinate only and never changes a command.

## Validation and limits

`tests/sic-choice-prepared-physical-rationale.test.ts` has 12 new tests. They run
the actual source search/offer/reconciliation functions and the actual captured
`resolutionSentence` rendering. Counterexamples include a changed public gap,
a denied pushing edge, a mismatching indicator, matched versus refuted arrival,
an absent bare probe, an unusable learned offset and a changed opposite-marker
shape. Tests also prove that later public outcomes and mutated search objects do
not rewrite an already captured reason.

The existing prepared-decision fixture, contact, controlled-part, zone-progress,
territorial motive/word and passenger/landing tests are also run. This local work
does not replace the required clean-SHA campaign and native continuity gate.
The parent campaign owner compares commands, results and chronological prefix
hashes against the reference.

The catalogue deliberately keeps unresolved distinctions pending. Examples include
standalone displacement subfamilies, an aligned transfer without an explicit
physical dependency, passenger variants with no immediate retained push option,
and boundary capacity/control stages without their own rendered counterexample.
No whole criterion or `prepared.*` prefix is admitted because of these changes.
