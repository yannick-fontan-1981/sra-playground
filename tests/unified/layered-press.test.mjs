import test from 'node:test';
import assert from 'node:assert/strict';
import {applyLayer,arrange,imprint,turn,orbitPath,matches,family} from '../../src/gsa/directional-layers.mjs';
import {paintingPanel} from '../../src/gsa/press-panel.mjs';

const blank=(n=6)=>({n,s:{pose:[0,-1],ink:1,raster:Array(n*n).fill(0)},detail:{width:2,depth:2}});
const put=(m,s,pose,ink,apply='face')=>applyLayer(m,{...s,pose,ink},{apply});
test('The tool moves on the perimeter, never through its center',()=>{
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)if(x||y){
    const route=orbitPath([-1,0],[x,y]);
    assert(route.length<=4);
    assert.deepEqual(route.reduce(turn,[-1,0]),[x,y]);
  }
  assert.deepEqual(turn([0,-1],2),[0,-1]);
  assert.deepEqual(turn([-1,-1],2),[-1,0]);
});
test('A direction selects a half-plane with a shared diagonal',()=>{
  const m=blank(8);
  const a=imprint(m,[1,-1],'face'),b=imprint(m,[-1,1],'face');
  assert.equal(a.length,36);
  assert.equal(b.length,36);
  assert.equal(a.filter(i=>b.includes(i)).length,8);
  assert.equal(imprint(m,[1,0],'face').length,32);
});
test('Cardinal details rotate with the tool and disappear at the corner',()=>{
  const m=blank();
  assert.deepEqual(imprint(m,[0,-1],'detail'),[2,3,8,9]);
  assert.deepEqual(imprint(m,[1,0],'detail'),[16,17,22,23]);
  assert.deepEqual(imprint(m,[-1,-1],'detail'),[]);
});
test('An earlier deposit can have fewer visible cells than inked cells',()=>{
  const m=blank();
  const a=put(m,m.s,[0,-1],1),b=put(m,a,[1,1],2);
  m.goal=b.raster;
  const plan=arrange(m,m.s,6);
  assert.equal(plan.cost,6);
  assert.equal(plan.jobs[0].hidden,6);
  assert.equal(arrange(m,m.s,5),undefined);
  const wrong=put(m,put(m,m.s,[1,1],2),[0,-1],1);
  assert(!matches(m,wrong));
  assert.equal(arrange(m,wrong,6).jobs.length,1);
});
test('Two non-intersecting details may be exchanged to reduce travel',()=>{
  const m=blank();
  m.goal=put(m,put(m,m.s,[-1,0],2,'detail'),[0,-1],1,'detail').raster;
  const plan=arrange(m,m.s,10);
  assert.deepEqual(plan.jobs.map(t=>t.pose),[[0,-1],[-1,0]]);
  assert.equal(plan.cost,5);
});
test('After a contrary experiment only the tested impression is revised',()=>{
  const m=blank();
  m.measured=new Map([[family([0,-1],'detail'),[1]]]);
  m.goal=put(m,m.s,[0,-1],1,'detail').raster;
  assert.equal(arrange(m,m.s,1).cost,1);
  assert.equal(imprint(m,[1,0],'detail').length,4);
  m.measured.clear();
  assert.equal(arrange(m,m.s,1),undefined);
});
test('A solid background alone does not license layer inference',()=>{
  assert.equal(paintingPanel(Array.from({length:48},()=>Array(48).fill(4))),undefined);
});
