import test from 'node:test';
import assert from 'node:assert/strict';
import { readTransport } from '../src/gsa/observed-transport.ts';
import { pushStep } from '../src/gsa/push-step.ts';
import { nativeTransport, searchObserved, closedRoot } from '../src/sic/native-transport.ts';
import { World, observeGraph } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';

const refs = [1, 2, 3, 4].map((n) => 'ACTION' + n);
const inputs = refs.map((action_ref) => ({ action_ref, data: {} }));
const observe = (level, k, credit = false) => ({
  observation_ref: 'observation-' + level + '-' + k,
  level_epoch: level,
  available_action_refs: refs,
  levels_completed: level - 1 + Number(credit),
  frame_hash: 'frame-' + level + '-' + k,
  state: 'NOT_FINISHED',
});
function picture(width, height, origin, n, colors, goal) {
  const [bg, ground, frame, shadow, socket, edge, core, body, pupil] = colors;
  return ({ boxes, player }, twins = false) => {
    const rows = Array.from({ length: 64 }, () => Array(64).fill(bg));
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const cell = x + y * width;
        const paint = (color, low = 0, high = n) => {
          for (let i = low; i < high; i++)
            for (let j = low; j < high; j++) rows[origin[1] + y * n + j][origin[0] + x * n + i] = color;
        };
        if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
          paint(shadow);
          paint(frame, 0, n - 1);
          continue;
        }
        paint(cell === goal ? socket : ground);
        if (cell === goal) paint(bg, 1, n - 1);
        if (boxes.includes(cell)) {
          paint(edge, 0, n - 1);
          paint(core, 1, n - 2);
        }
        if (player === cell || (twins && cell === width + 1)) {
          paint(body, 1, n - 1);
          paint(pupil, 1, 2);
        }
      }
    return rows;
  };
}

test('The native family follows the observed roles across translated, recoloured and resized layouts, checking every return', async () => {
  const outcomes = [];
  const family = nativeTransport({ settings: { nodes: 512, mem: 64 }, observe: (r) => outcomes.push(r.end) });
  let level = 0;
  for (const [frame, start, expected] of [
    [picture(8, 5, [5, 8], 6, [0, 2, 10, 9, 4, 13, 11, 7, 8], 17), { player: 22, boxes: [21] }, 3],
    [picture(5, 7, [13, 4], 8, [2, 0, 3, 8, 13, 9, 5, 14, 1], 7), { player: 27, boxes: [22] }, 1],
  ]) {
    level++;
    let o = observe(level, 0),
      state = start;
    const model = readTransport(frame(state));
    const offer = await family.propose(o, frame(state), inputs, 600);
    assert.equal(offer.status, 'proposed');
    assert.match(offer.strategy, /^transport\//);
    assert.equal(offer.actions[0].action_ref, 'ACTION' + expected);
    assert.ok(offer.steps[0].push);
    assert.equal(family.before(offer, 0, { frame_rows: frame(state, true) }).admitted, false);
    const rejected = family.after(offer, 0, o, o, frame(state), frame(state));
    assert.equal(rejected.matched, false);
    assert.equal(rejected.seal_prefix, true);
    for (const [i, action] of offer.actions.entries()) {
      const old = frame(state);
      assert.ok(family.before(offer, i, { frame_rows: old }).admitted);
      const next = model.step(state, Number(action.action_ref.at(-1)));
      const done = model.solved(next);
      const after = observe(level, i + 1, done);
      const ret = family.after(offer, i, o, after, old, frame(next));
      assert.equal(ret.matched, true);
      const [fact] = family.record(o, after, null, old, frame(next), offer, i).events;
      assert.equal(fact.source, o.observation_ref);
      assert.equal(fact.returned, after.observation_ref);
      assert.ok(fact.matched && fact.push);
      assert.equal(fact.credit, done);
      if (!done) {
        const resumed = await family.propose(after, frame(next), inputs, 500);
        assert.deepEqual(resumed.route, offer.route.slice(i + 1));
        assert.equal(outcomes.length, level);
      }
      state = next;
      o = after;
    }
    assert.equal(o.levels_completed, level);
  }
  assert.deepEqual(outcomes, ['solved', 'solved']);
});

test('An operator on a non-grid transfer network can receive different command numbers', async () => {
  for (const [directions, cmd] of [
    [[17, -17], 1],
    [[-17, 17], 2],
  ]) {
    const floor = new Set([14, 31, 48, 65, 82]);
    const scene = {
      floor,
      goals: [82],
      directions,
      step: pushStep(floor, directions),
      solved: (s) => s.boxes[0] === 82,
    };
    const start = { player: 14, boxes: [48] };
    const r = await searchObserved(scene, start, 3, { settings: { mem: 64, nodes: 256 } });
    assert.deepEqual(r.moves, [cmd, cmd, cmd]);
    assert.equal(scene.solved(r.moves.reduce(scene.step, start)), true);
    const world = new World(observeGraph(scene, start));
    assert.equal(closedRoot(world, 1), undefined);
    assert.equal(closedRoot(world, 80), undefined);
    const noTime = await searchObserved(scene, start, 1, { settings: { mem: 64, nodes: 1 } });
    assert.equal(noTime, undefined);
  }
  const stuck = new World(readGrid(['########', '#$ @  .#', '########']), false);
  assert.equal(closedRoot(stuck, 50)?.deadlock, 'closed-component');
});
