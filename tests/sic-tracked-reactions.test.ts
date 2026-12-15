import test from 'node:test';
import assert from 'node:assert/strict';
import { forecastRetreat, chooseRetreat, reviewRetreat } from '../src/sic/tracked-reactions.ts';
import { pursuitDirections as inputs, type PursuitState } from '../src/sic/pursuit-forecast.ts';

const [up, down, left, right] = inputs;
const cells = { '3,3': true, '4,3': true, '3,2': true, '4,1': true, '3,1': true, '4,2': true };
const terrain = { cells, actor: 2, peer: 3, size: 1, pitch: 1 };
const now: PursuitState = { actor: [3, 3], peers: [[4, 1]], obstacles: [[1, 3]] };
const options = [up, right].map((d) => forecastRetreat('at', terrain, now, [inputs], d)!);
const moved: PursuitState = { ...now, actor: [4, 3], peers: [[3, 1]] };
test('P23 prefers a move that separates two rival models of the same mobile', () => {
  const t = chooseRetreat(options)!;
  assert.equal(t.comparison.default, up[0]);
  assert.equal(t.forecast.input, right[0]);
  assert.equal(t.comparison.selected.distinguishes, 1);
  assert.deepEqual(t.forecast.independent, now.peers);
  const r = chooseRetreat([options[0]!])!;
  assert.equal(reviewRetreat(r, 'at', up[0], now, { ...now, actor: [3, 2] }), 'indistinguishable');
  assert.equal(reviewRetreat(t, 'at', right[0], now, moved), 'conditional-only');
  assert.equal(reviewRetreat(t, 'at', right[0], now, { ...moved, peers: now.peers }), 'independent-only');
  assert.equal(reviewRetreat(t, 'at', right[0], now, { ...moved, peers: [[4, 2]] }), 'neither');
});
test('P23 requires the tracked pair, same command, full return and preserved terrain', () => {
  const t = chooseRetreat(options)!;
  assert.equal(reviewRetreat(t, 'elsewhere', right[0], now, moved), 'untested');
  assert.equal(reviewRetreat(t, 'at', left[0], now, moved), 'untested');
  assert.equal(reviewRetreat(t, 'at', right[0], moved, moved), 'untested');
  for (const after of [
    null,
    now,
    { ...moved, peers: [] },
    { ...moved, obstacles: [] },
    { ...moved, peers: [...moved.peers, ...now.peers] },
  ])
    assert.equal(reviewRetreat(t, 'at', right[0], now, after), 'unknown');
  assert.equal(chooseRetreat([options[0]!, { ...options[1]!, before: moved }]), undefined);
  assert.equal(chooseRetreat([options[0]!, options[0]!]), undefined);
  assert.equal(forecastRetreat('at', terrain, now, [], up), undefined);
  assert.equal(forecastRetreat('at', terrain, now, [inputs], down), undefined);
  assert.equal(forecastRetreat('at', terrain, { ...now, peers: [[3, 2]] }, [inputs], up), undefined);
  assert.equal(
    forecastRetreat(
      'at',
      terrain,
      {
        ...now,
        peers: [
          [3, 2],
          [4, 1],
        ],
      },
      [inputs],
      up,
    ),
    undefined,
  );
  const pushing = { ...terrain, cells: { ...cells, '5,3': true } };
  assert.equal(forecastRetreat('at', pushing, { ...now, obstacles: [[4, 3]] }, [inputs], right), undefined);
});
test('All equally supported orders survive when one action has several predicted outcomes', () => {
  const arena = { ...terrain, cells: { ...cells, '4,0': true } };
  const t = forecastRetreat('at', arena, now, [inputs, [left, up, down, right]], right)!;
  assert.deepEqual(t.conditional, [
    [4, 0],
    [3, 1],
  ]);
  assert.equal(t.test, undefined);
  const selected = chooseRetreat([t])!;
  assert.equal(selected.comparison.selected.distinguishes, 0);
  assert.equal(reviewRetreat(selected, 'at', right[0], now, moved), 'ambiguous');
  assert.equal(
    reviewRetreat(selected, 'at', right[0], now, { ...moved, peers: [[4, 0]] }),
    'indistinguishable',
  );
});
