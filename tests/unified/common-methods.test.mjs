import assert from 'node:assert/strict';
import test from 'node:test';
import {resolveEffects} from '../../src/gsa/knowledge/common/effect-methods.mjs';
import {situation} from '../../src/gsa/knowledge/common/generated-effects.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {realize} from '../../src/gsa/knowledge/common/surface-program.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
import {geometry} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {access,prepare,policies} from '../../scripts/unified/method-study.mjs';

const claim=(role,site=1)=>({type:'relation',role,site});
function supplier(f,requires,rest={}){
  return {output:f.type,roles:[f.role],*offer(t){
    if(t.site===f.site&&t.role===f.role)yield {requires,...rest};
  }};
}
const task=claim('visible'),mask=claim('changed'),effect=claim('comparison'),clue=claim('evidence');
const inventory=[supplier(task,[effect,mask]),supplier(mask,[clue]),supplier(effect,[clue]),
  supplier(clue,[],{resources:['token']}),supplier(task,[clue],{resources:['other']})];
const run=(providers,options={})=>resolveEffects({
  providers,evident:()=>false,capacity:1,remaining:2,
  goal:task,cost:measure(initialEffort()),...options
});

test('shared conditions, incompatible consumption and order independence',()=>{
  const a=run(inventory);
  assert.equal(a.proof.selected.length,4);
  assert.equal(a.proof.price[0],1);
  assert.equal(a.proof.queries[0].typed,5);
  assert.equal(a.proof.queries[0].compatible,2);
  assert(a.proof.conflicts>0);
  const b=run(inventory.map((p,i)=>({...p,module:101-i,id:i*13})),{reverse:true});
  assert.deepEqual(a.selected,b.selected);
  assert(!run(inventory.slice(0,3)).selected);
  const out=run(inventory,{capacity:0});
  assert.equal(out.proof.stop,'unresolved');
  assert.equal(run(inventory,{cost:measure({...initialEffort(),edges:1})}).proof.stop,'index-limit');
  const x=run(inventory,{keep:32});
  assert(!x.selected&&x.proof.work.cuts.length);
});
test('identical types do not join incompatible sites, cycles require a seed',()=>{
  const cyclic=[supplier(task,[clue]),supplier(clue,[task])];
  assert(!run(cyclic).selected);
  assert(!run([...cyclic,supplier(claim('evidence',2),[])]).selected);
  const base=run(cyclic,{evident:t=>t.role==='evidence'});
  assert.equal(base.selected.length,1);
  const real=run([...cyclic,supplier(clue,[])]);
  assert.equal(real.selected.length,2);
  assert.equal(run([supplier(task,[],{lower:3})]).proof.stop,'unresolved');
});

test('a reservation is checked before drawing another branch at equal nominal price',()=>{
  const options={capacity:2};
  const a=run([supplier(task,[mask]),supplier(task,[effect]),
    supplier(effect,[]),supplier(mask,[])],options);
  assert.equal(a.proof.plans,2);
  assert.equal(a.proof.alternatives,2);
  const little=run(inventory,{cost:measure(initialEffort(),{},{capacity:1})});
  assert.equal(little.proof.work.formed,1);
  assert(little.proof.work.cuts.length);
  assert(!little.selected);
});

test('situation is computed from a conditional bound, never from future success',()=>{
  const x={state:{agents:[1],crates:[0,2]},laws:[[{},{}]]};
  const n={task:{law:{}},sites:[3],demand:{required:2,inventory:1}},c={remaining:3};
  assert.equal(situation(x,n,c).reason,'deficit');
  assert.equal(situation(x,n,c,{hideStock:true}).reason,'missing-bound');
  assert.equal(situation(x,n,{remaining:1}).reason,'no-recovery');
  n.task.law.sample=0;
  assert.equal(situation(x,n,c).reason,'measurement-pending');
  assert.equal(situation(x,n,c,{hideDoubt:true}).inquiry,null);
  delete n.task.law.sample;
  n.demand.required=null;
  assert.equal(situation(x,n,c).reason,'missing-bound');
});
const push={from:[1,0],to:[2,0],translation:true,permute:false,axial:true};
const pull={...push,from:[-1,0],to:[0,0]};
function world(){
  const places=Array.from({length:49},(_,i)=>[i%7,Math.floor(i/7)]);
  const walls=places.map((_,i)=>i).filter(i=>![8,9,10,11,12,15,22,29,36].includes(i));
  return {relation:'mobility',places,
    pool:{w:7,walls,water:[9,10,11,29],conditions:[],gates:[],
      reflectors:[{directions:[2,4],incline:-1}],simultaneous:false,disproved:[]},
    marks:[{site:12,role:'agent',layer:null}],
    state:{turn:0,agents:[15],crates:[22],mirrors:[8],threats:[],bridges:[]},laws:[[pull,push]]};
}
const setup=(x=world(),overrides={})=>{
  const [relation]=packet([x]);
  const task={id:'obligation',relation,law:{members:[0],missing:[0]}};
  const cost=measure({...initialEffort(),...overrides}),memo={};
  return {relation,items:[task],g:geometry(relation),cost,context:{cost,memo,menu:[1,2,3,4,5,6],remaining:12}};
};

test('grounded parts emerge from the same exposed toy geometry as the manual control',()=>{
  for(const name of ['model','direct','permuted','ordered']){
    const {items,context}=setup();
    const r=realize(items,context,policies[name].surface),p=r.attempts[0].affinity;
    assert.equal(r.offers[0].assembled,true);
    assert.equal(r.offers[0].steps.length,4);
    assert.equal(p.graph.selected.length,3);
    assert.deepEqual(p.reopen[0].sites,[36]);
    assert(p.graph.work.links>0&&p.preparation.branches>0);
  }
});
test('the free import graph contains no implementation of the supplied connection',async()=>{
  const {linkage}=await prepare();
  const paths=Object.keys(linkage.free).filter(p=>linkage.free[p].removed);
  assert.equal(paths.length,3);
  for(const p of paths){
    assert.equal(linkage.given[p].hash,linkage.free[p].from);
    assert.notEqual(linkage.free[p].hash,linkage.free[p].from);
  }
  assert.equal(access(policies.model),'free');
  assert.equal(access(policies.prescribed),'given');
  assert.equal(access(policies.prior),'given');
});
