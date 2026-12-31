import test from 'node:test';
import assert from 'node:assert/strict';
import { createLearner } from '../../../src/gsa/knowledge/atlas/learner.mjs';
import { PublicLearner } from '../../../src/gsa/factors/public-learner.mjs';

export function scene(actor = [3, 3], crate = [3, 2], target = [6, 3]) {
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
  at(...crate, [
    [2, 2, 2],
    [2, 4, 2],
    [2, 2, 2]
  ]);
  return { frame, menu: [1, 2, 3, 4], remaining: 10 };
}

function stranger(options = {}) {
  const model = createLearner(options),
    stream = new PublicLearner(model);
  const x = scene();
  const offer = stream.consider(x);
  assert.equal(offer.command.d, 4);
  const actual = { d: 1 };
  const projected = stream.commit(actual);
  assert(!projected.aligned);
  const stamp = JSON.stringify(projected);
  assert.equal(projected.forecast.indices.length, 5);
  assert.equal(projected.forecast.shared, false);
  const next = stream.receive({ credit: false, frame: x.frame, menu: x.menu });
  assert.equal(JSON.stringify(projected), stamp);
  assert.equal(next.aligned, false);
  const proposal = stream.consider({ ...x, remaining: 9 });
  const prediction = stream.commit(actual);
  stream.receive({ credit: false, frame: x.frame, menu: x.menu });
  return { model, stream, offer, proposal, next, prediction };
}

test('no task is supplied, public returns from a different action change the next independent projection', () => {
  const a = stranger(),
    b = stranger({ withdraw: ['reasoning.revision.disprove'] });
  assert.deepEqual(a.offer, b.offer);
  assert.equal(a.next.status, 'narrowed');
  assert.equal(a.next.prior, 5);
  assert.equal(a.next.left, 3);
  assert.equal(a.prediction.forecast.shared, true);
  assert.equal(b.next.left, 5);
  assert.equal(b.prediction.forecast.shared, false);
  assert.equal(a.proposal.proof.laws[0].length, 3);
  assert.equal(b.proposal.proof.laws[0].length, 5);
  assert.equal(a.stream.counts.outsider, 2);
  assert.equal(a.stream.counts.selected, 0);
  a.stream.boundary();
  assert.deepEqual(a.stream.consider(scene()), a.offer);
});
test('a goal or a perceptual frame can be withdrawn independently of the geometric search', () => {
  const before = scene(),
    a = createLearner(),
    q = a.consider(before);
  assert.equal(q.proof.goals[0].role, 'agents');
  assert.equal(q.proof.project.length, 3);
  const main = q.command.d;
  assert.equal(main, 4);
  const far = createLearner().consider(scene(undefined, undefined, [2, 3]));
  assert.notEqual(far.command.d, main);
  for (const options of [
    { without: ['grid'] },
    { without: ['transition'] },
    { withdraw: ['world.goal.occupy'] },
    { withdraw: ['mobilization.protection.funding'] },
    { limit: 0 }
  ]) {
    const model = createLearner(options);
    assert.equal(model.consider(before), undefined);
    assert(model.report().reason);
  }
  const empty = createLearner();
  assert.equal(
    empty.consider({ ...scene(), frame: Array.from({ length: 64 }, () => Array(64).fill(2)) }),
    undefined
  );
  assert.equal(empty.report().reason, 'unrecognized-scene');
});
test('commit precedes the observation, credit can end a level without an image, no identity or goal field', () => {
  const a = createLearner(),
    x = scene();
  assert.throws(() => a.consider({ ...x, requestedGoal: 'finish' }));
  assert.throws(() => a.consider({ ...x, level: 1 }));
  assert.throws(() => a.receive({ credit: true }));
  assert.throws(() => a.commit({ command: { d: 2 } }));
  const p = a.consider(x);
  assert.throws(() => a.consider(x));
  a.commit({ command: p.command });
  assert.throws(() => a.commit({ command: p.command }));
  const result = a.receive({ credit: true });
  assert.equal(result.status, 'credit');
  assert.equal(result.predicted, false);
  a.boundary();
  assert.deepEqual(a.consider(x), p);
  assert.throws(() => createLearner({ without: ['not-a-type'] }));
  assert.throws(() => createLearner({ limit: 33 }));
});
