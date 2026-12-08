# Resolution experiment grammar

A resolution is a sequence of decisions whose effects can be checked against public returns. A decision can establish a missing fact, use an established fact, or test whether the level is complete. The current decision shows the open experiment. The level summary reads the same experiment and its recorded returns.

```text
Experiment   ::= Goal + EvidenceRef* + Clause
Clause       ::= Prepare(Transition) | Test(Transition) | Sequence(Clause+)
Transition   ::= Actor + Input + Before + PredictedAfter + LandingCues
Outcome      ::= Continue | Stop(Supported | Refuted | Undecided)
```

A sequence can contain another sequence. The spatial planner currently emits a flat sequence from a bounded search. SIC starts by asking what prevents progress, then searches for a way to test that condition. It prefers routes using measured controls and counts changes of actor as commands. Before execution it binds the selected actor and tracked pieces to the current frame. A projected transfer also needs a visible landing cue. Plans release up to 16 commands per prefix, and a change of actor or a transfer starts a new prefix. Matching preparation advances the same experiment. An observed mismatch closes it and excludes that prediction from the same pose. Missing data or a missing next cue closes it as undecided. A checked target effect closes the test as supported. The game alone credits completion.

The first slice orders three obligations when a repeated visible pattern is associated with a recorded loss and a transfer mechanism is present.

| Obligation | Why SIC starts | What ends the experiment |
| --- | --- | --- |
| Reduce exposure to the repeated pattern | A public return records a loss next to that pattern. A different alignment predicts an effect at a distance. | Check the expected tracked positions and count of that pattern. |
| Verify that a marked square controls access | The visible mark and a possible closure share a pigment and the closure lies between two footholds. | Check that the object remains on the mark and the closure adopts an open appearance. |
| Reach the marked destinations | The observed opening and measured transfer permit a route with both pieces. | Wait for the official completion return. |

At SS10 level 4 the baseline stops after 18 commands when a proposed input matches an earlier fatal choice. The autonomous run with this grammar completes level 4 in 40 commands after completing the previous levels in the same session. At cumulative action 259 SIC checks that both matching patterns have disappeared after a transfer. At action 276 it verifies the passage with the object holding the mark. At action 289 the game credits both destinations. The search receives public rasters and available inputs. The experiments and their summaries use visible descriptions before a functional term is warranted. An exact earlier fatal input stays excluded from the same observation.

At SS10 level 5, the earlier run spent 600 commands without completing the level. The new run starts with an experiment about the function of a familiar object in the new arrangement. The outline of a potential closure and the mark share a pigment. Previous observations support moving the reflector and testing whether something on a mark can maintain an opening. The new claim is that this reflector can hold this mark with both controlled pieces off it. The return at action 295 verifies that arrangement. Transfers at actions 301 and 307 are checked against visible landing cues, and the game credits level 5 at action 307. The 18-command run uses no reset on that level.

A separate recovery clause compares the current arrangement with the observed entry. A moved reflector can justify a restart when the current model exhausts its routes and a search finds a completion route from the observed entry. A cutoff in either search leaves the matter open. The restarted run rebinds the level-entry image and retains both the earlier capabilities and the rejected transitions. This condition has a synthetic test with an exhausted position, a recoverable entry, and a search cutoff.

## A compositional language for reasoning

Recursive syntax gives a finite vocabulary an unbounded number of expressions. Novel game mechanics also require a way to introduce new grounded relations. A system might discover that moving from one colored square changes a distant opening two returns later. A vocabulary that can bind a source, a changed location, and a delay can express that observation before acquiring any term such as *relay*, *button*, or *door*.

The next design can represent an explanation as a proof with typed propositions, scoped evidence, and decisions. It should allow an observation to support several incompatible hypotheses while preserving the distinction between an unidentified effect and a measured absence of effect.

```text
Term        ::= Entity | RelationVariable | Observation | Time | State
Claim       ::= Predicate(Term*) | Not(Claim) | And(Claim+) | Or(Claim+)
              | If(Claim, Claim) | Exists(Variable, Claim) | ForAll(Variable, Claim)
              | Before(Claim, Claim) | Maintained(Claim, Interval)
Justified   ::= Claim + Scope + Status + EvidenceRef*
Status      ::= Proposed | SupportedHere | ContradictedHere | Undecided
Decision    ::= Pursue(Claim) | Compare(Experiment+) | Continue(Experiment)
              | Close(Experiment, Status) | Recover(PreviousState, EvidenceRef+)
Experiment  ::= Question + Setup + Test + DistinguishingReturns + DecisionRules
```

The predicates and arguments carry the meaning. A renderer chooses word order, anaphora, conjunctions, and conditional forms from that structure. A complex explanation can embed the consequence of one test into the premise of another. The current implementation composes English clauses for conditions, causal links, and conjunctions in the holding experiment. Its predicate vocabulary and experiment planner are still a small spatial subset of this proposal.

One rendition of the level 5 decision follows.

> Because the same colored mark and closure are compatible with the placement effect observed in the previous room, SIC tests a link. If the reflector holds the mark while the two controlled pieces leave it, both pieces remain available for the crossings. The observed return supports that claim here. The next question is whether the transfer previews still predict the landings with the reflector in that position.

The proof should retain each intermediate proposition and its evidence. The earlier room establishes one placement effect. The shared pigment proposes a binding. The return with the reflector and no controlled piece on the mark tests a different holder. Successful landings verify the composed use of an occupied mark and the transfer command. A replay can raise the support of a rule. An observed counterexample restricts its scope or splits competing explanations.

## Choosing experiments and building coverage games

An experiment can be valuable because its possible returns change a later decision. For example, the alternatives *reflector holds the mark*, *only a controlled piece holds it*, and *another event opened the passage* lead to different routes. A comparison should prefer tests that distinguish those alternatives, then take into account the setup length, the possibility of leaving a viable continuation, and the cost of returning to the starting arrangement. A full solution becomes appropriate when the remaining uncertainty concerns effects that can be checked and safely revised along the route. Repeated inputs with the same relevant premises add little evidence. An unfamiliar response can still justify a small, reversible probe when it answers a concrete open question.

Games for generalization should exercise relations, their compositions, and the failure conditions of the policy. A small controlled family is useful because the same explanation should survive a transformation that preserves the mechanics. A one-rule change should instead produce a specific disagreement and a new experiment.

| Family of games | Useful contrasts | What the reasoning must show |
| --- | --- | --- |
| Substitute a holder | A plain object, a reflector, or a controlled piece can hold the mark. In one variant only one type works. | Separate the object's appearance, movement and functional roles. Cite the first evidence for each role. |
| Change the time of a response | Immediate, delayed, toggled, and persistent openings share the same appearance. | Check after departure or after a delay before deciding whether the mark must remain held. |
| Compose transfers | A holder is also a required reflector, or moving one disables a second transfer. Rotate and recolor the equivalent recipes. | Predict preservation conditions and transfer proof through relations rather than fixed positions. |
| Make a deadlock distinguishable | One placement can be reversed by another actor, one requires a reset, and one merely exceeds the search budget. | Compare continuing, undo, and reset. Report the evidence for impossibility within the tested model. |
| Hide the decisive variable | Two hypotheses fit the same first return. Only a longer preparation followed by a test distinguishes them. | Carry an open question across multiple commands and stop after the discriminating observation. |
| Provide an unintended route | A shortcut wins while bypassing the mechanic the level invites the player to test. | Report the official win and which conjectured constraints the route never tested. A designed purpose needs independent evidence. |

Score each test by exact effect prediction, calibration of unsupported claims, transfer under transformations, the causal value of the next experiment, avoidance of repeated work, coherence of recovery, and whether a reader can reproduce the chain of evidence from the summary. Reserve some combinations and mechanism variants for evaluation. Infinite syntax does not imply exhaustive game coverage. The coverage model can identify which single relations and combinations have been exercised, and which combinations are still missing.
