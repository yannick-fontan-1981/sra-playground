import assert from 'node:assert/strict';
import test from 'node:test';
import type { FieldCarryPlan } from '../src/sic/observed-field-carry.ts';
import { fieldCarryStepChoice } from '../src/sic/choice-field-carry-step.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = 'fixture:epoch:1:revision:9:frame:abcd';
const earlier = 'fixture:epoch:1:revision:8:frame:aa';
const up = { action_ref: 'ACTION1', data: {} };
const plain = { placed: [], addedSupport: false, movedSupport: false, onSupport: false };

function contact(): FieldCarryPlan {
  const bodies = ['11,23', '47,32'];
  return {
    memory: { profile: { phase: [2, 2], ink: 1, floor: 2, wall: 3, radius: 2 },
      controls: { ACTION1: { delta: [0, -1], ref: earlier } }, tried: ['ACTION1'] },
    start: { actor: '23,38', bodies },
    steps: ['23,35', '23,32'].map(actor => ({ action: up, after: { actor, bodies } })),
    target: '47,20', label: 'fixture', marks: {}, evidence: [ref, earlier], observe: false,
    composition: { key: 'pair', signatures: ['a', 'b'], target: ['44,20', '47,20'],
      searches: [{ kind: 'exit', found: false, commands: null }, { kind: 'interaction', found: true, commands: 38 }] },
  };
}
const read = (p: FieldCarryPlan, i: number, exit?: string) => {
  const before = p.steps[i - 1]?.after ?? p.start;
  const placed = p.steps[i]!.after.bodies.filter(x => !before.bodies.includes(x));
  const c = fieldCarryStepChoice(p, i, { ...plain, placed }, exit, 3);
  const captured = captureChoiceRationale(c, { observationRef: ref, sequence: 8, stepIndex: i, level: 1 });
  assert.ok(captured);
  return { why: renderSentence(captured.clause), check: captured.expected && renderSentence(captured.expected), facts: captured.facts };
};

test('measure an untried command against the outlined piece and its neighbors before assuming a direction', () => {
  const p = contact();
  delete p.composition;
  p.start = { actor: '14,38', bodies: ['26,29', '8,38'] };
  p.target = p.start.actor;
  p.observe = true;
  p.steps = [{ action: up, after: p.start }];
  p.memory.controls = {};
  p.memory.tried = [];
  const { why, check } = read(p, 0);
  assert.match(why, /no measurement for Up.*outline at row 13, column 5/);
  assert.match(check!, /row 10, column 9 and row 13, column 3/);
  assert.doesNotMatch(why + check, /will|directly|controlled/);
  p.memory.tried.push('ACTION1');
  assert.equal(read(p, 0).check, undefined);
});

test('reuse a measured carry only with a cited movement and a piece in the observed outline', () => {
  const p = contact();
  delete p.composition;
  p.memory.witness = ref;
  p.memory.controls.ACTION1!.ref = ref;
  p.start = { actor: '14,35', bodies: ['26,29', '8,35'] };
  p.steps = [{ action: up, after: { actor: '14,32', bodies: ['26,29', '8,32'] } }];
  p.localRoute = { purpose: 'hold_control', commands: 2 };
  p.target = '8,29';
  p.marks = { '8,29': [3, 7, 3] };
  const { why, check } = read(p, 0);
  assert.match(why, /Action 8 moved the outline and a piece together.*mark at row 10, column 3.*Up may carry/);
  assert.match(check!, /row 11, column 5.*row 12, column 3.*row 11, column 3/);
  p.memory.witness = 'uncited';
  assert.equal(read(p, 0).check, undefined);
  p.memory.witness = ref;
  p.memory.profile.radius = 1;
  assert.equal(read(p, 0).check, undefined);
});

test('keep the immediate waypoint separate from two projected sites and the unmeasured effect', () => {
  const p = contact();
  const { why, check } = read(p, 1, '14,20');
  assert.match(why, /no route to the exit.*row 11, column 8.*row 7, column 15 and row 7, column 16.*remains unknown/);
  assert.match(check!, /outline reaches row 11, column 8.*pieces.*stay in place/);
  assert.doesNotMatch(check!, /contact|column 15/);
  p.composition!.target = ['47,20', '47,20'];
  assert.doesNotMatch(read(p, 1).why, /contact/);
  const other = contact();
  other.memory.profile.phase = [0, 2];
  assert.equal(read(other, 1).check, undefined);
  other.memory.profile.phase = [2, 2];
  other.evidence.pop();
  assert.equal(read(other, 1).check, undefined);
});

test('a contact test compares both sites and leaves the physical return open', () => {
  const p = contact();
  p.start = { actor: '44,29', bodies: ['44,23', '47,20'] };
  p.steps = [{ action: up, after: { actor: '44,26', bodies: ['44,20', '47,20'] } }];
  p.composition!.at = 0;
  p.composition!.searches = [{ kind: 'interaction', found: true, commands: 1 }];
  const { why, check } = read(p, 0);
  assert.match(why, /Up may bring 2 pieces into contact/);
  assert.doesNotMatch(why, /no route/);
  assert.match(check!, /row 7, column 15 and row 7, column 16 change.*board changes elsewhere/);
});

test('the final move keeps two occupied marks and counts only commands still to issue', () => {
  const p = contact();
  delete p.composition;
  p.bridge = { key: 'follow_bound_passage', commands: 5, linked: true };
  p.memory.controls = { ACTION3: { delta: [-1, 0], ref: earlier } };
  p.target = '32,56';
  const bodies = ['41,35', '44,35', '20,44'];
  p.marks = { '20,44': [0], '23,20': [1], '44,35': [2], '44,56': [3] };
  p.start = { actor: '47,56', bodies };
  p.steps = [44, 41, 38, 35, 32].map(x => ({ action: { action_ref: 'ACTION3', data: {} }, after: { actor: x + ',56', bodies } }));
  const first = read(p, 0, p.target);
  assert.match(first.why, /All 5 commands remain/);
  assert.doesNotMatch(first.check!, /completion/);
  const last = read(p, 4, p.target);
  assert.deepEqual(last.facts.held, ['20,44', '44,35']);
  assert.match(last.why, /1 of 5 commands remains.*Left.*row 15, column 7 and row 12, column 15/);
  assert.match(last.check!, /row 19, column 11 and the game records level completion/);
  p.bridge.commands = 7;
  assert.equal(read(p, 4, p.target).check, undefined);
});
