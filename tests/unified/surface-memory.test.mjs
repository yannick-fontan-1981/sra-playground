import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {RelativeEdits} from '../../src/gsa/factors/relative-edits.mjs';
import {SurfaceMemory,comparable,witness} from '../../src/gsa/factors/surface-memory.mjs';
import {translationRules,explorePlacements} from '../../src/gsa/factors/translation-rules.mjs';
const menu=[1,2,3,4];
function view(x,{w=14,block,rows=[2,3],more,thick=2}={}){
  const board=Array.from({length:9},()=>Array(w).fill(0));
  for(const [i,v]of rows.entries())board[i+3].fill(v);
  if(block)board[4][block]=7;
  for(const start of [x,more].filter(t=>t!=null))
    for(const y of [3,4])board[y].fill(8,start,start+thick);
  return scan(board);
}
function example(x=3,next=4,options){
  const s=view(x,options),n=view(next,options);
  const model=new RelativeEdits(),mem=new SurfaceMemory(),c={d:4};
  model.update(s,n,c,false);mem.observe(s,n,c,model.past);
  return {model,mem,s,n,c,actor:model.past.actor};
}
test('a partially overlapping silhouette only teaches pixels entering or leaving it',()=>{
  const {model,mem,actor}=example();
  const [sample]=mem.samples;
  assert.deepEqual(sample.vector,[1,0]);
  const by=(a,b)=>a[0][1]-b[0][1];
  assert.deepEqual(sample.to.slice().sort(by),[[[1,0],2],[[1,1],3]]);
  assert.deepEqual(sample.from.slice().sort(by),[[[0,0],2],[[0,1],3]]);
  assert.equal(sample.authority,true);
  assert.equal(translationRules(model,actor,menu,{separate:true}).length,0);
  const [ctx]=mem.contexts(actor,menu);
  assert.equal(ctx.rules.length,4);
  assert.equal(ctx.rules.filter(t=>t.observed).length,1);
  assert.equal(ctx.fits([1,1],2),false);
  assert.equal(ctx.fits([1,1],3),true);
  assert.equal(mem.contexts(actor,menu,{locations:false})[0].fits([1,1],2),true);
});
test('transport tests the full silhouette before committing to a free step',()=>{
  const {mem,n,actor}=example(3,4,{block:7});
  const [ctx]=mem.contexts(actor,menu);
  const graph=explorePlacements(n,actor,ctx,5);
  assert.ok(graph.paths.has('5,3'));assert.ok(!graph.paths.has('6,3'));
  assert.ok(graph.frontier.some(t=>t.here==='5,3'&&t.rule.d===4));
  assert.equal(mem.contexts(actor,menu,{turn:false})[0].rules.length,1);
  const [weak]=mem.contexts(actor,menu,{arrivals:false});
  const [early]=mem.contexts(actor,menu,{departures:false});
  assert.equal(weak.fits([1,0],2),false);
  assert.equal(early.fits([1,0],2),true);
  assert.equal(early.fits([0,0],2),false);
});
test('absent and stationary references cannot teach their neighbours as fresh examples',()=>{
  const {s,n,model,actor,mem,c}=example();
  const prior=model.past;
  assert.equal(witness(s,s,c,prior),undefined);
  assert.equal(witness(n,n,c,prior),undefined);
  assert.equal(witness(s,view(4,{w:16}),c,prior),undefined);
  model.update(n,n,c,false);mem.observe(n,n,c,model.past);
  assert.equal(mem.samples.length,1);
  assert.equal(mem.contexts({...actor,signature:'other'},menu).length,0);
  mem.observe(n,s,{d:6,p:[2,1]},prior);
  assert.equal(mem.contexts(actor,menu).length,0);
  mem.observe(s,n,c,prior);mem.observe(n,undefined,c,prior);
  assert.equal(mem.samples.length,0);
});
test('repeated measurements and incompatible vectors are not counted as independent rotations',()=>{
  const {mem,actor}=example();
  const [a]=mem.samples;
  const [ctx]=comparable([a,{...a}],actor,menu);
  assert.ok(ctx.rules.every(t=>t.examples===2));
  assert.equal(ctx.rules.find(t=>t.d===4).direct,2);
  const change={...a,vector:[2,0]};
  assert.equal(comparable([a,change],actor,menu).length,0);
  const off={...a,form:'other'};
  assert.equal(comparable([off],actor,menu).length,0);
});
test('departure and approach can disagree about a site',()=>{
  const {mem,actor}=example(2,5);
  const [a]=mem.samples;
  const b={...a,from:a.from.map(([p])=>[p,5])};
  const [u]=comparable([b],actor,menu);
  const [v]=comparable([b],actor,menu,{consensus:true});
  assert.equal(u.fits([0,0],5),true);assert.equal(u.fits([0,0],2),true);
  assert.equal(v.fits([0,0],5),false);assert.equal(v.fits([0,0],2),false);
});
