import assert from 'node:assert/strict';
import test from 'node:test';
import { readCollection, readGrid, encodeRoute, decodeRoute } from '../src/gsa/transport/collection.ts';
import { World, replay, observeGraph } from '../src/gsa/transport/world.ts';
import { readOptions, resolveOptions, engineShares } from '../src/gsa/transport/options.ts';
import { board } from '../src/games/pico/board.ts';
import { boards } from '../src/games/pico/levels.ts';

test('Collections retain floor separators only between rows of the same problem', () => {
  assert.deepEqual(readCollection(';one\r\n##\r\n-_\r\n# #\r\n____\r\n\r\n;two\n##'), [
    ['##', '-_', '# #'],
    ['##'],
  ]);
  assert.throws(() => new World(readGrid(['#@ #$.#'])), /detached/);
  const b = new World(readGrid(['#@ $.#*#']));
  assert.equal(b.goals.length, 1);
  assert.equal(b.start.boxes.length, 1);
});

test('Each real push and each inverse have a replayable counterpart', () => {
  for (const text of boards) {
    const b = board(text);
    const world = new World(observeGraph(b, b.start));
    const start = world.start;
    for (const { state, action } of world.steps(start)) {
      const commands = [];
      assert.deepEqual(world.follow(start, [action], commands), state);
      const end = commands.reduce(b.step, b.start);
      assert.equal(world.labels[state.player], end.player);
      assert.deepEqual(
        state.boxes.map((p) => world.labels[p]),
        end.boxes,
      );
      const revert = [...world.steps(state, true)].find((e) => world.key(e.state) === world.key(start));
      assert.ok(revert);
    }
    const p = readGrid(text.split('\n'));
    assert.equal(new World(p).cells.length, world.cells.length);
  }
});

test('Port numbering and graph geometry can change without using a grid', () => {
  const problem = {
    edges: [
      [-1, 1],
      [0, 2],
      [1, 3],
      [2, 4],
      [3, -1],
    ],
    opposite: [1, 0],
    start: { player: 0, boxes: [2] },
    goals: [4],
  };
  const w = new World(problem);
  assert.deepEqual(replay(problem, [2, 2, 2]).solved, true);
  assert.equal(replay(problem, [2, 2, 2, 1]), undefined);
  assert.throws(() => new World({ ...problem, opposite: [0, 1] }));
  assert.equal(w.next(2, 1), 3);
  assert.throws(() => encodeRoute(problem, [2, 2, 2]));
  const grid = readGrid(['#######', '#@ $ .#', '#######']);
  assert.equal(encodeRoute(grid, [4, 4, 4]), 'rRR');
  assert.deepEqual(decodeRoute(grid, 'rRR'), [4, 4, 4]);
  assert.equal(decodeRoute(grid, 'Rrr'), undefined);
});

test('Explicit options override bundles. Historical names and gated shares remain reproducible', () => {
  const { values, rest } = readOptions([
    '-strategy=festx',
    '-hf-unweighted=false',
    '-cross-synergy=false',
    '-corral-shared',
    '-retarget-slice=1s50ms',
    '-mem',
    '128',
    'abc',
  ]);
  const c = resolveOptions(values);
  assert.equal(c.strategy, 'hub-pull');
  assert.equal(c['hf-best-fest'], true);
  assert.equal(c['hf-unweighted'], false);
  assert.equal(c['retain-fwd-mail'], false);
  assert.equal(c['corral-shared'], true);
  assert.equal(c['retarget-slice'], 1050);
  assert.deepEqual(rest, ['abc']);
  const gates = { dive: true, factor: true };
  assert.deepEqual([...engineShares(c, gates)], [['hub-pull', 1]]);
  const lanes = engineShares(resolveOptions({ 'dive-share': 'pull' }), gates);
  assert.equal(lanes.get('pull'), 5);
  assert.equal(lanes.has('reverse'), false);
  assert.ok(lanes.has('factor'));
  assert.throws(() => readOptions(['-nonsense']));
  assert.throws(() => resolveOptions({ nodes: 3.2 }));
});
