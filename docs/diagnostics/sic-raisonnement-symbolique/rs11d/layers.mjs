// Inspect what the current reader actually recognizes when a single layer varies.
// The fixture editor is outside the solver. No action or hidden data is given to GSR.
import assert from 'node:assert/strict';
import Game from '../../../../src/games/hdl2/campaign.mjs';
import levels from '../../../../src/games/hdl2/levels.mjs';
import { policy, publicFrameHash } from '../rs11b/verify.mjs';
const { readHandleScene } = await import('../../../../src/sic/handle-observations.ts');
const { tile } = await import('../../../../src/sic/handle-layers.ts');
const data = [];
for (const [name, edit] of [
  ['base', () => {}],
  [
    'move-switch',
    (r) => {
      r.plates.at(-1).y--;
    },
  ],
  [
    'move-actor',
    (r) => {
      r.actors.at(-1).y--;
    },
  ],
  [
    'visible-target',
    (r) => {
      r.targets[0].y = 6;
    },
  ],
  [
    'no-grip',
    (r) => {
      r.crates[1].handles = r.crates[1].handles.filter((t) => t.side !== 'N');
    },
  ],
]) {
  const level = structuredClone(levels[5]);
  edit(level);
  const rows = new Game([level]).render(),
    ref = await publicFrameHash(rows);
  const s = readHandleScene(rows, ref, policy);
  const grid = s?.grid ?? data[0].grid;
  const tiles = [257, 450].map((at) =>
    tile(rows, grid, at)
      .map((x) => x.toString(16))
      .join('')
      .match(/.{5}/g),
  );
  data.push({
    name,
    ref,
    grid,
    tiles,
    actors: s?.actors.map((x) => x.at) ?? null,
    targets: s?.goals.map((x) => x.at) ?? null,
  });
}
const [base, switchMoved, actorMoved, targetMoved, noGrip] = data;
assert.deepEqual(base.actors, [257, 323]);
assert.deepEqual(base.targets, [201, 579]);
assert.deepEqual(switchMoved.actors, [...base.actors, 450]);
assert.deepEqual(switchMoved.targets, base.targets);
assert.deepEqual(actorMoved.actors, [...base.actors, 386]);
assert.deepEqual(targetMoved.targets, [201, 385, 579]);
assert.deepEqual(targetMoved.actors, base.actors);
assert.deepEqual(noGrip.actors, base.actors);
assert.equal(base.tiles[1].join('').split('c').length - 1, 10);
console.log(JSON.stringify(data, null, 2));
