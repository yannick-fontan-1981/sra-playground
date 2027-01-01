import assert from 'node:assert/strict';
import test from 'node:test';
import {obligations} from '../../src/gsa/knowledge/common/regional-access.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {realize} from '../../src/gsa/knowledge/common/surface-program.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
const base=(w,n,sites=[n-1])=>({
  relation:'mobility',places:Array.from({length:n},(_,i)=>[i%w,Math.floor(i/w)]),
  pool:{w,walls:[],water:[],conditions:[],gates:[],reflectors:[],simultaneous:false,disproved:[]},
  marks:sites.map(site=>({site,role:'agent',layer:null})),
  state:{turn:0,agents:[0],crates:[],mirrors:[],threats:[],bridges:[]},laws:[[{}]]
});

const context=(direct=false,budget={})=>({cost:measure({...initialEffort(),...budget},{direct}),memo:{},
  menu:[1,2,3,4,5,6],remaining:40});

function setup(){
  const x=base(6,12,[7,11]);
  x.pool.walls=[2,8];
  x.state.agents=[0,3];
  x.laws=[[{}],[{}]];
  return x;
}
function run(x,flags={},ctx=context()){
  const [relation]=packet([x]);
  const items=[{relation,id:'access',law:{members:[0,1],missing:[0,1]}}];
  return realize(items,ctx,{split:true,...flags});
}

test('split only simultaneous commitments with separate supplies and a single working model',()=>{
  const x=setup(),sites=x.marks.map(t=>t.site);
  const dry=[0,0,-1,1,1,1,0,0,-1,1,1,1];
  assert.equal(obligations(x.state,[7],dry),undefined);
  assert.equal(obligations(x.state,sites,dry.map(()=>0)),undefined);
  assert.deepEqual(obligations(x.state,sites,dry).map(o=>o.actor),[0,1]);
  x.state.crates=[6];
  assert.deepEqual(obligations(x.state,sites,dry).map(o=>o.actor),[1,0]);
  x.laws[1].push({from:[-1,0],to:[0,0],translation:true,axial:true,permute:false});
  assert.equal(run(x).attempts[0].stages,undefined);
});
test('each participant acts in the shared world and the complete projection is rechecked',()=>{
  for(const inverted of [false,true]){
    const x=setup(),r=run(x,{inverted}),d=r.attempts[0];
    assert.equal(d.composed,true);
    assert.equal(d.stages.length,2);
    const [a,b]=d.stages;
    assert.equal(a.actor,Number(inverted));
    assert.deepEqual(b.protect,[a.actor]);
    assert.deepEqual(b.after,[7,11]);
    assert.deepEqual(r.offers[0].ending.agents,b.after);
    assert.equal(d.constraints,a.length+b.length);
    assert.equal(d.expanded,a.expanded+b.expanded);
    assert(d.transitions>a.transitions+b.transitions);
    assert.equal(d.constraints,inverted?7:6);
  }
});
test('a paid and withheld composition falls back to joint search, with its own cost and no fabricated success',()=>{
  const x=setup(),r=run(x,{payOnly:true}),d=r.attempts[0];
  assert(d.composed);
  assert(d.expanded>d.stages.reduce((t,s)=>t+s.expanded,0));
  assert.deepEqual(r.offers[0].ending.agents,[7,11]);
  const narrow=run(x,{},context(false,{walks:2}));
  assert.equal(narrow.attempts[0].stages,undefined);
  assert.equal(narrow.offers.length,1);
  const short=context();short.remaining=4;
  assert.equal(run(x,{abandonEarlier:true},short).offers.length,0);
  x.pool.walls.push(4,9);
  const blocked=run(x);
  assert.equal(blocked.offers.length,0);
  assert.equal(blocked.attempts[0].stages.at(-1).length,null);
});