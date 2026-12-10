import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { explainPullCircuitStep } from '../src/sic/pull-circuit-explanation.ts';
import { pullCircuitChoiceFromFacts } from '../src/sic/choice-pull-circuit-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const fixtures = JSON.parse(readFileSync(new URL('./fixtures/sic-choice-transport-decisions.json', import.meta.url), 'utf8')).decisions;
const fixture = (name: string) => structuredClone(fixtures.find((r: any) => r.criterion === 'circuit.' + name));

function read(row: any) {
  const raw = explainPullCircuitStep(row.plan, row.index, row.evidence).choice;
  const captured = captureChoiceRationale(raw,
    { observationRef: row.ref, sequence: row.sequence, level: row.level, stepIndex: row.index });
  assert.ok(captured?.expected);
  assert.deepEqual(pullCircuitChoiceFromFacts(raw.facts as Parameters<typeof pullCircuitChoiceFromFacts>[0], raw.evidence), raw);
  return { why: renderSentence(captured.clause), check: renderSentence(captured.expected) };
}

test('a walk sets up a later pull but does not check its destination prematurely', () => {
  const row = fixture('reach_gate_or_pull_stance');
  const { why, check } = read(row);
  assert.match(why, /Up can move the controlled piece to row 12, column 9/);
  assert.match(why, /adjacent piece at row 12, column 8/);
  assert.match(check, /movable pieces stay in place/);
  assert.doesNotMatch(check, /column 8|column 10/);
  row.index++;
  const pull = read(row);
  assert.match(pull.why, /Right can pull the movable piece from row 12, column 8 to row 12, column 9/);
  assert.match(pull.check, /controlled piece reaches row 12, column 10 and the movable piece reaches row 12, column 9/);
});

test('a real pull releases one shared mark and reverses two passages before a later crossing', () => {
  const row = fixture('release_linked_gate');
  const p = row.plan;
  // Add an inverse gate on the same mark. Its future crossing is in the projection only.
  p.field.gates[1].marks = [...p.field.gates[0].marks];
  p.field.gates[1].closesOnContact = false;
  p.steps[row.index - 1].after.closed[1] = false;
  p.steps[row.index].after.closed[1] = true;
  const crossing = { action: { action_ref: 'ACTION4', data: {} }, after: { ...p.steps[row.index].after, actor: p.field.gates[0].at } };
  p.choicePath = [...p.steps, crossing];
  const { why, check } = read(row);
  assert.match(why, /Up can pull the movable piece from the control at row 11, column 9 to row 10, column 9/);
  assert.match(why, /release can open the upper passage.*and close the lower passage/);
  assert.match(why, /projected route uses the upper passage.*for a later crossing/);
  assert.match(check, /controlled piece reaches row 9, column 9 and the movable piece reaches row 10, column 9/);
  assert.match(check, /control at row 11, column 9 becomes empty/);
  assert.match(check, /upper passage at row 9, column 10 opens and the lower passage at row 12, column 12 closes/);
  delete p.choicePath;
  assert.doesNotMatch(read(row).why, /later crossing/);
  assert.equal(read(row).check, check);
});

test('the exit check distinguishes a stationary load from the actor and requires official completion', () => {
  const row = fixture('walk_through_open_gates');
  row.index = row.plan.steps.length - 1;
  const { why, check } = read(row);
  assert.match(why, /onto the exit at row 12, column 13/);
  assert.match(check, /reaches the exit at row 12, column 13/);
  assert.match(check, /a movable piece keeps the control/);
  assert.match(check, /game records level completion/);
  row.index--;
  assert.doesNotMatch(read(row).check, /completion/);
});

test('a hidden gate is checked for its orientation before a shift is claimed', () => {
  const { why, check } = read(fixture('uncover_ambiguous_gate'));
  assert.match(why, /reveal its orientation to distinguish 4 compatible orientations/);
  assert.match(check, /orientation of the passage at row 9, column 8 becomes visible/);
  assert.doesNotMatch(check, /opens|closes|shift/);
});
