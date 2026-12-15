import { LEVELS } from '../../../../src/games/hdl3/levels.mjs';
import { HDL3Game } from '../../../../src/games/hdl3/engine.mjs';
import { memory, policy } from './verify.mjs';
const prior = memory.HDL3;
const obs = (observation_ref, level_epoch) => ({
  observation_ref,
  level_epoch,
  available_action_refs: Array.from({ length: 7 }, (_, j) => 'ACTION' + (j + 1)),
});
import { startHandles, nextHandles } from '../../../../src/sic/handle-study.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';

import { readContours } from '../../../../src/sic/contour-geometry.ts';
import assert from 'node:assert/strict';
// No changes to the actual level. These four renderings diagnose input parsing only.
const results = [];
for (const extraRecess of [true, false])
  for (const otherActor of [true, false]) {
    const room = structuredClone(LEVELS[2]);
    if (!extraRecess) room.crates[1].ports.pop();
    if (!otherActor) room.actors.pop();
    const f = new HDL3Game([room]).render();
    const b = obs('variant/' + (await publicFrameHash(f)), 3);
    const m = startHandles(f, b, policy, structuredClone(prior));
    const raw = readContours(f);
    const step = m && nextHandles(m, f, b, 80, policy)?.[0];
    results.push({
      extraRecess,
      otherActor,
      identified: raw?.actors.length ?? 0,
      loads: raw?.loads.map((t) => t.edges.length) ?? [],
      plan: step?.input ?? null,
    });
    assert.equal(!!raw, !extraRecess);
  }
assert.equal(results[0].plan, null);
console.log(JSON.stringify(results, null, 2));
