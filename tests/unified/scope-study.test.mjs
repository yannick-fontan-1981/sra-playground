import test from 'node:test';
import assert from 'node:assert/strict';
import {indices} from '../../src/gsa/factors/collections.mjs';
import {measureScope,responseScope,diagnosticEdit,assessDetour,repeatTest} from '../../src/gsa/factors/scope-study.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const study=(trials,pool,colours=3)=>{
  const n=pool.length;
  const values=pool.map(i=>i%colours),goals=pool.map(j=>[(j+1)%2]);
  const signals=pool.map(i=>({origin:i,linked:[(i+1)%n,(i+3)%n]}));
  return responseScope(trials,values,goals,signals);
};
test('a crowd is not an independent series of measurements',()=>{
  const t=[],pool=indices(144);
  const q=study(t,pool);
  const i=diagnosticEdit(q,[3,5,7]);
  assert(i.split>=3);
  measureScope(t,q.describe(3),[3],'single');
  measureScope(t,q.describe(5),[5],'single');
  assert.equal(t.length,1);
  assert.deepEqual(study(t,pool).rules,[]);
  measureScope(t,q.describe(7),[7],'second');
  assert.deepEqual(study(t,pool).predict(68),[68]);
});
test('recover effects of selection, transmission, grouping and their composition at unseen scales',()=>{
  for(const relation of ['addressed','marked','sameValue','sameExpectation','union','intersection']){
    const choose=(q,j)=>q.describe(j).flatMap((t,k)=>
      (relation==='union'?t.marked||t.addressed:relation==='intersection'?t.sameValue&&t.sameExpectation:t[relation])?[k]:[]);
    const samples=[];
    for(const j of indices(12)){
      const q=study(samples,indices(18));
      measureScope(samples,q.describe(j),choose(q,j),j);
    }
    for(let n=25;n<=48;n++){
      const other=study(samples,indices(n),4);
      for(let j=12;j<n;j++)assert.deepEqual(other.predict(j),choose(other,j),relation);
    }
  }
});
test('omitting a reversible cycle can preserve the goal, a time window can reverse this choice',()=>{
  const q=repeatTest([1,0],[[1],[1]],{variable:0,ref:8,changed:[0],before:[0],after:[1]},[1]);
  assert(q.avoidable);assert(!q.attempts[1].outcomes[0].fulfilled);
  assert(q.attempts[1].outcomes[1].fulfilled);
  const tests=[{name:'feedback',apply:([clock,status],i)=>({state:[clock+1,i==='end'?status:!status]})}];
  const r=assessDetour([0,true],['swap','swap'],['end'],tests,{
    satisfied:([time,ok])=>time===3&&ok,identify:s=>s
  });
  assert(!r.avoidable);
  assert(r.attempts.at(-1).outcomes[0].fulfilled);
  assert(!assessDetour(0,[1],[],[{name:'unknown',apply:()=>undefined}],{
    satisfied:()=>true,identify:s=>s
  }).avoidable);
});
test('the scope treatment has an independent withdrawal',()=>{
  assert.deepEqual(configuration('factoredscopewithoutscopeprobe'),configuration('factoredintervals'));
});
