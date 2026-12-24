import test from 'node:test';
import assert from 'node:assert/strict';
import {act,click} from '../../src/gsa/law-program.mjs';
import {layers,surface,moveLayer,identifyLayer,geometry} from '../../src/gsa/layer-transfers.mjs';
import {inject,inventory,nextTransfer} from '../../src/gsa/layer-schedule.mjs';
import {center,patchTargets,readLayers} from '../../src/gsa/metric-cells.mjs';
import {StackedMosaic} from '../../src/gsa/stacked-mosaic.mjs';

const board=visible=>({visible,x:[1,4,10],y:[1,7,10],w:2,h:2,
  width:11,height:11,basis:{swap:false,reverseX:false,reverseY:false},
  backgrounds:new Set([8,5]),point:p=>p,axes:[1,2,3,4]});
test('a hidden duplicate is a new occurrence only after its own exposure',()=>{
  const m=board([3,6,null,null]);
  const s=moveLayer(m,layers(m),act(5)).s;
  const t=moveLayer(m,s,act(4));
  assert(t.uncertain);assert.deepEqual(surface(t.s.piles),[null,3,null,null]);
  assert(!identifyLayer(t,{visible:[3,3,4,null],selected:1}));
  const r=identifyLayer(t,{visible:[3,3,null,null],selected:1});
  assert.notEqual(r.exposed.id,t.cover.id);
  const back=moveLayer(m,r.s,act(3));
  assert.equal(back.s.piles[0].length,2);
  assert.deepEqual(back.s.piles[0].at(-1),t.cover);
  assert.deepEqual(surface(back.s.piles),m.visible);
  assert.equal(back.uncertain,false);
});
test('a temporary overlay restores the earlier summit and follows the new metric',()=>{
  const m=board([1,2,null,4]);
  let s=moveLayer(m,layers(m),click(center(m,0))).s;
  s=moveLayer(m,s,act(4)).s;
  assert.deepEqual(geometry(m,s.selected),[6,6]);
  s=moveLayer(m,s,act(2)).s;
  assert.deepEqual(geometry(m,s.selected),[6,3]);
  assert.deepEqual(surface(s.piles),[null,2,null,1]);
  assert.equal(moveLayer(m,s,act(2)).s,s);
  assert.equal(moveLayer(m,s,act(5)).s.selected,1);
  assert.deepEqual(moveLayer(m,s,act(7)).s,layers(m));
});
test('uniform scale constrains both axes, including seams under an unbroken color',()=>{
  const m=board([1,2,3,null]);
  m.pattern=[[1,2,2],[1,2,2],[3,null,null]];
  assert.deepEqual(patchTargets(m),[{demand:m.visible,scale:3,at:[1,1]}]);
  m.pattern[0][2]=3;
  assert.equal(patchTargets(m).length,0);
});
test('a missing margin pixel invalidates a center reading',()=>{
  const m=board([1,2,3,null]);
  const g=Array.from({length:11},(_,y)=>Array.from({length:11},(_,x)=>
    m.visible[(y>=7?2:0)+(x>=4?1:0)]??8));
  assert.deepEqual(readLayers(m,g).irregular,[]);
  g[5][9]=5;
  assert.deepEqual(readLayers(m,g).irregular,[1]);
});
test('match occurrences globally and move a surplus before the last surface is closed',()=>{
  const price=[[1,4,5],[2,10,10]];
  assert.deepEqual(inject([0,1],[0,1,2],(p,q)=>price[p][q]),[[1,0],[0,1]]);
  const m=board([6,1,null,null]),s=layers(m),target={demand:[null,null,1,null]};
  const first=nextTransfer(m,s,target);
  assert.equal(first.purpose,'store');
  assert.equal(first.p,0);assert.equal(first.q,2);
  assert.deepEqual(inventory(m,s,target.demand).excess,[0]);
});
test('a selection can verify cell dimensions without claiming a restored support',()=>{
  const m=board([3,6,null,null]);
  m.s=layers(m);m.history=[];m.targets=[{demand:[null,3,null,6]}];
  const lab=new StackedMosaic();
  const c=act(5),b={o:{frame_hash:'opening'}};
  const tests=lab.foresee(m,b,c);
  lab.revise(m,b,c,{},false,false,{visible:m.visible,selected:0},
    tests.map(t=>({relation:t.relation,matched:true})));
  assert.equal(lab.experience.size,0);
  assert.equal(m.s.selected,0);
});
