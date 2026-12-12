import assert from 'node:assert/strict';
import test from 'node:test';
import { symbolicDigest } from '../src/logos-engine/v6-hash.ts';
import { deliveryWaitCompletion } from '../src/sic/delivery-walk-return.ts';
import { pushAccessFinding } from '../src/sic/push-access-clarity.ts';
import { transportOccupationFinding } from '../src/sic/transport-occupation-clarity.ts';
import { railTransferChoice } from '../src/sic/choice-rail-transfer-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

test('One newly resting receiver needs a full border on both images and a stable core', () => {
  for (const [core,resting,prior] of [[1,2,4],[2,5,1]] as const) {
    const tile = (ink:number) => [[ink,ink,ink],[ink,core,ink],[ink,ink,ink]];
    const make = (ink:number) => tile(ink).map((row,i) => [...row, ...tile(resting)[i]!, 0,0,0]);
    const before = make(prior), frame = make(resting);
    const beforeRef = 'old:frame:' + symbolicDigest(before).slice(0,16), family = 'sic_verify_oriented_delivery';
    const targets = [[0,0],[1,0],[2,0]], input = 'ACTION2';
    const observationFacts = { schema:'sic.delivery-wait.completion.v1', family, beforeRef, afterRef:'end',
      input, pitch:3, phase:[0,0], core, resting, targets };
    const receipt = { command:2, fromLevel:4, nativeCheck:{ family, reason:'official_boundary', observationRef:'end', observationFacts } };
    const choice = { criterion:'delivery.clear_receiver_access', capturedAt:{ observationRef:beforeRef, stepIndex:1 },
      facts: { wait:{}, index:1, command:input, intent:'motion', targets } };
    const read = () => deliveryWaitCompletion(receipt as any, choice as any, {before,frames:[frame]});
    assert.ok(isReasoningClause(read()));
    assert.match(renderSentence(read()!,Array(16).fill('#abcdef')), /2 of 3 receivers.*resting pieces.*final arrangement remains unconfirmed/i);
    frame[0]![1] = 0;
    assert.equal(read(),undefined);
    frame[0]![1] = resting;
    frame[1]![1] = 0;
    assert.equal(read(),undefined);
    frame[1]![1] = core;
    before[0]![1] = resting;
    assert.equal(read(),undefined);
  }
});

test('The last alignment on the previous board cannot prove that the mark was filled', () => {
  const family='sic_transport_contact', before=[[1,2],[[2,2],[5,5]]], marks=[[3,2],[5,5]];
  const facts = { before, marks, from:[2,2], to:[3,2], push:true };
  const measurement = { ...facts, family, beforeRef:'before', afterRef:'after', schema:'sic.transport-alignment.v1', command:'ACTION4' };
  const receipt = { command:4, fromLevel:2, nativeCheck:{ family, reason:'official_boundary', matched:null,
    observationRef:'after', observationFacts:measurement } };
  const choice = { criterion:'transport-contact.push-stance-and-joint-occupation.v1', facts, capturedAt:{observationRef:'before'} };
  const read = () => transportOccupationFinding(receipt as any,choice as any,true);
  assert.ok(isReasoningClause(read()));
  assert.match(renderSentence(read()!), /1 of 2 marks.*aligned with the empty mark.*occupancy.*unconfirmed/i);
  receipt.command = 3;
  assert.equal(read(),undefined);
  receipt.command = 4;
  measurement.to = [5,5];
  assert.equal(read(),undefined);
});

test('Stable plates are grouped, without adding the empty one', () => {
  const family='sic_public_input_exploration', marks=['4,2','4,4','4,6','4,8'];
  const before = { actor:'0,0', bodies:marks.slice(0,3), supports:[] }, after = {...before,actor:'2,0'};
  const step = { command:{action_ref:'ACTION4'}, pushed:false, after };
  const measurement = { schema:'sic.push-access.return.v1', family, beforeRef:'old',afterRef:'next',before,after,marks,
    delta:[2,0], pressure:{ ref:'proof',closed:'a',open:'b' },gates:[{at:'8,2',before:'a',after:'a'}] };
  const receipt = { command:4,fromLevel:3,toLevel:3,nativeCheck:{family,matched:true,reason:'push_access_step_confirmed',
    observationRef:'next',observationFacts:measurement} };
  const choice = { criterion:'push.route',facts:{index:0,step,before,marks,gates:['8,2']},
    evidence:['proof'],capturedAt:{stepIndex:0,observationRef:'old'} };
  const phrase = renderSentence(pushAccessFinding(receipt as any, choice as any)!);
  assert.match(phrase,/plates at pixel \(5, 3\).*pixel \(5, 5\).*pixel \(5, 7\) remained occupied/);
  assert.equal(phrase.match(/remained occupied/g)?.length,1);
  assert.doesNotMatch(phrase,/pixel \(5, 9\)/);
});

test('A delivery and a refill are separate checks even when the shapes match', () => {
  const p=(col:number,row:number)=>({col,row}),train={...p(2,3),length:3};
  const transferTrace=[{source:p(4,3),arm:p(4,4),destination:p(4,5),load:'x',fills:true,exposes:false},
    {source:p(4,1),arm:p(4,2),destination:p(4,3),load:'x',fills:false,exposes:false}];
  const choice=railTransferChoice({grid:{x:0,y:0,pitch:1},sourceBoard:{trains:[],arms:[],rails:[],stock:[]},
    before:train,after:{...train,col:3},move:{train:0,col:3,rail:p(6,3),travel:1},selection:'retained',
    prediction:{transfers:2,filled:1,disturbed:0,exposed:0,arms:transferTrace.map(t=>t.arm)},transferTrace,
    effect:transferTrace[0]!,alternatives:[],continuation:null,retainedReturn:null},['before']);
  assert.match(renderSentence(choice.expected!),/load at pixel \(5, 4\).*matching slot at pixel \(5, 6\).*load at pixel \(5, 2\).*vacated position at pixel \(5, 4\)/);
});
