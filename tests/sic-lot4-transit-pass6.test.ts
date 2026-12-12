import assert from 'node:assert/strict';
import test from 'node:test';
import { measureDeliveryWalk, deliveryWalkFinding } from '../src/sic/delivery-walk-return.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';
import { railTransferChoice } from '../src/sic/choice-rail-transfer-rationale.ts';

test('a bare approach names the measured carrier and its facing, never an inferred pickup',()=>{
  for (const [x,y,dx,dy,command] of [[3,5,1,0,4],[7,4,0,-1,1]]) {
    const scene=(u:number,v:number)=>({pose:[u,v], face:[1,0], boxes:{},face_value:5});
    const start=scene(x,y), end=scene(x+dx,y+dy);
    const reading=measureDeliveryWalk('before','after',start,end,end,[],[])!;
    const facts={command:'ACTION'+command,intent:'motion',index:0,pose:start.pose,face:start.face,
      held:null,prediction:structuredClone(reading.end),targets:[]};
    const choice={criterion:'delivery.fewest_complete_commands',facts,capturedAt:{observationRef:'before',stepIndex:0}};
    const c={matched:true,reason:'carrier_and_parts_followed_declared_route',family:reading.family,observationRef:'after',observationFacts:reading};
    const read=()=>deliveryWalkFinding({command,fromLevel:2,toLevel:2,nativeCheck:c},choice);
    assert.ok(isReasoningClause(read()));
    const words=renderSentence(read());
    assert.ok(words.includes('from row '+(y+1)+', column '+(x+1)+' to row '+(y+dy+1)+', column '+(x+dx+1)));
    assert.match(words,/kept the rightward orientation/);
    assert.doesNotMatch(words,/held|attachment|piece moved/);
    c.matched=false;assert.equal(read(),undefined);c.matched=true;
    reading.end.pose=[9,10];assert.equal(read(),undefined);
    assert.equal(measureDeliveryWalk('before','after',start,start,end,[],[]),undefined);
  }
});

test('one timed pair preserves both load origins and the final slot',()=>{
  const p=(col:number,row:number)=>({col,row}), train={col:2,row:3,length:2};
  const shift={col:3,train:1,rail:p(0,3),travel:1};
  const transfer=(col:number,fills:boolean)=>({source:p(col,1),arm:p(col,2),destination:p(col,3),load:'a',fills,exposes:false});
  const a=transfer(1,false), b=transfer(4,true);
  const route={moves:[shift],nextTransfers:[a,b],terminalEffect:b,nextBefore:train,nextAfter:{...train,col:3},purpose:'fill' as const};
  const read=()=>railTransferChoice({before:train,after:{...train,col:3},move:shift,selection:'retained',
    sourceBoard:{trains:[],arms:[],rails:[],stock:[]},grid:{x:0,y:0,pitch:1},prediction:{transfers:0,filled:0,exposed:0,disturbed:0,arms:[]},
    effect:null,alternatives:[],continuation:route,retainedReturn:null},['before']);
  const words=renderSentence(read().clause);
  assert.match(words,/from pixel \(2, 2\).*pixel \(2, 4\).*from pixel \(5, 2\).*matching slot at pixel \(5, 4\)/);
  assert.equal(words.split('when the next move is complete').length,2);
  assert.doesNotMatch(renderSentence(read().expected!),/matching slot/);
  assert.ok(isReasoningClause(read().clause));
});
