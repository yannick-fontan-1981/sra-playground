import test from 'node:test';
import assert from 'node:assert/strict';
import {clearance,refusal,exclusive,projected} from '../../src/gsa/factors/admission.mjs';
import {station} from '../../src/gsa/factors/allocation.mjs';
import {indices} from '../../src/gsa/factors/collections.mjs';

const exposed= (held,j)=>j===held.length-1;
test('a line of support is different from an address and from the owner of a projection',()=>{
  const law=projected(t=>t.position,t=>t.view);
  const left={position:[1,1,1],view:[3,3],depth:3};
  const right={position:[2,2,0],view:[3,3],depth:4};
  assert(!refusal([left],right,law));
  assert.equal(refusal([right],left,law).rule,'covered');
  assert.equal(refusal([left],{...right,exclusiveView:true},law).rule,'covered');
  assert.equal(refusal([left],{...left,depth:9},law).rule,'occupied');
  assert.equal(refusal([2,4,5],4,exclusive).index,1);
  assert.deepEqual(clearance([left,right],left,law).required,[0,1]);
});
test('two identical parcels still have different positions in a queue',()=>{
  const held=['heavy','heavy','cover'];
  const law={limit:3,top:(below,item)=>below==='heavy'&&item==='glass'};
  assert.deepEqual(clearance(held,'glass',law,{removable:exposed}).remove,[2,1,0]);
  const flexible=clearance(held,'glass',law);
  assert.deepEqual(flexible.required,[]);
  assert.deepEqual(flexible.remove,[0]);
  assert.equal(clearance(held,'glass',law,{limit:1}).complete,false);
  assert.equal(clearance([],0,{limit:0}).possible,false);
  assert.deepEqual(clearance([],0,exclusive).remove,[]);
});
test('a full rack can require unloading two levels or have no solution even after unloading',()=>{
  const spec={capacity:[3],items:[{},{},{},{},{admissible:[]}],precedence:[[],[3],[]]};
  const law=station(spec,0),items=[0,1,2];
  const removal=clearance(items,3,law,{removable:exposed});
  assert.deepEqual(removal.required,[1,2]);
  assert.deepEqual(removal.remove,[2,1]);
  assert(!clearance(items,4,law).possible);
  assert.deepEqual(items,[0,1,2]);
});
test('a multi-channel request can span more than one current reservation',()=>{
  const held=[[1,2],[4,5],[8,12],[19,20]],request=[2,8];
  const schedules={blocks:([a,b],[x,y])=>a<=y&&b>=x&&'overlap'};
  const r=clearance(held,request,schedules);
  assert.deepEqual(r.required,[0,1,2]);
  assert(!clearance(held,request,schedules,{removable:(_,j,i)=>i!==1}).possible);
});
test('all occupancy claims and shortest releases agree with exhaustive enumeration',()=>{
  for(let length=0;length<=5;length++){
    const ids=indices(length);
    for(let bits=0;bits<1<<length;bits++){
      const held=ids.map(i=>bits>>i&1);
      for(const limit of [0,1,3,6])for(const target of [0,1]){
        const result=clearance(held,target,{limit,blocks:(a,b)=>a===b&&'busy'});
        const feasible=indices(1<<length).map(mask=>ids.filter(i=>mask>>i&1))
          .filter(kept=>kept.length<limit&&kept.every(i=>held[i]!==target));
        assert.equal(result.possible,!!feasible.length);
        if(!result.possible)continue;
        assert.equal(result.remove.length,length-Math.max(...feasible.map(t=>t.length)));
        assert.deepEqual(result.required,ids.filter(i=>!feasible.some(q=>q.includes(i))));
        assert(feasible.some(q=>ids.every(i=>q.includes(i)!==result.remove.includes(i))));
      }
    }
  }
});

import {preparePlacement} from '../../src/gsa/factors/prepare-placement.mjs';
test('making room may require clearing an auxiliary shelf first',()=>{
  const spec={capacity:[1,1,1,1],items:[{}, {admissible:[1,2]}, {admissible:[2,3]}]};
  const origin=[[0],[1],[2],[]];
  const plan=preparePlacement(spec,origin,0,1);
  assert(!plan.allowed);
  assert.deepEqual(plan.removals.required,[0]);
  assert.deepEqual(plan.preparation,[[2,3],[1,2]]);
  assert.deepEqual(origin,[[0],[1],[2],[]]);
  const blocked=preparePlacement(spec,origin.slice(0,3),0,1);
  assert(blocked.complete&&!blocked.preparation);
  const limited=preparePlacement(spec,origin,0,1,{limit:1});
  assert(!limited.removals.complete&&!limited.preparation);
  assert.equal(preparePlacement(spec,origin,1,1),undefined);
});
test('a usable temporary destination can remove the order obstruction',()=>{
  const spec={capacity:[3,3,3],items:[{},{},{}],precedence:[[],[0],[]]};
  const plan=preparePlacement(spec,[[0],[2,1],[]],0,1);
  assert.equal(plan.obstruction.rule,'order');
  assert.deepEqual(plan.preparation,[[1,2]]);
});
