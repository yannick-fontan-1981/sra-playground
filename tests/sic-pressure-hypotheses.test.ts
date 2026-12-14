import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupFor, pressureTest, revisePressure, agreedOpen } from '../src/sic/pressure-hypotheses.ts';
import type { RelayState, RelayStep } from '../src/sic/observed-relay-plan.ts';
const pose = (...sites: number[]): RelayState => ({
  actors: [1],
  loads: sites,
  supports: [],
  reflectors: [],
});
const step = (before: RelayState, after: RelayState): RelayStep => ({
  before,
  after,
  action: 'move',
  projected: [],
  actor: 0,
});
test('isolated observations distinguish threshold, partial conjunction and all controls', () => {
  const sites = [5, 8, 12];
  const sequence = [pose(5), pose(5, 8), pose(8), pose(8, 12), pose(5, 8, 12), pose(5, 12), pose(12), pose()];
  for (const expected of ['atLeast/2', 'all/5/12', 'all/5/8/12', 'all/8', 'atLeast/1']) {
    const answer = (s: RelayState) =>
      expected === 'atLeast/2'
        ? s.loads.length >= 2
        : expected === 'atLeast/1'
          ? s.loads.length >= 1
          : expected
              .split('/')
              .slice(1)
              .every((n) => s.loads.includes(+n));
    let g = groupFor(sites, sequence[0]!, answer(sequence[0]!), 'v0')!;
    for (let i = 0; i < sequence.length - 1; i++) {
      const move = step(sequence[i]!, sequence[i + 1]!);
      const t = pressureTest(g, 91, 'v' + i, move)!;
      assert.equal(revisePressure(g, t, 'stale', 'v' + (i + 1), move.after, true), undefined);
      assert.equal(revisePressure(g, t, 'v' + i, 'v' + (i + 1), move.after, undefined), undefined);
      const revised = revisePressure(g, t, 'v' + i, 'v' + (i + 1), move.after, answer(move.after))!;
      assert.ok(revised.live.length <= g.live.length);
      g = revised;
    }
    assert.deepEqual(
      g.live.map((r) => r.id),
      [expected],
    );
    for (const s of sequence) assert.equal(agreedOpen(g, s), answer(s));
  }
});
test('contradiction removes the last alternative without a guessed substitute', () => {
  const s = pose(5, 8),
    g = groupFor([5, 8], s, true, 'o')!;
  assert.equal(groupFor([5, 5], s, true, 'o'), undefined);
  assert.equal(groupFor([1, 2, 3, 4, 5, 6], s, true, 'o'), undefined);
  assert.equal(pressureTest(g, 42, 'o', step(s, pose())), undefined);
  assert.equal(pressureTest(g, 42, 'o', step(s, pose(42, 5))), undefined);
  const t = pressureTest(g, 42, 'o', step(s, pose(8)))!;
  const pair = revisePressure(g, t, 'o', 'o1', pose(8), false)!;
  assert.equal(pair.live.length, 2);
  const back = pressureTest(pair, 42, 'o1', step(pose(8), s))!;
  const contradiction = revisePressure(pair, back, 'o1', 'o2', s, false)!;
  assert.deepEqual(contradiction.live, []);
  assert.ok(!agreedOpen(contradiction, s));
  assert.deepEqual(pair.proofs, ['o', 'o1']);
});
