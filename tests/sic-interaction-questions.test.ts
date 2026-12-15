import test from 'node:test';
import assert from 'node:assert/strict';
import {
  continuity,
  responses,
  restoration,
  reversal,
  transportQuestions,
} from '../src/sic/interaction-questions.ts';
import { observedExchanges } from '../src/sic/observed-rail-transfers.ts';

test('A common end is required, with the same contact and two distinct segments', () => {
  const a = { id: 'one', start: 'a', end: 'b' },
    b = { id: 'two', start: 'b', end: 'c' };
  assert.deepEqual(continuity('frame', [a, b])[0]?.probe, ['parcourir', 'one', 'two']);
  assert.deepEqual(continuity('frame', [a, { ...b, start: 'other' }]), []);
  assert.deepEqual(continuity('frame', [a, { ...b, id: 'one' }]), []);
  assert.deepEqual(continuity('', [a, b]), []);
});
function board(from: string | null, to: string | null, dy = 1) {
  return {
    grid: { pitch: 5, x: 0, y: 0 },
    rails: [],
    stock: [],
    arms: [{ row: 1, col: 1, dy }],
    trains: [from, to].map((box, i) => ({
      row: i * 2,
      col: 0,
      length: 3,
      bays: [{ box, slot: null, alreadyFilled: false }],
    })),
  };
}
test('A load has to leave A and reach B on a measured arm before asking whether B could act back', () => {
  const prior = board('box', null),
    after = board(null, 'box');
  const changes = observedExchanges(prior, after);
  assert.deepEqual(changes, [{ from: 'train/0', to: 'train/1' }]);
  assert.deepEqual(observedExchanges(prior, board('box', 'box')), []);
  assert.deepEqual(observedExchanges(prior, board(null, 'other')), []);
  assert.deepEqual(observedExchanges(prior, board(null, 'box', -1)), []);
  assert.deepEqual(responses('v', changes, ['train/0']), []);
  const q = responses('v', changes, ['train/1'])[0]!;
  assert.equal(q.status, 'possible');
  assert.deepEqual(q.forecasts, [['effet', 'train/1', 'train/0']]);
  assert.deepEqual(observedExchanges(after, prior), []);
  assert.deepEqual(observedExchanges(board(null, 'box', -1), board('box', null, -1)), [
    { from: 'train/1', to: 'train/0' },
  ]);
});
test('An opposite input needs a current attested transition, and the previous occupancy may not return', () => {
  const t = { before: 'v1', after: 'v2', input: 'right' };
  assert.deepEqual(reversal('v2', t, [['right', 'left']], ['left'])[0]?.forecasts, [['étatRestauré', 'v1']]);
  assert.deepEqual(reversal('v3', t, [['right', 'left']], ['left']), []);
  assert.deepEqual(reversal('v2', t, [['right', 'left']], ['right']), []);
  assert.deepEqual(reversal('v2', t, [['right', 'right']], ['right']), []);
  assert.deepEqual(reversal('v2', null, [['right', 'left']], ['left']), []);
  assert.deepEqual(restoration([[2, 0], [[3, 0]]], [[2, 0], [[4, 0]]]), { actor: true, bodies: false });
  assert.deepEqual(
    restoration(
      [
        [2, 0],
        [
          [3, 0],
          [4, 0],
        ],
      ],
      [
        [2, 0],
        [
          [4, 0],
          [3, 0],
        ],
      ],
    ),
    { actor: true, bodies: true },
  );
  assert.equal(restoration([[2, 0], []], null), null);
});
test('Propagation is asked before outcome, even when a second body could block the first', () => {
  const directions = { left: [-1, 0], right: [1, 0] } as const;
  const pair = [
    [2, 0],
    [
      [3, 0],
      [4, 0],
    ],
  ] as const;
  const q = transportQuestions('v', pair, directions, ['right', 'left'], null);
  assert.equal(q.length, 1);
  assert.deepEqual(q[0]?.forecasts, [
    ['transmission', 'actor/2,0', 'body/3,0', 'right'],
    ['effetLocal', 'actor/2,0', 'body/3,0', 'right'],
  ]);
  assert.deepEqual(transportQuestions('v', pair, directions, ['left'], null), []);
  assert.deepEqual(transportQuestions('v', [[2, 0], [[4, 0]]], directions, ['right'], null), []);
  assert.deepEqual(transportQuestions('v', [[2, 0], [[2, 1]]], directions, ['right'], null), []);
});
