import assert from 'node:assert/strict';
import test from 'node:test';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {realize} from '../../src/gsa/knowledge/common/surface-program.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/surface-inquiry.mjs';
import {meter,checkRoute} from '../../src/gsa/knowledge/common/surface-search.mjs';
import {specialize} from '../../src/gsa/knowledge/common/material-roles.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
import {geometry,advance,key} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {accountFor} from '../../src/gsa/knowledge/common/supply.mjs';
const base=(w,n,sites=[n-1])=>({
  relation:'mobility',places:Array.from({length:n},(_,i)=>[i%w,Math.floor(i/w)]),
  pool:{w,walls:[],water:[],conditions:[],gates:[],reflectors:[],simultaneous:false,disproved:[]},
  marks:sites.map(site=>({site,role:'agent',layer:null})),
  state:{turn:0,agents:[0],crates:[],mirrors:[],threats:[],bridges:[]},laws:[[{}]]
});

const push={from:[1,0],to:[2,0],translation:true,permute:false,axial:true};
const pull={...push,from:[-1,0],to:[0,0]};
const context=(direct=false,budget={})=>({cost:measure({...initialEffort(),...budget},{direct}),memo:{},
  menu:[1,2,3,4,5,6],remaining:40});
const problem=(x,sample)=>{
  const [relation]=packet([x]);
  const tasks=[{relation,id:'entry',law:{members:[0],missing:[0]}}];
  if(sample!=null)tasks.push({relation,id:'probe',law:{sample,missing:[sample]}});
  return tasks;
};
const tiny=()=>{
  const x=base(5,5);
  x.pool.water=[2];x.state.crates=[1];x.laws=[[push,pull]];
  return x;
};
const pair=()=>{
  const x=base(6,18);
  x.pool.water=[3,9,15];x.pool.walls=[0,12];
  x.state.crates=[6];x.state.agents=[1,7];
  x.laws=[[pull,push],[pull,push]];
  return x;
};

test('an unfinished alignment can prompt an experiment, even though it cannot yet pay for the final crossing',()=>{
  const x=tiny();
  x.pool.water.push(3);
  const items=problem(x,2);
  const {offers:[probe],attempts:[a]}=realize(items,context(),{});
  assert.equal(a.demand.required,2);
  assert.equal(a.demand.inventory,1);
  assert.deepEqual(a.demand.sites,[2]);
  assert.deepEqual(probe.scope,['probe']);
  assert.equal(probe.constraint,'unexplained-contact');
  assert.deepEqual(probe.ending.agents,[2]);
  assert.deepEqual(probe.done.at(-1),[]);
  assert.deepEqual(realize(items,context(),{noSampling:true}).offers,[]);
  assert.equal(realize(problem(tiny(),2),context(),{}).offers[0].constraint,'joint-access');
});
test('the first and last contacts with one unit require disjoint abilities',()=>{
  const [x]=packet([pair()]),g=geometry(x);
  const compute=(direct=false,options={})=>{
    const {cost}=context(direct),ledger=meter(cost);
    const r=specialize(x,g,x.state,accountFor(g,x.state),9,cost,ledger,options);
    return {r,e:ledger.stats.specialization,c:cost.report()};
  };
  const {r,c,e}=compute();
  assert.deepEqual(r.actors,[1,0]);
  assert.deepEqual(r.live,[[push],[pull]]);
  assert.deepEqual(e.path,[7,8,9]);
  assert.equal(e.selected.length,2);
  assert.deepEqual(c.calls.map(q=>q.term),['reasoning.constraints.hitting','team.allocation']);
  const direct=compute(true);
  assert.deepEqual(r,direct.r);
  assert.deepEqual(c.spent,direct.c.spent);
  const off=compute(false,{unbound:true});
  assert.deepEqual(e,off.e);
  assert.equal(off.r,undefined);
  assert.deepEqual(c.spent,off.c.spent);
});
test('an abstract responsibility cannot authorize a move or persist after invalidation',()=>{
  const tasks=problem(pair()),x=tasks[0].relation,g=geometry(x);
  const {offers:[p]}=realize(tasks,context(),{});
  assert.equal(p.steps[0].d,6);
  let state=x.state;
  for(const leg of p.legs){
    state=advance(g,state,leg.op,[push,pull]);
    assert.equal(key(state),leg.after);
  }
  assert(state.agents.includes(17));
  const ctx=context();
  const route=(legs,v=x)=>checkRoute(g,v,legs,tasks,ctx,meter(ctx.cost),{});
  assert.deepEqual(route(p.legs).steps,p.steps);
  assert.equal(route(p.legs,{...x,laws:[[pull],[push]]}),undefined);
  assert.equal(route(p.legs.slice(0,-1)),undefined);
  const corrupted=structuredClone(p.legs);
  corrupted.at(-1).after=key(x.state);
  assert.equal(route(corrupted),undefined);
  ctx.remaining=p.legs.length-1;
  assert.equal(route(p.legs),undefined);
});
test('a complete plan is rechecked when its first move is still plausible but the last has changed',()=>{
  const items=problem(tiny()),a=realize(items,context(),{}).offers[0];
  const run=previous=>realize(items,{...context(),previous},{}).offers[0];
  assert.equal(run(a).revalidated,true);
  a.legs.at(-1).after='impossible';
  const b=run(a);
  assert.equal(b.revalidated,false);
  assert.deepEqual(b.steps,a.steps);
  assert.notEqual(b.legs.at(-1).after,a.legs.at(-1).after);
});
test('budget ceilings, controls and the public contract fail closed',()=>{
  for(const field of ['walks','search','edges']){
    const ctx=context(false,{[field]:0});
    const r=realize(problem(tiny()),ctx,{});
    assert(!r.offers.length&&r.attempts[0].cut);
    assert.equal(ctx.cost.budget[field],0);
    assert(ctx.cost.report().branches<=32);
  }
  const x=pair();
  x.pool.encountered=[x.places.length];
  assert.throws(()=>problem(x));
  assert.throws(()=>createInquiry({surface:{target:2}}));
  assert.throws(()=>createInquiry({surface:{single:'yes'}}));
  assert.throws(()=>createInquiry({surface:{pooled:true,depleted:true}}));
});
