import assert from 'node:assert/strict';
import test from 'node:test';
import { preparedContactCheck } from '../src/sic/choice-contact-step-check.ts';
import { preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import type { Experiment } from '../src/sic/preparation-experiments.ts';

const previous = 'contact:epoch:1:revision:2:frame:beef';
const current = 'contact:epoch:1:revision:5:frame:cafe';
type Facts = Parameters<typeof preparedContactCheck>[0];
const walk: Facts = {
  step: { from: 5, to: 6, op: 'ACTION4' }, width: 5, purpose: 'test_support', priorContact: previous, transform: 'ACTION5',
  premise: { actor: 5, object: null, objectDestination: null, oppositeStance: false,
    destinationFree: false, destinationOnFloor: false, connectsRegions: false, refusalExcluded: true, supportPrerequisite: null },
};
const push: Facts = { ...walk, step: { from: 6, to: 7, placed: 8, op: 'ACTION4', role: 'cargo' },
  premise: { ...walk.premise!, actor: 6, object: 7, objectDestination: 8, oppositeStance: true, destinationFree: true } };
const show = (facts: Facts) => resolutionSentence(preparedContactCheck(facts, [previous, current]));

test('a queued walk names the present leg and a push tests separate destinations in the selected plan', () => {
  const experiment = { phase: 'investigateContactFrontier', a: 'ACTION4', b: 'ACTION4', refs: [],
    contactProject: { width: 5, priorContact: previous, ref: current, acquired: false, transform: 'ACTION5',
      project: { steps: [walk.step, push.step], purpose: 'test_support', site: 8 },
      decisionPremises: [walk.premise, push.premise] } } as unknown as Experiment;
  const explain = (stepIndex: number) => {
    const raw = preparedChoiceRationale(experiment, stepIndex, [current]);
    const captured = captureChoiceRationale(raw, { sequence: 4, level: 1, observationRef: current, stepIndex });
    assert.ok(captured);
    return resolutionSentence(captured.expected, [], captured)!;
  };
  assert.match(explain(0), /Right moves the controlled piece from row 2, column 1 to row 2, column 2 and no other piece moves/);
  assert.doesNotMatch(explain(0), /column 3|column 4|contact|push/);
  assert.match(explain(1), /Right moves the object at row 2, column 3 to row 2, column 4 and the controlled piece reaches row 2, column 3/);
  assert.match(show({ ...push, width: 6 })!, /row 2, column 2 to row 2, column 3/);
});

test('first contact, missing proof, refusal, row wrap and a mismatched destination cannot establish the question', () => {
  assert.equal(preparedContactCheck(walk, [current]), undefined);
  for (const change of [
    { purpose: 'test_contact' }, { priorContact: null }, { premise: null },
    { step: { ...push.step, boundary: true } }, { width: 4 },
    { premise: { ...push.premise!, refusalExcluded: false } }, { premise: { ...push.premise!, actor: 7 } },
    { premise: { ...push.premise!, destinationFree: false } }, { premise: { ...push.premise!, objectDestination: 9 } },
    { premise: { ...push.premise!, oppositeStance: false } },
  ] satisfies Partial<Facts>[]) assert.equal(show({ ...push, ...change }), undefined);
  assert.equal(show({ ...walk, purpose: 'test_contact' }), undefined);
});

test('a transfer tests the passenger and the stationary controlled piece, independently of later pushes', () => {
  const transfer: Facts = { ...push, purpose: 'test_passenger',
    step: { from: 6, to: 6, op: 'ACTION5', role: 'cargo', placed: 18, passenger: { source: 7, pushes: ['ACTION1'] } },
    premise: { ...push.premise!, objectDestination: 18, oppositeStance: false } };
  assert.match(show(transfer)!, /Space moves the object at row 2, column 3 to row 4, column 4 while the controlled piece stays at row 2, column 2/);
  assert.equal(show({ ...transfer, transform: null }), undefined);
  assert.equal(show({ ...transfer, step: { ...transfer.step, to: 7 } }), undefined);
  assert.equal(show({ ...transfer, premise: { ...transfer.premise!, object: 8 } }), undefined);
});

test('a selection swaps roles without moving pieces, while a relay push preserves the location of the peer', () => {
  const select: Facts = { ...walk, purpose: 'reach_goal', premise: null,
    step: { op: 'ACTION6:3,8', from: 7, to: 15, peerFrom: 15, peerTo: 7, select: true } };
  assert.match(show(select)!, /selection moves from row 2, column 3 to row 4, column 1 while both pieces stay in place/);
  assert.equal(show({ ...select, step: { ...select.step, peerTo: 8 } }), undefined);
  const relay: Facts = { ...push, purpose: 'reach_goal', premise: null, step: { ...push.step, peerFrom: 15, peerTo: 15 } };
  assert.match(show(relay)!, /controlled piece reaches row 2, column 3.*piece at row 4, column 1 stays in place/);
  assert.equal(show({ ...relay, step: { ...relay.step, peerTo: 10 } }), undefined);
  assert.equal(show({ ...relay, step: { ...relay.step, peerFrom: 8, peerTo: 8 } }), undefined);
});

import { firstContactFinding, firstContactTest } from '../src/sic/first-contact-test.ts';
import { geometricComponents } from '../src/logos-engine/v6-native-observer.ts';
import { symbolicDigest } from '../src/logos-engine/v6-hash.ts';
import { poseFamilyKey } from '../src/sic/pose-families.ts';
import type { FrontierContact } from '../src/sic/contact-frontier.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';
import type { CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';

test('a first unmeasured contact can confirm the actor and leave the object unlocated', () => {
  const picture = (center: number) => Array.from({length:5},(_,y)=>Array.from({length:15},(_,x)=>{
    const u=x%5;
    if (!y || y===4 || !u || u===4) return 0;
    if (x>=center && x<center+5) return u===2 && y===2 ? 3 : 2;
    if (x>=5 && x<10) return u===2 && y===3 ? 5 : 4;
    return 1;
  }));
  const a=picture(0), b=picture(5);
  const key = (color:number) => {
    const p=geometricComponents(a).find(p=>p.color===color)!;
    return symbolicDigest(poseFamilyKey({...p,palette_value:p.color})).slice(0,24);
  };
  const step = {from:0,to:1,placed:2,role:key(4),op:'ACTION4'};
  const c = { width:3, pitch:[10,10], origin:[4,4], actor:key(2), acquired:false, priorContact:null,
    project:{steps:[step],purpose:'test_contact',site:1},
    decisionPremises:[{...push.premise,actor:0,object:1,objectDestination:2,destinationOnFloor:true}] } as unknown as FrontierContact;
  const test=firstContactTest(c,a)!;
  assert.ok(test);
  const choice={facts:{width:3,purpose:'test_contact',firstContact:test.proof}} as unknown as CapturedChoiceRationale;
  const r={command:4,nativeCheck:{reason:'measure_prepared_return'}} as DirectionalReturn;
  assert.match(resolutionSentence(firstContactFinding(choice,r,a,b))!,/reached row 1, column 2.*9 pixels stayed unchanged at row 1, column 3.*destination of the object remains unknown/);
  assert.equal(firstContactFinding(choice,{...r,command:2},a,b),undefined);
  assert.equal(firstContactTest({...c,actor:step.role},a),undefined);
  b[1]![11]=4;
  assert.equal(firstContactFinding(choice,r,a,b),undefined);
  a[1]![11]=5;
  assert.equal(firstContactTest(c,a),undefined);
});
