// Diagnostic only. Fork a solved prefix at the first shared activation.
// Deliberately add one extra command. No controller receives a solution.

import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { HDL3Game } from '../../../../src/games/hdl3/engine.mjs';
import { LEVELS } from '../../../../src/games/hdl3/levels.mjs';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { m as prior, policy, obs } from '../rs11f/verify.mjs';
import { startHandles, nextHandles, recordHandle } from '../../../../src/sic/handle-study.ts';
import { prepareTurn, turnGuard, turnReturn } from '../../../../src/sic/contour-change.ts';
const { frames, records } = JSON.parse(
  gunzipSync(readFileSync(new URL('./HDL3.observations.gz', import.meta.url))),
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
const b = { ...at(i), state: 'NOT_FINISHED', frame_hash: before },
  a = { ...b, observation_ref: 'detour/' + after, frame_hash: after };

import { createObservedActorComposition } from '../../../../src/sic/observed-actor-composition.ts';
import { sicReversibleProbe } from '../../../../src/logos-engine/v6-native-types.ts';
const family = createObservedActorComposition();
family.restore({ epoch: b.level_epoch, handleChecked: true, handles: state });
const plan = await family.propose(b, frames[i], [], 68);
assert.equal(plan.actions[0].action_ref, records[i].actionRef);
assert.notEqual(extra.input, plan.actions[0].action_ref);
assert.equal(family.state().handles.latest, b.observation_ref);
const entry = structuredClone(family.state());
const experiment = { ...plan, steps: [{ handle: extra }], actions: [{ action_ref: extra.input, data: {} }] };
const verdict = family.after(experiment, 0, b, a, frames[i], g.render(), [], true, {
  reset: true,
  budget: 68,
});
assert.equal(verdict.returnReview.chosen, 'undo');
const without = family.after(experiment, 0, b, a, frames[i], g.render(), [], false, {
  reset: true,
  budget: 68,
}).returnReview;
assert.equal(without.chosen, 'route');
const scarce = family.after(experiment, 0, b, a, frames[i], g.render(), [], true, {
  reset: true,
  budget: 8,
}).returnReview;
assert.equal(scarce.chosen, null);
const different = family.after(
  experiment,
  0,
  b,
  { ...a, level_epoch: b.level_epoch + 1 },
  frames[i],
  g.render(),
  [],
  true,
  { reset: true, budget: 68 },
);
assert.equal(different.returnReview, undefined);
const withoutRule = {};
for (const id of ['P27', 'C17', 'C24']) {
  globalThis.skip = id;
  const check = family.after(experiment, 0, b, a, frames[i], g.render(), [], true, {
    reset: true,
    budget: 68,
  });
  withoutRule[id] = check.returnReview?.chosen ?? null;
  delete globalThis.skip;
  assert.notEqual(withoutRule[id], 'undo');
}
family.record(b, a, { action_ref: extra.input }, frames[i], g.render(), experiment, 0);
if (verdict.returnReview.chosen === 'undo') g.step(7);
const restored = { ...b, observation_ref: 'restore/' + (await frame(g)), frame_hash: await frame(g) };
const recovery = family.stateAfterActionUndo(entry, { cause: sicReversibleProbe, observed: a, restored });
assert.equal(recovery.handles.latest, restored.observation_ref);
assert.deepEqual(recovery.handles.pose, entry.handles.pose);
assert.deepEqual(recovery.handles.fitLaw, entry.handles.fitLaw);
assert.equal(recovery.handles.contours.turns[0].source, a.observation_ref);
assert.equal(
  family.stateAfterActionUndo(entry, {
    cause: sicReversibleProbe,
    observed: a,
    restored: { ...restored, frame_hash: after },
  }),
  undefined,
);
assert.equal(
  family.stateAfterActionUndo(entry, {
    cause: sicReversibleProbe,
    observed: a,
    restored: { ...restored, level_epoch: 1 },
  }),
  undefined,
);
globalThis.skip = 'P07';
withoutRule.P07 = !!family.stateAfterActionUndo(entry, { cause: sicReversibleProbe, observed: a, restored });
delete globalThis.skip;
assert.equal(withoutRule.P07, false);
family.restore(recovery);
const next = await family.propose(restored, g.render(), [], 67);
assert.equal(next.actions[0].action_ref, plan.actions[0].action_ref);
console.log(
  JSON.stringify(
    {
      withoutRule,
      afterStep: i - start,
      expected: plan.actions[0].action_ref,
      inserted: extra.input,
      before,
      after,
      restored: restored.frame_hash,
      decision: verdict.returnReview.chosen,
      costs: verdict.returnReview.options.map((o) => [o.method, o.cost]),
      whenUnavailable: without.chosen,
      whenOverBudget: scarce.chosen,
      refused: ['wrong board', 'wrong epoch'],
      retained: recovery.handles.contours.turns,
      resume: next.actions[0].action_ref,
    },
    null,
    2,
  ),
);
