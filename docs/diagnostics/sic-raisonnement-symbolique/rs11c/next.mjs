// Observation-only diagnostic. No command is sent and no credit is claimed.
import assert from 'node:assert/strict';
import { m as prior } from './verify.mjs';
import { publicFrameHash, policy, handlePoint, startHandles, nextHandles } from '../rs11b/verify.mjs';
import Game from '../../../../src/games/hdl2/campaign.mjs';
import levels from '../../../../src/games/hdl2/levels.mjs';
const { tile } = await import('../../../../src/sic/handle-layers.ts');
const rows = new Game(levels.slice(4)).render();
const obs = async (frame) => ({
  observation_ref: 'boundary/' + (await publicFrameHash(frame)),
  level_epoch: 5,
  available_action_refs: Array.from({ length: 7 }, (_, j) => 'ACTION' + (j + 1)),
});
const o = await obs(rows),
  m = startHandles(rows, o, policy, prior);
assert.ok(!m.access && !nextHandles(m, rows, o, 80, policy));
const gate = [198, 262, 326],
  controls = [132, 578];
const plate = tile(rows, m.grid, controls[0]),
  door = tile(rows, m.grid, gate[0]);
assert.ok(gate.every((n) => tile(rows, m.grid, n).join() === door.join()));
assert.ok(controls.every((n) => tile(rows, m.grid, n).join() === plate.join()));
const response = [];
for (const buttons of [1, 2])
  for (const width of [1, 3]) {
    const copy = structuredClone(rows);
    function fill(n, ink) {
      const [x, y] = handlePoint(m.grid, n);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) copy[y + dy][x + dx] = ink;
    }
    for (const n of controls.slice(buttons)) fill(n, m.grid.floor);
    for (const n of gate.slice(width)) fill(n, door[12]);
    const b = await obs(copy),
      study = startHandles(copy, b, policy, prior);
    const detected = study?.access;
    response.push({
      buttons,
      width,
      passage: detected?.passage?.sites.length ?? 0,
      conditions: detected?.circuit?.group.sites.length ?? 0,
    });
  }
console.log(
  JSON.stringify(
    {
      source: o.observation_ref,
      actors: m.pose.actors.length,
      contacts: m.marks.length,
      first: null,
      response,
    },
    null,
    2,
  ),
);
