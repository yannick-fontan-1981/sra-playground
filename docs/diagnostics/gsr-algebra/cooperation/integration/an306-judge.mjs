import assert from 'node:assert/strict';
import { gsa } from '../../../../../src/sic/gsa-catalog.mjs';
// Independent finite checks of the previously uncovered entry points.
// No attribution of the broad capability to a single projection.
export function checkAlignment(id, source, target, moved) {
  const relation = 'travels';
  const record = {
    id: 'role',
    skill: {
      roles: ['driver', 'rider'],
      kind: 'pair',
      input: 'driver',
      output: 'rider',
      links: [['near', 'driver', 'rider']],
      post: [[relation, 'driver', 'rider']],
    },
  };
  const spec = {
    objects: [target, source],
    links: [['near', source, target]],
    holds: moved ? [[1, relation, source, target]] : [],
  };
  const graph = (k) => (k === 'Vertex' ? [[0], [1]] : [[0, 'step', 1]]);
  const call = gsa.call(id, [record], spec, graph, 128);
  assert.equal(call.kind, 'answer');
  const pairs = call.value('Ports').map((r) => r.slice(-2));
  assert.deepEqual(pairs, [[source, target]]);
  assert.equal(call.value('Local').length, Number(moved));
  return pairs[0];
}
export function checkPerspective(distinguish, signal) {
  // Latent models have the same first observation. Only a discriminating signal
  // after separation should narrow the set of possible states.
  const spec = {
    size: 4,
    actions: ['test'],
    initial: [0, 1],
    responses: [0, 1, 2, 3].map((i) => [i, 'test', [i < 2 ? i + 2 : i]]),
    signals: ['linked', 'linked', 'joint', distinguish ? 'fixed' : 'joint'],
    first: 'linked',
    past: [['test', signal]],
  };
  const call = gsa.call('Y03', spec, 1024);
  const expected = spec.signals.slice(2).flatMap((x, i) => (x === signal ? [i + 2] : []));
  assert.equal(call.kind, 'answer');
  const states = call.value.proof('State').flat().sort();
  assert.deepEqual(states, expected);
  return states;
}
export function judge() {
  for (const id of ['O02', 'AA07'])
    for (const [s, t] of [
      ['cart', 'box'],
      ['α', 'β'],
    ])
      for (const moved of [true, false]) checkAlignment(id, s, t, moved);
  for (const distinguish of [true, false])
    for (const signal of ['joint', 'fixed']) checkPerspective(distinguish, signal);
}
