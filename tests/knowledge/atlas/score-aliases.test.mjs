import assert from 'node:assert/strict';
import {test} from 'node:test';
import {contrastScore,noveltyIndex,sharedEffect} from '../../../src/gsa/knowledge/atlas/score-aliases.mjs';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {createLearner} from '../../../src/gsa/knowledge/atlas/learner.mjs';
import {projection} from '../../../src/gsa/factors/role-dynamics.mjs';

const book=compileAtlas();
const read=options=>account(book,{limit:32,...options});
const synthetic=()=>{
  const w=7,h=6,count=w*h,ids=Array.from({length:count},(_,i)=>i);
  const step=[null,...[[0,-1],[0,1],[-1,0],[1,0]].map(([dx,dy])=>ids.map(i=>{
    const x=i%w+dx,y=Math.floor(i/w)+dy;
    return x<0||x>=w||y<0||y>=h?-1:x+y*w;
  }))];
  const g={w,h,count,step,gates:[],wall:[],water:[],barrier:[],conditions:[],
    reflectors:[{directions:[1,3]}]};
  const state={agents:[38,39],turn:0,crates:[23,30],threats:[],mirrors:[31],bridges:[]};
  return {g,state};
};

test('A repeated rank alone cannot license a richer vocabulary',()=>{
  const {g,state}=synthetic(),same={state,score:3};
  const installed={state:{...state,crates:[23],bridges:[24]},score:3};
  for(const q of [read(),directAccount({limit:32})]){
    const none={},counter={tests:3};
    assert.equal(contrastScore(g,[same,same],[5],q,counter,none),undefined);
    assert.equal(none.status,'no-contrast');
    assert.equal(counter.tests,0);
    for(const candidate of [{...installed,score:4},{...installed,state:{...installed.state,turn:1}},
      {...installed,state:{...installed.state,agents:[39,38]}}])
      assert.equal(contrastScore(g,[same,candidate],[5],q,{tests:3},{}),undefined);
    const trace={};
    assert.deepEqual(contrastScore(g,[same,installed],[5],q,{tests:3},trace),
      {affected:['installed','transfer'],partition:true});
    assert.equal(trace.count,1);
    assert.deepEqual(contrastScore(g,[same,installed],[],q,{tests:3},{}),
      {affected:['installed'],partition:true});
  }
});

test('Lack of a reading or of the relation is not a negative signal',()=>{
  const {g,state}=synthetic(),a={state,score:1},b={state:{...state,bridges:[13]},score:1};
  const counter={tests:2},noCost=read();
  assert.equal(contrastScore(g,[a,b],[],noCost,counter,{}),undefined);
  assert.deepEqual([noCost.cost.branches,counter.tests],[0,2]);
  const withdrawn=read({withdraw:['mobilization.relevance.ambiguity']});
  assert.equal(contrastScore(g,[a,b],[],withdrawn,{tests:3},{}),undefined);
  assert.equal(withdrawn.records[0].used.length,0);
  assert.throws(()=>createLearner({commonEffect:true}),/ordering/);
  assert.throws(()=>createLearner({reviewOrdering:true}),/ordering/);
});

test('The first optional operation is only a prediction, never a change to the live interpretation',()=>{
  const {g,state}=synthetic(),report={};
  const decode=sharedEffect(g,['transfer'],[5],report);
  const once=projection(g,state,5,{});
  assert.equal(decode.test(state,1,{},once),once);
  assert.equal(report.temporal.checks,0);
  const other={...state,crates:[17,30]};
  assert.equal(decode.test(other,5,{},projection(g,other,5,{})),undefined);
  const solo={...state,crates:[30]};
  const step=projection(g,solo,5,{});
  assert.strictEqual(decode.test(solo,5,{},step),step);
  assert.equal(report.temporal.checks,2);
  assert.equal(report.temporal.diverged,1);
  assert.equal(g.simultaneous,undefined);
  assert.deepEqual(other.crates,[17,30]);
  assert.equal(sharedEffect(g,['transfer'],[],{}),undefined);
  assert.equal(sharedEffect(g,['installed'],[5],{}),undefined);
  assert.equal(sharedEffect({...g,simultaneous:true},['transfer'],[5],{}),undefined);
});

test('A new combination of old facts can earn priority without claiming any progress',()=>{
  const t={},rank=noveltyIndex(t,8);
  assert.equal(rank(1,[0]),0);
  assert.equal(rank(1,[4]),0);
  assert.equal(rank(1,[0,4]),1);
  assert.equal(rank(1,[4,0]),2);
  assert.equal(rank(2,[4,0]),0);
  assert.equal(t.entries,6);
  assert.deepEqual(t.orders,[3,1,1]);
  const unary=noveltyIndex({},8,true);
  unary(0,[0]);unary(0,[4]);
  assert.equal(unary(0,[0,4]),1);
  assert.throws(()=>rank(1,[8]));
  assert.throws(()=>noveltyIndex({},2**31));
  const over={},fallback=noveltyIndex(over,128);
  assert.equal(fallback(1,Array.from({length:33},(_,i)=>i)),2);
  assert.equal(fallback(1,[1]),2);
  assert(over.closed);
  assert.equal(over.entries,0);
});

test('The same order follows from explicit sets for all subsets of a small alphabet under relabelling',()=>{
  for(const rotate of [0,1,3,5])for(const unary of [true,false]){
    const rank=noveltyIndex({},7,unary),past=new Map();
    for(let i=0;i<256;i++){
      const mask=(i*17)%128,partition=i%3;
      const xs=Array.from({length:7},(_,j)=>(j+rotate)%7).filter(j=>mask&(1<<j));
      const before=past.get(partition)??[];
      const first=xs.some(x=>!before.some(row=>row.has(x)));
      const second=xs.some(x=>xs.some(y=>x!==y&&!before.some(row=>row.has(x)&&row.has(y))));
      assert.equal(rank(partition,xs),first?0:unary||second?1:2);
      before.push(new Set(xs));past.set(partition,before);
    }
  }
});
