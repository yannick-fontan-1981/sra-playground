import assert from 'node:assert/strict';
import test from 'node:test';
import { fieldCarryStepChoice } from '../src/sic/choice-field-carry-step.ts';
import type { FieldCarryPlan } from '../src/sic/observed-field-carry.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = 'trial:epoch:1:revision:2:frame:aabc';
const right = { action_ref: 'ACTION4', data: {} };
const details = { placed: ['13,10'], addedSupport: false, movedSupport: false, onSupport: false };
const pose = (actor: string, bodies: string[]) => ({ actor, bodies, hazards: [], supports: [] });
function plan(): FieldCarryPlan {
  return { label: '', observe: false, evidence: [ref], target: '13,10', marks: { '13,10': [2], '19,7': [3] },
    memory: { profile: { phase: [1,1], radius: 2, floor: 4, ink: 6, wall: 2 },
      controls: { ACTION4: { delta: [1,0], ref } }, tried: [], witness: ref, body: '5,4,5', support: '2,1,2', supportRef: ref },
    bridge: { key: 'trial', commands: 5, controls: ['13,10','19,7'] },
    start: pose('7,7', ['7,10','10,10']),
    steps: [{ action: right, after: pose('10,7', ['10,10','13,10']) },
      { action: right, after: pose('13,7', ['13,10','16,10']) }] };
}
function read(p: FieldCarryPlan) {
  const c = fieldCarryStepChoice(p, 0, details, '22,16', 3, [{ at: '19,16', marks: ['13,10','19,7'], closed: true, occupied: [] }]);
  return { why: renderSentence(c.clause), check: c.expected && renderSentence(c.expected), facts: c.facts };
}

test('A shared row keeps each ordered pair even when the lead piece vacates the following destination', () => {
  const p = plan(), a = read(p);
  assert.match(a.check!, /row 4, column 3 moves to row 4, column 4.*row 4, column 4 moves to row 4, column 5/);
  assert.match(a.why, /piece at row 4, column 4 onto the mark at row 4, column 5/);
  assert.doesNotMatch(a.why, /release/);
  p.steps[1]!.after = pose('13,7',['10,10','16,10']);
  assert.match(read(p).why, /next move would release this mark/);
  p.steps.pop();
  assert.doesNotMatch(read(p).why, /release/);
  p.memory.supportRef = 'missing';
  assert.equal(read(p).check, undefined);
});

test('An alignment requires both projected bodies in one column inside the selected prefix', () => {
  const p = plan();
  p.start = pose('7,7', ['7,10','10,13']);
  p.steps[0]!.after = pose('10,7', ['10,10','13,13']);
  p.steps[1]!.after = pose('13,7', ['13,10','13,13']);
  assert.match(read(p).why, /prepare the alignment at row 4, column 5/);
  p.steps[1]!.after = pose('13,7', ['13,10','16,13']);
  assert.doesNotMatch(read(p).why, /alignment/);
});

test('A crowded transfer keeps distinct weights, the stationary checks and each ordered pair', () => {
  const p = plan();
  p.marks['1,1'] = [4];
  p.marks['4,1'] = [5];
  p.start.bodies.push('1,1','4,1');
  p.steps[0]!.after.bodies.push('1,1','4,1');
  const check = read(p).check!;
  assert.match(check, /Follow the piece at row 4, column 3 to row 4, column 4\. Follow the piece at row 4, column 4 to row 4, column 5/);
  assert.match(check, /Both held marks should stay occupied/);
});
