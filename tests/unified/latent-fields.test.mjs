import assert from 'node:assert/strict';
import test from 'node:test';
import { Gauge } from '../../src/gsa/gauge.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { inferUnseen,reveal,continueBoundary,recognition,retainResponse } from '../../src/gsa/latent-fields.mjs';

const solid=ink=>({ink,counts:new Map([[ink,25]]),plain:true,mark:String(ink)});
const sign=(ink,...rest)=>({ink,counts:new Map([[ink,10],...rest.map(k=>[k,3])]),mark:[ink,...rest].join('.')});
const ridge=(v,g=0)=>({ink:g,counts:new Map([[g,15],[v,10]]),bands:'y',mark:v+'-'+g});
const source=(j,span,vertical=false,token=2,unit=1)=>{
  const rows=Array.from({length:26},()=>Array(30).fill(8));
  for(let i=0;i<span*unit;i++)for(let k=1;k<=3;k++)rows[vertical?22-i:k][vertical?k:1+i]=token;
  return {rows,o:{observation_ref:'q'+j}};
};
const state=(p,token=2)=>({current:p,cells:new Map([[3,{...sign(9,token),inset:true}]])});
for(const vertical of [false,true])for(const unit of [1,2]){
  test('An increase must follow a sampled depletion and contact, vertical '+vertical+', unit '+unit,()=>{
    const g=new Gauge({scope:'a',knowledge:new Knowledge()});
    const b=[6,5,4,9,8,6].map((n,j)=>source(j,n,vertical,0,unit));
    g.update(b[0],b[1],state(0,0),state(1,0));
    g.update(b[1],b[2],state(1,0),state(2,0));
    assert.equal(g.read(0),undefined);
    g.update(b[2],b[3],state(2,0),state(3,0));
    const r=g.read(0);
    assert.equal(r.gain,6);
    assert.equal(r.now,9);
    assert.equal(r.ref,'q3');
    assert.equal(g.read(3),undefined);
    g.update(b[3],b[4],state(3,0),state(4,0));
    assert.equal(g.read(0).now,8);
    g.update(b[4],b[5],state(4,0),state(5,0));
    assert.equal(g.read(0),undefined);
  });
}
test('A spontaneous increase cannot teach a refill',()=>{
  const g=new Gauge({scope:'b',knowledge:new Knowledge()});
  const b=[6,5,4,9].map((n,j)=>source(j,n));
  for(let j=0;j<3;j++)g.update(b[j],b[j+1],state(1),state(2));
  assert.equal(g.read(2),undefined);
});
test('Only an internal aligned seam and two corresponding marks suggest a hidden field',()=>{
  const state={width:8,pitch:1,backing:0,end:44,current:0,
    cells:new Map(Array.from({length:48},(_,p)=>[p,solid(0)]))};
  const c=state.cells;
  c.set(1,sign(4,7,2));
  c.set(2,sign(4,8,2));
  c.set(4,sign(4,7,3,8));
  c.set(9,solid(7));
  c.set(17,solid(7));c.set(19,solid(7));
  c.set(18,ridge(3));c.set(45,ridge(3));
  const walk=new Set([0]),claimed=new Set([1]),openings=new Set([18]);
  const test=()=>inferUnseen(state,walk,claimed,[18],[3],new Map([[2,[4,4]]]));
  assert.equal(test(),undefined);
  c.set(34,sign(4,9,3,8));
  assert.equal(test(),undefined);
  c.set(22,ridge(3));
  c.set(40,sign(4,3,8));
  const request=test();
  assert.deepEqual(request.controls,[4,34]);
  assert.deepEqual(request.distant,[22]);
  assert.equal(request.pos,2);
  assert.equal(request.field,8);
  const next=structuredClone(state);
  next.cells.set(24,solid(8));
  assert.equal(reveal(new Map(c),openings,state,next,request,walk),undefined);
  next.cells.set(25,solid(8));
  next.cells.set(22,ridge(3,8));
  const learned=new Map(c);
  const result=reveal(learned,openings,state,next,request,walk);
  assert.deepEqual(result.crossings,[22]);
  assert.equal(learned.get(25).ink,8);
  const prior={...state,cells:learned};
  const estimate=continueBoundary(prior,openings,walk);
  assert(estimate.fence.includes(20));
  assert(!estimate.fence.includes(22));
  assert(prior.cells.get(20).plain);
  assert.equal(continueBoundary(prior,new Set([18]),walk),undefined);
});

test('A reversible memory can nominate a relocated contact before the first local experiment',()=>{
  const world={scope:'old',knowledge:new Knowledge()};
  const ctrl=sign(7,11,10);
  const k=world.knowledge,old=retainResponse(world,ctrl,11,'in','out',true);
  const state={cells:new Map(Array.from({length:40},(_,p)=>[p,solid(0)])),
    current:0,end:35,width:8,pitch:1,ground:0,backing:0};
  state.cells.set(11,sign(12,10,11));
  const other={scope:'new',knowledge:new Knowledge(k.checkpoint())};
  const suggestions=()=>recognition(other,state,new Set([0]),new Set());
  assert.deepEqual(suggestions(),[]);
  state.cells.set(22,ridge(9));
  const [r]=suggestions();
  assert.deepEqual([r.id,r.pos,r.field,r.ref],[old,11,11,'out']);
  const proof=other.knowledge.explain(old).supporting.proofs[0].proof;
  other.knowledge.contest(proof);
  assert.deepEqual(suggestions(),[]);
  other.knowledge.restore(proof);
  assert.equal(suggestions().length,1);
  retainResponse(other,state.cells.get(11),11,'in2','out2',false);
  assert.deepEqual(suggestions(),[]);
});

test('A refill inferred elsewhere needs fresh local ticks and can be contradicted',()=>{
  const world={options:{access:{retainGauge:true}},knowledge:new Knowledge(),scope:'old'};
  const old=new Gauge(world);
  const seq=[6,5,4,10,8,7,6,5].map((span,j)=>source(j,span));
  for(let i=0;i<3;i++)old.update(seq[i],seq[i+1],state(i),state(i+1));
  const claim=old.read(2);
  assert.equal(claim.gain,7);
  const other=new Gauge({...world,scope:'different'});
  other.update(seq[4],seq[5],state(0),state(1));
  assert.equal(other.read(2),undefined);
  other.update(seq[5],seq[6],state(1),state(2));
  const applied=other.read(2);
  assert(applied.transferred);
  assert.equal(applied.ref,claim.ref);
  assert.equal(applied.now,6);
  other.update(seq[6],seq[7],state(2),state(3));
  assert.equal(other.read(2),undefined);
  assert.equal(world.knowledge.status(applied.id).no,1);
});
