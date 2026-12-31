import assert from 'node:assert/strict';
import test from 'node:test';
import { createLearner } from '../../../src/gsa/knowledge/atlas/learner.mjs';
import { compileAtlas } from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import { account } from '../../../src/gsa/knowledge/atlas/consult.mjs';
import { directAccount } from '../../../src/gsa/knowledge/atlas/direct.mjs';
import { frontier } from '../../../src/gsa/knowledge/atlas/opportunities.mjs';
import { execute } from '../../../scripts/knowledge/atlas/openings.mjs';

const book = compileAtlas();

function solitary(actor = [3, 3], target = [6, 3]) {
  const side = 3,
    frame = Array.from({ length: 64 }, () => Array(64).fill(8));
  for (let x = 2; x <= 7; x++)
    for (let y = 2; y <= 4; y++)
      for (let dx = 0; dx < side; dx++)
        for (let dy = 0; dy < side; dy++) frame[y * side + dy][x * side + dx] = 1;
  const at = (x, y, rows) =>
    rows.forEach((r, j) => r.forEach((v, i) => (frame[y * side + j][x * side + i] = v)));
  at(...actor, [
    [1, 0, 1],
    [6, 6, 6],
    [1, 6, 1]
  ]);
  if (target)
    at(...target, [
      [9, 9, 9],
      [9, 1, 9],
      [9, 9, 9]
    ]);
  return { frame, menu: [1, 2, 3, 4], remaining: 10 };
}

function concealed(withSignal = true) {
  const side = 3,
    frame = Array.from({ length: 64 }, () => Array(64).fill(8));
  for (let x = 2; x <= 7; x++)
    for (let y = 2; y <= 4; y++)
      for (let dx = 0; dx < side; dx++)
        for (let dy = 0; dy < side; dy++) frame[y * side + dy][x * side + dx] = 1;
  const at = (x, y, rows) =>
    rows.forEach((r, j) => r.forEach((v, i) => (frame[y * side + j][x * side + i] = v)));
  at(3, 3, [
    [1, 0, 1],
    [6, 6, 6],
    [1, 6, 1]
  ]);
  at(6, 3, [
    [9, 7, 9],
    [0, 4, 0],
    [9, 0, 9]
  ]);
  if (withSignal)
    at(5, 4, [
      [1, 7, 1],
      [7, 0, 7],
      [1, 7, 1]
    ]);
  at(5, 2, [
    [2, 2, 2],
    [2, 4, 2],
    [2, 2, 2]
  ]);
  at(3, 2, [
    [2, 2, 2],
    [2, 4, 2],
    [2, 2, 2]
  ]);
  return { frame, menu: [1, 2, 3, 4], remaining: 10 };
}

test('two different boundaries ground a pitch even when there is no repeated square', () => {
  for (const map of [(x) => x, (x) => (7 * x + 3) % 16, (x) => 15 - x]) {
    const x = solitary();
    x.frame = x.frame.map((row) => row.map(map));
    const a = createLearner().consider(x);
    assert.equal(a.command.d, 4);
    assert.equal(a.proof.world.surface.method, 'cavity-and-participant');
    assert.equal(a.proof.world.grid, 'hypothesis');
    assert.equal(createLearner({ withdraw: ['world.shapes.hollow'] }).consider(x), undefined);
    assert.equal(createLearner({ noRebinding: true }).consider(x), undefined);
  }
});
test('an independent masking pattern is mandatory to reconstruct the occluded border', () => {
  const x = concealed();
  const model = createLearner(),
    o = model.consider(x);
  assert.equal(o.proof.world.surface.coveredSite, true);
  assert(o.proof.calculations.some((c) => c.used.includes('reasoning.abduction.occluded')));
  assert.equal(createLearner({ withdraw: ['reasoning.abduction.occluded'] }).consider(x), undefined);
  assert.equal(createLearner().consider(concealed(false)), undefined);
  const corrupt = concealed();
  corrupt.frame[9][18] = 1;
  assert.equal(createLearner().consider(corrupt), undefined);
});
test('only a pending condition with an unassigned consequence and a relevant physical gap becomes a priority', () => {
  const open = [
    { i: 2, sites: [7], receivers: [9] },
    { i: 3, sites: [5], receivers: [] }
  ];
  const get = (kind, withdraw = []) => frontier(open, { kind }, account(book, { withdraw }));
  assert.deepEqual(get('combined'), { missing: [3], subject: open[1] });
  assert.equal(get('connected'), undefined);
  assert.equal(get('combined', ['reasoning.evidence.certificate']), undefined);
  assert.equal(get('combined', ['mobilization.attention.coverage']), undefined);
  open[1].receivers = [8];
  assert.equal(get('conditional'), undefined);
});
test('the direct comparator and the atlas independently count enclosed regions and axial connectivity', () => {
  // Every subset of a 3x3 lattice, including the ring and every puncture.
  for (let mask = 0; mask < 512; mask++) {
    const points = [],
      field = Array.from({ length: 3 }, () => [0, 0, 0]);
    for (let i = 0; i < 9; i++)
      if (mask & (1 << i)) {
        const p = [i % 3, Math.floor(i / 3)];
        points.push(p);
        field[p[1]][p[0]] = 1;
      }
    const direct = directAccount({ limit: 32 }),
      a = account(book);
    for (const [term, args] of [
      ['appearance.holes', { 'appearance.stroke': points }],
      ['appearance.centres', { 'appearance.ring': points }],
      [
        'access.connected',
        {
          'access.field': field,
          'access.origin': [0, 0],
          'access.destination': [2, 2],
          'access.materials': [1]
        }
      ]
    ]) {
      assert.deepEqual(a.ask(term, args).value, direct.ask(term, args).value);
    }
  }
});
test('the examiner refuses all other identities and caller-supplied policy methods', async () => {
  await assert.rejects(execute('unlisted'), /Not an open/);
  await assert.rejects(
    execute(
      'SS04',
      {},
      {
        factory: () => {
          throw Error('Not callable');
        }
      }
    ),
    assert.AssertionError
  );
});
