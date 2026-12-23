import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Lines, slots } from '../src/gsa/insertion-model.mjs';
import { compose } from '../src/gsa/composition.mjs';
const board = (rows, refs = [6, 7], done = 0) => ({
  rows,
  left: 50,
  o: { available_action_refs: refs.map((i) => 'ACTION' + i), levels_completed: done, observation_ref: 'o' },
});
const range = (n) => Array.from({ length: n }, (_, i) => i);
function paired(w, h, p, color, free) {
  const image = range((h + 2) * p).map(() => range((2 * w + 4) * p).map(() => color[0]));
  for (const [i, x0] of [p, (w + 3) * p].entries())
    for (const y of range(h * p - 1))
      for (const x of range(w * p - 1)) {
        const col = Math.floor(x / p),
          occupied = y >= (h - 1) * p && (i ? col >= w - free : col < free);
        image[y + p][x + x0] =
          x % p === p - 1 ? color[1] : y % p === p - 1 ? color[2] : occupied ? color[3] : color[0];
      }
  return image;
}
test('An anonymous pair of mirrored examples determines the length, not the palette or the field size', () => {
  for (const n of [2, 3, 4]) {
    const p = 4,
      w = n + 4,
      rows = paired(w, n + 2, p, [9, 1, 6, 3], n);
    const agent = new Lines();
    agent.boundary();
    assert.equal(slots(rows).length, 2);
    const vote = agent.propose(board(rows));
    assert.equal(vote.trace.length, n + 1);
    assert.equal(vote.action.data.x, p + n * p + 1);
    assert.equal(vote.verify(board(rows), false), false);
    assert.equal(agent.propose(board(rows)), undefined);
  }
});
test('Refuse to infer a game from empty parallel fields or a missing instruction', async () => {
  const rows = paired(7, 6, 4, [3, 7, 2, 1], 0);
  const model = new Lines();
  model.boundary();
  assert.equal(model.propose(board(rows)), undefined);
  const stub = { boundary() {}, decide: () => ({ strategy: 'unmodified' }), feedback: () => 'change' };
  const agent = compose(stub);
  agent.boundary();
  assert.equal((await agent.decide(board(rows, [1, 2]))).strategy, 'unmodified');
  await assert.rejects(agent.decide(board(rows)), /feedback/);
  assert.equal(await agent.feedback(board(rows)), 'change');
  await assert.rejects(agent.feedback(board(rows)), /prior/);
});
import { plan } from '../src/gsa/skill-planning.mjs';
import { refuge } from '../src/gsa/refuge-model.mjs';
import { captureSearch } from '../src/gsa/capture-model.mjs';

test('Count paid actions, reopen a cheaper path, and distinguish budget and work limits', () => {
  const graph = {
    a: [
      ['c', 4],
      ['b', 1],
    ],
    b: [['c', 1]],
    c: [['end', 1]],
    end: [],
  };
  const settings = {
    id: (s) => s,
    goal: (s) => s === 'end',
    expand: (s) => graph[s].map(([state, cost]) => ({ state, cost })),
    left: 5,
  };
  assert.equal(plan('a', settings).cost, 3);
  assert.equal(plan('a', { ...settings, left: 2 }).status, 'budget');
  assert.equal(plan('a', { ...settings, limit: 1 }).status, 'work-limit');
  assert.equal(plan('a', { ...settings, expand: () => [] }).status, 'exhausted');
});
test('A landing can consume an intermediate and combine transport with conversion', () => {
  const cell = (i) => JSON.stringify([i, 0]);
  const s = { cells: new Set(range(6).map(cell)) };
  const h = {
    rank: 'r',
    dirs: [
      [1, 0],
      [-1, 0],
    ],
    paired: new Map([[cell(2), cell(5)]]),
    paint: { k: cell(5), ink: 8 },
    goal: 8,
  };
  const start = {
    bodies: new Map([
      [cell(0), [1, 'r']],
      [cell(1), [2, 'r']],
    ]),
    focus: null,
  };
  const a = captureSearch(s, h, start, new Set(), 2);
  assert.equal(a.cost, 2);
  assert.equal(a.path[0].end, cell(5));
  assert.equal(a.path[0].state.bodies.get(cell(5))[0], 8);
  assert.equal(start.bodies.size, 2);
  assert.equal(captureSearch(s, h, start, new Set(), 1).status, 'budget');
  assert.equal(captureSearch(s, h, { ...start, focus: cell(0) }, new Set([cell(2)]), 1).cost, 1);
  assert.equal(captureSearch(s, h, { ...start, focus: cell(0) }, new Set(), 1).path, undefined);
});
test('Anticipate a dead end even when it looks safer on the first step', () => {
  const s = { actor: [0, 0], open: new Set(['-1,0', '1,0', '2,0', '3,0']), others: [[1, 2]] };
  assert.equal(refuge(s, 1).routes[0].i, 3);
  assert.equal(refuge(s, 3).routes[0].i, 4);
});
import { layerProgram } from '../src/gsa/layer-model.mjs';
import { phaseRoute } from '../src/gsa/phase-model.mjs';
test('Independently phased markings can determine a missing image jointly', () => {
  const card = (a, b) => [range(6).map((x) => (x === a ? 11 : 0)), range(6).map((x) => (x === b ? 7 : 0))];
  const prefix = range(5).map((j) => card(j % 4, j % 3));
  const options = [card(1, 1), card(0, 2), card(1, 2)];
  assert.equal(layerProgram([...prefix, null], 5, options, 0).choice, 2);
  assert.equal(layerProgram([...prefix, null], 5, [...options, options[2]], 0), undefined);
});
test('Preimages are compared at real control cost, including changing the active layer', () => {
  const commands = (i) => [
    { delta: [1, 1], name: 'together' },
    { delta: [0, 0], select: 1 - i, name: 'change' },
    { delta: i === 0 ? [1, 0] : [0, 1], name: 'shift' },
  ];
  const result = phaseRoute(
    [5, 7],
    [
      [0, 3],
      [1, 2],
    ],
    0,
    commands,
    4,
  );
  assert.equal(result.cost, 3);
  assert.deepEqual(result.path.at(-1).state.q, [1, 2]);
  assert.equal(phaseRoute([5, 7], [[1, 2]], 0, commands, 2).status, 'budget');
});

import { pullback } from '../src/gsa/orbit-model.mjs';
import { mapRoute } from '../src/gsa/passage-model.mjs';
import { exactStencil } from '../src/gsa/stencil-model.mjs';
test('Preimages allow irrelevant disagreements, refuse ambiguous origins, and compose in the right order', () => {
  const initial = [8, 5, 3, 6, 7];
  const goal = new Map([[2, 8]]);
  const first = {
      id: 'a',
      law: [
        [1, 0, 2, 3, 4],
        [1, 0, 2, 4, 3],
      ],
    },
    second = { id: 'b', law: [[0, 2, 1, 3, 4]] };
  const r = pullback(initial, goal, [second, first], 3);
  assert.deepEqual(
    r.path.map((t) => t.id),
    ['a', 'b'],
  );
  assert.equal(
    pullback(initial, goal, [{ ...second, law: [...second.law, [0, 1, 2, 3, 4]] }, first], 4).path,
    undefined,
  );
  const four = new Map([
    [0, 5],
    [1, 8],
    [2, 3],
    [4, 7],
  ]);
  assert.equal(pullback(initial, four, [{ ...first, law: [first.law[0]] }], 1).cost, 1);
});
test('The forecast is contradicted by an extra painted spot or an edit outside the workspace', () => {
  const p = { world: [0, 0, 4, 4], compound: { palette: [8], expected_colored_pixels: [[2, 2, 8]] } };
  const a = range(5).map(() => range(5).map(() => 2)),
    b = structuredClone(a);
  b[2][2] = 8;
  assert.equal(exactStencil(p, a, b), true);
  b[2][3] = 8;
  assert.equal(exactStencil(p, a, b), false);
  b[2][3] = 2;
  b[4][3] = 0;
  assert.equal(exactStencil(p, a, b), false);
});
test('Leave the direct route to investigate a marker only when the known graph cannot cover the goal', () => {
  const rows = range(12).map(() => range(12).map(() => 0));
  const s = {
    actor: { bbox: [2, 2, 2, 2] },
    pitch: 2,
    goal: { point: [2, 6] },
    floor: { '2,4': [2, 4], '2,6': [2, 6] },
    pairs: [],
  };
  const choose = (scene, tested = new Set()) => mapRoute(scene, rows, new Set(), tested, ['4,2'], 5);
  assert.equal(choose(s).cost, 2);
  const unresolved = { ...s, unpaired: [{ point: [4, 4] }] };
  assert.equal(choose(unresolved).probe, true);
  assert.equal(choose(unresolved).path[0].d, 4);
  assert.equal(choose(unresolved, new Set(['|4,2'])), undefined);
});

import { surface } from '../scripts/hid/public-variant.mjs';
test('Presentation changes are bijections, and do not mutate the packet or the ticket', () => {
  const packet = { frame: [range(16)], availableActionIds: [1, 2, 3, 4, 5, 6] };
  const rename = surface('rename'),
    mirror = surface('reflect');
  assert.deepEqual(mirror.observe(mirror.observe(packet)), packet);
  assert.equal(new Set(rename.observe(packet).frame.flat()).size, 16);
  assert.notDeepEqual(rename.observe(packet), packet);
  assert.equal(packet.frame[0][0], 0);
  for (const command of [
    { actionId: 4 },
    { actionId: 3 },
    { actionId: 6, data: { x: 4, y: 0 } },
    { actionId: 1 },
  ]) {
    const original = structuredClone(command);
    assert.deepEqual(mirror.physical(mirror.physical(command, 16), 16), command);
    assert.deepEqual(command, original);
  }
  assert.equal(mirror.physical({ actionId: 3 }, 16).actionId, 4);
  assert.equal(mirror.physical({ actionId: 6, data: { x: 4, y: 0 } }, 16).data.x, 11);
  const joint = surface('joint');
  const projected = joint.observe(packet);
  assert.deepEqual(projected.availableActionIds, mirror.observe(packet).availableActionIds);
  assert.deepEqual(
    projected.frame,
    mirror.observe(packet).frame.map((row) => row.map((v) => (5 * v + 9) % 16)),
  );
  assert.equal(new Set(projected.frame.flat()).size, 16);
  assert.notEqual(joint.seedDomain, mirror.seedDomain);
  assert.throws(() => surface('undefined'));
});

import { hollow } from '../src/gsa/capture-model.mjs';
import { physicalDirection } from '../src/gsa/passage-model.mjs';
test('An occluded top margin is admissible on either side but not in an interior slot', () => {
  const rows = paired(7, 6, 4, [9, 1, 6, 3], 3);
  rows[4][4] = 0;
  for (const f of [rows, rows.map((r) => [...r].reverse())]) {
    const a = new Lines();
    a.boundary();
    assert.equal(slots(f).length, 2);
    assert.equal(a.propose(board(f)).trace.length, 4);
  }
  rows[4][4] = 9;
  rows[4][8] = 0;
  assert.ok(slots(rows).length < 2);
});
test('A hollow role needs the support colour and a visible rim in either orientation', () => {
  const cut = [
      [2, 5, 5, 5],
      [5, 2, 7, 5],
      [5, 7, 7, 5],
      [5, 5, 5, 5],
    ],
    mask = [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ];
  for (const a of [cut, cut.map((r) => [...r].reverse())]) {
    assert.equal(hollow(a, mask, new Set([2])), true);
    assert.equal(hollow(a, mask, new Set([7])), false);
    assert.equal(hollow(a, mask, new Set([5])), false);
  }
});
test('The predicted and dispatched directions agree in a reflected reference frame', () => {
  for (const i of [1, 2, 3, 4]) {
    assert.equal(physicalDirection(i, false), i);
    assert.equal(physicalDirection(physicalDirection(i, true), true), i);
    assert.equal(physicalDirection(i, true), [0, 1, 2, 4, 3][i]);
  }
});

// Forward enumeration is an independent, deliberately small referee. It
// never runs in a pilot. Targets leave arbitrary subsets of cells unspecified.
test('Backward paths agree with forward execution on all partial binary goals of four slots', () => {
  const operators = [
    { id: 0, law: [[1, 2, 3, 0]] },
    { id: 1, law: [[1, 0, 2, 3]] },
  ];
  const step = ([a, b, c, d], move) => (move === 0 ? [b, c, d, a] : [b, a, c, d]);
  const digits = (v, base) => Array.from({ length: 4 }, (_, i) => Math.floor(v / base ** i) % base);
  const limit = 5;
  let count = 0,
    solved = 0,
    longest = 0;
  for (let mask = 0; mask < 16; mask++) {
    const initial = digits(mask, 2);
    let layer = [initial];
    const futures = [layer];
    for (let i = 1; i <= limit; i++) {
      layer = layer.flatMap((s) => [step(s, 0), step(s, 1)]);
      futures.push(layer);
    }
    for (let spec = 1; spec < 81; spec++) {
      const requirements = digits(spec, 3);
      const meets = (v) => requirements.every((r, i) => r === 0 || v[i] === r - 1);
      const target = new Map(requirements.flatMap((r, i) => (r ? [[i, r - 1]] : [])));
      const first = futures.findIndex((rows) => rows.some(meets));
      const result = pullback(initial, target, operators, limit);
      count++;
      if (first < 0) {
        assert.equal(result.path, undefined);
        continue;
      }
      solved++;
      longest = Math.max(longest, first);
      assert.equal(result.cost, first);
      assert.equal(result.path.length, first);
      assert.ok(meets(result.path.reduce((v, a) => step(v, a.id), initial)));
      if (first > 0) assert.equal(pullback(initial, target, operators, first - 1).path, undefined);
    }
  }
  assert.equal(count, 1280);
  assert.ok(solved > 0 && solved < count && longest >= 3);
});
