import assert from 'node:assert/strict';
import test from 'node:test';
import { judge } from './an306-judge.mjs';
import { experimentChoice, imagine, diagnose } from '../../../../../src/gsa/investigation-choice.mjs';
import { readBranch, revisedMotion, revisePair } from '../../../../../src/gsa/motion-inquiry.mjs';
test('alignment and hidden perspective agree with independent finite examples', judge);
const pair = {
  a: [4, 2],
  b: [6, 2],
  witness: [12, 8],
  driveDelta: [0, 1],
  own: [0, 1],
  perturbDelta: [
    [0, 0],
    [1, 0],
  ],
};
test('goal regression, feasibility and ranking are called on an executable probe', () => {
  const decision = experimentChoice([pair], { recover: true });
  assert.deepEqual(decision.calls, ['R01', 'U03', 'E5-14']);
  assert.deepEqual(decision.simulation.follow, [7, 3]);
  assert.deepEqual(decision.simulation.stay, [7, 2]);
  assert.equal(decision.choice, pair);
  assert.equal(experimentChoice([pair]).choice, null);
  assert.equal(experimentChoice([pair], { budget: 1, recover: true }).choice, null);
});
test('missing responses and nondiscriminating gestures cannot license a detour', () => {
  assert.equal(imagine({ ...pair, perturbDelta: [null, null] }), undefined);
  for (const p of [
    { own: null },
    { own: [2, 1] },
    {
      perturbDelta: [
        [0, 0],
        [0, 0],
      ],
    },
  ]) {
    assert.equal(experimentChoice([{ ...pair, ...p }], { recover: true }).choice, null);
  }
  assert.equal(diagnose({ state: 'lost' }), 'lost');
});
test('separation only weakens the link in its measured scope, recovery is predicted before reading', () => {
  const control = { state: 'visible', separate: false, travel: true, follow: true, da: [0, 1], db: [0, 1] };
  const branch = { ...control, separate: true, follow: false, db: [0, 0] };
  const moved = { a: [7, 3], b: [10, 3] };
  const same = { a: [7, 3], b: [9, 3] };
  assert.deepEqual(revisedMotion(pair, control, branch, false, moved).predicted, [10, 3]);
  assert.deepEqual(revisedMotion(pair, control, branch, false, same).predicted, [9, 4]);
  assert.equal(revisePair(control, branch, true).unconditional, 'open');
  assert.equal(revisedMotion(pair, control, { state: 'lost' }, false, moved).choice, 'suspend');
  assert.equal(readBranch(pair, []).state, 'interrupted');
});
test('rank ablation retains the first candidate, the full chain can prefer a stronger contrast', () => {
  const other = { ...pair, contained: true };
  assert.equal(experimentChoice([pair, other], { recover: true, ablate: 'E5-14' }).choice, pair);
  assert.equal(experimentChoice([pair, other], { recover: true }).choice, other);
});
