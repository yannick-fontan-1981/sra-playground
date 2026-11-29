import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compareNativeTrials } from '../scripts/sic-recursive-native-trials.mjs';

const reserved = /^SS(?:09|1[0-9]|2[0-5])$/;

function trial(code, won = true) {
  return {
    code, mode: 'sic', status: 'stopped', target: 1, levels: Number(won),
    actions: 1, authority: 1, parallelWorkers: 1,
    effects: [[1, null, 0, null, 1, Number(won), 'P05', 'probe']],
    levelStats: [{ level: 1, won, actions: 1,
      budget: { source: 'matched_comparison', actions: 160, activeTimeMs: 180000 } }],
  };
}

test('a changed attribution can precede any change of command', () => {
  const before = trial('EVAS');
  const after = structuredClone(before);
  after.effects[0][6] = 'P07';
  after.effects[0][7] = 'access';
  const [result] = compareNativeTrials([before], [after], reserved);
  assert.equal(result.firstDecisionDifference.gesture, 1);
  assert.equal(result.firstDecisionDifference.after.family, 'access');
  assert.equal(result.firstCommandDifference, null);
  assert.equal(result.after.finalRasterUnchanged, 1);
});

test('native regressions come before blocked cases and gains', () => {
  const before = [trial('SS05', false), trial('SS06', false), trial('SS07')];
  const after = [trial('SS05'), trial('SS06', false), trial('SS07', false)];
  const rows = compareNativeTrials(before, after, reserved);
  assert.deepEqual(rows.map(row => row.disposition), [
    'native_regression', 'unresolved_native_transition', 'native_gain',
  ]);
});

test('the development comparison rejects reserved, unmatched or incomplete receipts', () => {
  const before = trial('EVAS');
  const after = trial('EVAS');
  after.levelStats[0].budget.actions++;
  assert.throws(() => compareNativeTrials([before], [after], reserved), /budgets differ/);
  assert.throws(() => compareNativeTrials([trial('SS09')], [before], reserved), /Reserved game/);
  assert.throws(() => compareNativeTrials([before], [{ ...before, status: 'harness_error' }], reserved), /incomplete/);
  assert.throws(() => compareNativeTrials([before], [{ ...before, authority: 0 }], reserved), /outside strict SIC/);
});
