import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveEffects} from '../../src/gsa/knowledge/common/effect-methods.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';

const site=i=>({type:'choice',role:'condition',index:i});
function offer(i,parents,pay=[]){
  return {output:'choice',roles:['condition'],*offer(f){
    if(f.index===i)yield {requires:parents.map(site),resources:pay};
  }};
}
const run=(providers,horizon='combined',extra={})=>resolveEffects({providers,horizon,goal:site(0),
  evident:()=>false,capacity:1,remaining:3,cost:measure(initialEffort()),...extra});
const nested=[offer(0,[1,2]),offer(1,[]),offer(2,[3]),offer(3,[])];

test('one cheap input cannot stand for simultaneous availability',()=>{
  const m=run(nested),p=run(nested,'partial');
  assert.equal(m.selected.length,4);
  assert.equal(p.proof.stop,'defer-to-local');
  assert.equal(p.proof.outlook.pending,1);
  assert.equal(p.proof.outlook.reason,'incomplete-support');
  assert.equal(m.proof.outlook.reason,undefined);
  assert.deepEqual(run(nested.toReversed()).selected,m.selected);
});
test('primed parents trigger a deferral, never an asserted physical path',()=>{
  const a=[...nested,offer(2,[])],p=run(a),probe=run(a,'observe'),prior=run(a,null);
  assert.equal(p.proof.stop,'defer-to-local');
  assert(p.proof.outlook.unread>0);
  assert(!p.selected);
  assert.deepEqual(probe.selected,prior.selected);
  assert.equal(probe.proof.outlook.reason,'local-support');
  assert.equal(p.proof.outlook.optional,3);
  assert(probe.proof.work.comparisons>prior.proof.work.comparisons);
});
test('two different consumptions cannot use one unit, but a shared premise can',()=>{
  const a=[offer(0,[1,2]),offer(1,[],['a']),offer(2,[],['b'])];
  const p=run(a);
  assert.equal(p.proof.stop,'unresolved');
  assert(p.proof.outlook.collisions>0);
  assert.equal(run([...a.slice(0,2),offer(2,[],['a'])]).proof.stop,'defer-to-local');
});
test('a truncated preview is neither a resolution nor a proof of impossibility',()=>{
  const budget=initialEffort();
  budget.edges=1;
  const m=run(nested,'combined',{cost:measure(budget)});
  assert(!m.selected);
  assert(m.proof.work.cuts.length);
});
