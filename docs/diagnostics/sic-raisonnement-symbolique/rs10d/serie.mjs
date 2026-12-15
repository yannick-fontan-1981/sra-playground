import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import {
  measureNativeObservation,
  publicFrameHash,
} from '../../../../src/logos-engine/v6-native-observer.ts';
import { createConditionalExperiment } from '../../../../src/sic/conditional-experiment.ts';
import { sicReversibleProbe } from '../../../../src/logos-engine/v6-native-types.ts';
const rows = JSON.parse(gunzipSync(readFileSync(new URL('../rs10a/RSRV.json.gz', import.meta.url))));
const [prepare, acquired, arrived] = rows.filter((t) => t.before.level === 5);
async function state({ before: t }, order = t.order) {
  return measureNativeObservation(
    {
      frame_rows: t.frame,
      frame_hash: await publicFrameHash(t.frame),
      level: t.level,
      levels_completed: t.level - 1,
      state: 'NOT_FINISHED',
      available_action_refs: ['ACTION6'],
      palette: [],
    },
    order,
    'preparation',
  );
}
const root = await state(prepare),
  before = await state(acquired),
  after = await state(arrived),
  restored = await state(acquired, 14);
const proposal = await createConditionalExperiment().propose(root, prepare.before.frame, [], 50, {
  supportsUndo: true,
});
assert.deepEqual(proposal.actions[1].data, acquired.ticket.data);
assert.deepEqual(acquired.after.frame, arrived.before.frame);
export function cases() {
  const verdicts = [];
  for (const change of ['intact', 'earlier', 'command', 'forecast', 'episode', 'scene']) {
    const f = createConditionalExperiment(),
      t = structuredClone(proposal);
    const p = t.legs[1].ranking.chosen.projection;
    const rows = change === 'scene' ? prepare.before.frame : acquired.before.frame;
    if (change === 'earlier') p.source = root.observation_ref;
    if (change === 'command') p.action = 'ACTION6:0,0';
    if (change === 'forecast') p.readings = p.readings.slice().reverse();
    if (change === 'episode') t.binding.level_epoch++;
    const reply = f.after(t, 1, before, after, rows, acquired.after.frame, acquired.after.frames, true);
    f.record(before, after, t.actions[1], rows, acquired.after.frame, t, 1, acquired.after.frames);
    const result = f.stateAfterActionUndo(
      { memory: null },
      { cause: sicReversibleProbe, observed: after, restored },
    );
    const checked = reply.undoReview.recovery;
    const active = change === 'intact';
    assert.equal(checked.transferable, active);
    assert.equal(reply.undoReview.decision, 'continue');
    assert.equal(!!result.memory?.belief, active);
    if (active) {
      assert.deepEqual(result.memory.belief.proof, [before.observation_ref, after.observation_ref]);
      assert.deepEqual(checked.sources, result.memory.belief.proof);
      assert.equal(reply.undoReview.costs.keepCost, 2);
    }
    verdicts.push({ change, checked, price: reply.undoReview.costs });
  }
  return verdicts;
}
