import assert from 'node:assert/strict';
import { room } from '../rs05f/rooms.mjs';
import { createConditionalExperiment } from '../../../../src/sic/conditional-experiment.ts';
import { sicReversibleProbe } from '../../../../src/logos-engine/v6-native-types.ts';
import {
  measureNativeObservation,
  publicFrameHash,
} from '../../../../src/logos-engine/v6-native-observer.ts';

async function measure(o, revision) {
  return measureNativeObservation(
    {
      frame_rows: o.frame,
      frame_hash: await publicFrameHash(o.frame),
      level: o.level,
      levels_completed: o.levelsCompleted,
      state: o.state,
      available_action_refs: ['ACTION6'],
      palette: o.palette,
    },
    revision,
    'detour',
  );
}

export async function beforeUndo() {
  const lab = room('RLAI', 2, 3, 0);
  const start = lab.observe(),
    before = await measure(start, 1);
  const family = createConditionalExperiment(),
    entry = family.state();
  const plan = await family.propose(before, start.frame, [], 50, { supportsUndo: true });
  const command = plan.actions[0];
  const reply = lab.click(command.data),
    observed = await measure(reply, 2);

  const returned = lab.undo(),
    restored = await measure(returned, 3);
  const rows = [];
  for (const change of ['intact', 'missing', 'earlier', 'otherClick', 'otherResponse']) {
    const p = structuredClone(plan);
    const choice = p.legs[0].ranking.chosen;
    if (change === 'missing') delete choice.projection;
    if (change === 'earlier') choice.projection.source = 'previous';
    if (change === 'otherClick') choice.projection.action = 'other';
    if (change === 'otherResponse') choice.projection.readings = choice.projection.readings.slice().reverse();
    const f = createConditionalExperiment();
    const result = f.after(p, 0, before, observed, start.frame, reply.frame, reply.frames, true);
    f.record(before, observed, command, start.frame, reply.frame, p, 0, reply.frames);
    const replay = f.stateAfterActionUndo(entry, { cause: sicReversibleProbe, observed, restored });
    rows.push({ change, decision: result.undoReview.decision, reusable: !!replay.memory?.belief });
  }
  return rows;
}
