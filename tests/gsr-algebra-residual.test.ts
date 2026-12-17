import test from 'node:test';
import assert from 'node:assert/strict';
import { learnResidual } from '../src/sic/algebra/residual.ts';
import type { Pixel } from '../src/logos-engine/v6-native-observer.ts';
const blank = () => Array.from({ length: 10 }, () => Array<number>(12).fill(0));
function trial(receipt: string, anchor: Pixel, step: Pixel = [1, 0], active = anchor[0] === 4) {
  const projected = blank(),
    observed = blank();
  if (active) {
    observed[0]![1] = 4;
    observed[1]![1] = 5;
    observed[7]![8 - anchor[1]] = 7;
  }
  return { scope: 'local', receipt, anchor, step, projected, observed };
}
const data = () => [trial('a', [4, 2]), trial('b', [4, 4]), trial('c', [3, 4])];
function learn(rows = data()) {
  const model = learnResidual(rows, 2048);
  assert.ok(model?.status === 'model');
  return model;
}
test('Local revision projects stationary and moving patches and leaves the input intact', () => {
  const samples = data(),
    model = learn(samples);
  const next = trial('d', [4, 6]);
  assert.deepEqual(model.predict(next.scope, next.anchor, next.step, next.projected), next.observed);
  assert.deepEqual(next.projected, blank());
  assert.equal(model.predict('elsewhere', next.anchor, next.step, next.projected), undefined);
  assert.equal(model.predict(next.scope, [4, 9], next.step, next.projected), undefined);
  assert.equal(model.predict(next.scope, [4, 3], next.step, []), undefined);
  const original = trial('d', [4, 6]).observed;
  samples[0]!.scope = 'elsewhere';
  samples[0]!.observed[0]![1] = 0;
  assert.deepEqual(model.predict('local', next.anchor, next.step, next.projected), original);
});
test('Crossing and occupancy stay distinct until contrary observations identify a trigger', () => {
  const read = (m: ReturnType<typeof learn>, step: Pixel) => m.predict('local', [4, 3], step, blank());
  const uncertain = learn();
  assert.deepEqual(uncertain.guards, ['position', 'arrival', 'directed']);
  assert.equal(read(uncertain, [0, 1]), undefined);
  assert.equal(read(uncertain, [-1, 0]), undefined);
  const side = trial('d', [4, 3], [0, 1], false);
  const opposite = trial('e', [4, 5], [-1, 0]);
  const crossing = learn([...data(), side, opposite]);
  assert.deepEqual(crossing.guards, ['arrival']);
  assert.deepEqual(read(crossing, [0, 1]), blank());
  assert.deepEqual(read(crossing, [-1, 0]), trial('d', [4, 3]).observed);
  const directed = learn([...data(), side, { ...opposite, observed: blank() }]);
  assert.deepEqual(directed.guards, ['directed']);
  assert.deepEqual(read(directed, [-1, 0]), blank());
  const present = learn([...data(), trial('d', [4, 3], [0, 1])]);
  assert.deepEqual(present.guards, ['position']);
  assert.deepEqual(read(present, [0, 1]), trial('d', [4, 3]).observed);
});
test('Insufficient support, incomplete search and refutation do not issue a forecast', () => {
  assert.equal(learnResidual(data().slice(0, 2), 2048)?.status, 'insufficient');
  assert.equal(learnResidual(data(), 120)?.status, 'incomplete');
  assert.equal(learnResidual(data(), 362)?.status, 'incomplete');
  assert.equal(learnResidual([...data(), trial('d', [4, 3], [1, 0], false)], 2048)?.status, 'refuted');
  const ambiguous = trial('d', [4, 5]);
  ambiguous.observed[4]![7] = 7;
  assert.equal(learnResidual([ambiguous, ...data()], 2048)?.status, 'ambiguous');
  const unrelated = trial('d', [4, 7]);
  unrelated.observed[0]![1] = 1;
  assert.equal(learnResidual([...data(), unrelated], 2048)?.status, 'refuted');
  assert.equal(learnResidual([...data(), data()[0]!], 2048), undefined);
  assert.equal(learnResidual([...data(), { ...unrelated, scope: 'foreign' }], 2048), undefined);
});
