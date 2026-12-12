import test from 'node:test';
import assert from 'node:assert/strict';
import { withRoutePremise, routePremiseFinding } from '../src/sic/actor-route-premise.ts';
import { renderSentence, isReasoningClause } from '../src/sic/reasoning-english.ts';

function sample(ink=8, peer=4, flipped=false) {
  const grid={phase:[0,0] as const,pitch:3,mask:[1,3,4,5,7]};
  const pre='a:epoch:2:revision:5:frame:f', post='a:epoch:2:revision:6:frame:e';
  const from=flipped?[1,0]:[0,0], to=flipped?[0,0]:[1,0], command=flipped?'ACTION3':'ACTION4';
  const raw={criterion:'actors.prepare_transfer_alignment', evidence:[pre],facts:{
    actors:[{ink,cell:from},{ink:peer,cell:[2,1]}],kind:'approach_a_visible_transfer_alignment',
    alignment:{stance:[0,2],destination:[4,2]},command,from,to,index:0,planned:4,actor:ink,
    directions:[{action:command,axis:[flipped?-1:1,0],evidence:pre}]}};
  const next=[{at:[1,1],tile:'1,1,1,1,1,1,1,1,1',command:'ACTION2',contact:false},
    {at:[0,1],tile:'1,1,1,1,1,1,1,'+ink+',1',command:'ACTION3',contact:false}];
  const choice={...withRoutePremise(raw as any,grid,next as any),
    capturedAt:{observationRef:pre,level:2,sequence:4,stepIndex:0}} as any;
  const receipt={sessionId:'a',sequence:5,fromLevel:2,toLevel:2,command:Number(command.slice(6)),
    nativeCheck:{observationRef:post,boardFingerprint:'e',family:'sic_observed_actor_composition',matched:true,reason:'actor_outcome_observed'}};
  const frame=(pos:number[])=>{
    const rows=Array.from({length:6},()=>Array(9).fill(1));
    for (const i of grid.mask) {
      rows[Math.floor(i/3)]![pos[0]!*3+i%3]=ink;
      rows[3+Math.floor(i/3)]![6+i%3]=peer;
    }
    return rows;
  };
  const boards={before:frame(from),after:frame(to)};
  boards.before[5]![1]=ink;
  const read=()=>routePremiseFinding(choice,receipt as any,false,boards);
  return {choice,receipt,boards,read};
}
test('the first patterned square matters even beyond the next move',()=>{
  for(const s of [sample(),sample(5,2,true)]){
    assert.ok(isReasoningClause(s.choice.expected));
    assert.match(renderSentence(s.choice.expected),/matches the prediction for step 3/);
    assert.match(renderSentence(s.read()!),/changed, so SIC must verify the route before step 3/);
    s.boards.after[4]![4]=0;
    assert.equal(s.read(),undefined);
  }
});
test('an unchanged or ambiguous arrival, foreign return or unbound marker cannot support a revision',()=>{
  for(const alter of [
    s=>s.boards.after[5][1]=8, s=>s.boards.after[1][4]=1,
    s=>s.receipt.nativeCheck.boardFingerprint='f',s=>s.receipt.fromLevel=3,
    s=>s.receipt.sequence++,s=>s.choice.facts.premise.mask=[],
    s=>s.boards.after[1][1]=8
  ] as ((s:any)=>void)[]){
    const s=sample();alter(s);assert.equal(s.read(),undefined);
  }
});
test('the center can remain visible when the whole prediction fails',()=>{
  const s=sample();
  Object.assign(s.receipt.nativeCheck,{matched:false,reason:'actor_outcome_contradicted'});
  assert.equal(s.read(),undefined);
  s.boards.after[3]![6]=s.boards.after[5]![6]=8;
  assert.match(renderSentence(s.read()!),/2 corners became .*contradicted the wider prediction/);
  s.boards.after[4]![7]=1;
  assert.equal(s.read(),undefined);
});

test('a planned keyboard test publishes only explicit JSON to the native graph',()=>{
  const s=sample();
  const base={...s.choice,criterion:'actors.test_reachable_object_response',expected:undefined,
    clause:{kind:'action',verb:'move'},facts:{...s.choice.facts,kind:'test_observed_object_interaction',
      actors:[{ink:8,cell:[0,0]}],planned:2,contact:{at:[1,1],stance:[1,0]},next:{command:'ACTION5'}}};
  const choice=withRoutePremise(base,{phase:[0,0],pitch:3,mask:[1,3,4,5,7]},
    [{at:[1,1],tile:'1,1,1,1,1,1,1,8,1',command:'ACTION5',contact:true}]);
  assert.match(renderSentence(choice!.expected!),/Space/);
  assert.deepEqual(choice,JSON.parse(JSON.stringify(choice)));
});
