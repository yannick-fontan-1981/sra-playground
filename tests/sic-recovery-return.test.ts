import assert from 'node:assert/strict';
import test from 'node:test';
import { describeRecoveryReturn } from '../src/sic/recovery-return.ts';
import { officialLossRationale, selectRecoveryRationale } from '../src/sic/choice-recovery-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const before = [[0, 2], [0, 0]], entry = [[2, 0], [0, 0]];
const current = 'return-proof:epoch:2:revision:8:frame:abc123';
const cause = officialLossRationale({ command: 'ACTION4', sequence: 7, remaining: 40,
  remainingMs: 1500, newFatalChoice: true, state: 'GAME_OVER' }, [current])!;
const captured = selectRecoveryRationale(cause, 'reset', { reason: 'sic_observed_game_over', automatic: true,
  canUndo: false, canReset: true }, { observationRef: current, sequence: 7, level: 2, stepIndex: 0 })!;

test('a matching immediate reset return supports restoration without borrowing the next action', () => {
  const result = describeRecoveryReturn('reset', 2, before, { frame: entry, state: 'NOT_FINISHED', level: 2 }, entry)!;
  assert.equal(result.facts.targetMatched, true);
  assert.equal(result.facts.changedPixels, 2);
  assert.equal(result.facts.returnedState, 'NOT_FINISHED');
  assert.equal(resolutionSentence(result.clause), 'The reset restored the initial arrangement of level 2.');
  assert.doesNotMatch(resolutionSentence(result.clause)!, /complete|victory|won/);
});

test('changing the decisive returned pixel reverses the result and leaves the pre-reset reason unchanged', () => {
  const why = resolutionSentence(captured.clause, [], captured);
  const contradicted = describeRecoveryReturn('reset', 2, before,
    { frame: [[3, 0], [0, 0]], state: 'NOT_FINISHED', level: 2 }, entry)!;
  assert.equal(contradicted.facts.targetMatched, false);
  assert.match(resolutionSentence(contradicted.clause)!, /did not match the initial arrangement/);
  assert.equal(resolutionSentence(captured.clause, [], captured), why);
  assert.equal(resolutionSentence(captured.expected, [], captured), 'Check that the board matches the initial arrangement of level 2.');
});

test('a missing target supports only a changed-board observation, never restoration', () => {
  const result = describeRecoveryReturn('reset', 2, before, { frame: entry, state: 'NOT_FINISHED', level: 2 })!;
  assert.equal(result.facts.targetMatched, null);
  assert.equal(result.facts.targetAvailable, false);
  assert.match(resolutionSentence(result.clause)!, /observed board changed/);
  assert.doesNotMatch(resolutionSentence(result.clause)!, /restor|matched|initial/);
  assert.equal(describeRecoveryReturn('reset', 2, before, undefined, entry), undefined);
  assert.equal(describeRecoveryReturn('reset', 2, before, { frame: [], state: 'NOT_FINISHED', level: 2 }, entry), undefined);
});

test('Undo checks the earlier command arrangement and a different returned level remains explicit', () => {
  const undo = selectRecoveryRationale(cause, 'undo', { reason: 'sic_observed_game_over', automatic: true,
    canUndo: true, canReset: true }, captured.capturedAt)!;
  assert.match(resolutionSentence(undo.expected, [], undo)!, /earlier arrangement/);
  assert.notEqual(resolutionSentence(undo.expected, [], undo), resolutionSentence(captured.expected, [], captured));
  const result = describeRecoveryReturn('undo', 2, before, { frame: entry, state: 'WIN', level: 3 }, entry)!;
  assert.equal(result.facts.sameLevel, false);
  assert.match(resolutionSentence(result.clause)!, /earlier arrangement.*level 3/);
  assert.doesNotMatch(resolutionSentence(result.clause)!, /initial arrangement|complete/);
});
