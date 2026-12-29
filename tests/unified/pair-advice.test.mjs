import assert from 'node:assert/strict';
import test from 'node:test';
import {PairAdvice,comparisonCounts} from '../../src/gsa/factors/pair-advice.mjs';
import {update,pool,validated} from '../../src/gsa/factors/paired-preferences.mjs';
const a={command:{d:1},mask:2,values:[1]},b={command:{d:4},mask:2,values:[0]};
const initial={p:{utility:1},f:b,value:.5},alternative={p:{utility:1},f:a,value:.5};
const table=new Map();
update(table,{...a,value:2},{...b,value:0});
const learned=validated(pool([table,table]));
const scene={hash:'alpha',menu:'ACTION1,ACTION4',status:'RUNNING'};
test('a contrary observation withdraws every comparison involving that observation',()=>{
  const local=new Map(),counts=comparisonCounts(),adviser=new PairAdvice(undefined,local,counts);
  adviser.observe(a,2,false,false,scene);
  adviser.observe(b,0,false,false,scene);
  assert.equal(counts.pairs,1);assert.equal(counts.opposed,1);assert.equal(local.size,table.size);
  assert(adviser.choose(initial,[alternative],.1));
  adviser.observe(a,0,false,false,scene);
  assert.equal(counts.withdrawn,1);assert.equal(local.size,0);assert.equal(counts.conflicts,1);
  assert(!adviser.choose(initial,[alternative],.1));
  adviser.observe(a,2,false,false,scene);assert.equal(local.size,0);
});
test('a new menu, a different origin or a different history cannot support a matched contrast',()=>{
  const local=new Map(),adviser=new PairAdvice(learned,local);
  adviser.observe(a,2,false,false,scene);
  adviser.observe(b,0,false,false,{...scene,menu:'ACTION1'});
  adviser.observe(b,0,false,false,{...scene,hash:'beta'});
  adviser.observe(b,0,false,false,scene,{command:{d:2},positive:true,run:1});
  assert.equal(local.size,0);
});
test('a proposal can lose to the cost of switching, or be rejected at execution',()=>{
  const c=comparisonCounts(),adviser=new PairAdvice(learned,null,c);
  assert(!adviser.choose(initial,[{...alternative,p:{utility:-1}}],.1));
  assert.equal(adviser.choose(initial,[alternative],.1)?.best,alternative);
  adviser.observe(b,0,true,false,scene);
  assert.equal(c.changes,1);assert.equal(c.denied,1);assert.equal(c.chosen,0);
  adviser.observe(a,2,true,true,scene);
  assert.equal(c.credits,1);assert.equal(c.advances,1);
});
