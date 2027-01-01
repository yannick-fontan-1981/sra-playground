import assert from 'node:assert/strict';
import test from 'node:test';
import {steering,accept} from '../../src/gsa/knowledge/common/steering.mjs';
import {conditions,allocate} from '../../src/gsa/knowledge/common/initiative.mjs';

function project(n,m,d,early,contact){
  const ending={agents:Array(n).fill(41),mirrors:Array(m).fill(17),threats:Array(d).fill(50)};
  return {ending,basis:[{contact}],steps:[4,2,3],info:[{in:early?1:2}],exposure:1};
}
test('one possible choice is different from absence of secondary effects',()=>{
  const e=steering(project(1,1,1,false));
  assert.deepEqual([e.solo,e.independent,e.immediate],[true,false,false]);
  for(const rule of ['joint','near','guarded','independent'])assert(accept(e,rule).defer);
  assert.equal(accept(e,'single').defer,false);
  assert(!accept(steering(project(1,1,0,true)),'near').defer);
  assert.throws(()=>accept(e,'invented'),TypeError);
});
test('the earlier assignment rules are reproduced for each opening',()=>{
  for(const n of [0,1,2])for(const m of [0,1])for(const d of [0,1])
    for(const early of [true,false])for(const contact of [2,null]){
      const p=project(n,m,d,early,contact),e=steering(p);
      for(const rule of ['joint','independent','guarded','late'])
        assert.equal(accept(e,rule).defer,allocate(conditions(p),rule).defer);
      assert.equal(accept(e,'single').defer,contact===null&&n!==1);
      assert.equal(accept(e,'near').defer,contact===null&&(!early||n!==1));
    }
});
test('a missing population is unknown and an absent project stays absent',()=>{
  const p=project(1,0,0,true);
  delete p.ending.agents;
  assert(accept(steering(p),'single').defer);
  assert.equal(steering(p).solo,null);
  assert.equal(steering().reason,'no-project');
  const q=project(1,0,0,true);
  assert.deepEqual(steering(q),steering({...q,steps:[1,1,1],ending:{...q.ending,agents:[19]}}));
});