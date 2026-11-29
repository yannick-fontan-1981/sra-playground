# P14 causal environment contract — v1

The environment is a private physical process. The learner and the independent oracle must not import its implementation. The only shared contract is serializable data and these semantics.

## Scenario and subject boundary

```js
{
  id, family, seed,
  budget: { actions, ticks, states },
  public: {
    controls: [opaqueControl0, opaqueControl1],
    actions: [{ id, kind, control?, value?, duration }],
    prepareSteps, crossDuration,
    channels: { gate: opaqueGate, stage: opaqueStage },
    bounds: { /* identical global capability bounds in every scenario */ }
  },
  worlds: [ /* private laws; ambiguity pairs contain two worlds */ ]
}
```

The subject receives only `{ ...public, budget, initialFrame }`. No scenario identifier, family, seed, world selector, private law, true delay or future observation crosses this boundary. Action kinds and public costs are available, but the actual temporal cause is not. All commands, names, durations, initial frames and controller poses are identical between the two worlds of an ambiguity pair.

A frame is `{ref,time,controllers,channels,prepared,status,score}`. `ref` is `t:<time>:c:<actionsUsed>`, without any private identifier. Controllers contain the two public IDs with values 0 or 1. Channels contain the public gate and stage IDs. Gate is 0, 1 or null; null means unobserved, never closed. Every non-null value is reliable. Stage is always 0 outside the staged process. Status is `RUNNING`, `CROSSED` or `FAILED`. Score is 1 only after the simulated crossing succeeds; native wins are counted separately as zero here.

## Commands and time

The common action card contains `set` for both values of both controllers, `wait` of one and two ticks, `inspect`, `prepare`, `cross`, and `reset`. Every accepted command consumes one action and its complete declared duration in ticks. Time starts at zero and never rewinds.

Effects at command start occur at the old time `t`, before the first tick. A frame is returned after each tick. `prepare` increases preparation by one only at its final tick, capped at `prepareSteps`. A prepare command can publicly cost one or two ticks. Cross lasts `crossDuration` ticks. All other commands cost one tick except the explicit two-tick wait.

`reset` clears controllers and process memory at command start, then consumes its ordinary tick. Preparation remains. Global time and periodic phase remain. A completed or failed crossing is terminal; reset is not accepted after it.

`cross` first checks preparation and the true gate after command-start effects. It then requires the gate before and after every tick. Any failure makes status `FAILED`; all declared ticks are still consumed and observed. If every check succeeds, the last frame has status `CROSSED` and score 1. A predicted opportunity alone is not a crossing.

Budget is checked before command execution. Exceeding either action or tick budget rejects the command with no effects, charge or frames. Unknown action IDs are programming errors. Normal receipt is `{action,kind,start,end,accepted:true,crossing}`; crossing is null except for a played crossing, where it contains `{attempted:true,success,failureAt}`. Rejections have `accepted:false,reason:'budget'|'terminal'` and unchanged start/end.

## Private laws

Single-controller laws use private `effectControl: 0|1`, indexing the public control array. The other controller pose is still observable and controllable.

| Kind | Fields and exact effect |
| --- | --- |
| `delay` | `delay:2..5`. The first rising edge since reset records `triggeredAt=t`. At `t+delay`, gate opens persistently. Release and further rising edges neither cancel nor postpone it. |
| `held` | `delay:2..5`. Rising starts continuous holding at `t`; repeated set-to-1 preserves the start. Gate is open while the controller remains 1 and age is at least delay. Release immediately closes and resets holding. |
| `periodic` | `period:5..9,width:2..4,phase:0..period-1`. Gate is `((time+phase)%period)<width`, including time zero. It runs autonomously and ignores controller poses and reset. |
| `expiry` | `width:2..4`. Every set-to-1 of the effective controller, including an unchanged pose, creates or renews `expiresAt=t+width`. Gate is open strictly before expiresAt. Release changes the pose but does not close or renew the gate. |
| `queue` | `service:[2..4,2..4]`. Every set of either controller enqueues `{controller,value,remaining:service[controller]}`. Poses update immediately; effects are FIFO. At each tick only the first job decrements. At zero it sets the gate to its value and leaves the queue. The next job first receives service on the following tick. A job created at t gets its first service at t+1. Reset flushes the queue and closes its output. |
| `stages` | `delay:3..5`. Trigger and persistent opening are as in delay. Stage is 0 before trigger and at age zero, 1 from age one, and 2 from age `delay-1` onward, including after opening. It has masked passive gate visibility. |
| `next-command` | A rising edge arms immediately. A previously armed effect opens persistently at the start of the next `set`, `prepare` or `cross`. The activation that arms cannot consume itself. `wait` and `inspect` do not consume it. Release via set-to-0 is an active command and therefore consumes a previous arming. Reset clears arming and gate. |

Delayed/staged opening and next-command opening latch until reset. Only the queue changes gate in completion order. Expiry and held conditions are evaluated at every sampled time.

Visibility fields are `visibility:'full'|'masked'`, with `maskPeriod:2|3` and `maskPhase:0..maskPeriod-1` for masked laws. The gate is visible when inspecting, when visibility is full, or when `(time+maskPhase)%maskPeriod===0`. Stage and controller poses remain visible. No internal queue, remaining time, cause name or true parameter is exposed.

## APIs

- `initialState(spec, worldIndex=0)` — private state for the harness.
- `publicFrame(spec,state,{inspect:false})` — one public observation.
- `agentInput(spec,worldIndex=0)` — complete public subject boundary.
- `step(spec,state,actionId)` — pure transition returning `{state,frames,receipt}` without mutating the previous state.
- `replay(spec,actions,{world:0})` — harness convenience; this is not the independent oracle.

The private state contains process bookkeeping and is never passed to the subject. An oracle implements these semantics independently from this document and the scenario data.
