import test from 'node:test';
import assert from 'node:assert/strict';
import { responses } from '../src/sic/interaction-questions.ts';
import { observedExchanges } from '../src/sic/observed-rail-transfers.ts';
import { responseTrials, reviewResponses } from '../src/sic/response-trials.ts';

test('Two senders can invite two replies from one actor, yet only one reply is tested', () => {
  const source = 'v',
    actor = 'receiver';
  const questions = responses(
    source,
    [
      { from: 'west', to: actor },
      { from: 'east', to: actor },
    ],
    [actor],
  );
  const effect = { from: actor, to: 'east' };
  const options = [
    { input: 'wait', actor, projected: [] },
    { input: 'other', actor: 'someone', projected: [effect] },
    { input: 'turn', actor, projected: [effect] },
  ];
  const tests = responseTrials(source, questions, options);
  assert.deepEqual(
    tests.map((t) => t.inputs),
    [[], ['turn']],
  );
  for (const [measured, status] of [
    [null, 'unknown'],
    [[], 'contradicted'],
    [[effect], 'observed'],
    [[{ from: 'east', to: actor }], 'contradicted'],
  ] as const)
    assert.deepEqual(
      reviewResponses(source, tests, 'turn', measured).map((r) => r.status),
      ['untested', status],
    );
  assert.ok(reviewResponses(source, tests, 'wait', [effect]).every((r) => r.status === 'untested'));
  assert.deepEqual(responseTrials('later', questions, options), []);
  assert.deepEqual(reviewResponses('later', tests, 'turn', [effect]), []);
  assert.ok(
    responseTrials(source, questions, [...options, { input: 'turn', actor, projected: [] }]).every(
      (t) => !t.inputs.length,
    ),
  );
  assert.deepEqual(responseTrials(source, responses(source, [], [actor]), options), []);
});

for (const [x, y, dy, shape, input] of [
  [3, 3, 1, 'striped', 'slide'],
  [12, 10, -1, 'ring', 'turn'],
] as const) {
  test('A predicted reply must still be measured independently on ' + input, () => {
    const board = (sent: boolean) => ({
      grid: { pitch: 5, x: 0, y: 0 },
      rails: [],
      stock: [],
      arms: [{ row: y, col: x, dy }],
      trains: [sent ? null : shape, sent ? shape : null].map((box, i) => ({
        row: y + (i === 0 ? -dy : dy),
        col: x - 1,
        length: 3,
        bays: [{ slot: null, alreadyFilled: false, box }],
      })),
    });
    const actor = 'train/0',
      source = 'now',
      possible = responses(source, [{ from: 'train/1', to: actor }], [actor]);
    const tests = responseTrials(source, possible, [
      { input, actor, projected: observedExchanges(board(false), board(true)) },
    ]);
    assert.deepEqual(tests[0]?.inputs, [input]);
    assert.equal(
      reviewResponses(source, tests, input, observedExchanges(board(false), board(false)))[0]?.status,
      'contradicted',
    );
    assert.equal(
      reviewResponses(source, tests, input, observedExchanges(board(false), board(true)))[0]?.status,
      'observed',
    );
  });
}
