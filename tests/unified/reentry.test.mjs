import assert from 'node:assert/strict';
import test from 'node:test';
import {Reentry,Contrasts} from '../../src/gsa/factors/reentry.mjs';
test('reusing a continuation needs a confirmed outcome and a separate reserve check',()=>{
  const h=new Reentry(),origin={at:1,field:'q',prerequisite:'x',available:5,command:2,remaining:3};
  const accepted={at:2,field:'a',prerequisite:'q',available:4,advanced:true};
  const observe=(ref,field='a')=>h.observe(h.inspect(origin),{...accepted,ref,field});
  observe(1);assert(!h.inspect(origin).reuse);
  observe(1);assert(!h.inspect(origin).reuse);
  observe(2);assert(h.inspect(origin).reuse);
  assert(!h.inspect({...origin,available:4}).reuse);
  assert(!h.inspect({...origin,prerequisite:'y'}).reuse);
  const changed=observe(3,'b');
  assert.equal(changed.revision,'revised');assert.equal(changed.matches,false);
  assert.equal(changed.outstanding,2);
  observe(4,'b');assert(!h.inspect(origin).reuse);
  const loss=h.observe(h.inspect({...accepted,remaining:2,command:9}),
    {...origin,ref:5,available:3,advanced:false});
  assert(loss.regained.field&&loss.regained.prerequisite&&!loss.regained.reserve);
  assert.equal(loss.extra,2);assert.equal(loss.slack,0);
});
test('several recalls without a diagnostic contrast cannot prove an exclusion',()=>{
  const h=new Contrasts(),items=[{},{}];
  const measure=(a,b)=>h.compare(items,[{key:'type/all',matching:a},{key:'type/spared',matching:b}]);
  for(let i=0;i<4;i++){
    const q=measure(items.slice(0,1),items.slice(0,1));
    assert.deepEqual(q.distinguishable,[]);
    assert.deepEqual(h.observe(q,0,true,i,{exclusive:true}),[]);
  }
  const v=measure(items,items.slice(0,1));
  assert.equal(v.distinguishable.length,1);
  assert.equal(v.viable.length,2);
  assert.deepEqual(h.observe(v,0,true,5),[]);
  assert.deepEqual(h.observe(v,0,true,6,{exclusive:true}),['type/all']);
  assert.deepEqual(measure(items,items.slice(0,1)).viable,['type/spared']);
});
