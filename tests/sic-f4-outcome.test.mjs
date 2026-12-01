import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyNativeOutcome } from '../scripts/sic-f4/evidence.mjs';

const valid = { valid: true, nativeWinInBudget: false };
const receipt = { budget: { actions: 96, activeTimeMs: 85000 }, operationCount: 96,
  activeMs: 12000, process: { exitCode: 0 }, nativeStatus: 'paused', error: null,
  nativeWon: false, stopReason: 'operation_budget' };

test('identified ceilings are bounded non-wins without proving impossibility', () => {
  const operations = classifyNativeOutcome(receipt, valid);
  assert.equal(operations.kind, 'non_win');
  assert.equal(operations.qualified, true);
  assert.equal(operations.scientificCensoring, true);
  assert.equal(operations.impossibilityEstablished, false);
  const time = classifyNativeOutcome({ ...receipt, operationCount: 30,
    activeMs: 85001, process: { exitCode: null }, stopReason: 'active_time_budget' }, valid);
  assert.equal(time.kind, 'non_win');
  assert.equal(time.reason, 'active_time_ceiling');
});

test('unverified receipts and unknown or incident stops are not bounded losses', () => {
  assert.equal(classifyNativeOutcome(receipt, { ...valid, valid: false }).qualified, false);
  assert.equal(classifyNativeOutcome({ ...receipt, operationCount: 2, stopReason: 'mystery' }, valid).qualified, false);
  assert.equal(classifyNativeOutcome({ ...receipt, error: 'incident', nativeStatus: 'error' }, valid).qualified, false);
  assert.equal(classifyNativeOutcome({ ...receipt, operationCount: 2,
    stopReason: 'active_time_budget', activeMs: 20 }, valid).qualified, false);
});

test('a qualified autonomous win remains distinct from a native board claim', () => {
  assert.equal(classifyNativeOutcome(receipt, { ...valid, nativeWinInBudget: true }).kind, 'win');
  assert.equal(classifyNativeOutcome({ ...receipt, nativeWon: true }, valid).kind, 'non_win');
});
