import test from 'node:test';
import assert from 'node:assert/strict';
import {allocate,conditions} from '../../src/gsa/knowledge/common/initiative.mjs';
function project({wait=1,end={},contact}={}){
  return {basis:[{contact}],steps:[1,2,3],exposure:1,info:[{in:wait}],
    ending:{agents:[12],mirrors:[],threats:[],...end}};
}
test('a chance to learn immediately and an independent trajectory are separate',()=>{
  for(const immediate of [true,false])for(const independent of [true,false]){
    const e=conditions(project({wait:immediate?1:3,end:{mirrors:independent?[]:[20]}}));
    assert.equal(e.contingent,true);
    assert.equal(allocate(e,'joint').defer,!(immediate&&independent));
    assert.equal(allocate(e,'immediate').defer,!immediate);
    assert.equal(allocate(e,'independent').defer,!independent);
    assert.equal(allocate(e,'guarded').defer,true);
    assert.equal(allocate(e,'late').defer,false);
  }
});
test('initiative does not hinge on a command, address, or goal name',()=>{
  const a=project(),b=project({end:{agents:[91]}});
  b.name='unrelated';
  b.steps=[10,60,9];
  assert.deepEqual(conditions(a),conditions(b));
  for(const end of [{mirrors:null},{threats:[20]},{agents:[16,17]},{agents:[]}]){
    assert.equal(allocate(conditions(project({end})),'joint').defer,true);
  }
  assert.equal(allocate(conditions(project({wait:2,contact:3})),'joint').defer,false);
  assert.equal(allocate(conditions(undefined),'joint').defer,false);
  assert.throws(()=>allocate(conditions(a),'never'));
});
