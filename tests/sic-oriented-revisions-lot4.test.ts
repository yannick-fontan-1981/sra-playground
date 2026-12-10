import test from 'node:test';
import assert from 'node:assert/strict';
import { deliveryChoiceRationale, type DeliveryChoiceFacts } from '../src/sic/choice-oriented-delivery-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const current='session:epoch:3:revision:18:frame:dead', stale='session:epoch:3:revision:15:frame:beef';
function trial(cause:string,expected:unknown,actual:unknown):DeliveryChoiceFacts {
  return {intent:'motion',index:0,command:'ACTION1',pose:[9,13],face:[1,0],held:null,
    targets:[[2,1]],pending:[[2,1]],goal:[10,11],knownInteraction:true,invitation:false,measured:true,
    interceptApproach:{stance:[9,11]},revision:{cause,expected,actual,observationRef:current}};
}
function why(f:DeliveryChoiceFacts,proof=[current,stale]){
  const old=structuredClone(f),raw=deliveryChoiceRationale(f,proof);
  const c=captureChoiceRationale(raw,{observationRef:current,sequence:14,stepIndex:f.index,level:3});
  assert.ok(c);assert.deepEqual(f,old);
  return renderSentence(c.clause);
}
test('locate the other carrier after a missed rendezvous with the actual previous action number',()=>{
  const f=trial('carrier_position',[10,13],[10,11]);
  assert.match(why(f),/earlier route expected the other carrier at row 14, column 11.*return of action 14 showed the other carrier at row 12, column 11.*rightward/i);
  for(const x of [null,[-1,1],[1],[10,13]])assert.doesNotMatch(why(trial('carrier_position',[10,13],x)),/action 14 showed/);
  assert.doesNotMatch(why(f,[stale]),/action 14 showed/);
  f.revision!.observationRef=stale;
  assert.doesNotMatch(why(f),/action 14 showed/);
});
test('the site of the failed resting check is independent of two identical scalar border values',()=>{
  const f=trial('parts',4,4);
  assert.doesNotMatch(why(f),/resting appearance/);
  f.revisionDetail={kind:'rest_check',site:[12,3]};
  assert.match(why(f),/return of action 14 did not confirm that the piece at row 4, column 13 returned to its resting appearance/i);
  assert.doesNotMatch(why(f),/color|border|disappeared|contradicted/);
  assert.doesNotMatch(why({...f,index:1}),/resting appearance/);
  assert.doesNotMatch(why(f,[stale]),/resting appearance/);
});
test('appearance and disappearance alone cannot confirm a carrier or the identity of the transported part',()=>{
  const f=trial('parts',[7,4],[8,4]);
  assert.doesNotMatch(why(f),/disappeared/);
  f.revisionDetail={kind:'unconfirmed_carrier'};
  assert.match(why(f),/action 14 showed that a piece disappeared from row 5, column 8. A piece appeared at row 5, column 9. The role of the other carrier remains unconfirmed/);
  assert.doesNotMatch(why(f),/carried|transported|moved the piece/);
  assert.doesNotMatch(why({...f,revisionDetail:{kind:'unexpected_border'}}),/disappeared/);
});

test('the pickup after a handoff uses the shared site, not the location at selection time',()=>{
  const f=trial('parts',4,4);delete f.revision;delete f.interceptApproach;
  f.command='ACTION4';f.pose=[2,11];f.face=[0,1];f.goal=[8,11];f.currentPartInk=4;
  f.transfer={part:[3,11],contact:[2,11],landing:[8,11],handoff:true,moves:6,count:1,alternatives:[],receivingContact:[9,11]};
  const text=why(f);
  assert.match(text,/row 12, column 4.*shared site at row 12, column 9.*placement at row 12, column 9 may allow the other carrier to test the pickup of the same piece from row 12, column 10/);
  assert.doesNotMatch(text,/pickup.*row 12, column 4/);
  f.transfer.handoff=false;
  assert.doesNotMatch(why(f),/pickup of the same piece/);
});
test('identify the front piece only in the facing direction before the first attachment',()=>{
  const f=trial('parts',4,4);delete f.revision;delete f.interceptApproach;
  f.command='ACTION5';f.intent='attach';f.pose=[8,10];f.face=[0,-1];f.goal=[8,9];f.invitation=true;
  assert.match(why(f),/piece at row 10, column 9 is in front of the controlled carrier at row 11, column 9.*Check whether Space attaches/i);
  f.face=[1,0];assert.doesNotMatch(why(f),/in front of/);
});
