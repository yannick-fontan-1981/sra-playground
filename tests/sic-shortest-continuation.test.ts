import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  priceContinuations,
  shortestContinuation,
  type ContinuationModel,
} from '../src/sic/shortest-continuation.ts';
import { transportContinuations, type TransportSituation } from '../src/sic/guarded-ferry.ts';
const model: ContinuationModel<number, number> = {
  key: String,
  choices: (s) => (s === 0 ? [1, 2, -1] : s === 1 ? [0] : [3]),
  project: (_, t) => t,
  assess: (s) => (s === 3 ? 'goal' : s < 0 ? 'reject' : 'continue'),
};
test('a forced first command permits recovery through the start and prices it exactly', () => {
  assert.deepEqual(shortestContinuation(0, model).path, [2, 3]);
  const prices = priceContinuations(0, model, { depth: 4 });
  assert.deepEqual(
    prices.map((p) => p.path),
    [[1, 0, 2, 3], [2, 3], null],
  );
  assert.equal(prices[2]?.status, 'rejected');
  assert.equal(priceContinuations(0, model, { depth: 3 })[0]?.status, 'limit');
});
test('exhaustion differs from truncation and no incomplete path can win', () => {
  for (const budget of [{ states: 2 }, { expanded: 2 }, { depth: 1 }])
    assert.equal(shortestContinuation(0, model, budget).status, 'limit');
  assert.equal(shortestContinuation(0, { ...model, choices: () => [0] }).status, 'exhausted');
  assert.deepEqual(shortestContinuation(0, { ...model, choices: () => [3, 4], assess: () => 'goal' }).path, [
    3,
  ]);
});
test('no preferred resource at an ambiguous pickup, and a rejected release cannot claim a goal', () => {
  const s: TransportSituation = {
    at: { actor: [0, 0], held: null, bank: 0, banks: [0, 0] },
    hazards: [],
    radius: 3,
    rejected: [],
    ferry: {
      model: { interaction: 'hold', motion: {} },
      graph: {},
      pickup: 2,
      cargo: [
        {
          centers: [
            [-1, 0],
            [3, 0],
          ],
        },
        {
          centers: [
            [1, 0],
            [4, 0],
          ],
        },
      ],
    },
  };
  assert.equal(shortestContinuation(s.at, transportContinuations(s)).status, 'exhausted');
  s.at = { actor: [4, 0], held: 1, bank: 1, banks: [1, 0] };
  const m = transportContinuations(s);
  assert.equal(shortestContinuation(s.at, m).path?.[0]?.role, 'release');
  s.rejected.push(m.key(s.at) + '/hold');
  assert.equal(shortestContinuation(s.at, transportContinuations(s)).status, 'exhausted');
});
