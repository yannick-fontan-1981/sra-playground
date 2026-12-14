import test from 'node:test';
import assert from 'node:assert/strict';
import { attachPrediction, sealPrediction } from '../src/sic/inner-voice-experiment.ts';
import {
  symmetryCandidates,
  complementarity,
  reciprocity,
  usefulness,
  type Intervention,
  type Trial,
} from '../src/sic/inner-voice-relations.ts';
const inputs = { A: 'a', B: 'b', together: 'ab', 'B-then-A': 'b,a', forward: 'start', reverse: 'end' };
function trial(intervention: Intervention, success: boolean, phase = 'day'): Trial {
  const command = inputs[intervention];
  const stamp = {
    session: 'session',
    episodeNonce: 'episode',
    revision: 1,
    observationRef: 'before',
    frameDigest: 'pixels',
  };
  const probe = sealPrediction({
    stamp,
    command,
    hypothesis: intervention,
    available: [command],
    binding: 'roles',
    guard: 'enabled',
    expected: 'open',
    hypothesisSince: 0,
    sealedAt: 1,
    deadline: 4,
  })!;
  const ticket = { stamp, order: 2, id: phase + command, index: 0, command, planDigest: 'prefix' };
  const bound = attachPrediction(probe, ticket)!;
  return {
    bound,
    intervention,
    comparability: {
      scope: 'restored',
      phase,
      criterion: 'access',
      window: 'settled',
      inputs,
      positive: 'open',
      negative: 'shut',
    },
    reading: {
      ticket,
      execution: 'executed',
      actualCommand: command,
      actualIndex: 0,
      measuredAt: 4,
      guard: true,
      binding: 'verified',
      readable: true,
      outcome: success ? 'open' : 'shut',
    },
  };
}
test('T12 and T13: one fit does not establish functional symmetry or authorize a repair', () => {
  const s = symmetryCandidates([{ from: -1, to: 1 }])!;
  assert.equal(s.ambiguous, true);
  assert.equal(s.distinctAnchors, 1);
  assert.equal(s.descriptionParameters, 1);
  const roles = symmetryCandidates(
    [
      { from: -1, to: 1 },
      { from: -2, to: 2 },
    ],
    'receiver versus input',
  )!;
  assert.equal(roles.viable.length, 1);
  assert.equal(roles.repairAuthorized, false);
  assert.equal(roles.roleDifference, 'receiver versus input');
});
test('T14: joint contribution requires three qualified separate interventions at matched starts', () => {
  const a = trial('A', false),
    b = trial('B', false),
    both = trial('together', true);
  const r = complementarity([a, b, both]);
  assert.equal(r.status, 'joint-contribution');
  assert.equal(r.roots?.length, 3);
  for (const broken of [
    { ...b, comparability: undefined },
    { ...b, reading: { ...b.reading, guard: false } },
    { ...b, reading: { ...b.reading, measuredAt: 3 } },
    trial('B', false, 'night'),
    { ...b, reading: { ...b.reading, actualCommand: 'a' } },
    { ...b, reading: { ...b.reading, outcome: 'missing' } },
  ]) {
    assert.equal(complementarity([a, broken, both]).status, 'suspended');
  }
  assert.equal(complementarity([a, a, both]).status, 'suspended');
});
test('T15: sufficiency is local and does not require B', () => {
  const r = complementarity([trial('A', true), trial('together', true)]);
  assert.equal(r.status, 'A-sufficient');
  assert.equal(r.scope, 'restored');
});
test('T16: inability of simultaneous activation leaves order versus timing open', () => {
  const pair = trial('together', false),
    seq = trial('B-then-A', true);
  assert.equal(complementarity([pair, seq]).status, 'simultaneous-refuted-order-or-timing-open');
  assert.equal(
    complementarity([pair, { ...seq, reading: { ...seq.reading, binding: 'ambiguous' } }]).status,
    'suspended',
  );
});
test('T17: successful forecast alone gives no usable option or terminal credit', () => {
  const r = usefulness('confirmed', false, [{ goal: 'access', before: [], after: ['blink'], verified: [] }]);
  assert.equal(r.conformity, 'confirmed');
  assert.deepEqual(r.byGoal[0]!.gained, []);
  assert.equal(r.credit, false);
});
test('T18 and T19: give a verified suffix its local value and keep loss under another goal', () => {
  const r = usefulness('confirmed', false, [
    { goal: 'access', before: [], after: ['path'], verified: ['path'] },
    { goal: 'reserve', before: ['refill'], after: [], verified: ['refill'] },
  ]);
  assert.deepEqual(r.byGoal[0]!.gained, ['path']);
  assert.deepEqual(r.byGoal[1]!.lost, ['refill']);
  assert.equal(r.credit, false);
});
test('T20 and T21: reverse intervention can fail in one phase without refuting the forward effect', () => {
  const r = reciprocity(trial('forward', true), trial('reverse', false));
  assert.equal(r.status, 'reverse-contradicted');
  assert.equal(r.forwardSupported, true);
  assert.equal(r.phase, 'day');
  const s = reciprocity(trial('forward', true, 'night'), trial('reverse', true, 'night'));
  assert.equal(s.status, 'conditional-candidate');
  assert.equal(s.phase, 'night');
  assert.equal(reciprocity(trial('forward', true), trial('reverse', false, 'night')).status, 'unresolved');
});
test('T22: common cause and a missing reverse intervention do not support reciprocity', () => {
  assert.equal(reciprocity(trial('forward', true)).status, 'unresolved');
  const reverse = trial('reverse', true);
  assert.equal(
    reciprocity(trial('forward', true), { ...reverse, reading: { ...reverse.reading, readable: false } })
      .status,
    'unresolved',
  );
});
