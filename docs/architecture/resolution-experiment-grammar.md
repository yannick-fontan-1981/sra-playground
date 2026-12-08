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

This slice covers this class of spatial experiment. General branching across unrelated mechanisms, an explicit comparison of the information gained by alternative experiments, and a test for unintended solutions remain future extensions. The grammar gives those extensions a place to attach a tested predicate, the evidence that decided it, and the next obligation.
