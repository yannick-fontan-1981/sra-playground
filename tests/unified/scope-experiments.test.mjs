import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {collections,locate,frameAround} from '../../src/gsa/knowledge/common/scoped-references.mjs';
import {profiles,request,seekService} from '../../src/gsa/knowledge/common/observation-services.mjs';
import {assemble} from '../../src/gsa/knowledge/common/obligation-profiles.mjs';
import * as use from '../../src/gsa/knowledge/common/scope-experiments.mjs';
import {indexServices,seek} from '../../src/gsa/knowledge/common/service-properties.mjs';
import {derive,asset} from '../../scripts/unified/transmission/address-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/addresses.mjs';
import {read} from '../../scripts/unified/harness.mjs';
function room(values={}){
  const cost=measure({...initialEffort(),...values},{direct:true});
  return {cost,g:generation(cost,'unit')};
}

// Artificial rows, solid and inscribed signs. No native image, policy,
// fixed palette or stored movement is used in these interventions.
function surface({columns=2,inside=3,flip=false,cycle=0}={}){
  const h=29,w=columns*inside*7+4;
  const r=Array.from({length:h},()=>Array(w).fill(1));
  function box(x,y,a,b,c,solid=false){
    for(let j=y;j<y+b;j++)for(let i=x;i<x+a;i++){
      if(solid||i===x||j===y||i===x+a-1||j===y+b-1)r[j][i]=c;
    }
  }
  box(0,0,w,7,3,true);
  for(let i=0;i<columns;i++){
    const c=4+(i+cycle)%columns;
    box(2+12*i,1,4,5,c,true);
    box(7+12*i,1,5,5,c);
    const start=2+i*inside*7;
    box(start,9,inside*7,18,c);
    for(let j=0;j<inside;j++)for(const y of [12,20])box(start+7*j+2,y,3,3,10,true);
  }
  if(flip)return r[0].map((_,x)=>r.map(row=>row[x]));
  return r;
}
const setup=(r=surface(),options={})=>{
  const s=scan(r),{g,cost}=room();
  const x=use.perceive(s,[6],g),why={};
  const offer=use.construct(x,{ref:'u',id:'test',law:{missing:[1],test:'sample'}},
    {cost,remaining:12},()=>true,g,options,why);
  return {s,x,g,cost,why,offer};
};
test('binding survives label substitutions, transposed strips and other arities',()=>{
  for(const columns of [2,3,4])for(const flip of [true,false])for(const cycle of [1,0]){
    const r=surface({columns,flip,cycle}),s=scan(r),{g}=room();
    const c=collections(s,[6],g);
    assert.deepEqual(c.parts.map(p=>p.length),Array(columns).fill(6));
    assert.deepEqual(locate(s,c,g),c.parts);
    assert.equal(collections(s,[4],g),undefined);
  }
});
test('unmeasured is distinct from a negative and from a disappearance elsewhere',()=>{
  for(const options of [{},{silenceMeansOutside:true}]){
    const {s,x,why,cost}=setup(surface(),options);
    assert.equal(why.realized.action,'spread');
    const out=use.reflect(x,s,s,null,cost,options);
    assert.equal(out.retained,options.silenceMeansOutside?6:12);
    if(!options.silenceMeansOutside)assert.equal(out.status,'unmeasured');
  }
});
test('propagation, confinement and partial reach support different conclusions',()=>{
  for(const kind of ['all','some','one']){
    const {s,x,cost}=setup();
    const next=structuredClone(s.rows);
    const indexes=kind==='all'?x.all:kind==='some'?x.parts[0]:[x.parts[0][0]];
    for(const i of indexes){const [a,b]=x.ref.points[i];next[b][a]=11}
    const v=use.reflect(x,s,scan(next),null,cost,{});
    assert.equal(v.retained,kind==='one'?12:6);
    if(kind!=='one')assert.deepEqual([...x.belief],x.parts[kind==='all'?0:1]);
  }
});
test('an isolating contour must be new, closed and bound to one witness',()=>{
  const {s,x,g}=setup();
  const [a,b]=x.ref.points[0];
  for(const variant of ['ordinary','partial','two']){
    const v=structuredClone(s.rows);
    const stop=variant==='two'?a+9:a+2;
    for(let j=b-2;j<=b+2;j++)for(let i=a-2;i<=stop;i++){
      if(j===b-2||j===b+2||i===a-2||i===stop)v[j][i]=13;
    }
    if(variant==='partial')v[b][stop]=1;
    const t=scan(v);
    assert.equal(!!frameAround(s,t,x.ref,0,g),variant==='ordinary');
    assert.equal(frameAround(t,t,x.ref,0,g),null);
  }
});
const facts={open:true,named:true,individual:false,choice:true,testable:true,
  'direct-access':false,'local-test':true,'outside-visible':true,refinable:true};
test('phase disagreement rejects a transient-only witness, then the partner changes',()=>{
  for(const [extra,expected]of [[{},'spread'],[{testable:false},'restrict'],
      [{testable:false,'direct-access':true},'select'],[{individual:true},'single'],
      [{testable:false,refinable:false,elsewhere:true,wider:true},'restore'],
      [{testable:false,refinable:false},null]]){
    const {g,cost}=room();
    const q=seekService({...facts,...extra},cost,g);
    assert.equal(q.dispatch,expected);
    const rows=q.queries.flatMap(t=>t.offers);
    assert(rows.some(v=>v.source==='flash'&&v.exception==='phase'));
    assert(cost.report().branches<=32);
  }
});
test('an additional producer can be located from a need or a downstream consumer',()=>{
  const {g,cost}=room(),rows=profiles();
  const other={...rows.find(t=>t.id==='border'),id:'extra',assumptions:['alternative-observations']};
  const pool=indexServices([...rows,other],cost).index;
  const context={'alternative-observations':'established',open:'established','direct-access':'established'};
  const link=assemble(pool,request,context,cost,g);
  assert.deepEqual(link.selected,['extra','select','measure']);
  assert(seek(pool,{ability:other.id,context},cost).supported.some(t=>t.consumer==='select'));
  assert.deepEqual(pool.concerns('encloses several members').map(t=>t.id),['border','extra']);
  assert.equal(other.inherits.unit,'member');
});
test('partial support, inherited features and suppression cannot fabricate a dispatch',()=>{
  const {cost,g}=room({tests:3});
  assert.equal(seekService(facts,cost,g).dispatch,null);
  assert(cost.report().cuts>0||cost.budget.tests<3);
  for(const options of [{inheritedReception:true},{withholdReception:true}])
    assert.equal(setup(surface(),options).offer,undefined);
});
test('insufficient coverage can require restoring a former scope, not acquiring a negative',()=>{
  const {x,g,cost}=setup();
  const [p]=x.parts;
  x.ancestors.push(x.all);
  x.parts=[p.slice(0,3),p.slice(3)];
  x.ref.auxiliaries=[[0,0]];
  x.visited=new Set(p);
  const why={};
  const offer=use.construct(x,{ref:'u',id:'u',law:{missing:[]}},
    {cost,remaining:12},()=>true,g,{},why);
  assert.deepEqual(offer.steps[0].p,[0,0]);
  assert.equal(why.realized.action,'restore');
  assert.equal(why.realized.counts.population,12);
});
test('teacher case analysis yields explicit rules, no native member list or controls',()=>{
  const {result,lessons}=derive(read(asset).sources);
  assert.equal(result.cases.length,62);
  assert.equal(result.cases.filter(t=>t.focus).length,27);
  assert.equal(result.cases.filter(t=>t.reduction>0).length,29);
  assert.deepEqual(paired.active.lessons,lessons);
  assert.deepEqual(contrast.previous,contrast.neither);
  assert.equal(lessons.length,43);
  assert(!/DICO|partition\x22:|coordinates|click-position|target-index/i.test(JSON.stringify(lessons)));
});
