import assert from 'node:assert/strict';
import test from 'node:test';
import { runForecast } from '../src/sic/algebra/procedures.ts';
import { applyPoints, learnPoints, type Example } from '../src/sic/algebra/point-procedures.ts';
import { budget, forecast } from '../docs/diagnostics/gsr-algebra/03/forecast.mjs';

const q={scope:'session',role:'pixel',command:'click',asOf:3};
const before={a:0};
const trials=[false,false,true,true].map((outcome,i)=>({
  ...q,source:String(i),revision:i+1,before,outcome,
}));

test('sharing stays local to the visible prefix and keeps conflicting sources',()=>{
  for(const asOf of [0,1,2,3,4]){
    const query={...q,asOf};
    const {cost,result}=runForecast(trials,query,before,budget);
    assert.deepEqual(result,forecast(trials,query,before));
    assert.deepEqual(cost,{calls:1,examined:asOf});
    if(asOf===2)assert.equal(result.direct,false);
    if(asOf===3)assert.deepEqual(result.fit.conflicts,[['0','2'],['1','2']]);
  }
  const cut=trials.filter(t=>t.source!=='2');
  assert.equal(runForecast(cut,q,before,budget).result.value.outcome,false);
});

test('direct filters never remove evidence from induction',()=>{
  for(const filter of [{outcome:false},{before:{a:9}},{unreadable:false},{unreadable:true}]) {
    const query={...q,...filter};
    const {cost,result}=runForecast(trials,query,before,budget);
    assert.deepEqual(result,forecast(trials,query,before));
    assert.equal(cost.calls,2);
    assert.equal(result.fit.conflicts.length,2);
  }
});

test('sharing preserves unknowns, bounded failures and thrown exceptions',()=>{
  const unreadable=[...trials,{...trials[0],source:'unreadable',outcome:undefined}];
  const cut={...budget,pairs:0};
  const result=runForecast(unreadable,q,before,cut).result;
  assert.deepEqual(result.fit,{status:'incomplete',reason:'budget',compared:0});
  assert.deepEqual(runForecast(unreadable,q,before,budget).result,forecast(unreadable,q,before));
  const conflict=[...trials,{...trials[0],outcome:true}];
  for(const fn of [forecast,runForecast]) {
    assert.throws(()=>fn(conflict,q,before,budget),/Conflicting source/);
    assert.throws(()=>fn(trials,{...q,asOf:-1},before,budget),/Invalid scope or cutoff/);
  }
});

const examples:Example[]=[
  {source:'a',inputs:[[4,5],[7,5],[1,9]],output:[4,9]},
  {source:'b',inputs:[[1,4],[1,2],[7,5]],output:[7,3]},
];
test('search collapses equivalent trees, preserves exceptions and handles unseen inputs',()=>{
  const model=learnPoints(examples,237);
  assert.equal(model.status,'complete');
  assert.equal(model.ties,8);
  assert.equal(model.best.length,1);
  assert.equal(model.operations,2);
  assert.deepEqual(applyPoints(model,[[4,3],[1,9],[8,2]]),[5,8]);
  const noisy=learnPoints([...examples,{...examples[0]!,source:'c',output:[99,1]}],237);
  assert.equal(noisy.status,'complete');
  assert.deepEqual(noisy.best[0].exceptions,['c']);
  assert.throws(()=>applyPoints(model,[[Number.MAX_SAFE_INTEGER,0],[0,0],[0,0]]),RangeError);
});

test('no decision from incomplete enumeration, dependent witnesses or disagreement',()=>{
  assert.deepEqual(learnPoints(examples,236),{status:'incomplete',reason:'budget',visited:236});
  const a=examples[0]!;
  assert.equal(learnPoints([a,a],237).status,'incomplete');
  assert.throws(()=>learnPoints([a,{...a,output:[0,0]}],237),/Conflicting source/);
  const tied=learnPoints(examples.map(e=>({...e,inputs:[e.output,e.output,[0,0]]})),237);
  assert.equal(applyPoints(tied,[[1,1],[2,2],[3,3]]),undefined);
});
