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
  assert.equal(read(p, 1, '14,20').check, undefined);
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

function route(): FieldCarryPlan {
  const p = contact();
  delete p.composition;
  p.target = '23,32';
  p.localRoute = { purpose: 'reach_exit', commands: 2 };
  return p;
}

test('ordinary route checks locate stationary pieces and reserve completion for a bound exit', () => {
  const p = route();
  const first = read(p, 0, p.target);
  assert.match(first.check!, /piece with the outline moves from row 13, column 8 to row 12, column 8/);
  assert.match(first.check!, /movable pieces at row 8, column 4 and row 11, column 16 stay in place/);
  assert.doesNotMatch(first.check!, /exit|completion/);
  assert.match(read(p, 1, p.target).check!, /to the exit at row 11, column 8 and the game records level completion/);
  assert.equal(read(p, 0, '23,35').check, undefined);
  assert.equal(read(p, 0).check, undefined);
  p.memory.controls.ACTION1!.ref = 'uncited';
  assert.equal(read(p, 0, p.target).check, undefined);
  p.memory.controls.ACTION1!.ref = earlier;
  p.steps[0]!.after.actor = '23,34';
  assert.equal(read(p, 0, p.target).check, undefined);
});

test('a vacated square filled by the second mover does not make that body stationary', () => {
  const p = route();
  p.memory.witness = earlier;
  p.start.bodies = ['20,32', '20,35'];
  p.steps[0]!.after.bodies = ['20,29', '20,32'];
  const text = read(p, 0, p.target).check!;
  assert.match(text, /at row 11, column 7 reaches row 10, column 7/);
  assert.match(text, /at row 12, column 7 reaches row 11, column 7/);
  assert.doesNotMatch(text, /stay|completion/);
  delete p.memory.witness;
  assert.equal(read(p, 0, p.target).check, undefined);
  p.memory.witness = earlier;
  p.steps[0]!.after.bodies.reverse();
  assert.equal(read(p, 0, p.target).check, undefined);
  p.steps[0]!.after.bodies = ['20,32', '20,32'];
  assert.equal(read(p, 0, p.target).check, undefined);
});

test('the projected reflection can leave the outlined piece still and move a separate piece', () => {
  const p = route();
  delete p.localRoute;
  p.reflectiveRoute = true;
  p.memory.controls = {};
  p.memory.mirror = { action: up.action_ref, ref: earlier, previewInk: 7 };
  p.start.bodies = ['11,23'];
  p.steps[0]!.after = { actor: p.start.actor, bodies: ['17,29'] };
  const text = read(p, 0, p.target).check!;
  assert.match(text, /outline stays at row 13, column 8 while the movable piece moves from row 8, column 4 to row 10, column 6/);
  assert.doesNotMatch(text, /measured|again|will|completion/);
  p.evidence = [ref];
  assert.equal(read(p, 0, p.target).check, undefined);
  p.evidence.push(earlier);
  delete p.reflectiveRoute;
  assert.equal(read(p, 0, p.target).check, undefined);
});

test('a bridge pattern can shift separately from fixed pieces, with ambiguous changes left out', () => {
  const p = route();
  delete p.localRoute;
  p.bridge = { commands: 2, key: 'fixture' };
  p.start = { ...p.start, supports: [], hazards: ['17,38'] };
  p.steps[0]!.after = { ...p.steps[0]!.after, supports: [], hazards: ['17,35'] };
  assert.match(read(p, 0, p.target).check!, /stay in place.*pattern moves from row 13, column 6 to row 12, column 6/);
  p.steps[0]!.after = { ...p.steps[0]!.after, supports: [], hazards: [] };
  assert.equal(read(p, 0, p.target).check, undefined);
  p.start = { actor: p.start.actor, bodies: [] };
  p.steps[0]!.after = { actor: '23,35', bodies: [] };
  delete p.bridge;
  const empty = read(p, 0, p.target).check!;
  assert.match(empty, /piece with the outline moves/);
  assert.doesNotMatch(empty, /movable|stay in place/);
});

test('the approach ends at the reflection point, before any landing is tested', () => {
  const p = route();
  p.localRoute = { purpose: 'reach_reflection', commands: 2 };
  p.marks = { '11,23': [2] };
  const first = read(p, 0, '41,35');
  assert.match(first.why, /planned route reaches row 11, column 8 in 2 moves.*Up would move.*row 12, column 8/);
  assert.match(first.why, /test a reflection from row 11, column 8 toward the exit.*mark at row 8, column 4 should remain occupied/);
  assert.doesNotMatch(first.check!, /reflection|exit/);
  const last = read(p, 1, '41,35');
  assert.match(last.why, /^Up would move.*row 11, column 8.*test a reflection/);
  assert.doesNotMatch(last.why, /2 moves|landing/);
  assert.doesNotMatch(read(p, 0, p.target).why, /test a reflection/);
  p.localRoute.commands++;
  assert.doesNotMatch(read(p, 0, '41,35').why, /test a reflection/);
});

test('the trial binds the visible landing and compares the pieces without assuming success', () => {
  const p = route();
  delete p.localRoute;
  p.reflectionTrial = true;
  p.memory.witness = earlier;
  p.steps = [{ action: { action_ref: 'ACTION5', data: {} }, after: { actor: p.target, bodies: p.start.bodies } }];
  const probe = read(p, 0, '41,35');
  assert.match(probe.why, /visible mark matches the projected landing at row 11, column 8.*Space.*test the reflection from row 13, column 8/);
  assert.match(probe.check!, /whether the piece with the outline appears at row 11, column 8.*pieces at row 8, column 4 and row 11, column 16 stay in place/);
  p.memory.witness = 'uncited';
  assert.equal(read(p, 0, '41,35').check, undefined);
  p.memory.witness = earlier;
  p.target = '20,20';
  assert.equal(read(p, 0, '41,35').check, undefined);
});

test('a local exit route counts the entire path while the check concerns one step', () => {
  const p = route();
  p.target = '23,26';
  p.localRoute!.commands = 4;
  assert.match(read(p, 0, p.target).why, /exit at row 9, column 8 in 4 moves/);
  const next = read(p, 1, p.target);
  assert.match(next.why, /exit at row 9, column 8 in 3 moves.*Up would move.*row 11, column 8/);
  assert.doesNotMatch(next.check!, /completion|exit/);
});

test('a repeated direction shortens a direct approach only when it reduces the distance', () => {
  const p = route();
  p.steps.push({ action: up, after: { actor:'23,29', bodies:p.start.bodies } });
  p.target = '23,26';
  p.localRoute!.commands = 4;
  assert.match(read(p, 1, p.target).why, /Use Up to approach the exit at row 9, column 8 through row 11, column 8/);
  p.target = '23,41';
  assert.doesNotMatch(read(p, 1, p.target).why, /approach/);
});
