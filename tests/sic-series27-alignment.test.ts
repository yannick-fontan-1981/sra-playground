import assert from 'node:assert/strict';
import test from 'node:test';
import { patternStepChoiceRationale, type PatternStepChoiceFacts } from '../src/sic/choice-pattern-step-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { selectedAlignmentReading } from '../src/sic/selected-alignment-reading.ts';

const prior = 'sample:epoch:1:revision:3:frame:0000000000000001';
const now = 'sample:epoch:2:revision:8:frame:0000000000000002';
const palette = ['#ff0000', '#1e93ff'];
const facts: PatternStepChoiceFacts = {
  intent: 'align', stack: true, knownBuried: false, selected: true, color: 0,
  from: [0, 2], next: [1, 2], goal: [2, 2], routeLength: 2, command: 'ACTION4', controlDelta: [1, 0],
  controlRef: prior, alternative: { color: 1, selected: false, routeLength: 1 },
  alternativeFrom: [3, 3], alternativeGoal: [3, 2],
  goals: [{ cell: [2, 2], color: 0 }, { cell: [3, 2], color: 1 }],
  piles: { '0,2': { colors: [0] }, '3,3': { colors: [1] } },
};
function read(change: Partial<PatternStepChoiceFacts> = {}, colors = palette) {
  const f = { ...facts, ...change };
  const raw = patternStepChoiceRationale(f, [now, f.controlRef ?? prior]);
  const c = raw && captureChoiceRationale(raw, { level: 2, observationRef: now, sequence: 7, stepIndex: 0 });
  return c && selectedAlignmentReading(c, colors);
}
test('the contrast is an extra selection, even when the other route is shorter', () => {
  assert.match(read()!, /red at row 3, column 3.*blue piece at row 4, column 4.*another click.*Right.*column 2, leaving 1 step /);
  assert.match(read({ goal: [2, 1], routeLength: 3, next: [0, 1], command: 'ACTION1', controlDelta: [0, -1],
    goals: [{ cell: [2, 1], color: 0 }, { cell: [3, 2], color: 1 }] }, [...palette].reverse())!,
    /blue at row 2, column 3.*red piece.*Up.*row 2, leaving 2 steps /);
});
test('detours, unavailable or ambiguous targets, hidden pieces and weak control evidence are refused', () => {
  for (const change of [
    { routeLength: 4 }, { alternative: undefined }, { controlRef: now }, { controlRef: undefined },
    { goals: [...facts.goals as object[], { cell: [2, 2], color: 1 }] },
    { piles: { '0,2': { colors: [0] }, '3,3': { colors: [0, 1] } } },
    { piles: { ...facts.piles as object, '1,2': { colors: [1] } } },
    { controlDelta: [0, -1] as const }, { alternativeGoal: [2, 2] as const },
  ]) assert.equal(read(change), undefined);
  assert.equal(read({}, []), undefined);
});
