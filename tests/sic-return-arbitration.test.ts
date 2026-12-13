import test from 'node:test';
import assert from 'node:assert/strict';
import {
  arbitrateReturn,
  retainedLessons,
  type ReturnMethod,
  type Lesson,
} from '../src/sic/inner-voice-return.ts';
import { restoreCircuit } from '../src/sic/pressure-return.ts';
import type { PressureCircuit } from '../src/sic/pressure-group-transfer.ts';
import { ResolutionHistory } from '../src/sic/resolution-summary.ts';
import { sicReversibleProbe } from '../src/logos-engine/v6-native-types.ts';

const route = (method: ReturnMethod, steps: number, available = true) => ({
  method,
  steps,
  available,
  evidence: ['a', 'b'],
});
test('prefer the least expensive proven restoration including selection, control and rebuilding', () => {
  const base = [route('route', 23), route('reset', 46)];
  assert.equal(arbitrateReturn(base, 22).chosen, null);
  assert.equal(arbitrateReturn([...base, route('undo', 0, false)], 50).chosen, 'route');
  assert.equal(arbitrateReturn([...base, route('undo', 0)], 50).chosen, 'undo');
  assert.equal(arbitrateReturn([route('undo', 0), route('inverse', 1)], 1).chosen, 'inverse');
  assert.equal(arbitrateReturn([...base, route('reset', 4)], 6).chosen, 'reset');
  assert.equal(
    arbitrateReturn([{ ...route('inverse', 1), evidence: [] }, route('reset', 1)], 2).chosen,
    'reset',
  );
  assert.equal(arbitrateReturn([route('continue', 1), route('inverse', 1)], 10).chosen, 'continue');
});
test('only confirmed relations survive a return with a rebound subject', () => {
  const law: Lesson = { kind: 'relation', scope: 'door', verdict: 'confirmed', refs: ['a', 'b'] };
  const facts: Lesson[] = [
    law,
    { ...law, kind: 'position' },
    { ...law, kind: 'plan' },
    { ...law, kind: 'hypothesis' },
    { ...law, scope: 'different' },
    { ...law, verdict: 'unknown' },
    { ...law, verdict: 'contradicted' },
    { ...law, refs: ['a', 'a'] },
  ];
  assert.deepEqual(retainedLessons(facts, 'door', true), [law]);
  assert.deepEqual(retainedLessons(facts, 'door', false), []);
});
test('contradictory or ambiguous returns and stale subjects cannot verify a circuit', () => {
  const source = {
    epoch: 3,
    gate: [1, 1, 2, 2],
    plates: [
      [2, 3, 4, 5],
      [6, 7, 8, 9],
    ],
    closed: [1],
    checks: [
      { held: [0], active: [0], gate: 'closed', ref: 'a' },
      { held: [0, 1], active: [0, 1], gate: 'open', ref: 'b' },
      { held: [1], active: [1], gate: 'closed', ref: 'c' },
    ],
  } as unknown as PressureCircuit;
  const restored = { ...source, checks: source.checks.slice(0, 2) };
  const rebind = (s: PressureCircuit, t = restored) => restoreCircuit(s, t, 'c', 'd');
  assert.deepEqual(rebind(source)?.returnRefs, ['a', 'b', 'c', 'd']);
  assert.equal(rebind(source, { ...restored, epoch: 4 }), undefined);
  assert.equal(rebind(source, { ...restored, gate: [6, 7, 8, 9] }), undefined);
  assert.equal(restoreCircuit(source, restored, 'a', 'z'), undefined);
  for (const gate of ['open', 'unresolved'] as const)
    assert.equal(
      rebind({ ...source, checks: [...restored.checks, { ...source.checks[2]!, gate }] }),
      undefined,
    );
});
test('recovery explanation binds command prices only to the acquired ticket', () => {
  const h = new ResolutionHistory();
  h.observe({ sessionId: 'run', level: 2, sequence: 11, command: 1, completed: false }, [[1]]);
  const restored = { level: 2, frame: [[1]], state: 'NOT_FINISHED' };
  const review = arbitrateReturn([route('route', 17), route('undo', 0), route('reset', 30)], 50);
  const result = h.recordRecovery('run', 2, 11, 'undo', sicReversibleProbe, undefined, [[2]], restored, [
    { kind: 'actual_outcome', action: 11, returnReview: review },
  ]);
  assert.equal(result?.returnReview?.chosen, 'undo');
  assert.ok(result?.returnClause && result.returnExpected);
  assert.equal(result.resultFacts?.targetMatched, true);
  assert.match(result!.rationale!, /17|seventeen/);
  const later = h.recordRecovery('run', 2, 12, 'undo', sicReversibleProbe, undefined, [[2]], restored, [
    { kind: 'actual_outcome', action: 11, returnReview: review },
  ]);
  assert.ok(!later?.returnReview);
  assert.equal(later?.resultFacts?.targetMatched, null);
});
