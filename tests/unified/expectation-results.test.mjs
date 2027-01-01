import test from 'node:test';
import assert from 'node:assert/strict';
import {localEffect,cutDetail} from '../../scripts/unified/expectation-results.mjs';

const site={box:[2,2,4,4]};
const act=(actual,command={d:3})=>({proof:{command},review:{reads:[{relation:'response',actual}]}});
test('A delayed consequence cannot be scored on a different address',()=>{
  const p={...site,point:[3,3]};
  assert.equal(localEffect(p,act({target:0},{d:6,p:[4,4]})),'unmeasured');
  assert.equal(localEffect(p,act({target:0},{d:6,p:[3,3]})),'consistent');
  assert.equal(localEffect(p,act({target:1},{d:6,p:[3,3]})),'contradiction');
  assert.equal(localEffect(site,act({to:[5,5]})),'premature');
  assert.equal(localEffect(site,act({to:[2,2]})),'arrival-only');
});
function example(){
  const revision={continuity:{inference:{emphasis:true},proposal:{site:[3,2]}}};
  return {opening:'start',seed:1,events:[{
    proof:{command:{d:3}},before:{edges:20},applied:{actual:{d:3}},
    review:{cost:{spent:{edges:10}},reads:[{relation:'response',revision}]}}]};
}
test('A matched withdrawal keeps the local hypothesis, paid action and measured prefix',()=>{
  const x=example(),y=example();
  y.events[0].review.reads[0].stop='role-influence-withheld';
  assert.equal(cutDetail(x,y,0).length,64);
  y.events[0].review.cost.spent.edges++;
  assert.throws(()=>cutDetail(x,y,0));
  y.events[0].review.cost.spent.edges--;
  delete y.events[0].review.reads[0].revision.continuity.proposal;
  assert.throws(()=>cutDetail(x,y,0));
});
