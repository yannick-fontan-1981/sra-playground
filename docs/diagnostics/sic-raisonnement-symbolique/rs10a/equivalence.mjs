import assert from 'node:assert/strict';
import { predictExperiment, compareExperiments, judgeExperiment } from './lecteur.mjs';

// Independent oracle: list all pairs of models that a return separates.
const ids = [4, 7, 2, 9],
  available = ['left', 'right'];
function describe(values, action) {
  const split = new Set();
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 4; j++) if (values[i] !== values[j]) split.add(i + '/' + j);
  const order = action === 'left' ? [0, 1, 2, 3] : [3, 1, 0, 2];
  const project = (effects) =>
    predictExperiment(
      { source: 'now', goal: 'reach', horizon: 1, models: order.map((i) => ids[i]), available },
      {
        action,
        effects: order.map((i) => [effects[i]]),
        readings: order.map((i) => [action === 'right' ? 9 - values[i] : values[i]]),
      },
    );
  const constant = project([0, 0, 0, 0]),
    changing = project(values);
  const worst = Math.max(...values.map((a) => values.filter((b) => b === a).length));
  assert.equal(constant.remaining, worst);
  assert.equal(Boolean(constant.contrast), split.size > 0);
  for (const v of new Set(values)) {
    const answer = judgeExperiment(constant, {
      source: 'now',
      after: 'later',
      horizon: 1,
      action,
      effect: [0],
      reading: [action === 'right' ? 9 - v : v],
    });
    assert.deepEqual(new Set(answer.reading), new Set(ids.filter((_, i) => values[i] === v)));
  }
  return { split, values, constant, changing };
}
const rows = Array.from({ length: 3 ** 4 }, (_, i) => ids.map((_, k) => Math.floor(i / 3 ** k) % 3));
const left = rows.map((a) => describe(a, 'left')),
  right = rows.map((b) => describe(b, 'right'));
const counts = {};
for (const a of left)
  for (const b of right) {
    const l = [...a.split].some((t) => !b.split.has(t)),
      r = [...b.split].some((t) => !a.split.has(t));
    const information = l ? (r ? 'crossed' : 'first-finer') : r ? 'second-finer' : 'same';
    const effect = a.values.every((v, i) => v === b.values[i]) ? 'same' : 'different';
    const x = compareExperiments(a.constant, b.constant),
      y = compareExperiments(a.changing, b.changing);
    assert.equal(x.effect, 'same');
    assert.equal(y.effect, effect);
    assert.equal(x.information, information);
    assert.equal(y.information, information);
    counts[information] = (counts[information] ?? 0) + 1;
  }
console.log('paired partitions', counts);
