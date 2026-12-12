import test from 'node:test';
import assert from 'node:assert/strict';
import {createImpactReading} from '../src/sic/impact-reading.ts';

const read=x=>createImpactReading()(x);
function sample(facts,id=5,criterion='inventory-access.object-match-slot-and-reserve.v1'){
  const frame=Array.from({length:10},()=>Array(10).fill(0));
  return {command:{id},palette:['#FFFFFF','#F93C31','#1E93FF'],choice:{criterion,facts,evidence:['before']},
    publicBefore:{level:2,frame,availableActionIds:[1,2,3,4,5,6]},sequence:8,
    publicAfter:{level:2,frame,frames:[frame],availableActionIds:[1,2,3,4,5,6]},receipt:{nativeCheck:{matched:true}}};
}
function pick(){
  return sample({kind:'pick',input:'ACTION5',milestone:'charge',milestoneAt:[2,8],remaining:8,projectedRoute:true,
    inventoryBefore:[null],inventoryAfter:[3],slotBoxes:[[2,6,4,8]],freeSlots:1,objectIndex:3,objectColor:2,
    current:[3,5],objectAt:[3,5],expected:[3,5],target:[3,5],crossing:[1,1],goal:[0,4],beforeEnergy:6,afterEnergy:5,
    sourceState:{before:{held:null,energy:6},projected:{held:3,energy:5}}});
}
test('pickup and subsequent route cost are both projections before the command',()=>{
  const r=pick(),out=read(r);
  assert.match(out.reason,/5 units for 8 planned commands/);assert.match(out.expectation,/pickup only/);
  r.publicAfter={frames:[]};assert.deepEqual(read(r),out);
});
test('matching mark and transfer in the other slot with a different palette',()=>{
  const r=pick(),f=r.choice.facts;
  Object.assign(f,{milestone:'unlock',milestoneAt:[5,2],crossing:[5,2],objectColor:1,inventoryBefore:[0,null],
    inventoryAfter:[0,3],slotBoxes:[[1,1,2,2],[7,7,9,9]]});
  f.sourceState.before.held=[0,null];f.sourceState.projected.held=[0,3];
  assert.match(read(r).reason,/slot 2.*matching passage at row 6, column 3/);
});
test('ambiguous slot or contradictory projection cannot justify a pickup',()=>{
  const r=pick();r.choice.facts.sourceState.projected.held=null;assert.deepEqual(read(r),{});
  const s=pick();s.choice.facts.slotBoxes.push([3,3,4,4]);assert.deepEqual(read(s),{});
});
test('no evidence, no reason and no forecast',()=>{
  const r=pick();r.choice.evidence=[];assert.deepEqual(read(r),{});
});
test('a failed wait can interrupt a series without refuting a cycle',()=>{
  const r=sample({kind:'sample',origin:[3,5],target:[3,5],goal:[6,6],route:[],routeLength:0,scene:{actor:[3,5],goal:[6,6]},
    samples:3,period:null,timing:{elapsed:2,period:0,samples:['a','b','c']},pauseFrames:9},5,'lit-route.exposure-ranking-and-measured-phase.v1');
  assert.equal(read(r).result,undefined);
  r.receipt.nativeCheck={matched:false,reason:'path_refused_or_interrupted'};
  assert.match(read(r).result,/No cycle had been confirmed/);
  r.choice.facts.timing.period=2;assert.deepEqual(read(r),{});
});
