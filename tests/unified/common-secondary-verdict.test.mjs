import test from 'node:test';
import assert from 'node:assert/strict';
import {releases,auditPlan} from '../../scripts/unified/secondary-verdict.mjs';
import {identify} from '../../src/gsa/factors/processes.mjs';

const scene=(x,crates)=>({turn:0,agents:[x],crates,threats:[],mirrors:[],bridges:[]});
const chain={origin:1,line:[1,2,3],target:4,controls:[5]};
test('a charged control with incomplete transmission does not count as restoration',()=>{
  const partial=releases([chain],scene(6,[1,2]),scene(5,[2,3]));
  assert.deepEqual(partial,[{target:4,origin:1,prefix:2,gained:false,full:false}]);
  const actual=releases([chain],scene(6,[1,2,3]),scene(5,[2,3,4]));
  assert(actual[0].gained&&actual[0].full);
  assert.deepEqual(releases([chain],scene(5,[1,2,3]),scene(5,[2,3,4])),[]);
  assert.deepEqual(releases([chain],scene(6,[1,2,3]),scene(5,[1,2,4])),[]);
});
function turns(){
  const from=scene(6,[1,2,3]),actual=scene(5,[2,3,4]);
  const projection={steps:[{d:3},{d:2}],legs:[{after:identify(actual)},{after:'remaining'}]};
  return [
    {proof:{scope:1,project:projection,forecasts:[{change:'pooled-contact',from}]},
      applied:{actual:{d:3}},review:{reads:[{relation:'mobility',actual}]}},
    {proof:{scope:1,project:{revalidated:true},forecasts:[]},
      applied:{actual:{d:2}},review:{credit:true,reads:[]}}
  ];
}
test('the first project must actually agree, an unseen final state is separate',()=>{
  const list=turns();
  const audit=auditPlan(list,0,[chain]);
  assert.deepEqual([audit.matched,audit.exact,audit.missing,audit.continued,audit.credit],
    [2,1,1,1,true]);
  assert.equal(audit.releases.length,1);
  list[0].proof.project.legs[0].after='different';
  const mismatch=auditPlan(list,0,[chain]);
  assert.equal(mismatch.exact,0);
  assert.equal(mismatch.releases.length,0);
  assert.equal(mismatch.issues[0].at,1);
  list[1].applied.actual.d=3;
  assert.equal(auditPlan(list,0,[chain]).matched,1);
  list[1].applied.actual.d=2;
  list[1].proof.scope=2;
  assert(!auditPlan(list,0,[chain]).credit);
});