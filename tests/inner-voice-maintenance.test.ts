import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assessMaintenance,
  chooseContinuation,
  verifyRelease,
  type ReleaseReading,
  type Continuation,
} from '../src/sic/inner-voice-maintenance.ts';
const source: ReleaseReading = {
  at: 'return',
  condition: 'access',
  resource: 'carrier',
  replacement: 'seat',
  dependency: 'link',
  takeover: 'support',
  observed: true,
  alternatives: [
    { id: 'transfer', compatible: true, preserves: true, enables: true },
    { id: 'idle', compatible: false, preserves: null, enables: false },
  ],
};
const routes: Continuation<string>[] = [
  { operation: 'keep', cost: 4, plan: 'keep' },
  { operation: 'release', cost: 4, plan: 'transfer' },
];
test('an observed takeover and a viable reassignment can break a tie', () => {
  const a = assessMaintenance(source);
  assert.equal(a.decision, 'release');
  assert.equal(chooseContinuation(routes)?.plan, 'keep');
  assert.equal(chooseContinuation(routes, a)?.plan, 'transfer');
  assert.equal(chooseContinuation([{ ...routes[0]!, cost: 2 }, routes[1]!], a)?.plan, 'keep');
});
test('remove each relevant observation independently while preserving a separately viable route', () => {
  for (const cut of [{ source: 'link' }, { source: 'support' }, { source: 'return' }, { judgment: false }]) {
    const a = assessMaintenance(source, cut);
    assert.equal(a.decision, 'unresolved');
    assert.equal(chooseContinuation(routes, a)?.plan, 'keep');
    assert.equal(chooseContinuation(routes.slice(1), a)?.plan, 'transfer');
  }
  assert.deepEqual(assessMaintenance(source, { source: 'foreign' }), assessMaintenance(source));
});
test('a competing model can make the same apparent transfer unsafe', () => {
  const a = assessMaintenance({
    ...source,
    alternatives: source.alternatives.map((x) => ({ ...x, compatible: true })),
  });
  assert.deepEqual(a.possible, ['transfer', 'idle']);
  assert.equal(a.decision, 'keep');
  assert.equal(chooseContinuation(routes.slice(1), a), undefined);
});
test('unknown evidence, failed observation and an empty model set never establish expiry', () => {
  for (const patch of [
    { observed: null },
    { observed: false },
    { alternatives: [] },
    { takeover: 'link' },
    { alternatives: [{ ...source.alternatives[0]!, preserves: null }] },
  ]) {
    assert.equal(assessMaintenance({ ...source, ...patch }).decision, 'unresolved');
  }
});
test('confirmation and contradiction attach to the predicted effect and keep the original source', () => {
  const a = assessMaintenance(source);
  assert.equal(verifyRelease(a, 'later', true, true).result, 'confirmed');
  assert.equal(verifyRelease(a, 'later', true, null).result, 'unknown');
  assert.equal(verifyRelease(a, 'later', false, true).result, 'contradicted');
  assert.equal(verifyRelease(a, 'later', false, true).reopen, true);
  assert.equal(a.dependency, 'link');
  assert.throws(() => verifyRelease(a, a.at, true, true));
});
test('reject alias votes and unpriced commands', () => {
  assert.throws(() =>
    assessMaintenance({ ...source, alternatives: [...source.alternatives, ...source.alternatives] }),
  );
  assert.throws(() => chooseContinuation([{ ...routes[0]!, cost: 0 }]));
});
