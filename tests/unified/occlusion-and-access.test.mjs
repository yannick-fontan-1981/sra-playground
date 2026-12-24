import test from 'node:test';
import assert from 'node:assert/strict';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { SupportEvidence, conditionalField, distinguishPaint, surfacePaint } from '../../src/gsa/conditional-surfaces.mjs';
import { disclose, hiddenReflector, axialIdentity, unclassified } from '../../src/gsa/occluded-layers.mjs';
import { cuts } from '../../src/gsa/dependencies.mjs';
import { serializeGoals } from '../../src/gsa/serial-planning.mjs';
import { crossing } from '../../src/gsa/crossing.mjs';
import { relaySingleSteps } from '../../src/sic/observed-relay-plan.ts';

const label=p=>[p%64,p>>6].join();
function scene(entries,plates=[]){
  const tiles=new Map(entries.map(([p,a,rest])=>[label(p),{uniform:new Set(a).size===1,pixels:[...a].map(Number),...rest}]));
  return {shape:{pitch:3,floor:6,backing:1,mask:[1,3,4,5,7]},scene:{tiles,plates:plates.map(label)}};
}
const plain=()=>({goals:[],floor:new Set(),water:new Set(),gates:[],plate:null});
const state=(actors=[],loads=[],reflectors=[],supports=[])=>({actors,loads,reflectors,supports});

test('Identify a projected silhouette only over a sampled surface',()=>{
  const m={...plain(),arms:[[1,64]],floor:new Set([65,66,67,129,193]),water:new Set([194])};
  const f=scene([[194,'333333333'],[193,'888838888'],[129,'666666666']]);
  const s=state([],[67,193],[65]);
  // Ambiguity on the other arm cannot be resolved without both samples.
  f.scene.tiles.set(label(66),{pixels:Array(9).fill(6),uniform:true});
  f.scene.tiles.set(label(67),{pixels:[9,9,9,9,4,9,9,9,9]});
  const absent={...m,water:new Set()};
  assert.deepEqual(disclose(absent,structuredClone(s),f),[]);
  const [reply]=disclose(m,s,f);
  assert.equal(reply.at,193);
  assert.equal(reply.from,67);
  assert.deepEqual(s.loads,[67]);
  assert(m.water.has(193)&&!m.floor.has(193));
  const unknown=scene([[232,'242424242']]);
  assert.deepEqual(unclassified(m,unknown),[232]);
  m.water.add(232);
  assert.deepEqual(unclassified(m,unknown),[]);
});
test('Central rays identify a concealed orientation only at a unique control',()=>{
  const pattern=[6,2,6,6,4,2,6,6,6];
  const f=scene([[12,'323642663'],[24,'323642663']]);
  assert(axialIdentity(pattern,f.scene.tiles.get('12,0').pixels,6));
  assert.equal(hiddenReflector(f,scene([],[12]),[12],[],pattern),12);
  assert.equal(hiddenReflector(f,scene([],[12,24]),[12],[],pattern),undefined);
  assert.equal(hiddenReflector(f,scene([],[24]),[12],[],pattern),undefined);
  f.scene.tiles.get('12,0').pixels[4]=1;
  assert.equal(hiddenReflector(f,scene([],[12]),[12],[],pattern),undefined);
});
test('Require appearance, occupancy and recovery before reusing a supporting surface',()=>{
  const k=new Knowledge(), memory=new SupportEvidence(k);
  const f=scene([[113,'828282828'],[135,'838383838']]);
  memory.witness(state(),state([],[],[],[113]),f,'formation');
  const m=plain(), other=scene([[77,'828282828'],[78,'838383838']]);
  assert.deepEqual(memory.apply(m,state(),other),[]);
  memory.witness(state(),state([113],[],[],[113]),f,'contact');
  assert.deepEqual(memory.apply(m,state(),other),[]);
  memory.witness(state(),state([],[],[],[113]),f,'recovered');
  memory.boundary();
  const next=state();
  const [{id}]=memory.apply(m,next,other);
  assert.equal(k.status(id).yes,1);
  assert.deepEqual(next.supports,[77]);
  assert(m.water.has(77));
  assert(!m.water.has(78));
});
test('Distinguish a coherent region change from several new loads',()=>{
  const m=plain(),f=scene([[11,'616131616',{plateAccent:3}],[88,'424232424'],[89,'424232424'],
    [90,'424232424'],[128,'525232525']],[11]);
  const estimate=conditionalField(m,state(),f,false);
  assert.deepEqual(estimate.platforms.map(e=>e.cell),[88,89,90]);
  const signatures=surfacePaint(m,f);
  const one=scene([[88,'444434444']]);
  const objects=[88,89,90,128];
  distinguishPaint(signatures,one,objects);
  assert.equal(objects.length,4);
  distinguishPaint(signatures,scene([[88,'444434444'],[89,'444434444'],[90,'444494444']]),objects);
  assert.deepEqual(objects,[90,128]);
  distinguishPaint(signatures,scene([[90,'444434444']]),objects);
  assert.deepEqual(objects,[128]);
});
test('Discover necessary controls from connectivity without treating every obstacle as a cut',()=>{
  const m={...plain(),floor:new Set([130,131,132,133,134,135,199,200]),goals:[135]};
  m.gates=[{cell:132,control:140},{cell:134,control:141},{cell:200,control:142}];
  const s=state([130]);
  assert.deepEqual(cuts(m,s),[140,141]);
  m.water=new Set([195,196,197]);
  assert.deepEqual(cuts(m,s),[141]);
});
test('Joint and serial plans re-expand into legal atomic transitions, including switch costs',()=>{
  const s=state([67,195]);
  const m={...plain(),floor:new Set([67,68,69,195,196,197]),goals:[197,69],arms:[],trigger:'',
    capacity:[1,1],controls:s.actors.map(()=>[{axis:1,action:'right'},{axis:-1,action:'left'}])};
  const serial=left=>serializeGoals(m,s,0,left);
  const joint=left=>crossing(m,s,0,left).path;
  for(const search of [serial,joint]){
    assert.equal(search(4),undefined);
    const path=search(5);
    assert.equal(path.length,4);
    let x=s;
    for(const t of path){
      assert.deepEqual(x,t.before);
      x=relaySingleSteps(m,x).find(e=>e.actor===t.actor&&e.action===t.action).after;
    }
    assert.deepEqual(x.actors,[69,197]);
  }
  assert.equal(crossing(m,s,0,5,t=>t.actor===0).path,undefined);
});
