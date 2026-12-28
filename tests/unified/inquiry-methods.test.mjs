import test from 'node:test';
import assert from 'node:assert/strict';
import {methods as m} from '../../src/gsa/factors/inquiry-methods.mjs';
import {exercises} from '../../scripts/unified/widening-examples.mjs';
import {inverseProblem} from '../../scripts/unified/widening-inquiry.mjs';

test('the 16 inquiry operations discriminate both directions in either presentation order',()=>{
  const cases=exercises();
  assert.equal(cases.length,207);
  assert.deepEqual(new Set(cases.map(c=>c.contract.method)),new Set(Object.keys(m)));
  for(const c of cases)for(const seed of [0,1]){
    const result=inverseProblem(c,seed);
    assert(result.solved,c.origin);
    assert.deepEqual(result.picks.map(t=>t.choice),[0,1]);
    const other={...c,expected:c.expected.map(v=>v.concat([99881]))};
    assert(!inverseProblem(other,seed).solved);
  }
});
test('uncertainty and repeated controls are kept out of causal conclusions',()=>{
  for(const v of [undefined,NaN,[1,null],{x:[2,undefined]}])
    assert.equal(m.verify({predicted:v,observed:v}),null);
  assert.equal(m.verify({predicted:[],observed:[1]}),false);
  const cases=[
    {factors:[0,1],observed:[1]}, {factors:[0,1],observed:[1]},
    {factors:[1,0],observed:[2]}, {factors:[1,null],observed:[2]}, {factors:[0,0],observed:null}
  ];
  assert.deepEqual(m.isolate({cases}),[]);
  cases.push({factors:[0,0],observed:[2]});
  assert.deepEqual(m.isolate({cases}).map(t=>[t.factor,t.changed]),[[1,true],[1,true],[0,false]]);
  assert.deepEqual(m.decompose({predicted:[5,2],observed:[5,null],groups:[[0],[1],[0,1],[],[-1]]})
    .map(r=>r.match),[true,null,null,null,null]);
  assert.equal(m.robust({worlds:[null,true],decide:x=>x}),null);
  assert.equal(m.robust({worlds:[null,false],decide:x=>x}),false);
  assert.equal(m.robust({worlds:[]}),null);
});
test('only available evidence can resolve a tie and a probe must leave a continuation',()=>{
  const choices=[{input:2,cost:4},{input:1,reserve:2},{input:0}];
  const project=(a,i)=>a==null?null:[a*i];
  const p={choices,hypotheses:[1,2],record:[{input:0,observed:[0]}],project};
  assert.equal(m.calibrate({...p,remaining:2}).next,undefined);
  assert.equal(m.calibrate({...p,remaining:3}).next.choice.input,1);
  const record=[{input:1,observed:[1]}];
  assert.equal(m.calibrate({...p,record}).identified,true);
  const partial=m.calibrate({...p,record,hypotheses:[1,2,null]});
  assert.deepEqual(partial.unresolved,[null]);assert(!partial.identified);
  assert.equal(partial.refuted[0].contradiction,record[0]);
});
test('prevent reusing occupied resources and distinguish possible from optimal',()=>{
  const p={roles:['r','s'],occurrences:[3,8],eligible:()=>true,price:(r,o)=>r==='r'?o:0};
  assert.deepEqual(m.rebind(p).assignment,[3,8]);
  assert(m.rebind(p).ambiguous);
  assert.equal(m.rebind({...p,eligible:(_,o)=>o===8}),undefined);
  assert.deepEqual(m.rebind({...p,eligible:(r,o)=>r==='s'||o===8}).assignment,[8,3]);
  const choices=[2,3,4];
  assert.equal(m.minimize({choices,worlds:[0,1],cost:(i,w)=>i===4&&!w?null:i===2&&!w?6:i}).choice,3);
});
test('only witnessed edges permit chains, including after a probe and recovery',()=>{
  const g={goals:[2],edges:[{start:0,end:1},{start:1,end:2}]};
  assert.equal(m.regress({...g,limit:1}).admissible(0,2),null);
  assert.equal(m.regress(g).admissible(0,1),false);
  const cycle={applies:()=>true,predict:v=>v};
  const bad={applies:()=>true,predict:()=>null};
  const settings={initial:0,plans:[cycle,bad,{applies:x=>x<2,predict:x=>x+1}],goal:x=>x===2,remaining:3};
  assert.equal(m.compose(settings).path.length,2);
  assert.equal(m.compose({...settings,limit:1}).cut,true);
  assert.equal(m.compose({...settings,remaining:1}).path,undefined);
  const state={state:0,steps:[1,1],transition:x=>x+1,terminal:v=>v===2};
  assert.equal(m.simulate({...state,remaining:1}).status,'budget');
  assert.equal(m.simulate({...state,transition:()=>null}).status,'unknown');
  const r={entries:[0,1,2],undo:true,reset:true,left:5,informative:true,viable:t=>t===0?{path:[1],score:2}:null};
  assert.equal(m.restore(r).action,'reset');
  assert.equal(m.restore({...r,reset:false}).cost,3);
  assert.equal(m.restore({...r,informative:false}),undefined);
});
