import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';
import { captureChoiceRationale, choiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { action, noun } from '../src/sic/reasoning-english.ts';
import { commandTerm } from '../src/sic/choice-input-rationale.ts';
const fixtures = JSON.parse(readFileSync(new URL('./fixtures/sic-choice-prepared-decisions.json', import.meta.url), 'utf8')).decisions;
function explain(row: any) {
  const raw = preparedChoiceRationale(row.experiment, row.index ?? 0, row.evidence);
  assert.ok(raw);
  const ref = [...row.evidence].sort((a, b) => Number(/:revision:(\d+)/.exec(a)?.[1]) - Number(/:revision:(\d+)/.exec(b)?.[1])).at(-1)!;
  const choice = captureChoiceRationale(raw, { observationRef: ref, sequence: row.sequence, level: row.level, stepIndex: row.index ?? 0 });
  assert.ok(choice, raw.criterion);
  const why = resolutionSentence(choice.clause, [], choice);
  assert.ok(why, raw.criterion);
  assert.notEqual(why, resolutionSentence(choice.goal, [], choice));
  return { choice, why };
}
for (const row of fixtures) test(`retains the actual pre-command experiment: ${row.game} L${row.level} #${row.sequence}`, () => {
  const { choice, why } = explain(row);
  assert.ok(choice.evidence.every((ref: string) => row.evidence.includes(ref) || JSON.stringify(row.experiment).includes(ref)));
  assert.ok(why.length > 20);
  assert.deepEqual(choice.facts.phase, row.experiment.phase);
});
test('local preparation names its two source operations, not the duplicated wrapper command', () => {
  const row = fixtures.find((row: any) => row.experiment.localCapacity?.stage === 'prepare');
  const { choice, why } = explain(row);
  const { a, b } = row.experiment.localCapacity;
  assert.notEqual(a, b);
  assert.ok(why.includes(resolutionSentence(action('test', { object: commandTerm(a)! }))!.replace(/^Test /, '').replace(/\.$/, '')));
  assert.equal(choice.criterion, 'prepared.local_prepare');
  const swapped = structuredClone(row);
  [swapped.experiment.localCapacity.a, swapped.experiment.localCapacity.b] = [b, a];
  assert.notEqual(explain(swapped).why, why);
});
test('a projected access limit and an observed stalled route keep their different knowledge status', () => {
  const row = fixtures.find((row: any) => row.experiment.mechanism?.cause.tag === 'projected_access_limit');
  const predicted = explain(row);
  const observed = structuredClone(row); observed.experiment.mechanism.cause.tag = 'stagnation_repeated_cycle';
  assert.match(predicted.why, /projected route/);
  assert.match(explain(observed).why, /earlier route/);
  assert.notEqual(predicted.why, explain(observed).why);
});
test('previous movement of a matching part changes the mobility criterion before a new return exists', () => {
  const row = fixtures.find((row: any) => row.experiment.mobilityProbe);
  const unmeasured = explain(row);
  const known = structuredClone(row);
  known.experiment.mobilityProbe.sites[0].priorMove = { command: known.experiment.mobilityProbe.op };
  assert.equal(explain(known).choice.criterion, 'prepared.compare_matching_piece_mobility');
  assert.notEqual(unmeasured.why, explain(known).why);
});
test('no measured response with the indicator is not described as a comparison of imaginary returns', () => {
  const row = fixtures.find((row: any) => row.experiment.unreadIndicator);
  const missing = explain(row);
  assert.match(missing.why, /0 measurements with the current indicator/);
  const measured = structuredClone(row); measured.experiment.unreadIndicator.stationary = 2; measured.experiment.unreadIndicator.moved = 1;
  assert.match(explain(measured).why, /2 stationary returns and 1 changed return/);
});
test('an evidence-bound cause can be rendered without adding an artificial coordinate', () => {
  const ref = 'choice-test:epoch:1:revision:1:frame:abcdef';
  const clause = action('require', { subject: noun('comparison'), object: noun('arrangement', { modifier: 'same' }) });
  const raw = choiceRationale('test.precondition', clause, { controlAvailable: true, preparationAbsent: true }, [ref]);
  const captured = captureChoiceRationale(raw, { observationRef: ref, level: 1, sequence: 0, stepIndex: 0 })!;
  assert.equal(resolutionSentence(clause, []), undefined);
  assert.equal(resolutionSentence(captured.clause, [], captured), 'The comparison requires the same arrangement.');
  assert.equal(resolutionSentence(action('complete', { subject: noun('level') }), [], captured), undefined);
  assert.equal(captureChoiceRationale({ ...raw, evidence: [] }, captured.capturedAt), undefined);
});
