import test from 'node:test';
import assert from 'node:assert/strict';
import { learnExceptions, selectProcedure, type Feedback } from '../src/sic/algebra/exceptions.ts';

const limit={tests:2,candidates:1000,rounds:3};
const examples:Feedback[]=[true,false].flatMap((trigger,i)=>[0,1].map(j=>({
  source:'trial/'+i+'/'+j, facts:{trigger}, primary:false, values:{alternative:true}, outcome:trigger,
})));

test('learn an exception and retain the primary outside its guard, including unknowns',()=>{
  const model=learnExceptions(examples,limit);
  assert.equal(model.status,'complete');
  assert.equal(model.layers[0]?.phase,'repair');
  const q={source:'new',facts:{trigger:true},primary:false,values:{alternative:true}};
  assert.deepEqual(selectProcedure(model,q),{kind:'repair',value:true,
    procedures:['alternative'],support:['trial/0/0','trial/0/1']});
  for(const other of [{facts:{}},{facts:{trigger:false}},{values:{}}])
    assert.deepEqual(selectProcedure(model,{...q,...other}),{kind:'primary',value:false});
  const cut=learnExceptions(examples.slice(1),limit);
  assert.equal(selectProcedure(cut,q).kind,'primary');
});

test('two competing procedures can win in different contexts without supplying the answer',()=>{
  const contests=examples.map(e=>({...e,primary:2,values:{left:0,right:1},
    outcome:e.facts.trigger?0:1}));
  // Include a third context where both procedures would damage a good answer.
  const training=contests.map(e=>({...e,facts:{...e.facts,enabled:true}}));
  const model=learnExceptions([...training,...examples.map(e=>({...e,source:'off'+e.source,
    facts:{trigger:e.facts.trigger!,enabled:false},primary:2,outcome:2,values:{left:0,right:1}}))],limit);
  for(const trigger of [true,false]){
    const decision=selectProcedure(model,{source:'new',facts:{trigger,enabled:true},
      primary:2,values:{left:4,right:7}});
    assert.equal(decision.kind,'repair');
    assert.equal(decision.value,trigger?4:7);
  }
});

test('veto and fallback have distinct training evidence and outcomes',()=>{
  const veto=examples.map(e=>({...e,values:{}}));
  const fallback=examples.map((e,i)=>({source:'missing/'+i,facts:e.facts,values:{backup:0},
    outcome:e.facts.trigger?0:1}));
  const model=learnExceptions([...veto,...fallback],limit);
  assert.equal(selectProcedure(model,veto[0]!).kind,'veto');
  assert.equal(selectProcedure(model,veto[3]!).kind,'primary');
  assert.equal(selectProcedure(model,fallback[0]!).kind,'fallback');
  assert.equal(selectProcedure(model,fallback[3]!).kind,'primary');
});

test('tied procedures abstain on disagreement and incomplete search discards partial layers',()=>{
  const tied=examples.map(e=>({...e,values:{a:true,b:true}}));
  const model=learnExceptions(tied,limit);
  assert.equal(model.status,'complete');
  assert.equal(selectProcedure(model,{...tied[0]!,values:{a:true,b:0}}).kind,'conflict');
  const short=learnExceptions(tied,{...limit,candidates:model.visited-1});
  assert.equal(short.status,'incomplete');
  assert.equal(selectProcedure(short,tied[0]!).kind,'primary');
});

test('neither an unchanged answer nor a duplicate ticket supplies an independent gain',()=>{
  const a=examples[0]!;
  const noGain={...a,source:'other',values:{alternative:false},outcome:false};
  const model=learnExceptions([a,a,noGain],limit);
  assert.equal(selectProcedure(model,a).kind,'primary');
  assert.throws(()=>learnExceptions([a,{...a,outcome:false}],limit),/Conflicting source/);
});
