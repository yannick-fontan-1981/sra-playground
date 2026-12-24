import assert from 'node:assert/strict';
import test from 'node:test';
import { alignLayouts,memorizeLayout,extrapolate } from '../../src/gsa/field-analogy.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

const plain=ink=>({ink,counts:new Map([[ink,16]]),plain:true});
const seal=(bands,material)=>({bands,counts:new Map([[material,4],[0,12]])});
const sign=(frame,...features)=>({ink:frame,counts:new Map([[frame,7],...features.map(v=>[v,3])])});
function room(w=9,pitch=1){
  const cells=new Map();
  const width=w*pitch;
  for(let i=0;i<w;i++)for(let j=0;j<w;j++)cells.set(pitch*(i+j*width),plain(0));
  return {cells,width,pitch,current:0,end:8*pitch,backing:0};
}
function record(world,extra=false){
  const a=room();
  a.cells.set(10,seal('x',4));
  a.cells.set(14,seal('x',4));
  a.cells.set(20,sign(8,4,2,3));
  a.cells.set(31,sign(8,4,2,6));
  a.cells.set(27,sign(7,2));
  const b=structuredClone(a);
  for(const p of [38,39,40,...(extra?[41]:[])])b.cells.set(p,plain(2));
  return memorizeLayout(world,a,b,{controls:[20,31],field:2,pos:27},
    {crossings:[14]},[10],'old',extra?'more':'first');
}
function elsewhere(){
  // Exchange the axes, translate, rescale and rename materials.
  const m=room(11,2);
  const map=p=>(Math.floor(p/9)+1+(p%9+2)*m.width)*m.pitch;
  m.cells.set(map(10),seal('y',1));
  m.cells.set(map(14),seal('y',1));
  m.cells.set(map(20),sign(3,1,8,6));
  m.cells.set(map(31),sign(3,1,8,5));
  return {m,map};
}

test('A common projection uses supported alignments and leaves contested cells unknown',()=>{
  const w={knowledge:new Knowledge()};
  record(w);
  const id=record(w,true);
  const {m,map}=elsewhere();
  const read=()=>alignLayouts(w,m,map(10),new Set([0]));
  const estimate=read();
  assert.equal(estimate.field,8);
  assert.equal(estimate.remote,map(14));
  assert.equal(estimate.records.length,2);
  assert.deepEqual(estimate.walls,[38,39,40].map(map));
  const projected=extrapolate(m,m.cells,estimate);
  assert(!projected.get(map(38)).plain);
  assert(m.cells.get(map(38)).plain);
  assert(projected.get(map(41)).plain);
  w.knowledge.contest(w.knowledge.explain(id).supporting.proofs[0].proof);
  assert.equal(read().records.length,1);
});
test('An absent relation, a missing mark or an available direct test defeats the analogy',()=>{
  const w={knowledge:new Knowledge()};
  const {m,map}=elsewhere();
  const read=()=>alignLayouts(w,m,map(10),new Set([0]));
  assert.equal(read(),undefined);
  record(w);
  assert(read());
  m.cells.set(map(27),sign(7,8));
  assert.equal(read(),undefined);
  m.cells.set(map(27),plain(0));
  m.cells.set(map(31),sign(3,1,9,5));
  assert.equal(read(),undefined);
  m.cells.set(map(31),plain(0));
  assert.equal(read(),undefined);
});
