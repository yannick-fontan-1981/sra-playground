import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ScopeMemory,scopes,extent} from '../../src/gsa/factors/witness-scope.mjs';
import {requirements,verifyRequirements} from '../../src/gsa/factors/witness-conditions.mjs';

// No positions are needed for this competition. At least one separate
// measurement uniquely identifies each participant.
function contest(n,all=6,swapped=false){
  const writers=['a','b'].map((role,i)=>({role,claims:Array.from({length:all+i},(_,j)=>({
    part:j,value:role,id:j<n?'both'+j:role+j}))}));
  const plan=requirements(swapped?writers.reverse():writers);
  const response=winner=>verifyRequirements(plan,id=>id.startsWith('both')?winner:id[0]);
  return {plan,response};
}
function next(m,n,answer,all){
  const t=contest(n,all),pending=m.forecast(t.plan);
  const accepted=m.observe(pending,t.response(answer));
  return {pending:pending[0],accepted};
}
test('counts are invariant to order, including equal sized subjects',()=>{
  assert.deepEqual(scopes(contest(2).plan),scopes(contest(2,6,true).plan));
  const tied=[{role:1,claims:[{id:'common',value:7,part:0},{id:'x',value:7,part:1}]},
    {role:2,claims:[{id:'common',value:3,part:0},{id:'y',value:3,part:1}]}];
  assert.deepEqual(scopes(requirements(tied)),scopes(requirements(tied.reverse())));
  assert.throws(()=>scopes(requirements(tied,{},'fixed')));
  assert.throws(()=>extent(0,0,[]));
});
test('the first error can narrow a conclusion without erasing either example',()=>{
  const m=new ScopeMemory();
  assert.equal(next(m,1,'b').pending.expected,undefined);
  const correction=next(m,4,'a');
  assert.equal(correction.pending.expected,false);assert(correction.accepted);
  assert.equal(m.stats.wrong,1);assert.equal(m.stats.learned,1);
  assert.equal(next(m,4,'a').pending.expected,true);
  assert.equal(next(m,1,'b').pending.expected,false);
  assert.equal(m.stats.conditional,2);assert.equal(m.stats.unforeseen,0);
  const prior=structuredClone(m.history);
  assert(!next(m,1,'a').accepted);
  assert.equal(m.stats.aliases,1);assert.deepEqual(m.history,prior);
  const weak=new ScopeMemory(undefined,'empty');
  next(weak,1,'b');assert(!next(weak,4,'a').accepted);
});
test('absence of a pre-existing forecast differs from absence of visual evidence',()=>{
  for(const policy of ['require','learn','recall']){
    const m=new ScopeMemory(undefined,policy);
    next(m,1,'a');next(m,2,'b');
    const u=next(m,3,'b');
    assert.equal(u.pending.expected,undefined);assert.equal(u.accepted,policy==='learn');
    assert.throws(()=>m.observe([],{status:'unresolved'}));
  }
  const plan=contest(2).plan;
  const m=new ScopeMemory();
  assert(m.observe(m.forecast(plan),{status:'compatible',next:{edges:[]}}));
  assert.equal(m.stats.unobserved,1);assert.equal(m.history.size,0);
  assert.throws(()=>new ScopeMemory(undefined,'guess'));
});
