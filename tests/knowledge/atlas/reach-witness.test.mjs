import test from 'node:test';
import assert from 'node:assert/strict';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {scopeQuestion,evaluateRange,sharedExtent} from '../../../src/gsa/knowledge/atlas/reach-witness.mjs';
import {partitions} from '../../../src/gsa/knowledge/atlas/supply-access.mjs';
import {createLearner} from '../../../src/gsa/knowledge/atlas/learner.mjs';
import {indexWorld} from '../../../src/gsa/factors/processes.mjs';

const book=compileAtlas();
const budget=()=>({tests:2048,investigations:1,probes:2});
const commands=[1,2,3,4,6];
function puzzle(extent=3,reflect=false){
  const w=8,h=extent+1,count=w*h,all=Array.from({length:count},(_,i)=>i);
  const at=(x,y=0)=>y*w+(reflect?w-1-x:x);
  const state={turn:0,agents:[at(7),at(2)],crates:[at(2,extent)],bridges:[],mirrors:[],threats:[]};
  const g=indexWorld({count,w,h,base:state,tones:[5,6],sites:[at(6),at(4)],conditions:[],gates:[],
    wall:all.map(x=>x>=w&&x<extent*w),water:all.map(()=>0),
    step:[all,all.map(i=>i>=w?i-w:-1),all.map(i=>i<count-w?i+w:-1),
      all.map(i=>i%w?i-1:-1),all.map(i=>i%w===w-1?-1:i+1)]});
  const choices=[{},{from:[1,0],to:[2,0],translation:true}];
  return {g,state,at,target:at(5,extent),live:[choices,choices],candidates:[choices,choices]};
}
function ask(m,{b=budget(),q=account(book),seen=[0],opts={},menu=commands,avoid=[],left=10}={}){
  return scopeQuestion(m,[m.target],new Set(seen),menu,left,new Set(avoid),b,q,
    ()=>partitions(m.g,m.state,new Set(),b),opts);
}
test('A separating motion is simulated on both sides of the gap before control changes',()=>{
  for(const r of [2,3,5,7])for(const mirror of [false,true]){
    const m=puzzle(r,mirror),old=structuredClone(m.state),b=budget();
    const query=ask(m,{b});
    assert.deepEqual(query,ask(m,{q:directAccount({limit:32})}));
    const [w]=query.witnesses;
    assert.equal(query.who.index,1);
    assert.equal(w.radius,r);
    assert.equal(w.op,mirror?3:4);
    assert.equal(w.extended.crates,JSON.stringify([m.at(3,r)]));
    assert.equal(w.local.crates,JSON.stringify(old.crates));
    assert.deepEqual(m.state,old);
    assert.equal(b.investigations,0);
    assert.equal(ask(m,{b}),undefined);
  }
});
test('Reachable cargo, adverse motion, unknown authority or a missing calculation leave the question open',()=>{
  const m=puzzle();
  for(const options of [{menu:[4,6],left:1},{menu:[1,2,4]},{menu:[3,6]},{seen:[0,1]},
    {avoid:[-2]},{b:{...budget(),tests:1}}])assert.equal(ask(m,options),undefined);
  m.g.wall[m.at(3,3)]=true;
  assert.equal(ask(m),undefined);
  m.g.wall.fill(false);
  assert.equal(ask(m),undefined);
  assert.equal(ask(m,{opts:{tryUnseen:true}}).who.index,1);
});
test('The extent estimate is falsifiable and never counts as a reading',()=>{
  const m=puzzle(),query=ask(m),reply={};
  assert.equal(evaluateRange(m,reply,query,{},{}).status,'unmeasured');
  m.state.turn=1;
  assert.equal(evaluateRange(m,reply,query,{},{}).status,'unmeasured');
  const r=evaluateRange(m,reply,query,{},{guessExtent:true});
  assert.equal(r.status,'conjectured');
  assert.equal(r.measured,undefined);
  assert.equal(m.g.areas,undefined);
  assert.equal(m.live[1].at(-1).area,3);
  assert.equal(m.candidates[1].at(-1),m.live[1].at(-1));
  assert.equal(m.live[0].length,2);
  assert.equal(reply.revised,true);
  const observed={outline:{radius:4}};
  const changed=evaluateRange(m,{},query,observed,{});
  assert.deepEqual([changed.predicted,changed.measured,changed.status],[3,4,'revised']);
  const withdrawn=evaluateRange(m,{},query,observed,{rejectExtent:true});
  assert.equal(withdrawn.status,'withheld');
  assert.equal(m.live[1].length,2);
  assert.equal(m.candidates[1].length,2);
  assert.throws(()=>createLearner({overReach:true}),/unique trial radius/);
  assert.throws(()=>createLearner({maskExtent:true}),/reach test/);
});

test('A common parameter survives presentation order, but a tie or a withdrawal must not suggest one',()=>{
  const rows=r=>r.map(radius=>({radius}));
  for(const values of [[3,3,1],[1,3,3],[3,1,3],[3,3,8,1]]){
    const c=sharedExtent(rows(values),account(book));
    assert.deepEqual(c,{status:'shared',radius:3,advantage:1});
    assert.deepEqual(sharedExtent(rows(values),directAccount({limit:32})),c);
  }
  assert.equal(sharedExtent(rows([5,5,8,8]),account(book)).status,'underdetermined');
  const reduced=account(book,{withdraw:['reasoning.induction.mode']});
  assert.equal(sharedExtent(rows([2,3,3]),reduced).radius,undefined);
  assert.equal(sharedExtent(rows([8,4,4]),{lookup:()=>undefined}).status,'unretrieved');
  assert.throws(()=>createLearner({minimumExtent:true,poolExtent:true}),/Ambiguous extent/);
});
