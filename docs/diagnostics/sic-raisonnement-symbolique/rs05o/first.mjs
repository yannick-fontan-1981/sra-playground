import './native.mjs';
const { createObservedActorComposition } = await import('../../../../src/sic/observed-actor-composition.ts');
import {
  measureNativeObservation,
  publicFrameHash,
} from '../../../../src/logos-engine/v6-native-observer.ts';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const dir = process.argv[2],
  steps = JSON.parse(readFileSync(dir + '/SS13.json'));
const family = createObservedActorComposition();
let frame;
for (const [i, t] of steps.entries()) {
  if (t.first) frame = structuredClone(t.first);
  const prior = structuredClone(frame);
  for (const [x, y, p, q] of t.diff) {
    assert.equal(frame[y][x], p);
    frame[y][x] = q;
  }
  const obs = { observation_ref: t.ref, levels_completed: t.l - 1 };
  if (i === 0 || i === 150) {
    const o = await measureNativeObservation(
      {
        frame_rows: prior,
        frame_hash: await publicFrameHash(prior),
        level: t.l,
        levels_completed: t.l - 1,
        state: 'NOT_FINISHED',
        available_action_refs: [1, 2, 3, 4, 5, 6].map((i) => 'ACTION' + i),
      },
      i + 1,
      'probe',
    );
    const x = await family.propose(o, prior, {}, 240);
    console.log(
      i + 1,
      x?.actions?.[0],
      x?.steps?.[0]?.common,
      globalThis.reuse.log.episodes.map((t) => t.search),
    );
    if (i === 150) break;
  }
  globalThis.reuse.record(
    obs,
    { observation_ref: steps[i + 1].ref, levels_completed: obs.levels_completed + Number(t.credit) },
    { action_ref: 'ACTION' + t.action.id },
    prior,
    frame,
  );
}
