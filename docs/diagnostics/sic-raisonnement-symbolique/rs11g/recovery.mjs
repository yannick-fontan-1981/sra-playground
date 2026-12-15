// Diagnostic only. Fork a solved prefix at the first shared activation.
// Deliberately add one extra command. No controller receives a solution.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { HDL3Game } from '../../../../src/games/hdl3/engine.mjs';
import { LEVELS } from '../../../../src/games/hdl3/levels.mjs';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { compareRecovery, examineRecovery } from '../../../../src/sic/inner-voice-recovery-value.ts';
import { m as prior, policy, obs } from '../rs11f/verify.mjs';
import { startHandles, nextHandles, handleGuard, recordHandle } from '../../../../src/sic/handle-study.ts';
import { prepareTurn, turnGuard, turnReturn } from '../../../../src/sic/contour-change.ts';
const { frames, records } = JSON.parse(
  gunzipSync(readFileSync(new URL('HDL3.observations.gz', import.meta.url))),
);
const start = 29,
  g = new HDL3Game(LEVELS),
  frame = (t) => publicFrameHash(t.render());
// Restore the campaign progress strip without replaying the first level.
g.load(1);
g.completed.add(0);
const at = (i) => obs(records[i].ref, 2);
const state = startHandles(frames[start], at(start), policy, structuredClone(prior));
let i = start;
let trial;
outer: while (i < records.length) {
  for (const s of nextHandles(state, frames[i], at(i), 80 - (i - start), policy)) {
    assert.equal(await frame(g), records[i].ref.split(':frame:').at(-1));
    assert.equal(s.input, records[i].actionRef);
    g.step(s.input);
    recordHandle(state, s, frames[i], g.render(), at(i), at(i + 1), policy);
    assert.ok(!state.suspended);
    i++;
    if (s.orientation?.positions.length > 1) {
      trial = s.orientation;
      break outer;
    }
  }
}
const before = await frame(g),
  witness = state.contours.turns[0];
assert.equal(witness.source, records[i].ref);
const extra = prepareTurn(state, trial.pattern);
assert.ok(turnGuard(state, extra.orientation, g.render()));
g.step(extra.input);
const after = await frame(g);
assert.notEqual(after, before);
const returned = turnReturn(state, extra.orientation, g.render(), 'detour/' + after);
assert.equal(returned.result.count, witness.count);
const ticket = {
  before: witness.source,
  after: returned.result.source,
  priorImage: before,
  returnedImage: after,
  executed: extra.input,
  uses: [
    { claim: 'prior direction', source: witness.source },
    { claim: 'same displacement', source: returned.result.source },
  ],
};
const check = examineRecovery(ticket, g.observe().canUndo);
assert.ok(check.opposite && check.transferable);
assert.ok(!examineRecovery(ticket, false).opposite);
assert.ok(!examineRecovery({ ...ticket, uses: ticket.uses.slice(1) }, true).transferable);
const fork = () => Object.assign(Object.create(Object.getPrototypeOf(g)), structuredClone(g));
const undo = fork(),
  forward = fork(),
  reset = fork();
undo.step(7);
assert.equal(await frame(undo), before);
const path = [];
for (let n = 1; n <= 4; n++) {
  forward.step(extra.input);
  path.push(await frame(forward));
  if (path.at(-1) === before) break;
}
assert.equal(path.length, 3);
assert.equal(path.at(-1), before);
reset.step(0);
assert.equal(await frame(reset), records[start].ref.split(':frame:').at(-1));
assert.notEqual(await frame(reset), before);
const budget = 80 - (i - start) - 1;
const result = compareRecovery(path.length, 0, budget);
assert.ok(result.undo);
const risk = compareRecovery(path.length, 0, budget, { afterLostEvidence: null });
assert.ok(!risk.undo);
// Re-ground the old state on the measured image, retaining the observed law.
// Never use the unexecuted branch of the original plan as an instruction.
const restored = obs('restored/' + (await frame(undo)), 2);
const copy = structuredClone(state);
copy.latest = restored.observation_ref;
const next = nextHandles(copy, undo.render(), restored, budget - 1, policy)?.[0];
assert.ok(handleGuard(copy, next, undo.render(), copy.latest, policy));
assert.equal(next.input, records[i].actionRef);
assert.deepEqual(copy.fitLaw, state.fitLaw);
assert.deepEqual(copy.contours.turns, state.contours.turns);
console.log(
  JSON.stringify(
    {
      afterStep: i - start,
      before,
      extra: after,
      check,
      undo: await frame(undo),
      forward: path,
      reset: await frame(reset),
      budget,
      result,
      risk,
      resume: next.input,
      archived: records[i].actionRef,
      automatic: false,
    },
    null,
    2,
  ),
);
