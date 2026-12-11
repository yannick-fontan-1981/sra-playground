import assert from 'node:assert/strict';
import test from 'node:test';
import { fieldCarryStepChoice } from '../src/sic/choice-field-carry-step.ts';
import { captureChoiceRationale, choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import type { FieldCarryPlan } from '../src/sic/observed-field-carry.ts';

const ref = 'fixture:epoch:1:revision:8:frame:ac';
const earlier = 'fixture:epoch:1:revision:4:frame:bb';
const right = { action_ref: 'ACTION4', data: {} };
const plain = { placed: [], addedSupport: false, movedSupport: false, onSupport: false };
function plan(): FieldCarryPlan {
  return { label: '', evidence: [ref, earlier], observe: false, target: '22,10', marks: {},
    memory: { profile: { phase: [1,1], ink: 7, floor: 2, wall: 4, radius: 1 }, tried: [],
      controls: { ACTION4: { delta: [1,0], ref: earlier } }, witness: earlier, body: '5,3,5' },
    start: { actor: '4,7', bodies: ['10,10','22,13'] },
    steps: [
      { action: right, after: { actor: '7,7', bodies: ['10,10','22,13'] } },
      { action: right, after: { actor: '10,7', bodies: ['13,10','22,13'] } }
    ] };
}

test('A carry prepares contact. Only a witnessed and freshly checked return can justify continuation', () => {
  const p = plan();
  p.composition = { key: 'pair', signatures: ['one','two'], target: ['19,10','22,10'],
    searches: [{ kind: 'exit', found: false, commands: null }, { kind: 'interaction', found: true, commands: 9 }] };
  const raw = fieldCarryStepChoice(p, 1, { ...plain, placed: ['13,10'] }, '19,16', 3);
  const at = { observationRef: ref, sequence: 7, level: 1, stepIndex: 1 };
  const prior = { action: 7, observationRef: ref, matched: true, reason: 'local_carry_witnessed', guard: 'local_carry_premises_witnessed' };
  const c = captureChoiceRationale(raw, at, prior)!;
  const why = renderSentence(choiceReasonClause(c));
  assert.match(why, /Action 7 matched the planned move.*Right should carry the piece at row 4, column 4 toward the other piece/);
  assert.match(why, /prepares contact at row 4, column 7 and row 4, column 8.*remains unknown/);
  assert.match(renderSentence(c.expected!), /outline reaches row 3, column 4.*piece at row 4, column 4 reaches row 4, column 5/);
  assert.equal(captureChoiceRationale(raw, at, { ...prior, matched: false }), undefined);
  assert.doesNotMatch(renderSentence(choiceReasonClause(captureChoiceRationale(raw, at, { ...prior, matched: null })!)), /matched the planned move/);
  p.memory.witness = 'absent';
  assert.doesNotMatch(renderSentence(fieldCarryStepChoice(p, 1, plain, '19,16', 3).clause), /toward the other/);
});

test('A planned reflection is a future route step only within the selected prefix', () => {
  const p = plan();
  p.reflectiveRoute = true;
  p.memory.mirror = { action: 'ACTION5', ref: earlier, previewInk: 6 };
  p.steps.push({ action: { action_ref: 'ACTION5', data: {} }, after: { actor: '19,7', bodies: ['13,10','22,13'] } });
  const read = () => renderSentence(fieldCarryStepChoice(p, 1, { ...plain, placed: ['13,10'] }, p.target, 3).clause);
  assert.match(read(), /prepares a reflection of the outline from row 3, column 4 to row 3, column 7/);
  p.memory.mirror.ref = 'absent';
  assert.doesNotMatch(read(), /prepares a reflection/);
  p.memory.mirror.ref = earlier;
  p.steps.pop();
  assert.doesNotMatch(read(), /prepares a reflection/);
});

test('An open passage with a free mark starts a new route at the real outline and moves a different support', () => {
  const p = plan();
  p.memory.support = '7,6,7';
  p.memory.supportAt = '16,16';
  p.memory.supportRef = ref;
  p.marks = { '16,7': [3], '7,10': [3] };
  p.bridge = { key: 'cross', commands: 9 };
  p.start = { actor: '7,7', bodies: ['16,7'], supports: ['16,16','7,4'], hazards: [] };
  p.steps = [{ action: right, after: { actor: '10,7', bodies: ['16,7'], supports: ['16,16','10,4'], hazards: [] } }];
  const gate = { at: '13,13', closed: false, marks: ['16,7','7,10'], occupied: ['16,7'] };
  const read = () => renderSentence(fieldCarryStepChoice(p, 0, { ...plain, movedSupport: true, supportAt: '10,4' },
    '22,16', 3, [gate]).clause);
  assert.match(read(), /passage at row 5, column 5 is open although the outline stays beside the mark at row 4, column 3/);
  assert.match(read(), /new route from row 3, column 3.*Right should move the support at row 2, column 3/);
  gate.occupied.push('7,10');
  assert.doesNotMatch(read(), /is open/);
  const cover = { ...gate, at:'7,10', closed:true };
  const fromBarrier = fieldCarryStepChoice(p, 0, { ...plain, movedSupport: true, supportAt: '10,4' },
    '22,16', 3, [gate,cover]);
  assert.match(renderSentence(fromBarrier.clause), /open although the outline stays beside the mark/);
  assert.doesNotMatch(renderSentence(fromBarrier.clause), /is empty/);
  gate.occupied.pop();
  gate.closed = true;
  assert.doesNotMatch(read(), /is open/);
  gate.closed = false;
  p.memory.supportRef = earlier;
  assert.doesNotMatch(read(), /is open/);
});

test('A stationary pattern holding another mark prevents a body-only total', () => {
  const p = plan();
  p.start = { ...p.start, supports: [], hazards: ['7,13'] };
  p.steps[0]!.after = { ...p.steps[0]!.after, supports: [], hazards: ['7,13'] };
  p.steps[1]!.after = { ...p.steps[1]!.after, supports: [], hazards: ['7,13'] };
  const prior = () => fieldCarryStepChoice(p, 1, { ...plain, placed: ['13,10'] }, '19,16', 3).facts.previousCarry;
  p.marks = { '22,13': [3], '7,13': [3] };
  assert.equal(prior(), 'positions');
  p.marks = { '22,13': [3], '16,13': [3] };
  assert.equal(prior(), 'held');
});
