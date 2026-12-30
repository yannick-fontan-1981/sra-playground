import assert from 'node:assert/strict';
import test from 'node:test';
import { readCollection, readGrid, encodeRoute, decodeRoute } from '../src/gsa/transport/collection.ts';
import { World, replay, observeGraph } from '../src/gsa/transport/world.ts';
import { readOptions, resolveOptions, engineShares } from '../src/gsa/transport/options.ts';
import { assignment, forwardAssignment } from '../src/gsa/transport/distances.ts';
import { sideAccess } from '../src/gsa/transport/geometry.ts';
import { seededRank } from '../src/gsa/transport/frontier.ts';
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

test('Each cached side agrees with a directed target lookup from every free station', () => {
  for (const text of boards.slice(0, 5)) {
    const w = new World(readGrid(text.split('\n')));
    for (const side of [sideAccess(w), sideAccess(w, w.start.boxes, false, w.start.player)]) {
      for (const p of w.cells)
        for (const at of w.cells)
          if (p !== at) assert.equal(side.dead(p, at), side.choices(p, at).length === 0);
    }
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

test('Exact push distances intersect both floods on operator side before reducing to a site', () => {
  const edges = Array.from({ length: 7 }, (_, i) => [i === 6 ? -1 : i + 1, i - 1]);
  const graph = { edges, opposite: [1, 0], start: { player: 0, boxes: [3] }, goals: [2] };
  const w = new World(graph, false);
  // A planner free to choose either starting side can push left.
  assert.equal(assignment(w, w.goals, true, true).nearest[3], 1);
  assert.equal(forwardAssignment(w, w.goals, false).nearest[3], 1);
  // The real operator can only push right.
  assert.equal(forwardAssignment(w, w.goals, true).nearest[3], -1);
  assert.equal(forwardAssignment(w, [5], true).nearest[3], 2);
  const flipped = new World({ ...graph, start: { player: 6, boxes: [3] } }, false);
  assert.equal(forwardAssignment(flipped, w.goals, true).nearest[3], 1);
  // Include side states from the second item and preserve a goal already reached.
  const pair = new World({ ...graph, start: { player: 3, boxes: [1, 4] }, goals: [0, 5] }, false);
  assert.deepEqual([...forwardAssignment(pair, pair.goals, true).nearest], [0, 1, -1, -1, 1, 0, -1]);
});

test('Diagonal switches, durations and 64-bit tie seeds survive the command interface', () => {
  const opts = readOptions([
    '-diag-dead',
    '-seed=0xffff_ffff_ffff_ffff',
    '-retarget-slice',
    '1s4μs',
    'file.xsb',
  ]);
  assert.deepEqual(opts.rest, ['file.xsb']);
  const cfg = resolveOptions(opts.values);
  assert.equal(cfg['diag-dead'], 'true');
  assert.equal(cfg.seed, 18446744073709551615n);
  assert.notDeepEqual(seededRank(cfg.seed, 1), seededRank(0, 1));
  assert.equal(cfg['retarget-slice'], 1000.004);
  for (const [v, expected] of [
    ['all', 'true'],
    ['off', 'false'],
    ['T', 'true'],
    ['0', 'false'],
    ['target', 'target'],
  ])
    assert.equal(readOptions(['-diag-dead=' + v]).values['diag-dead'], expected);
  assert.equal(readOptions(['-diag-dead', 'target']).values['diag-dead'], 'target');
  for (const seed of ['-1', '18446744073709551616', '1.1', '0xff_'])
    assert.throws(() => readOptions(['-seed=' + seed]));
  assert.throws(() => resolveOptions({ seed: -1n }));
});
