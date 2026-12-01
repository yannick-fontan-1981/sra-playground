import assert from 'node:assert/strict';
import test from 'node:test';
import { inquireGateLoadRelease,composeObservedLoads } from '../src/sic/observed-load-composition.ts';
import type { LoadPlacement,LoadTransition } from '../src/sic/observed-load-transition.ts';
const before:LoadPlacement={actors:[{id:'holder',cell:'0,0',context:'holder-body'},{id:'peer',cell:'3,2',context:'peer-body'}],
  loads:[{id:'cargo',cell:'0,1',context:'observed-cargo'}]};
const after:LoadPlacement={actors:[{...before.actors[0]!,cell:'-1,0'},before.actors[1]!],loads:before.loads};
const departure:LoadTransition={kind:'measured',actor:'holder',command:'observed-west',motion:'walk',before,after,evidence:['motor-return']};
const input={before,departure,gatesBefore:{'0,1':true},gatesAfter:{'0,1':false},laws:{'0,1':{control:'0,0',closedWhenPressed:false,evidence:['pressed-return','released-return']}}};

test('a measured departure with clear actors asks about cargo and predicts no cargo effect',()=>{
  const question=inquireGateLoadRelease(input);
  assert.equal(question?.kind,'condition_inquiry');assert.equal(question?.gate,'0,1');
  assert.deepEqual(question?.actorAfter.loads,before.loads);
  assert.ok(!('displacement' in question!));
});
for(const peerCell of ['0,1','0,2','1,1'])test('an actor on or next to the affected passage forbids the release question: '+peerCell,()=>{
  const pose={...before,actors:[before.actors[0]!,{...before.actors[1]!,cell:peerCell}]};
  const moved={...after,actors:[after.actors[0]!,pose.actors[1]!]};
  assert.equal(inquireGateLoadRelease({...input,before:pose,departure:{...departure,before:pose,after:moved}}),undefined);
});
test('missing law, unmeasured motor or displaced cargo does not supply a qualified question',()=>{
  assert.equal(inquireGateLoadRelease({...input,laws:{}}),undefined);
  assert.equal(inquireGateLoadRelease({...input,departure:{...departure,evidence:[]}}),undefined);
  assert.equal(inquireGateLoadRelease({...input,departure:{...departure,after:{...after,loads:[{...before.loads[0]!,cell:'1,1'}]}}}),undefined);
});
test('the same answered gate and load context is not silently retried',()=>{
  const key=JSON.stringify(['gate_load_release','0,1','0,0','observed-cargo']);
  assert.equal(inquireGateLoadRelease({...input,tried:[key]}),undefined);
});
test('a gate question never supplies a destination proof in composition search',()=>{
  const question=inquireGateLoadRelease(input)!;
  const plan=composeObservedLoads({start:before,active:'holder',maxOperations:1,maxStates:20,
    motors:actor=>actor==='holder'?[{command:'observed-west',axis:[-1,0],evidence:['motor-return']}]:[],
    world:{effects:[],traversable:()=>true,guard:()=>({admitted:false,reason:'cargo_response_unknown',evidence:['gate-law']})},
    conditionInquiry:()=>question,complete:()=>true});
  assert.equal(plan?.kind,'effect_inquiry');assert.equal(plan?.steps.length,0);
  assert.equal(plan?.inquiry?.kind,'condition_inquiry');
});
