import assert from 'node:assert/strict';
import test from 'node:test';
import { carryCheck } from '../src/sic/check-carry-en.ts';
import { carryReason } from '../src/sic/reason-carry-en.ts';
import { carryChoiceRationale, type CarryChoiceFacts } from '../src/sic/choice-navigation-rationales.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';

const observationRef = 'probe:epoch:2:revision:12:frame:1234567890abcdef';
const at = { observationRef, sequence: 7, level: 2, stepIndex: 0 };
const initial: CarryChoiceFacts = {
  command: 'ACTION4', phase: 'measure_transport_control', actor: null,
  object: [20, 6, 24, 10], frame: [3, 34, 9, 40], held: null, movedTogether: false,
  nominalCloser: false, alternatives: [{ command: 'ACTION4', closer: false }],
};
const project = (facts: CarryChoiceFacts) => carryCheck(
  captureChoiceRationale(carryChoiceRationale(facts, [observationRef]), at)!, []);

test('unmeasured input cannot presuppose a displacement or a known piece', () => {
  assert.equal(project(initial), 'Which shape, if any, does Right move? Record the direction and the distance in pixels.');
  const toward: CarryChoiceFacts = { ...initial, nominalCloser: true,
    actor: [2, 5, 6, 9], alternatives: [{ command: 'ACTION4', closer: true }] };
  assert.match(project(toward)!, /whether the piece at pixel \(2, 5\) approaches the object/);
  assert.equal(project({ ...toward, alternatives: initial.alternatives }), undefined);
  assert.equal(project({ ...toward, actor: null }), undefined);
  assert.equal(project({ ...toward, actor: [3, 4, 2, 6] }), undefined);
});

test('approach requires a matching measured projection and an independently fixed object', () => {
  const approach: CarryChoiceFacts = { ...initial, phase: 'approach_matching_object',
    actor: [2, 6, 6, 10], beforeDistance: 18, afterDistance: 12,
    alternatives: [{ command: 'ACTION4', distance: 12 }] };
  assert.match(project(approach)!, /object stays at pixel \(20, 6\).*piece closes the gap to 12 pixels/);
  assert.equal(project({ ...approach, afterDistance: 6 }), undefined);
  assert.equal(project({ ...approach, beforeDistance: 11 }), undefined);
  assert.equal(project({ ...approach, held: initial.object! }), undefined);
});

const contact: CarryChoiceFacts = { ...initial, phase: 'test_transport_interaction',
  actor: [16, 6, 20, 10], command: 'ACTION5', alternatives: [] };
const attached: CarryChoiceFacts = { ...contact, phase: 'carry_toward_frame', command: 'ACTION3',
  held: [13, 2, 17, 6], interaction: 'ACTION5', beforeDistance: 42, afterDistance: 38,
  alternatives: [{ command: 'ACTION3', distance: 38 }] };

test('contact does not prove attachment and a stationary trial does not refute it', () => {
  assert.match(project(contact)!, /piece stays in place\. If so, test the attachment/);
  assert.equal(project({ ...contact, actor: [1, 1, 2, 2] }), undefined);
  const trial = project(attached)!;
  assert.match(trial, /If Left moves the piece.*object at pixel \(13, 2\).*same direction.*inconclusive/);
  assert.doesNotMatch(trial, /20, 6|4 pixels|39 pixels/);
  const retry = project({ ...attached, phase: 'measure_transport_control', command: 'ACTION2',
    nominalCloser: true, alternatives: [{ command: 'ACTION2', closer: true }] })!;
  assert.match(retry, /After Down, measure.*same distance in the same direction/);
  assert.match(project({ ...attached, movedTogether: true })!, /move together toward the frame.*38 pixels/);
});

test('delivery needs joint motion, contact with the frame and the same interaction', () => {
  const release: CarryChoiceFacts = { ...attached, phase: 'test_delivery_at_frame',
    actor: [8, 35, 12, 39], held: [4, 34, 8, 38], movedTogether: true, command: 'ACTION5' };
  assert.match(project(release)!, /After Space.*frame at pixel \(3, 34\) or the game confirms progress/);
  assert.equal(project({ ...release, movedTogether: false }), undefined);
  assert.equal(project({ ...release, held: attached.held }), undefined);
  assert.equal(project({ ...release, interaction: 'ACTION7' }), undefined);
  assert.equal(project({ ...release, command: 'ACTION1' }), undefined);
});

const reason = (facts: CarryChoiceFacts) => carryReason(
  captureChoiceRationale(carryChoiceRationale(facts, [observationRef]), at)!, []);

test('probe ties follow the recorded order, not an arbitrary directional preference', () => {
  const trial: CarryChoiceFacts = { ...initial, actor: [5, 12, 9, 16], nominalCloser: true,
    alternatives: [{ command: 'ACTION4', closer: true }, { command: 'ACTION1', closer: true }] };
  assert.match(reason(trial)!, /Right and Up point toward the object. Right comes first/);
  assert.equal(reason({ ...trial, alternatives: [...trial.alternatives!].reverse() }), undefined);
  assert.equal(reason({ ...trial, alternatives: [...trial.alternatives!, ...trial.alternatives!] }), undefined);
  assert.equal(reason({ ...trial, nominalCloser: false }), undefined);
});

test('a projected distance is neither an observed displacement nor proof of joint movement', () => {
  assert.match(reason(attached)!, /Left tests whether they move together.*from 42 to 38 pixels/);
  assert.doesNotMatch(reason(attached)!, /4 pixels|has moved with|20, 6/);
  const carry: CarryChoiceFacts = { ...attached, movedTogether: true,
    alternatives: [{ command: 'ACTION3', distance: 38 }, { command: 'ACTION2', distance: 38 }] };
  assert.match(reason(carry)!, /has moved with the piece.*Left and Down tie.*Left comes first/);
  assert.equal(reason({ ...carry, alternatives: [...carry.alternatives!, { command: 'ACTION4', distance: 37 }] }), undefined);
  assert.equal(reason({ ...carry, afterDistance: 50 }), undefined);
  assert.equal(reason({ ...carry, held: null }), undefined);
});

test('reusing an interaction is a hypothesis conditioned on contact, not delivery', () => {
  assert.match(reason(contact)!, /can try Space to pick it up/);
  const release: CarryChoiceFacts = { ...attached, phase: 'test_delivery_at_frame',
    actor: [8, 35, 12, 39], held: [4, 34, 8, 38], movedTogether: true, command: 'ACTION5' };
  assert.match(reason(release)!, /tries Space again to see if the pickup command can release it here/);
  assert.equal(reason({ ...release, held: attached.held }), undefined);
  assert.equal(reason({ ...release, interaction: 'ACTION7' }), undefined);
});
