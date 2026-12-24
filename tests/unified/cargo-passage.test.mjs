import test from 'node:test';
import assert from 'node:assert/strict';
import { Diagnosis } from '../../src/gsa/diagnosis.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { RoleRepair } from '../../src/gsa/role-repair.mjs';
import { deckPlan,project } from '../../src/gsa/cargo-passage.mjs';
import { movableSupports } from '../../src/gsa/movable-supports.mjs';
import { transport } from '../../src/gsa/static-transport.mjs';
import { move } from '../../src/gsa/contact-motion.mjs';

const world=()=>({options:{reviewRoles:true,carry:true,relocate:true,byRole:true,invalidate:true},
  knowledge:new Knowledge(),diagnosis:new Diagnosis()});
function sample(p) {
  const roles=[[1,2,5],[3,8,6],[4,9,7]].map(([floor,load,ink],i)=>
    ({floor,load,ink,surfaces:i?[floor]:[floor,6,7],goal:p}));
  const cells={[p]:1,[p+1]:2,[p+2]:3,[p+3]:4,[p+4]:1,[p+5]:1,[p+66]:3,[p-61]:4};
  return {grid:{roles},positions:[p,p+66,p-61],active:0,cells,delivery:{ground:{...cells,[p+1]:1},
    targets:[[p+5],[],[]],arrivals:[],sites:[p+5],support:{above:[0,1,2],pairs:[[0,1],[0,2]]}}};
}
test('Two individually necessary supports carry one load and retain their original ground',()=>{
  for(const p of [131,330]){
    const b=sample(p),w=world();
    const plan=deckPlan(b,9,'start',w);
    assert.equal(plan.steps.length,9);
    assert.deepEqual(plan.evidence.contacts.map(x=>x.host),[1,2]);
    assert.deepEqual(plan.evidence.contacts.map(x=>x.n),[6,7]);
    assert(!project(b,plan.steps));
    const t=project(plan.board,plan.steps).state;
    assert.equal(t.cells[p+5],2);
    assert.deepEqual([t.cells[p+2],t.cells[p+3]],[3,4]);
    assert.equal(b.cells[p+1],2);
    assert(!deckPlan(b,8,'start',w));
    w.options.carry=false;
    assert(!deckPlan(b,9,'start',w));
    b.delivery.support.pairs.pop();
    assert(!deckPlan(b,9,'start',world()));
  }
});
test('A relocating support is not a permanent union of all accessible positions',()=>{
  const p=130;
  const base=new Set([p,p+1,p+3,p+4,p+6]);
  const domain=[p+2,p+66,p+67,p+68,p+69,p+5];
  const estimate=transport(new Set([...base,...domain]),p,[p+1],[p+6],30);
  assert.equal(estimate.path.length,5);
  const plan=n=>movableSupports(base,p,[p+1],[p+6],[p,p+2],new Map([[1,domain]]),0,0,n,1);
  assert(!plan(11).path);
  const route=plan(12).path;
  assert.equal(route.length,12);
  assert.deepEqual(route.filter(x=>!x),[0,0]);
  assert.deepEqual(route.slice(0,3),[1,1,1]);
});
test('A revised substrate invalidates a continuation only if it no longer delivers',()=>{
  const p=205,w=world(),review=new RoleRepair(w);
  const b=sample(p);
  b.grid.roles[1].floor=2;
  b.grid.roles[1].load=1;
  const t={...b,delivery:{...b.delivery,ground:{...b.delivery.ground,[p]:1}}};
  b.delivery.ground[p]=2;
  assert(!review.receive(b,t,[],'start','new'));
  const next=review.receive(b,t,[-1],'start','new');
  assert(next.contextual);
  assert.equal(w.diagnosis.counts.law,1);
  assert(!b.contextual);
  t.delivery.targets=[[p+1],[],[]];
  assert(!review.receive(b,t,[0],'start','new'));
  w.options.invalidate=false;
  assert(!review.receive(b,t,[-1],'start','new'));
});
test('Reciprocal material depends on the actor, except when a layer is already witnessed',()=>{
  const p=137,b=sample(p);
  b.grid.roles[1].floor=2;
  b.grid.roles[1].load=1;
  b.cells[p+2]=1;
  b.delivery.ground[p+1]=2;
  const expose=m=>move(m,{actor:0,axis:1}).cells[p+1];
  assert.equal(expose(b),2);
  assert.equal(expose({...b,contextual:true}),1);
  b.delivery.layers={[p+1]:[6]};
  assert.equal(expose({...b,contextual:true}),6);
});
