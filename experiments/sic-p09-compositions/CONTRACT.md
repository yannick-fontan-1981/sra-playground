# P09 development worlds — public interface

`generateCases({cycle: 1|2, seed, perFamily: 10})` returns cases with a private
evaluation model. Only `createWorld(case).read()` and `.step(command)` cross into
the subject. `decodePacket(packet)` from `codec.mjs` reads the public panel.

Each case has `id, cycle, family, seed, signature, budget, initialFacts,
initialGoal, controls, private`. Controls are publicly printed local laws, not
plans: `id, primitive, command, requires, maintains, writes, duration, at?,
confirmation, reopen, inquiry?`. Commands are `ACTION6` with visible integer x/y
coordinates; `ACTION5` is wait. Opaque commands `ACTION1`/`ACTION2` are learned in
the first room. The positive command is private until its actual public return.

`createWorld(case)` starts at level 1. The public panel asks for an unchanged wait,
an opaque command that changes `armed:false` to `armed:true`, then a wait to enter
the task room. Trying the wrong opaque command is stationary and charged. The
positive trial is observed before the level changes. The final wait enters level
2 with task facts reset; native provider memory must carry the measured command.
No command is supplied by the generator as a solution.

Level 2 transition semantics, shared only as documentation with the independent
oracle (its implementation must not import environment.mjs): check `requires`
against start facts and command enabled; check `at.min <= startTick` and
`startTick + duration <= at.max` when present. A command advances game time by
duration, including rejection. All declared `writes` happen at the final tick.
Null deletes a fact. A `maintains` condition is required at start and every
intermediate/final tick. Writes conflicting with maintains reject the command.
Wait advances one tick without changing facts. Opaque positive writes armed=true;
opaque negative is stationary. Each actual return has a fresh public ref and a
frame for every elapsed game tick. Wall time is measured separately by runner.

## Completeness and preservation of effects

The panel is a declared complete local-effect interface: within a control's
scope, `writes` lists every change at the final tick. A fact absent from that
list keeps its previous value. This explicit frame assumption justifies the
composer copying facts that an effect does not write. It is a contract of these
constructed worlds, not an acquired claim that arbitrary ARC actions have no
unobserved side effects. Deletions and destructive effects must be listed.

`maintains` has a stronger, different meaning: each listed condition must hold
at departure, in every intermediate frame, and on arrival. Preserving a final
value alone does not establish this invariant. An empty `maintains` list imposes
no additional invariant throughout the gesture; the complete-write assumption
still describes which values survive at its endpoint. The intermediate-loss
contract test deliberately makes a final-frame law insufficient for an
intermediate maintenance requirement, so the actual return must stop and reopen
the plan.

Private rules normally equal publicly inscribed laws. `private.refusal` overrides
one terminal command once: instead of its predicted success write, it writes
`refused:true`, replaces the public goal and reveals additional local controls.
The refusal and the new requested goal are in the actual public response. Rules
newly revealed by refusal are inaccessible beforehand. The official win requires
private.finalGoal and an actual submit command, never a plan endpoint alone.

Public snapshot: `{version:1, scope, level, tick, facts, controls, goal,
available, calibration, lastReturn, official}`. `facts` contains values; evidence
is the observed scope/ref plus law inscriptions. `lastReturn` contains command,
before/after public facts, elapsed, accepted, reason, and changed facts. No seed,
family, case id, private rules, or oracle plan occurs in the snapshot. The JSON
panel is encoded as compressed UTF-8 numerical rows, a declared synthetic
interface. The first 15 rows contain stable visible button loci; inscriptions
begin at row 16. Compression only reduces the native observer's pixel workload.
Every packet is exactly 64×64 with palette indices 0–15, as required by
V6AgentService. Each compressed byte uses two hexadecimal nibbles. The codec
rejects an inscription whose compressed payload exceeds the remaining 1,536 bytes.

Cycle 1 and cycle 2 use disjoint dependency structures. Deduplication hashes
normalized causal rules, goals, durations and windows; command names, coordinates
and display origin do not enter the signature. These are constructed native
execution tests, not official ARC game wins.
