import test from 'node:test';
import assert from 'node:assert/strict';
import {
  compareSearchAccess,
  searchCoverage,
  updateSearchEvidence,
} from '../src/sic/inner-voice-information.ts';

const source = (index: number) => 'session:epoch:1:revision:' + index + ':frame:abc';
const observation = {
  worlds: 4,
  available: 4,
  preparation: 1,
  outcomes: 2,
  evidence: { excluded: source(1), confirmed: source(2) },
  access: source(3),
  now: source(4),
};

test('coverage protects every deadline even when the cheaper total is insufficient', () => {
  const four = compareSearchAccess(observation)!;
  assert.deepEqual(four.coverage, {
    worlds: 4,
    preparation: 1,
    outcomes: 2,
    direct: 10,
    bound: 13,
    earliestFull: 4,
    firstDeficit: null,
    dominates: true,
  });
  const six = searchCoverage(6, 1, 2)!;
  assert.equal(six.firstDeficit, 5);
  assert.ok(six.direct < six.bound);
  assert.equal(six.dominates, false);
  assert.equal(searchCoverage(6, 2, 2)?.dominates, true);
  assert.equal(searchCoverage(5, 1, 3)?.dominates, false);
  assert.equal(searchCoverage(4, 0, 2)?.dominates, false);
});

test('coverage requires comparability and distinct supporting observations from the same history', () => {
  for (const changed of [
    { access: undefined },
    { evidence: { confirmed: source(2) } },
    { evidence: { excluded: source(1) } },
    { available: 3 },
    { access: source(1) },
    { access: source(5) },
    { access: source(4).replace('abc', 'bcd') },
    { access: 'unknown' },
    { access: source(2).replace('session', 'elsewhere') },
    { access: source(1).replace('epoch:1', 'epoch:2') },
  ])
    assert.equal(compareSearchAccess({ ...observation, ...changed }), undefined);
  for (const invalid of [1, -1, 0, Infinity, NaN, Number.MAX_SAFE_INTEGER, 2.5])
    assert.equal(searchCoverage(invalid, 1, 2), null);
  assert.equal(searchCoverage(4, -1, 2), null);
  assert.equal(searchCoverage(4, 1, 1), null);
});

test('a conflicting direct response reopens the question until both roles have support again', () => {
  let state = updateSearchEvidence(observation.evidence, 'unresolved', source(3));
  assert.deepEqual(state, {});
  state = updateSearchEvidence(state, 'excluded', source(4));
  assert.equal(compareSearchAccess({ ...observation, evidence: state }), undefined);
  state = updateSearchEvidence(state, 'confirmed', source(5));
  assert.ok(compareSearchAccess({ ...observation, evidence: state, now: source(6) })?.coverage.dominates);
  assert.deepEqual(observation.evidence, { excluded: source(1), confirmed: source(2) });
});

test('full rank enumeration agrees with capacity jumps across prices and response counts', () => {
  for (let n = 2; n <= 128; n++)
    for (let outcomes = 2; outcomes <= 5; outcomes++)
      for (let price = 0; price <= 6; price++) {
        const ranks = Array.from({ length: n }, (_, i) => {
          let size = i + 1,
            cost = price + 1;
          while (size > 1) {
            size = Math.ceil(size / outcomes);
            cost++;
          }
          return cost;
        });
        const result = searchCoverage(n, price, outcomes)!;
        assert.equal(
          result.bound,
          ranks.reduce((a, b) => a + b, 0),
        );
        assert.equal(result.earliestFull, ranks.at(-1));
        assert.equal(
          result.dominates,
          ranks.every((rank, i) => rank >= i + 1) && ranks.some((rank, i) => rank > i + 1),
        );
      }
});
