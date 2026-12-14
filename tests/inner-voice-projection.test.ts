import assert from 'node:assert/strict';
import test from 'node:test';
import { trackProjection, reuseProjection } from '../src/sic/inner-voice-projection.ts';
import type { RelayState, RelayStep } from '../src/sic/observed-relay-plan.ts';

const pos = (actor: number, ...loads: number[]): RelayState => ({
  actors: [actor],
  loads,
  supports: [],
  reflectors: [21],
});
const step = (before: RelayState, after: RelayState, to: number, action = 'probe'): RelayStep => ({
  actor: 0,
  action,
  before,
  after,
  projected: [to],
});
const start = pos(33, 55),
  reached = pos(37, 55),
  exchanged = pos(55, 37);
const proof = trackProjection(undefined, start, reached, 'probe', [37], 'a', 'b', [])!;
const swap = trackProjection(proof, reached, exchanged, 'right', [], 'b', 'c', ['actor-effect'])!;
const reverse = step(exchanged, pos(55, 33), 33);

test('the new holder warrants an experiment only along an independently predicted return', () => {
  assert.ok(swap.replacement);
  assert.deepEqual(reuseProjection(swap, reverse, 'c'), ['a', 'b', 'c', 'actor-effect']);
  assert.equal(reuseProjection(proof, reverse, 'c'), undefined);
  assert.equal(reuseProjection(swap, reverse, 'stale'), undefined);
  assert.equal(reuseProjection(swap, { ...reverse, action: 'other' }, 'c'), undefined);
  assert.equal(reuseProjection(swap, { ...reverse, after: exchanged }, 'c'), undefined);
  assert.equal(reuseProjection(swap, { ...reverse, projected: [33, 42] }, 'c'), undefined);
  assert.equal(reuseProjection(swap, { ...reverse, projected: [42] }, 'c'), undefined);
  assert.equal(reuseProjection({ ...swap, after: '' }, reverse, 'c'), undefined);
  assert.equal(reuseProjection({ ...swap, before: 'misbound' }, reverse, 'c'), undefined);
  assert.equal(
    reuseProjection({ ...swap, replacement: { ...swap.replacement, proofs: [] } }, reverse, 'c'),
    undefined,
  );
});
test('a substitution requires a bilateral swap with a witnessed effect', () => {
  assert.equal(trackProjection(proof, reached, exchanged, 'right', [], 'b', 'c', []), undefined);
  assert.equal(
    trackProjection(proof, reached, pos(45, 37), 'right', [], 'b', 'c', ['actor-effect']),
    undefined,
  );
  assert.equal(
    trackProjection(proof, reached, pos(45, 55), 'right', [], 'b', 'c', ['actor-effect']),
    undefined,
  );
  assert.equal(trackProjection(undefined, start, reached, 'probe', [37, 88], 'a', 'b', []), undefined);
  assert.equal(trackProjection(undefined, start, reached, 'probe', [37], 'a', 'a', []), undefined);
  assert.equal(trackProjection(undefined, start, pos(37, 56), 'probe', [37], 'a', 'b', []), undefined);
});
test('the roles can reverse on another layout and command without importing its outcome', () => {
  const x = pos(500, 701),
    y = pos(500, 242),
    z = pos(242, 500);
  const there = trackProjection(undefined, x, y, 'pulse', [242], 'u', 'v', [])!;
  const now = trackProjection(there, y, z, 'north', [], 'v', 'w', ['local-effect'])!;
  const other = step(z, pos(701, 500), 701, 'pulse');
  assert.deepEqual(now.rule.goal, proof.rule.goal);
  assert.deepEqual(
    now.rule.needs.map((t) => t.pattern),
    proof.rule.needs.map((t) => t.pattern),
  );
  assert.deepEqual(reuseProjection(now, other, 'w'), ['u', 'v', 'w', 'local-effect']);
  assert.equal(reuseProjection(swap, other, 'w'), undefined);
});
