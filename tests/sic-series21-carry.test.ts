import assert from 'node:assert/strict';
import test from 'node:test';
import { fieldCarryStepChoice } from '../src/sic/choice-field-carry-step.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import type { FieldCarryPlan } from '../src/sic/observed-field-carry.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = 'test:epoch:1:revision:7:frame:abcd';
const witness = 'test:epoch:1:revision:2:frame:beef';
const right = { action_ref: 'ACTION4', data: {} };
const exit = '31,16';

function plan(weight: string): FieldCarryPlan {
  return {
    label: '', evidence: [ref, witness], observe: false, marks: { '16,13': [4] }, target: '16,13',
    memory: { profile: { phase: [1,1], ink: 7, floor: 2, wall: 4, radius: 1 },
      controls: { ACTION4: { delta: [1,0], ref } }, tried: [], witness, body: '5,3,5' },
    start: { actor: '4,7', bodies: [weight] },
    steps: ['7,7','10,7'].map(actor => ({ action: right, after: { actor, bodies: [weight] } })),
    composition: { key: 'fixture', signatures: ['shape'], target: ['16,13','16,13'], opens: ['22,16'],
      searches: [{ kind: 'access', found: true, commands: 10 }] },
  };
}
function read(p: FieldCarryPlan, supportAt?: string) {
  const before = p.steps[0]!.after, after = p.steps[1]!.after;
  const placed = after.bodies.filter(k => !before.bodies.includes(k));
  const raw = fieldCarryStepChoice(p, 1, { placed, movedSupport: !!supportAt, supportAt,
    addedSupport: false, onSupport: false }, exit, 3);
  const choice = captureChoiceRationale(raw, { observationRef: ref, sequence: 6, level: 1, stepIndex: 1 });
  assert.ok(choice);
  return { why: renderSentence(choice.clause), check: choice.expected && renderSentence(choice.expected) };
}

test('The reflection identifies a stationary holder once and keeps unmarked pieces distinct', () => {
  const p = plan('16,13');
  delete p.composition;
  p.target = exit;
  p.reflectiveRoute = true;
  p.memory.mirror = { action: 'ACTION5', previewInk: 6, ref: witness };
  p.steps[1] = { action: { action_ref: 'ACTION5', data: {} }, after: { actor: '19,4', bodies: ['16,13'] } };
  const { check } = read(p);
  assert.match(check!, /reaches row 2, column 7 while the movable piece stays on the mark/);
  assert.equal(check!.match(/row 5, column 6/g)?.length, 1);
  for (const step of p.steps) step.after.bodies.push('25,7');
  assert.match(read(p).check!, /mark.*remains occupied.*row 3, column 9 stay in place/);
  p.memory.mirror.ref = 'absent';
  assert.equal(read(p).check, undefined);
});

test('Approach, entry into range and remaining still inside the outline are distinct', () => {
  assert.match(read(plan('16,7')).why, /approach the piece.*outside the outline/);
  const entry = read(plan('13,7'));
  assert.match(entry.why, /outline would reach the piece.*target is the mark/);
  assert.match(entry.check!, /movable piece at row 3, column 5 stays in place/);
  assert.doesNotMatch(entry.why, /carry/);
  const inside = read(plan('7,10'));
  assert.match(inside.why, /reposition.*stays in place/);
  assert.doesNotMatch(inside.why, /outside/);
});

test('A projected carry can approach, align or detour without claiming a completed placement', () => {
  const p = plan('7,10');
  p.steps[1]!.after.bodies = ['10,10'];
  assert.match(read(p).why, /reduce the distance to the mark/);
  for (const [mark, expected] of [['10,13', /align the piece with the mark/], ['4,13', /9 commands remain/]] as const) {
    p.target = mark;
    p.composition!.target = [mark, mark];
    p.marks = { [mark]: [4] };
    assert.match(read(p).why, expected);
  }
  assert.doesNotMatch(read(p).why, /reduce|align/);
  p.memory.witness = 'absent';
  assert.equal(read(p).check, undefined);
});

test('Grouping a support and moving pieces keeps every ordered pair and both held marks in Check', () => {
  const p = plan('7,10');
  delete p.composition;
  p.memory.support = '7,6,7';
  p.memory.supportRef = witness;
  p.marks['22,4'] = [3];
  p.bridge = { key: 'cross', commands: 5, controls: ['16,13','22,4'] };
  p.steps[0]!.after = { actor: '7,7', bodies: ['7,10','10,10','16,13','22,4'], supports: ['7,4'], hazards: [] };
  p.steps[1]!.after = { actor: '10,7', bodies: ['10,10','13,10','16,13','22,4'], supports: ['10,4'], hazards: [] };
  const { why, check } = read(p, '10,4');
  assert.match(why, /Right should move 2 pieces and the support.*together/);
  assert.match(check!, /row 4, column 3 should reach row 4, column 4.*row 4, column 4 should reach row 4, column 5/);
  assert.match(check!, /support at row 2, column 3 should reach row 2, column 4/);
  assert.match(check!, /marks at row 5, column 6 and row 2, column 8 should remain occupied/);
  assert.equal(read(p, '13,4').check, undefined);
});
