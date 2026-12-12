import assert from 'node:assert/strict';
import test from 'node:test';
import { deliveryWalkFinding } from '../src/sic/delivery-walk-return.ts';
import { railTransferChoice } from '../src/sic/choice-rail-transfer-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

function command(start:number[], end:number[], face:number[], input:number, ink:number) {
  const front=(pos:number[])=>pos.map((n,i)=>n+face[i]!);
  const scene=(pose:number[])=>({pose,face,face_value:ink,boxes:{[front(pose).join(',')]:ink}});
  const old=scene(start),actual=scene(end);
  const family='sic_verify_oriented_delivery', key='ACTION'+input;
  const observationFacts={schema:'sic.carrier-contact.v1',family,old,actual,targets:[],initialPeers:[],finalPeers:[],
    shifts:[],resting:3,beforeRef:'first',afterRef:'last',input:key};
  const nativeCheck={matched:true,reason:'compare_carrier_orientation_and_part_positions',observationFacts,family,observationRef:'last'};
  const facts={intent:'motion',index:0,command:key,pose:start,face,held:front(start) as number[]|null,
    prediction:{pose:end,face,cargo:front(end) as number[]|null},targets:[]};
  const choice={facts,criterion:'delivery.fewest_complete_commands',capturedAt:{observationRef:'first',stepIndex:0}};
  const read=()=>deliveryWalkFinding({command:input,fromLevel:1,toLevel:1,nativeCheck} as any,choice as any);
  return {old,actual,nativeCheck,facts,read};
}
test('single moves keep the carrier and a uniquely paired load separate',()=>{
  for (const row of [command([3,4],[3,5],[0,-1],2,5),command([4,3],[3,3],[0,1],3,8)]) {
    assert.ok(isReasoningClause(row.read()));
    assert.match(renderSentence(row.read()!),/controlled carrier moved from row .*held piece moved from row .*kept its offset/);
    row.nativeCheck.matched=false;
    assert.equal(row.read(),undefined);
    row.nativeCheck.matched=true;
    row.actual.boxes['10,10']=row.actual.face_value;
    assert.equal(row.read(),undefined);
  }
});
test('a border changing next to a landing does not establish attachment',()=>{
  const row=command([3,4],[3,5],[0,1],2,8);
  row.old.boxes={'3,6':5}; row.actual.boxes={'3,6':4};
  row.facts.held=null; row.facts.prediction.cargo=null;
  assert.match(renderSentence(row.read()!,Array(16).fill('#ffffff')),/border.*row 7, column 4 changed.*attachment remained unconfirmed/);
  row.actual.pose=[1,3];
  assert.equal(row.read(),undefined);
});
test('simultaneous receptions each retain their own source in the prediction',()=>{
  const p=(col:number,row:number)=>({col,row}),train={...p(2,3),length:3};
  const transferTrace=[1,4].map(col=>({source:p(col,1),arm:p(col,2),destination:p(col,3),load:'x',fills:col===4,exposes:false}));
  const choice=railTransferChoice({grid:{x:0,y:0,pitch:1},sourceBoard:{trains:[],arms:[],rails:[],stock:[]},
    before:train,after:{...train,col:3},move:{train:0,col:3,rail:p(6,3),travel:1},selection:'retained',
    prediction:{transfers:2,filled:1,disturbed:0,exposed:0,arms:transferTrace.map(t=>t.arm)},transferTrace,
    effect:transferTrace[0]!,alternatives:[],continuation:null,retainedReturn:null},['before']);
  assert.match(renderSentence(choice.expected!),/from pixel \(2, 2\) to the receiver at pixel \(2, 4\).*from pixel \(5, 2\) to the matching slot at pixel \(5, 4\)/);
});
