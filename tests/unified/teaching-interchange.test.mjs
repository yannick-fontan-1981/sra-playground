import assert from 'node:assert/strict';
import test from 'node:test';
import {orderEffects,compareWords} from '../../src/gsa/factors/controlled-pairs.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {ballot} from '../../scripts/unified/teach-interchange.mjs';
import {sample} from '../../scripts/unified/test-conditions.mjs';
import {statistics} from '../../scripts/unified/interchange-results.mjs';

test('early equality, eventual divergence and reconciliation are separate observations',()=>{
  assert.deepEqual(compareWords([2,3,4],[2,3,5]),{matched:3,first:true,after:2,returned:null});
  assert.deepEqual(compareWords([1,3,4],[2,3,5]),{matched:3,first:false,after:null,returned:1});
  assert.deepEqual(compareWords([1,3,4],[2,null,4]),{matched:1,first:false,after:null,returned:null});
  assert.deepEqual(compareWords([1,3],[]),{matched:0,first:null,after:null,returned:null});
  assert.equal(compareWords([1,3],[2,3],()=>undefined).matched,0);
});
test('the same law applies to a gated press, an inverse, independent edits and a hidden prerequisite',()=>{
  const gate=orderEffects('closed','opened','closed','dispatched','opened');
  assert(gate.enables);assert(!gate.unlocks);assert(!gate.commute);
  const undo=orderEffects(0,1,-1,0,0);
  assert(undo.commute);assert(undo.cancel);assert(!undo.skipFirst);
  const independent=orderEffects(0,1,2,3,3);
  assert(independent.commute);assert(!independent.enables);assert(!independent.cancel);
  const hidden=orderEffects(0,0,0,1,0);
  assert(hidden.onlyJoint);assert(hidden.enables);assert(!hidden.commute);
  const partial=orderEffects(0,0,null,1,null);
  for(const key of ['b','aGivenB','commute','enables','unlocks','onlyJoint','skipFirst'])assert.equal(partial[key],null);
  assert.equal(partial.skipLast,false);
});
test('the scheduled controls never cross a restoration or level and a repetition is compared with one occurrence',()=>{
  const steps=[1,2,1,'reset',2,6,6,6,'undo',5,6].map((action,i)=>
    ({level:i===10?2:1,action,...action===6&&{point:{x:i===7?9:7,y:2}}}));
  const cases=ballot(steps);
  assert.deepEqual(cases.map(t=>[t.i,t.mode,t.commands.length]),
    [[0,'inverse',3],[4,'swap',4],[5,'repeat',2],[6,'swap',2]]);
  assert.equal(cases[2].width,1);assert.equal(cases[3].width,2);
});
test('sampling knows only the two public pictures and respects arbitrary relabelling',()=>{
  const grid=['000000000','011002000','011000030','000000000','000040000','000000000'];
  const updates=grid.with(1,'011072000').with(4,'000044000');
  const parse=(r,k)=>scan(r.map(l=>[...l].map(x=>(Number(x)*5+k)%13)));
  const get=k=>sample(parse(grid,k),[1,1],parse(updates,k),2);
  const items=get(0);
  assert.deepEqual(items.map(t=>t.name),['introduced','affected','neighbor','rest']);
  assert.deepEqual(items,get(7));
  assert.equal(items.length,new Set(items.map(t=>t.name)).size);
  assert(items.every(t=>t.n>0));
  const tall=statistics([{mode:'repeat',status:'measured',kind:'point/point',endTested:true,endResult:false},
    {mode:'swap',status:'interrupted',kind:'direction/point'}]);
  assert.equal(tall.distinct,0);assert.equal(tall.lostRepeat,1);
  assert.equal(tall.interrupted,1);assert.equal(tall.differentTested,0);
});

import {archive} from '../../scripts/unified/teach-interchange.mjs';
import {read,digest,matchSet} from '../../scripts/unified/harness.mjs';
import {successes} from '../../scripts/unified/success-contrasts.mjs';
test('all measured order branches start from, and return to, their witnessed observation',()=>{
  const data=read(archive);
  matchSet(data,successes);
  const sums={},tally={pairs:0,steps:0,early:0};
  for(const row of data){
    assert.equal(row.proof,digest(row.cases));
    for(const [k,n] of Object.entries(row.costs))sums[k]=(sums[k]??0)+n;
    for(const {before,restored,history}of row.cases){
      assert.equal(before,restored);assert(history.length>0&&history.length<=4);
      tally.pairs++;
      if(history[0].credited)tally.early++;
      let from=before;
      for(const t of history){
        assert.equal(t.before,from);from=t.after;tally.steps++;
        if(t.credited)assert.equal(t,history.at(-1));
      }
    }
  }
  assert.deepEqual(tally,{pairs:2618,steps:9511,early:6});
  assert.deepEqual(sums,{paid:62061,repeated:33084,attempted:8578,undo:8429,reset:2,rebuild:366});
  assert.equal(sums.paid,10888+tally.steps+sums.attempted+sums.repeated);
});
