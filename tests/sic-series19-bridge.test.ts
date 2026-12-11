import assert from 'node:assert/strict';
import test from 'node:test';
import { fieldCarryStepChoice } from '../src/sic/choice-field-carry-step.ts';
import type { FieldCarryPlan } from '../src/sic/observed-field-carry.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = 'r:epoch:1:revision:7:frame:abcd';
const earlier = 'r:epoch:1:revision:1:frame:beef';
const details = { placed: [], addedSupport: false, movedSupport: false, onSupport: false };
const plan = (): FieldCarryPlan => ({
  observe: false, label: '', evidence: [ref, earlier], target: '10,10', marks: { '1,7': [1], '10,10': [2] },
  memory: { profile: { phase: [1, 1], radius: 2, floor: 2, ink: 3, wall: 1 }, tried: [],
    controls: { ACTION1: { delta: [0, -1], ref } }, witness: earlier, body: '2,5,2', support: '7,7,7',
    supportRef: earlier, mobile: { '6,5,6': earlier }, mirror: { action: 'ACTION5', ref: earlier, previewInk: 5 } },
  start: { actor: '7,10', bodies: ['1,7'], hazards: ['10,13'], supports: [] },
  steps: [{ action: { action_ref: 'ACTION1', data: {} },
    after: { actor: '7,7', bodies: ['1,7'], hazards: ['10,10'], supports: [] } }],
  bridge: { key: 'hold', linked: true, commands: 1, controls: ['10,10'], probeAt: 0 },
});

const read = (p: FieldCarryPlan, closed = true) => fieldCarryStepChoice(p, 0, details, '19,7', 3,
  [{ at: '16,4', marks: ['10,10'], closed, occupied: closed ? [] : ['10,10'] }]);

test('an occupation can test a passage without yet establishing that it opened', () => {
  const c = read(plan());
  assert.ok(captureChoiceRationale(c, { observationRef: ref, sequence: 6, level: 1, stepIndex: 0 }));
  assert.match(renderSentence(c.clause), /pattern at row 5, column 4 onto the mark at row 4, column 4/);
  assert.match(renderSentence(c.expected!), /whether the passage at row 2, column 6 opens or a new support appears/);
  assert.match(renderSentence(c.expected!), /mark at row 3, column 1 remains occupied/);
  const missing = plan();
  missing.memory.mobile = { '6,5,6': 'missing' };
  assert.equal(read(missing).expected, undefined);
  const wrong = plan();
  wrong.steps[0]!.after.actor = '10,7';
  assert.equal(read(wrong).expected, undefined);
});

test('a reflected landing uses a passage only with evidence for the holder and the reflection', () => {
  const p = plan();
  p.bridge = { key: 'passage', linked: true, commands: 1 };
  p.start = { actor: '7,7', bodies: ['1,7'], hazards: ['10,10'], supports: [] };
  p.steps = [{ action: { action_ref: 'ACTION5', data: {} }, after: { ...p.start, actor: '16,4' } }];
  p.target = '16,4';
  const c = read(p, false);
  assert.match(renderSentence(c.clause), /passage at row 2, column 6 should stay open while the mark at row 4, column 4 remains occupied/);
  assert.doesNotMatch(renderSentence(read(p).clause), /stay open/);
  p.memory.mirror!.ref = 'uncited';
  assert.equal(read(p, false).expected, undefined);
});

test('a combined test identifies the mark which must stay occupied', () => {
  const p = plan();
  p.bridge!.controls = ['1,7','10,10'];
  assert.match(renderSentence(read(p).clause), /test access.*while the mark at row 3, column 1 remains occupied/);
});

test('the crossing names a future use of the same support only inside the selected prefix', () => {
  const p = plan();
  p.start = { actor: '7,10', bodies: [], hazards: [], supports: ['10,10','16,16'] };
  p.bridge = { key: 'pass', linked: false, commands: 3 };
  p.target='13,7';
  p.steps = [
    { action: { action_ref:'ACTION1', data:{} }, after: { actor:'7,7', bodies:[], hazards:[], supports:['10,7','16,16'] } },
    { action: { action_ref:'ACTION4', data:{} }, after: { actor:'10,7', bodies:[], hazards:[], supports:['10,7','16,16'] } }
  ];
  const why = () => renderSentence(fieldCarryStepChoice(p, 0,
    { ...details, movedSupport:true, supportAt:'10,7' }, '13,7', 3).clause);
  assert.match(why(), /needs this support at row 3, column 4/);
  p.steps[1]!.after.actor = '16,16';
  assert.doesNotMatch(why(), /needs this support/);
  p.steps.pop();
  assert.doesNotMatch(why(), /needs this support/);
});
