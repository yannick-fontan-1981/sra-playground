import test from 'node:test';
import assert from 'node:assert/strict';
import {compareSchedules} from '../../src/gsa/factors/schedules.mjs';
const graph=[
  [1,3],[4],[0],[2],[5],[6],[7],[8],[9],[3]
];
const next=(s,d)=>graph[s][d]==null?undefined:
  {state:graph[s][d],settle:[graph[s][d]]};
const options={identify:String,remaining:15};
test('the cheapest prefix can delay the overall completion',()=>{
  const q=compareSchedules(0,[1,2],[0,1],next,options);
  assert.equal(q.proved,true);
  assert.deepEqual(q.results.map(t=>t.cost),[9,4]);
  assert.deepEqual(q.preferred,[2]);
  assert.equal(q.results[1].events[0].settled,2);
  const partial=compareSchedules(0,[1,2],[0,1],next,{...options,limit:5});
  assert(!partial.proved);
  assert.equal(partial.preferred,undefined);
});
test('a released delivery can rearm before the other delivery',()=>{
  const r=compareSchedules(0,[1,2],[0,1],(s,d)=>{
    const a=next(s,d);
    if(a?.state===3)a.revoke=[1];
    return a;
  },options);
  assert.deepEqual(r.preferred,[2]);
  assert.equal(r.results[0].events.filter(e=>e.reopened===1).length,1);
  assert.equal(r.results[0].cost,11);
});
