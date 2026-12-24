import {test} from 'node:test';
import assert from 'node:assert/strict';
import {coast,stateKey,satisfied,seating,approach,pulse,compose} from '../../src/gsa/terminal-slides.mjs';
import {CollectiveSlide,image} from '../../src/gsa/collective-slide.mjs';
import {outline} from '../../src/gsa/insertion-lattice.mjs';

const scene=(at,blocked=[],hazards=[])=>{
  const initial={actors:at.map((q,i)=>({q,ink:i+1})),hazards};
  return {w:7,h:7,blocked:new Set(blocked),wash:new Map(),sockets:[],initial,s:initial};
};
test('A free ring stops at the last unvisited cell and starts a new trail on the next input',()=>{
  const m=scene([1]);
  const z=coast(m,m.s,4,true);
  assert.equal(z.path.length,7);assert.equal(z.wraps.length,1);
  assert.equal(z.s.actors[0].q,0);
  assert.equal(coast(m,z.s,4).s.actors[0].q,6);
});
test('Another part can first obstruct, then make room for a peer',()=>{
  const m=scene([1,2],[6]);
  const z=coast(m,m.s,4,true);
  assert.deepEqual(z.path[1].actors.map(t=>t.q),[1,3]);
  assert.deepEqual(z.s.actors.map(t=>t.q),[4,5]);
});
test('Paint is applied in transit and later contact can replace it',()=>{
  const m=scene([0],[6]);m.wash.set(2,4);m.wash.set(4,5);
  const z=coast(m,m.s,4,true);
  assert.deepEqual(z.paint.map(t=>t.to),[4,5]);
  assert.deepEqual(z.s.actors,[{q:5,ink:5}]);
  assert.equal(coast(m,z.s,7).s,m.initial);
});
test('An arrow stopped by a barrier still changes the phase just once',()=>{
  const m=scene([7],[0],[{q:30,dx:1,dy:0}]);
  const stationary=coast(m,m.s,1,true),long=coast(m,m.s,4,true);
  assert.equal(stationary.path.length,1);
  assert.notEqual(stateKey(m.s),stateKey(stationary.s));
  assert.deepEqual(stationary.s.hazards,long.s.hazards);
  assert.equal(stationary.s.hazards[0].q,31);
});
test('A full moving body hits before escape and a diagonal reflects as a unit',()=>{
  const m=scene([25],[],[{q:16,dx:1,dy:0}]);
  const z=coast(m,m.s,2,true);
  assert(z.lost);assert.equal(z.path.length,1);
  assert.equal(z.s,m.initial);
  const q=pulse(m,[{q:8,dx:-1,dy:-1}]);
  assert.deepEqual(q.hazards,[{q:16,dx:1,dy:1}]);
});
test('A typed landing may have to be restored and extra sockets impose no demand',()=>{
  const m=scene([0],[6]);
  m.sockets=[{q:5,need:8,approach:[1,0]},{q:9,need:null,approach:[0,-1]}];
  assert.equal(satisfied(m,coast(m,m.s,4).s),false);
  m.wash.set(1,8);
  const p=compose(m,m.s,2);
  assert.deepEqual(p.actions,[4]);assert.equal(approach(m)[0].from.length,5);
  const z=coast(m,m.s,4);assert.deepEqual(seating(m,z.s),[0]);
  assert(!satisfied(m,coast(m,z.s,3).s));
});
test('A different update order is preserved even when the stop pattern agrees',()=>{
  const m=scene([1,2],[6]);
  Object.assign(m,{p:1,x:0,y:0,basis:{swap:false,reverseX:false,reverseY:false},
    base:Array(49).fill(0),history:[],exceptions:new Set()});
  const d=4,e=coast(m,m.s,d,true),alt=coast(m,{...m.s,actors:m.s.actors.slice().reverse()},d,true);
  const render=s=>{
    const a=m.base.slice();for(const [q,c] of image(m,s))a[q]=c;
    return Array.from({length:7},(_,i)=>a.slice(i*7,i*7+7));
  };
  assert.deepEqual(image(m,e.s),image(m,alt.s));
  assert.notEqual(e.path.length,alt.path.length);
  const film=[render(m.s),...alt.path.map(render),render(alt.s)];
  const b={o:{frame_hash:'prior'}};
  m.intent={d,e};
  const lab=new CollectiveSlide();
  const v={pattern:image(m,alt.s),trajectory:[]};
  const rec=lab.revise(m,b,{},{film},false,true,v,[{matched:true},{matched:true},{matched:false}]);
  assert.equal(rec.adjusted,'order');
  assert(lab.restore(m,b,{host:'undo'}));
  assert.equal(m.s.actors[0].q,2);
  assert.equal(m.initial.actors[0].q,2);
});
test('A featureless field has no insertion hypothesis',()=>{
  assert.equal(outline(Array.from({length:32},()=>Array(32).fill(7))),undefined);
});
