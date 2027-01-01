import test from 'node:test';
import assert from 'node:assert/strict';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {contacts,testEffects,experimentalAccess} from '../../src/gsa/knowledge/common/contact-diagnostic.mjs';
import {key} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';

const push={from:[1,0],to:[2,0],translation:true,permute:false,axial:true};
const pull={...push,from:[-1,0],to:[0,0]};
const swap={...push,to:[0,0],translation:false,permute:true};
const context=(budget={},direct=false)=>({cost:measure({...initialEffort(),...budget},{direct}),
  memo:{},menu:[1,2,3,4,5,6],remaining:12});
function scene(){
  const x={
    relation:'mobility',places:Array.from({length:9},(_,i)=>[i,0]),
    pool:{w:9,walls:[],water:[],conditions:[],gates:[],reflectors:[],simultaneous:false,disproved:[]},
    marks:[{site:5,role:'agent',layer:null}],
    state:{turn:0,agents:[2,7],crates:[1],mirrors:[],threats:[],bridges:[]},
    laws:[[push,pull,{},swap,{...swap,range:1}],[push]]
  };
  contacts(x,context().cost);
  return x;
}
const question=x=>[{relation:x,id:'effect',law:{
  discriminate:{holder:x.state.agents[x.state.turn]},test:'less-uncertainty'}}];
const broad={broadContrast:true};

test('an adjacency is a circumstance, not an instruction to interrogate a body',()=>{
  const x=scene();
  assert.deepEqual(x.neighbours,[[1],[]]);
  assert.deepEqual(packet([x])[0].neighbours,x.neighbours);
  assert.equal(testEffects(question(x),context(),{}),undefined);
  x.appearance={readings:[{active:2,site:1}]};
  assert.equal(testEffects(question(x),context(),{}),undefined);
  x.appearance.readings.push({active:2,site:2});
  assert.ok(testEffects(question(x),context(),{}));
  x.laws=[[push],[push]];
  contacts(x,context().cost);
  assert.equal(x.neighbours,undefined);
  x.neighbours=[[7],[]];
  assert.throws(()=>packet([x]));
});

test('the initial partition includes both successful and refused changes',()=>{
  const x=scene(),ctx=context(),initial=structuredClone(ctx.cost.budget);
  const {offers,attempts:[a]}=testEffects(question(x),ctx,broad);
  assert.deepEqual(offers.map(t=>[t.steps[0].d,t.measurement.after]),[[3,2],[4,3]]);
  assert.equal(initial.search-ctx.cost.budget.search,a.expanded);
  assert.equal(a.transitions,48);
  assert.ok(initial.edges-ctx.cost.budget.edges>=a.transitions);
  assert.equal(a.effectQuery.followups,1);
  assert.equal(offers[0].experiment[0].observation,key(x.state));
  assert.equal(offers[1].experiment,undefined);
  assert.deepEqual(testEffects(question(x),context({},true),broad).offers,offers);
  const other=testEffects(question(x),context(),{...broad,myopic:true});
  assert.equal(other.attempts[0].transitions,a.transitions);
  assert.ok(other.offers.every(t=>!t.experiment));
});

test('a continuation spends a fresh probe but only the certified branch can use the existing inquiry',()=>{
  const x=scene(),experiment=testEffects(question(x),context(),broad).offers[0].experiment[0];
  const check=(extra={},budget={})=>testEffects(question(x),{
    ...context({investigations:0,...budget}),previous:{experiment},...extra},{});
  assert.equal(check(),undefined);
  x.laws[0]=[pull,{}];
  const result=check();
  assert.deepEqual(result.offers.map(c=>c.steps),[[{d:4}]]);
  assert.equal(result.offers[0].exercise,false);
  assert.equal(result.offers[0].furtherTest,true);
  assert.equal(result.offers[0].experiment,undefined);
  assert.equal(check({menu:[3]}),undefined);
  assert.equal(check({remaining:1}),undefined);
  assert.equal(check({},{probes:0}),undefined);
  x.pool.walls=[3];
  assert.equal(check(),undefined);
  x.pool.walls=[];
  x.laws[0]=[push,{}];
  assert.equal(check(),undefined);
  x.laws[0]=[pull,{}];
  x.state.crates=[0];
  assert.equal(check(),undefined);
});

test('a protected position or a consumed resource rules out the probe',()=>{
  const x=scene(),test=()=>testEffects(question(x),context(),broad);
  x.pool.water=[0];
  assert.deepEqual(test().offers.map(t=>t.steps[0].d),[4]);
  x.pool.water=[];
  x.marks[0].site=2;
  assert.equal(test(),undefined);
  assert.ok(testEffects(question(x),context(),{...broad,ignoreResources:true}));
});

test('limits stop an intervention and observation-only falls through to the physical problem',()=>{
  const x=scene(),items=question(x);
  for(const b of [{edges:20},{investigations:0},{search:0},{probes:0}])
    assert.equal(testEffects(items,context(b),broad),undefined);
  const one=testEffects(items,context({probes:1}),broad);
  assert.equal(one.attempts[0].expanded,1);
  const residual={relation:x,id:'target',law:{}};
  const result=experimentalAccess([...items,residual],context(),{...broad,observeContrast:true},qs=>{
    assert.deepEqual(qs,[residual]);
    return {offers:[],attempts:[]};
  });
  assert.equal(result.offers.length,0);
  assert.equal(result.attempts[0].effectQuery.followups,1);
  assert.equal(testEffects(items,{...context(),previous:{legs:[{}]}},broad),undefined);
});