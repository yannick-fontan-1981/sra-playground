import test from 'node:test';
import assert from 'node:assert/strict';
import {applies} from '../../src/gsa/factors/cohorts.mjs';
import {assess,conditionFamily,consequence,decideCondition,responseAt,stationaryAgreement} from '../../src/gsa/factors/condition-branches.mjs';

const counts=sequence=>sequence.map(any=>({any}));
const sequence=[0,1,2,3,0,0,3,2,1,0,2,0,1,3,2,2,1,1,0,3,3,0];
function records(rows,act){
  return rows.slice(1).map((t,i)=>({history:rows.slice(0,i+2),changed:act(rows,i+1)}));
}
test('same observation can support more than one subject and no delayed reading is invented',()=>{
  const space=conditionFamily(3,{subjects:['any','pushed']});
  const h=counts(sequence).map(t=>({...t,pushed:t.any}));
  const now=(q,i)=>!!q[i-1].any!==!!q[i].any;
  const data=records(h,now),first=assess(space,data);
  assert.equal(first.accepted.length,2);
  assert(!stationaryAgreement(space,first));
  const last=data.at(-1).history;
  data.push({history:last.concat({any:1,pushed:0}),changed:true});
  const second=assess(space,data);
  assert.deepEqual(stationaryAgreement(space,second),{subject:'any',op:'some',delay:0});
  assert.deepEqual(stationaryAgreement(space,assess(space,data.slice(0,-1))),undefined);
  assert(Object.isFrozen(space.parent.bindings));assert.equal(space.parent.bindings.op,'all');
  assert.equal(first.accepted[0].child.parent,space.parent);
});
test('a late response, an absent reading and a repeated pulse are not simultaneous occupancy',()=>{
  const space=conditionFamily(3),h=counts(sequence);
  const data=records(h,(q,i)=>i===1?undefined:(q[i-1].any===3)!==(q[i-2].any===3));
  const delayed=assess(space,data);
  assert.deepEqual(stationaryAgreement(space,delayed),{subject:'any',op:'all',delay:1});
  const delayedLaw=delayed.accepted[0].child;
  assert.deepEqual(consequence(delayedLaw,3,[{any:0}],counts([3,3,0])),[undefined,true,false]);
  assert.equal(responseAt(delayedLaw,3,[{any:0},{any:null},{any:3}]),undefined);
  const pulse=assess(space,records(h,(q,i)=>q[i].any===1));
  assert(pulse.accepted.length>0);assert(pulse.accepted.every(t=>t.child.bindings.event==='repeated'));
  assert.equal(stationaryAgreement(space,pulse),undefined);
});
test('an off-path intervention is useful only when affordable and when plans diverge',()=>{
  const space=conditionFamily(3,{delays:[0],responses:['state']});
  const multi=space.children.filter(t=>['some','all'].includes(t.bindings.op));
  assert.equal(multi.length,2);
  const a={...space,children:multi};
  const opts={prefix:counts([0]),choices:[
    {input:counts([3]),cost:1},{input:counts([0,1]),cost:2,restore:1},
    {input:counts([2]),cost:1,restore:3,risk:2}],
    recommend:child=>child.bindings.op==='all'?'collect':'cross',remaining:4,reserve:1};
  const t=decideCondition(a,[],opts);
  assert.equal(t.test.index,1);
  assert.equal(t.test.cost,3);assert.equal(t.test.separated,1);
  assert(!decideCondition(a,[],{...opts,reserve:2}).test);
  assert(!decideCondition(a,[],{...opts,recommend:()=>5}).test);
  const v=decideCondition(a,[{history:counts([0,1]),changed:false}],opts);
  assert.equal(v.agree.agreed,'collect');assert(!v.test);
  assert(!decideCondition({...a,truncated:true},[],opts).agree);
});
test('an incomplete enumeration or entirely missing history supplies no certainty',()=>{
  const space=conditionFamily(7,{subjects:['any','cargo','passive'],limit:4});
  assert(space.truncated);assert.equal(space.children.length,4);
  const result=assess(space,[{history:counts([0,7]),changed:undefined}]);
  assert.equal(result.rejected.length,0);
  assert(result.accepted.every(t=>!t.yes&&t.absent===1));
  assert.equal(stationaryAgreement(space,result),undefined);
  assert.throws(()=>conditionFamily(-1));
});
test('all binary state changes retain a correct child, irrespective of the initial polarity',()=>{
  for(let k=1;k<=6;k++){
    const space=conditionFamily(k,{op:'constant'});
    const steps=Array.from({length:k+1},(_,i)=>i);
    for(const op of ['all','some','odd','once',{min:Math.min(k,2)}])for(const delay of [0,1]){
      const h=counts(steps.flatMap(x=>steps.flatMap(y=>[x,y,y])));
      const data=records(h,(q,i)=>i>delay?applies(op,q[i-delay].any,k)!==applies(op,q[i-delay-1].any,k):undefined);
      const selected=stationaryAgreement(space,assess(space,data));
      assert(selected);assert.equal(selected.delay,delay);
      for(const n of steps)assert.equal(applies(selected.op,n,k),applies(op,n,k));
    }
  }
});
