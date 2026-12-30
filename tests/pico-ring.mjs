import test from 'node:test';
import assert from 'node:assert/strict';
import { reverseRing } from '../src/gsa/reverse-ring.ts';
import { finish } from '../src/gsa/search-coordinator.ts';
const model = { key: String, solved: (n) => n === 10, apply: (n, a) => (a > 0 ? n + a : undefined) };
const post = (n) => ({ key: String(n), actions: [n], reverse: false });
test('A denied reservation reroots the next inverse phase on a verified prefix', () => {
  const phases = [];
  const ring = reverseRing(
    model,
    (phase) =>
      function* (start, target, limit) {
        phases.push({ start, phase, limit });
        if (phase === 1) return { status: 'solved', expanded: 2, actions: [5, 1] };
        yield { stored: 4, request: 32, expanded: 1, witnesses: [post(3)] };
        return { status: 'budget', expanded: 3 };
      },
  );
  const lease = { bytes: 8, mail: [] };
  const it = ring(0, undefined, 10, lease);
  assert.deepEqual(it.next().value.witnesses, []);
  lease.mail.push(post(4), { ...post(7), actions: [3] }, post(-1), { ...post(3), reverse: true });
  assert.deepEqual(it.next().value, { status: 'solved', expanded: 5, actions: [4, 5, 1] });
  assert.deepEqual(phases, [
    { start: 0, phase: 0, limit: 10 },
    { start: 4, phase: 1, limit: 7 },
  ]);
});
test('The alternate root cannot certify a global failure or a broken solution', () => {
  for (const result of [{ status: 'exhausted' }, { status: 'solved', actions: [2] }]) {
    const ring = reverseRing(
      model,
      () =>
        function* (start) {
          assert.equal(start, 5);
          return { ...result, expanded: 1 };
        },
      { seedFirst: true },
    );
    assert.deepEqual(finish(ring(0, undefined, 12, { bytes: 8, mail: [post(5)] })), {
      status: 'budget',
      expanded: 1,
    });
  }
});
test('A granted request avoids restarts and repeated denials respect the retry ceiling', () => {
  const trial = reverseRing(
    model,
    () =>
      function* () {
        yield { expanded: 1, request: 16, stored: 1, witnesses: [] };
        return { status: 'budget', expanded: 2 };
      },
    { retries: 2 },
  );
  for (const [bytes, expanded] of [
    [16, 2],
    [8, 6],
  ])
    assert.equal(finish(trial(0, undefined, 9, { bytes, mail: [] })).expanded, expanded);
});
