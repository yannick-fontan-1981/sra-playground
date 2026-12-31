import assert from 'node:assert/strict';
import {test} from 'node:test';
import {detached} from '../../scripts/unified/detached-model.mjs';
import {episode,reproduce} from '../../scripts/unified/exposed-comparison.mjs';
import {developmentWorlds} from '../../scripts/unified/exposed-worlds.mjs';

const {createCommon}=await detached();
const worlds=[...developmentWorlds()];
test('existing examples only, with budgets and feasibility preserved',()=>{
  assert.equal(worlds.filter(x=>x.class==='exchange').length,32*48);
  assert.equal(worlds.filter(x=>x.class==='contact').length,12);
  assert.equal(worlds.filter(x=>x.class==='stock'&&x.bound.feasible).length,28);
  assert.equal(worlds.filter(x=>x.class==='stock'&&!x.bound.feasible).length,8);
});
test('the same public histories produce the same actions and can be replayed',()=>{
  const tape=new Map();
  for(const {create} of worlds.filter((t,i)=>t.class==='contact'||i<22||i>1580)){
    const r=episode(create,createCommon,tape);
    reproduce(create,r);
    const direct=episode(create,()=>createCommon({direct:true}),tape);
    assert.equal(direct.history,r.history);
    if(r.commands){
      const wrong=structuredClone(r);
      wrong.events[0].return='fabricated';
      assert.throws(()=>reproduce(create,wrong));
    }
  }
  assert(tape.size>4);
});
