import assert from 'node:assert/strict';
import { room } from '../rs05f/rooms.mjs';
import { createConditionalExperiment } from '../../../../src/sic/conditional-experiment.ts';
import { sicReversibleProbe } from '../../../../src/logos-engine/v6-native-types.ts';
import { restoreCircuit } from '../../../../src/sic/pressure-return.ts';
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

export async function perturb() {
  const lab = room('RLAI', 2, 3, 0);
  const start = lab.observe(),
    before = await measure(start, 1);
  const family = createConditionalExperiment(),
    entry = family.state();
  const plan = await family.propose(before, start.frame, [], 50, { supportsUndo: true });
  const command = plan.actions[0];
  const reply = lab.click(command.data),
    observed = await measure(reply, 2);
  const result = family.after(plan, 0, before, observed, start.frame, reply.frame, reply.frames, true);
  assert.equal(result.undoReview.decision, 'undo');
  family.record(before, observed, command, start.frame, reply.frame, plan, 0, reply.frames);
  const returned = lab.undo(),
    restored = await measure(returned, 3);
  const old = family.state();
  const use = (modify = {}) =>
    family.stateAfterActionUndo(entry, {
      cause: sicReversibleProbe,
      observed,
      restored: { ...restored, ...modify },
    })?.memory?.belief?.models;
  const good = use(),
    recycled = use({ observation_ref: before.observation_ref }),
    missing = use({ available_action_refs: [] }),
    substituted = use({ frame_hash: 'another' });
  const only = structuredClone(old);
  only.memory.belief.proof = [observed.observation_ref];
  family.restore(only);
  const noSource = use();
  family.restore(old);
  const source = {
    epoch: 1,
    gate: [2, 2, 3, 3],
    plates: [
      [4, 3, 5, 4],
      [6, 2, 7, 3],
    ],
    closed: [2],
    checks: [
      { held: [0], active: [0], gate: 'closed', ref: 'a' },
      { held: [0, 1], active: [0, 1], gate: 'open', ref: 'b' },
      { held: [1], active: [1], gate: 'closed', ref: 'c' },
    ],
  };
  const target = { ...source, checks: source.checks.slice(0, 2) };
  const readings = (s, at = 'd') => restoreCircuit(s, target, s.checks.at(-1).ref, at)?.returnRefs;
  const unknown = {
    ...source,
    checks: [...source.checks, { held: [], active: [], gate: 'unresolved', ref: '?' }],
  };
  return {
    click: command.data,
    model: good,
    stale: { recycled: !!recycled, missing: !!missing, substituted: !!substituted, noSource: !!noSource },
    pressure: readings(source),
    invalid: { recycled: !!readings(source, 'a'), unresolved: !!readings(unknown) },
  };
}
