import test from 'node:test';
import assert from 'node:assert/strict';
import { officialLossRationale, selectRecoveryRationale } from '../src/sic/choice-recovery-rationale.ts';
import { choiceRationale } from '../src/sic/choice-rationale.ts';
import { action, count, noun } from '../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { ResolutionHistory } from '../src/sic/resolution-summary.ts';
const ref = 'recovery-test:epoch:1:revision:4:frame:abcdef';
const at = { observationRef: ref, sequence: 3, level: 1, stepIndex: 0 };
const facts = { command: 'ACTION4', sequence: 3, remaining: 7, remainingMs: 1500, newFatalChoice: true, state: 'GAME_OVER' };
test('official loss explains reset using the recorded terminal state and remaining retry budget', () => {
  const source = officialLossRationale(facts, [ref])!;
  const choice = selectRecoveryRationale(source, 'reset', { reason: 'sic_observed_game_over', automatic: true, canUndo: false, canReset: true }, at)!;
  assert.ok(choice);
  assert.match(resolutionSentence(choice.clause, [], choice)!, /game ended the trial after Right/);
  assert.match(resolutionSentence(choice.clause, [], choice)!, /7 remaining actions/);
  assert.equal(officialLossRationale({ ...facts, state: 'NOT_FINISHED' }, [ref]), undefined);
  assert.equal(officialLossRationale({ ...facts, remaining: 0 }, [ref]), undefined);
  assert.equal(officialLossRationale({ ...facts, newFatalChoice: false }, [ref]), undefined);
});
test('changing Undo availability changes the recovery choice and keeps the same observed material loss', () => {
  const source = choiceRationale('recovery.source_actor_material_loss',
    action('lose', { subject: noun('board'), object: count('piece', 1, undefined, 'movable'), tense: 'past' }),
    { previousCount: 2, currentCount: 1, plannedConsumption: false }, [ref]);
  const undo = selectRecoveryRationale(source, 'undo', { reason: 'sic_observed_unplanned_material_loss', automatic: true, canUndo: true, canReset: true }, at)!;
  const reset = selectRecoveryRationale(source, 'reset', { reason: 'sic_observed_unplanned_material_loss', automatic: true, canUndo: false, canReset: true }, at)!;
  assert.notEqual(resolutionSentence(undo.clause, [], undo), resolutionSentence(reset.clause, [], reset));
  assert.deepEqual(undo.facts.cause, reset.facts.cause);
  assert.equal(selectRecoveryRationale(source, 'undo', { reason: 'sic_observed_unplanned_material_loss', automatic: true, canUndo: false, canReset: true }, at), undefined);
});
test('a missing source cause or a future observation remains a recovery gap', () => {
  const capabilities = { reason: 'sic_observed_game_over', automatic: true, canUndo: false, canReset: true };
  assert.equal(selectRecoveryRationale(undefined, 'reset', capabilities, at), undefined);
  const future = officialLossRationale(facts, [ref.replace('revision:4', 'revision:5')]);
  assert.equal(selectRecoveryRationale(future, 'reset', capabilities, at), undefined);
  assert.equal(selectRecoveryRationale(officialLossRationale(facts, [ref]), 'reset', { ...capabilities, automatic: false }, at), undefined);
});
test('multiple recovery operations after the same action remain individually reviewable', () => {
  const history = new ResolutionHistory();
  history.observe({ sessionId: 'recovery-test', level: 1, sequence: 3, command: 4, completed: false });
  const source = officialLossRationale(facts, [ref])!;
  const choice = selectRecoveryRationale(source, 'reset', { reason: 'sic_observed_game_over', automatic: true, canUndo: false, canReset: true }, at)!;
  history.recordRecovery('recovery-test', 1, 3, 'reset', 'sic_observed_game_over', choice, [[2]]);
  history.recordRecovery('recovery-test', 1, 3, 'reset', 'sic_observed_game_over');
  const row = history.within('recovery-test')[0]!.timeline[0]!;
  assert.equal(row.recoveryEvents?.length, 2);
  assert.ok(row.recoveryEvents?.[0]?.choice);
  assert.equal(row.recoveryEvents?.[1]?.choice, undefined);
  assert.deepEqual(row.recoveryEvents?.[0]?.board, [[2]]);
});
