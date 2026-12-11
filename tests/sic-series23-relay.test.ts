import test from 'node:test';
import assert from 'node:assert/strict';
import { contactLeg } from '../src/sic/contact-leg.ts';
import { fieldCarryStepChoice } from '../src/sic/choice-field-carry-step.ts';
import { action, check, renderSentence } from '../src/sic/reasoning-english.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import type { FrontierContact } from '../src/sic/contact-frontier.ts';
import type { FieldCarryPlan } from '../src/sic/observed-field-carry.ts';

const ref = 'sample:epoch:2:revision:5:frame:abcd';
const prior = 'sample:epoch:1:revision:1:frame:efab';
const right = { action_ref: 'ACTION4', data: {} };
const details = { placed: [], addedSupport: false, movedSupport: false, onSupport: false };

test('A push opens the way to the launch, without projecting an unsupported handoff', () => {
  const fixed = { peerFrom: 17, peerTo: 17 };
  const steps = [
    { ...fixed, op: 'ACTION4', from: 0, to: 1, role: 'block', placed: 2 },
    { ...fixed, op: 'ACTION2', from: 1, to: 7 },
    { ...fixed, op: 'ACTION5', from: 7, to: 7, peerTo: 4 },
  ];
  const c = { width: 6, origin: [1,1], pitch: [6,6], actor: 'shape', priorContact: prior,
    project: { purpose: 'reach_goal', site: 4, steps },
    relay: { transfer: 'ACTION5', plan: { steps, design: { remote: 4, landing: 17 } } } };
  const read = () => contactLeg(c as unknown as FrontierContact, 0, undefined, check(action('move')));
  const why = renderSentence(read()!.why);
  assert.match(why, /Push the object from row 1, column 2 to row 1, column 3 with Right/);
  assert.match(why, /opening to reach row 2, column 2 to transfer the piece at row 3, column 6 to row 1, column 5/);
  steps[2]!.peerTo = 5;
  assert.equal(read(), undefined);
});

function carry(): FieldCarryPlan {
  return { label: '', observe: false, evidence: [ref, prior], target: '4,13', marks: { '4,13': [7] },
    memory: { profile: { phase: [1,1], radius: 1, floor: 4, ink: 6, wall: 2 },
      controls: { ACTION4: { delta: [1,0], ref } }, tried: [], witness: prior, body: '5,4,5' },
    composition: { key: 'example', target: ['4,13','4,13'], signatures: ['tile'], opens: ['22,10'],
      searches: [{ kind: 'exit', found: false, commands: null }, { kind: 'access', found: true, commands: 9 }] },
    start: { actor: '7,7', bodies: ['7,10'] },
    steps: [{ action: right, after: { actor: '10,7', bodies: ['10,10'] } }] };
}

test('A detour tests a possible link to the closed route, without claiming progress toward the mark', () => {
  const p = carry();
  const read = () => fieldCarryStepChoice(p, 0, { ...details, placed: ['10,10'] }, '22,16', 3);
  const why = () => renderSentence(read().clause);
  assert.match(why(), /passage at row 4, column 8 may require a piece on the mark at row 5, column 2/);
  assert.doesNotMatch(why(), /reduce|align|commands remain/);
  p.composition!.searches!.shift();
  assert.doesNotMatch(why(), /passage/);
  p.memory.witness = 'lost';
  assert.equal(read().expected, undefined);
});

test('An exit detour does not claim a shorter distance, even with a stable holder', () => {
  const p = carry();
  p.target = '4,13';
  p.composition!.searches = [{ kind: 'exit', found: true, commands: 5 }];
  p.start.bodies = ['4,13'];
  p.steps[0]!.after.bodies = ['4,13'];
  const read = () => renderSentence(fieldCarryStepChoice(p, 0, details, p.target, 3).clause);
  assert.match(read(), /planned route leads to the exit.*mark.*should remain occupied/);
  assert.doesNotMatch(read(), /approach/);
  p.target = '16,13';
  assert.match(read(), /approach the exit at row 5, column 6 through row 3, column 4/);
});

test('A joint movement keeps each source and destination. Only the complete set of held marks can be grouped', () => {
  const p = carry();
  delete p.composition;
  p.memory.support = '1,2,1';
  p.memory.supportRef = prior;
  p.marks = { '4,13': [1], '16,13': [2], '22,4': [3] };
  p.bridge = { key: 'hold', commands: 4, controls: ['4,13'], linked: true, probeAt: 3 };
  p.start = { actor: '7,7', bodies: ['7,10','10,10','16,13','22,4'], hazards: [], supports: ['7,4'] };
  p.steps[0]!.after = { actor: '10,7', bodies: ['10,10','13,10','16,13','22,4'], hazards: [], supports: ['10,4'] };
  const read = (closed = true) => fieldCarryStepChoice(p, 0, { ...details, movedSupport: true,
    supportAt: '10,4', placed: ['13,10'] }, '22,16', 3, [{ at: '13,16', marks: ['4,13'], closed, occupied: [] }]);
  const raw = read();
  assert.ok(captureChoiceRationale(raw, { level: 2, sequence: 4, stepIndex: 0, observationRef: ref }));
  const expected = renderSentence(raw.expected!);
  assert.match(renderSentence(raw.clause), /passage at row 6, column 5 may open when the mark at row 5, column 2 is occupied/);
  assert.match(expected, /row 4, column 3 should reach row 4, column 4.*row 4, column 4 should reach row 4, column 5/);
  assert.match(expected, /support at row 2, column 3 should reach row 2, column 4.*Both held marks should remain occupied/);
  assert.doesNotMatch(renderSentence(read(false).clause), /may open/);
  p.marks['7,10'] = [2];
  assert.match(renderSentence(read().expected!), /marks at row 5, column 6 and row 2, column 8 should remain occupied/);
});
