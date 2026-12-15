import test from 'node:test';
import assert from 'node:assert/strict';
import { agreements, commonGoal, recurrentIntervals } from '../src/sic/composed-questions.ts';
import { commonRecommendation } from '../src/sic/inner-voice-rivals.ts';

test('A shared goal can be suspected while a contribution is missing or a condition is fixed', () => {
  const a = { criterion: 'arrive-a', contributor: 'path-a', variable: true };
  const b = { criterion: 'arrive-b', contributor: 'path-b', variable: true };
  const ids = (x: { criterion: string; contributor?: string; variable: boolean }) =>
    new Set(commonGoal('v', 'receiver', [a, x]).map((q) => q.id));
  assert.deepEqual(ids(b), new Set(['C07', 'C14', 'C23']));
  assert.deepEqual(ids({ ...b, variable: false }), new Set(['C07', 'C14']));
  assert.deepEqual(ids({ ...b, contributor: 'path-a' }), new Set(['C14', 'C23']));
  assert.deepEqual(ids({ criterion: 'arrive-b', variable: false }), new Set(['C14']));
  assert.deepEqual(ids(a), new Set());
  assert.deepEqual(commonGoal('', 'receiver', [a, b]), []);
});
test('Two equal intervals open an expectation before the next sample, including a later contradiction', () => {
  const measure = (times: number[], terminal?: [number, number]) =>
    recurrentIntervals(
      'v',
      new Map([[1, [times.map((_, x) => [x, 0] as const), times] as const]]),
      1,
      terminal,
    );
  assert.equal(measure([0, 2]).baseline, undefined);
  assert.equal(measure([0, 2, 4], [2, 0]).baseline, undefined);
  const initial = measure([0, 2, 4]);
  assert.equal(initial.baseline, 2);
  assert.equal(initial.openings[0]?.q.status, 'possible');
  assert.deepEqual(measure([0, 2, 4, 10]).openings, initial.openings);
  assert.equal(measure([0, 2, 5]).baseline, undefined);
  assert.equal(measure([0, 2, 5, 7]).baseline, 2);
});
test('Separate objects or a skipped cell do not supply two comparable intervals', () => {
  const track = [
    [
      [0, 0],
      [1, 0],
    ],
    [0, 1],
  ] as const;
  assert.equal(
    recurrentIntervals(
      'r',
      new Map([
        [1, track],
        [2, track],
      ]),
      1,
    ).baseline,
    undefined,
  );
  assert.equal(
    recurrentIntervals(
      'r',
      new Map([
        [
          1,
          [
            [
              [0, 0],
              [1, 0],
              [3, 0],
            ],
            [0, 1, 2],
          ] as const,
        ],
      ]),
      1,
    ).baseline,
    undefined,
  );
});
test('One pair of models can agree when a third still opposes the command', () => {
  const views = ['a', 'b', 'c'].map((model, i) => ({
    model,
    history: 'v',
    allowed: [i === 2 ? 'down' : 'up'],
  }));
  const models = views.map((v) => v.model);
  assert.deepEqual([...new Set(agreements('v', views).map((q) => q.probe[1]))], ['up']);
  assert.equal(commonRecommendation('v', ['up', 'down'], models, views), undefined);
  assert.deepEqual(agreements('v', [views[0]!, views[0]!]), []);
  assert.deepEqual(agreements('v', [views[0]!, { ...views[1]!, history: 'past' }]), []);
  views[2]!.allowed.push('up');
  assert.equal(commonRecommendation('v', ['up', 'down'], models, views)?.command, 'up');
});
