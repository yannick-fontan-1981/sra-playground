import { symbolicDigest } from '../src/logos-engine/v6-hash.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
import { explainPushAccessStep, measurePushAccessReturn } from '../src/sic/observed-push-access.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { measuredFinding } from '../src/sic/measured-finding.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = 'review:epoch:2:revision:8:frame:abcd', next = 'review:epoch:2:revision:9:frame:efab';
const proof = 'review:epoch:1:revision:3:frame:aaaa';
const bind = raw => captureChoiceRationale(raw, { observationRef: ref, sequence: 7, level: 2, stepIndex: 0 });
const family = 'sic_public_input_exploration';
const command = { action_ref: 'ACTION4' };
const step = (actor, bodies, pushed = true, supports = []) => ({ command, pushed, after: { actor, bodies, supports } });

test('Approach uses the selected push beyond the committed steps, without a future receipt', () => {
  for (const [commands, firstPush, basis] of [[86,25,'regular'],[70,9,'retained']]) {
    const selection = { commands, firstPush, basis };
    const plan = { start: { actor: '0,0', bodies: ['28,2'], supports: [] }, selection,
      goal: '30,4', evidence: [ref,proof], field: { marks: [], gates: [] },
      steps: [step('2,0',['28,2'],false)], projectedContact: { stance: '26,2', step: step('28,2',['30,2']) } };
    const choice = bind(explainPushAccessStep(plan,0).choice);
    const why = renderSentence(choice.clause);
    assert.match(why, /directly to the left of the block at pixel \(29, 3\)/);
    assert.match(why, /plan uses Right to push this block to pixel/);
    assert.ok(why.includes(firstPush + ' moves') && why.includes(commands + ' commands'));
    assert.match(renderSentence(choice.expected), /reaches pixel \(3, 1\) and the block stays in place/);
    assert.doesNotMatch(renderSentence(choice.expected), /31, 3/);
    plan.projectedContact.step.after.actor = '25,2';
    assert.equal(bind(explainPushAccessStep(plan,0).choice).expected, undefined);
  }
});

function scenario(kind = 'gate', ink = 1, held = false) {
  const gate = kind === 'gate', water = kind === 'water';
  const ground = ['0,0','2,0','4,0','6,0','8,0','10,0'].sort(), goal = '10,0';
  const field = { ground, water: water ? ['4,0'] : [], marks: gate ? ['4,0'] : [], gates: gate ? ['6,0'] : [], goal };
  const grid = { pitch: 2, phase: [0,0], ink, floor: 0 };
  const moves = { ACTION4: { delta: [2,0], ref: proof } };
  const roles = { push: { body: '2,2,2,2', ref: proof }, wall: { ink: 9, ref: proof },
    pressure: { closed: '3,3,3,3', open: '4,4,4,4', mark: '5,5,5,5', ref: proof },
    conversion: { water: '6,6,6,6', support: '7,7,7,7', ref: proof, crossingRef: proof } };
  const args = { field, roles, travel: { grid, moves }, template: '8,8,8,8', goal, evidence: [ref,proof],
    start: { actor: '0,0', bodies: [held ? '4,0' : '2,0'], supports: [] },
    steps: [step('2,0',water ? [] : ['4,0'], !held, water ? ['4,0'] : [])],
    selection: { commands: 8, firstPush: held ? -1 : 0, basis: 'regular' } };
  const rows = (...tiles) => [0,1].map(() => tiles.flatMap(t => [t,t]));
  const before = rows(ink, held ? 0 : 2, held ? 2 : water ? 6 : gate ? 5 : 0, gate ? held ? 4 : 3 : 0, 0,8);
  const after = rows(0,ink, water ? 7 : 2, gate ? 4 : 0,0,8);
  const choice = bind(explainPushAccessStep(args,0).choice);
  assert.ok(choice?.expected);
  const facts = measurePushAccessReturn(args,0,ref,next,before,after);
  assert.ok(facts);
  const plan = { family, resolutionEvidence: { choice } };
  const receipt = { sequence: 8, sessionId: 'review', command: 4, fromLevel: 2, toLevel: 2, nativeCheck: {
    family, matched: true, reason: 'push_access_step_confirmed', observationRef: next, observationFacts: facts } };
  return { args, before, after, receipt, facts, choice, read: () => measuredFinding(receipt,plan,false) };
}

test('Measure each body, deposition, gate change and later retention separately', () => {
  const a = scenario();
  assert.match(renderSentence(a.choice.expected), /plate at pixel \(5, 1\).*whether the passage/);
  assert.match(renderSentence(a.read()), /controlled piece moved from pixel \(1, 1\) to pixel \(3, 1\).*block moved from pixel \(3, 1\) onto the plate at pixel \(5, 1\).*passage at pixel \(7, 1\) opened/);
  const b = scenario('gate', 11, true);
  assert.match(renderSentence(b.read()), /plate at pixel \(5, 1\) remained occupied/);
  assert.doesNotMatch(renderSentence(b.read()), /opened/);
  assert.match(renderSentence(b.read()), /passage at pixel \(7, 1\) remained open/);
  assert.match(renderSentence(b.choice.clause), /Move to the clear square at pixel \(3, 1\).*can hold .*plate.*8 commands/);
  assert.equal(renderSentence(b.choice.clause).match(/matching destination/g)?.length,1);
  const c = scenario('water', 12);
  assert.match(renderSentence(c.read()), /formed a foothold at pixel \(5, 1\)/);
  delete c.facts.foothold.crossingRef;
  assert.equal(c.read(),undefined);
  const d = scenario('clear');
  assert.match(renderSentence(d.read()), /block moved from pixel \(3, 1\) to pixel \(5, 1\)/);
  assert.doesNotMatch(renderSentence(d.read()), /plate|opened/);
});

test('A changed actor, displaced second body or stale receipt cannot certify a push', () => {
  for (const edit of [
    a => a.facts.before.actor = '8,0', a => a.facts.after.bodies.push('8,0'), a => a.facts.after.actor = '4,0',
    a => a.facts.delta[0]++, a => a.facts.afterRef = ref, a => delete a.facts.pressure, a => a.receipt.command = 1,
    a => a.receipt.nativeCheck.reason = 'official_boundary', a => a.receipt.nativeCheck.matched = false,
    a => a.receipt.toLevel++, a => a.facts.gates.pop(), a => delete a.facts.gates[0].before,
  ]) {
    const a = scenario();
    edit(a);
    assert.equal(a.read(),undefined);
  }
  const {args,before,after} = scenario();
  for (const row of after) row[8] = row[9] = 2;
  assert.equal(measurePushAccessReturn(args,0,ref,next,before,after),undefined);
});

test('A unique matching mask describes a shift without assigning direct control', () => {
  for (const ink of [1, 11]) {
    const a = scenario('gate', ink, true);
    const ref = (revision, board) => 'review:epoch:2:revision:'+revision+':frame:'+symbolicDigest(board).slice(0,16);
    const left = ref(8,a.before), right = ref(9,a.after);
    const choice = structuredClone(a.choice);
    choice.capturedAt.observationRef = a.facts.beforeRef = left;
    a.receipt.nativeCheck.observationRef = a.facts.afterRef = right;
    const plan = {family,resolutionEvidence:{choice}};
    const read = () => renderSentence(measuredFinding(a.receipt,plan,false,{before:a.before,after:a.after}),
      Array.from({length:12},(_,i)=>i===ink?'#ff0000':'#000000'));
    assert.match(read(), /matching.*shape shifted 2 pixels right.*irect control of this shape remains unconfirmed/i);
    assert.doesNotMatch(renderSentence(choice.clause), /1 of 1 plates/);
    a.after[0][2] = 0;
    assert.doesNotMatch(read(), /shape shifted/);
  }
});
