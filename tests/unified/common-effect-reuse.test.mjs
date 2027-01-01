import assert from 'node:assert/strict';
import test from 'node:test';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {bindEffect,readEffect} from '../../src/gsa/knowledge/common/effect-thread.mjs';
import {useEffect,predictUse,validUse} from '../../src/gsa/knowledge/common/effect-uses.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';

const meter=(n=32)=>measure(initialEffort(),{direct:true},{capacity:n});
function board(shapes){
  const rows=Array.from({length:24},()=>Array(24).fill(1));
  for(const [x,y,w,h,color]of shapes)
    for(let i=0;i<w;i++)for(let j=0;j<h;j++)rows[y+j][x+i]=color;
  return scan(rows);
}
const fixed=x=>board([[x,8,4,1,3],[x,9,4,3,7],[17,9,2,2,9]]);
const bind=(options={},z=fixed(8),cost=meter())=>{
  const x={options:{persist:true,...options}};
  const result=bindEffect(x,fixed(4),z,{d:4},[{at:[4,8]}],cost);
  return {x,result};
};
function propose(x,scene,cost=meter(),menu=[1,2,3,4],remaining=8){
  const r={ref:'example',id:'goal',relation:packet([x.report])[0],law:{effect:'apply-change'}};
  const state={scene,available:new Map([['response',x]])};
  const result=useEffect([r],{menu,remaining,cost},state);
  for(const p of result.offers)assert(validUse(p,r.relation,r));
  return result;
}
test('a moving pair predicts an encounter, the next observation revalidates its last step',()=>{
  const {x}=bind(),s=fixed(8),z=fixed(12),cost=meter();
  assert.equal(x.law.parts,2);
  assert.equal(x.law.pitch,4);
  const b=propose(x,s,cost),p=b.offers[0];
  assert.deepEqual(p.steps,[{d:4},{d:4}]);
  assert.deepEqual(p.uses.destination,[17,9]);
  assert.equal(cost.budget.walks,7);
  assert(cost.report().spent.search>0);
  const v=predictUse(x,s,p.steps[0],cost);
  assert(v.test&&v.inquiry);
  assert.equal(readEffect(x,s,z,v,cost).status,'confirmed');
  const after=propose(x,z,cost);
  assert.equal(after.attempts[0].resumed,1);
  assert.equal(cost.budget.walks,7);
  assert.equal(after.offers[0].uses.inquiry,false);
});
test('a blocked edge is local and the route is never continued blindly',()=>{
  const {x}=bind(),s=fixed(8),cost=meter();
  const p=propose(x,s,cost).offers[0];
  const v=predictUse(x,s,p.steps[0],cost);
  assert.equal(readEffect(x,s,s,v,cost).status,'contradicted');
  assert(!propose(x,s,cost).offers.some(t=>t.steps[0].d===4));
  assert.equal(x.law.blocked.length,1);
});
test('a partial surface, a missing direction and a missing search budget do not license a trajectory',()=>{
  const mixed=board([[8,8,4,1,3],[8,9,4,3,7],[5,9,2,2,9]]);
  assert.equal(bind({},mixed).result.refused,'mixed-source');
  assert(!bind({},fixed(8),meter(0)).x.law);
  assert(!propose(bind().x,fixed(8),meter(),[6]).offers.length);
  const c=meter();c.budget.walks=0;
  assert(!propose(bind().x,fixed(8),c).offers.length);
  assert(!propose(bind().x,fixed(8),meter(),undefined,1).offers.length);
});
function display(band,center,extras){
  const a=[];
  if(band)a.push([band,4,6,6,2],[band+1,5,4,4,1],[band+2,6,2,2,center]);
  for(const [x,c] of extras)a.push([x,16,2,2,c]);
  return board(a);
}
function run(arm={},extra=false){
  const sequence=[display(3,5,[]),display(13,6,[[2,7]]),
    display(2,7,[[11,8]]),display(11,8,[[13,9],...extra?[[5,11]]:[]]),
    display(null,0,[[8,9],...extra?[[10,11]]:[]])];
  const x={options:{persist:true,inherit:true,...arm}};
  const [a,b]=sequence;
  bindEffect(x,a,b,{d:6,p:[5,6]},[],meter());
  const transitions=[];
  for(let j=1;j+1<sequence.length;j++){
    const s=sequence[j],n=sequence[j+1],c=meter(),p=propose(x,s,c,[6]).offers[0];
    const q=predictUse(x,s,p.steps[0],c);
    transitions.push(readEffect(x,s,n,q,c));
  }
  return {x,transitions};
}
test('an observed relation outlives the surround but the old prediction is contradicted',()=>{
  const {x,transitions}=run();
  assert.deepEqual(transitions.map(t=>t.status),['confirmed','confirmed','contradicted']);
  assert.equal(x.law.transmission.matches,2);
  assert.deepEqual(x.report.location,[8,16]);
  assert(x.report.witness.continuity.substitute);
  assert.equal(run({inherit:false}).transitions.at(-1).stop,'identity-not-recovered');
});
test('two competing new bearers preserve the ambiguity',()=>{
  const {transitions}=run({},true);
  const t=transitions.at(-1);
  assert.equal(t.revision.continuity.suspended,'unresolved-identity');
  assert.equal(t.status,'unmeasured');
});
