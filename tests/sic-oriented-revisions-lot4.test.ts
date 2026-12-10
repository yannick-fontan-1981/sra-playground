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

function expected(f:DeliveryChoiceFacts) {
  const c=deliveryChoiceRationale(f,[current]);assert.ok(c.expected);return renderSentence(c.expected);
}
test('locate the peer and distinguish the last wait at the shared site',()=>{
  const f=trial('parts',4,4);delete f.revision;delete f.interceptApproach;
  f.command='ACTION5';f.pose=[2,3];f.face=[1,0];f.goal=[3,3];
  f.rendezvous={carrier:[3,4],contact:[3,3],part:[2,4],limit:2,turn:1};
  assert.match(why(f),/other carrier at row 5, column 4 is 1 cell from the contact at row 4, column 4.*first turn of 2 waiting turns/);
  assert.match(expected(f),/other carrier at row 5, column 4 reaches the open contact at row 4, column 4.*stays at row 4, column 3.*rightward orientation/);
  f.rendezvous.turn=2;
  assert.match(why(f),/last turn of 2 waiting turns.*stays at row 4, column 3 to check whether the other carrier reaches/);
});
test('separate an approach over two turns and a contact due now from a timed rotation',()=>{
  const f=trial('parts',4,4);delete f.revision;f.command='ACTION5';f.pose=[9,11];
  f.selection={kind:'interception',mode:'timed',rank:0,alternatives:[],tried:[]};
  f.wait={moves:false,reserved:[],source:'parallel',waits:0,stalled:0};
  f.interceptApproach!.forecastTurns=2;
  assert.match(why(f),/stays at row 12, column 10 to check whether the other carrier approaches/);
  assert.match(expected(f),/approaches the predicted contact at row 12, column 11/);
  assert.doesNotMatch(why(f)+expected(f),/current turn|clears|tracked receivers/);
  f.interceptApproach!.forecastTurns=1;
  assert.match(expected(f),/reaches the predicted contact at row 12, column 11 on the current turn/);
  f.face=[0,-1];assert.doesNotMatch(why(f),/stays/);
  f.command='ACTION4';delete f.wait;f.prediction={pose:f.pose,face:[1,0],cargo:null};
  assert.match(why(f),/rotates in place/);
  assert.doesNotMatch(why(f),/stays/);
});

test('a retained transport witness does not prove that the new part has already followed',()=>{
  const f=trial('parts',4,4);delete f.revision;delete f.interceptApproach;
  f.delivery={part:[1,3],receiver:[7,4],approach:[2,3],actions:14,count:1,alternatives:[]};
  f.ownTransport=stale;
  assert.match(why(f),/earlier observation showed that a held piece followed the controlled carrier/i);
  f.held=[1,3];
  assert.match(why(f),/a held piece followed/);
  assert.doesNotMatch(why(f,[current]),/followed/);
  f.index=1;assert.doesNotMatch(why(f),/followed/);
  f.index=0;f.intent='release';assert.doesNotMatch(why(f),/followed/);
});
test('distinguish a longer first step from the destination of the planned leg',()=>{
  const f=trial('parts',4,4);delete f.revision;delete f.interceptApproach;
  f.delivery={part:[1,3],receiver:[7,4],approach:[2,3],actions:14,count:1,alternatives:[]};
  f.pose=[6,3];f.prediction={pose:[6,4],face:[0,1],cargo:null};f.route={end:[2,3],remaining:6,cargo:null};
  assert.match(why(f),/moves farther from the position at row 4, column 3.*current leg reaches the position at row 4, column 3 in 6 moves.*attachment/);
  f.prediction.pose=[5,3];assert.doesNotMatch(why(f),/farther/);
});

test('probe the held offset on the first loaded command without fabricating a landing',()=>{
  const f=trial('parts',4,4);delete f.revision;delete f.interceptApproach;
  f.held=[10,13];
  assert.match(expected(f),/piece at row 14, column 11 follows the controlled carrier at row 14, column 10 when the controlled carrier moves.*relative position/);
  assert.doesNotMatch(expected(f),/reaches|landing/);
  f.held=null;assert.doesNotMatch(expected(f),/follows|relative position/);
});
test('a stationary watch retains the predicted direction and remaining wait budget',()=>{
  const f=trial('parts',4,4);delete f.revision;delete f.interceptApproach;
  f.prediction={pose:f.pose,face:f.face,cargo:null};
  f.wait={moves:false,reserved:[],source:'relay',waits:10,stalled:2,
    constraint:{reason:'no_accessible_parts',remaining:1,limit:6}};
  assert.match(why(f),/1 remaining piece needs transport by the other carrier.*6 unchanged turns allows 4 additional turns.*stays at row 14, column 10 with the rightward orientation.*pending piece moves/);
  assert.doesNotMatch(why(f),/moves to the landing/);
  assert.match(expected(f),/pending piece moves/);
  f.wait.constraint!.remaining=0;assert.doesNotMatch(why(f),/0 remaining|needs transport/);
  f.wait.reserved=[{box:[8,4],sources:[current]}];assert.match(why(f),/tracked piece at row 5, column 9 moves/);
  f.wait.moves=true;f.prediction.pose=[10,13];delete f.wait.constraint;
  assert.match(why(f),/moves to the landing at row 14, column 11/);
});

test('projected guard sites name each border, while absence of a part does not imply a vacant cell',()=>{
  const f=trial('parts',4,4);delete f.revision;
  f.partExpectation='projected';
  f.routeParts=[{site:[2,4],ink:0},{site:[6,3],ink:null}];
  const text=renderSentence(deliveryChoiceRationale(f,[current]).expected!,['#ffffff']);
  assert.match(text,/piece at row 5, column 3 has a white border.*no piece occupies the site at row 4, column 7/);
  assert.doesNotMatch(text,/empty|projected borders/);
  f.withdrawnContact=[3,5];assert.doesNotMatch(expected(f),/site at row 4, column 7/);
  delete f.withdrawnContact;delete f.routeParts;assert.match(expected(f),/projected borders/);
});
test('a remote part retained over a receiver is not proof of a present attachment',()=>{
  const f=trial('parts',4,4);delete f.revision;delete f.interceptApproach;
  f.command='ACTION5';f.intent='release';f.pose=[1,10];f.held=[4,9];
  f.delivery={part:f.held,receiver:f.held,approach:null,actions:1,count:1,alternatives:[]};
  assert.match(why(f),/carrier at row 11, column 2.*attachment of the piece at row 10, column 5 remains unconfirmed.*Space tests the detachment/);
  assert.doesNotMatch(why(f)+expected(f),/held cargo|after the detachment/i);
  f.pose=[3,9];assert.match(why(f),/after the detachment/);
});

test('only compare a complete set of other destinations for the same load',()=>{
  const f=trial('parts',4,4);delete f.revision;delete f.interceptApproach;
  f.held=[10,13];f.delivery={part:f.held,receiver:[11,3],approach:null,actions:24,count:3,
    alternatives:[{part:f.held,receiver:[14,3],approach:null,actions:27},{part:f.held,receiver:[14,2],approach:null,actions:28}]};
  assert.match(why(f),/24 remaining commands.*would need 27 commands to deliver the same piece to the receiver at row 4, column 15.*would need 28 commands.*receiver at row 3, column 15/);
  f.delivery.count=4;assert.doesNotMatch(why(f),/27 commands/);
  f.delivery.count=3;f.delivery.alternatives[0]!.part=[2,10];assert.doesNotMatch(why(f),/28 commands/);
});
