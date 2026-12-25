import assert from 'node:assert/strict';
import test from 'node:test';
import {onward,hasRange} from '../../src/gsa/factors/search.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Rhythm,atTime,itineraries} from '../../src/gsa/factors/rhythm.mjs';

test('resource viability is checked after the intermediate objective',()=>{
  const edges=[[1],[0,2],[1,3],[0]];
  const routes=onward(0,x=>edges[x],String,x=>x===1?[{mask:1}]:x===3?[{mask:2}]:[],8);
  assert.deepEqual(routes,[{mask:1,steps:1},{mask:2,steps:3}]);
  assert(hasRange(routes,0,2));
  assert(!hasRange(routes,1,3));
  assert(hasRange(routes,1,4));
  assert(!hasRange(routes,3,12));
  assert.equal(onward(0,x=>edges[x],String,x=>x===3?[{}]:[],2).length,0);
});
test('a temporal intersection must not collide with a second predicted cause',()=>{
  const p=[2,4],q=[3,4],r=[4,4];
  const a={item:'a',p,rhythm:{locations:[p,q]}},b={item:'b',p:r,rhythm:{locations:[r,r,q]}};
  const t=atTime(new Map([['p',a],['r',b]]));
  assert.equal(t.find(q,1).item,'a');
  assert.equal(t.find(q,2).item,'b');
  assert.equal(t.find(q,5),null);
  assert.equal(t.phase(6),t.phase(0));
  assert.notEqual(t.phase(3),t.phase(0));
});
test('a corroborated moving mark retains earlier evidence of transverse movement',()=>{
  const clock=new Rhythm(),g={center:[0,0],rate:1,w:3,h:3,parts:[]};
  for(const [i,d] of [1,2,3,4,3,4,3,4].entries()){
    const x=i%2;
    const pixels=new Map([['track',{p:[x,0],a:2,b:2,scale:1,members:[13],tokens:[4,-1,4,4]}]]);
    clock.resolve(pixels,d,i,false,{});
  }
  assert.equal(clock.autonomous().has(13),true);
  assert.equal(itineraries(clock,g).length,1);
  const now=clock.tick;
  clock.resolve(clock.direct,3,8,true,{});
  assert.equal(now,clock.tick);
  clock.resolve(new Map(),2,9,false,{});
  assert.equal(itineraries(clock,g).length,1);
  assert.equal(itineraries(clock,{...g,center:[4,0]}).length,0);
});
test('intervention variables leave the prior checkpoint available',()=>{
  const before=configuration('factoredcomposition'),current=configuration('factoredrhythm');
  assert(!before.timed&&current.timed);
  assert(!configuration('factoredrhythmwithoutrhythm').timed);
  for(const [word,key]of Object.entries({reserve:'noReserve',actor:'noActor',urgency:'noUrgency',
    independent:'noContrast',phaseproof:'plainClock',clocks:'unconditional',gating:'noGating'})){
    const ablated=configuration('factoredrhythmwithout'+word);
    assert(ablated[key]&&!current[key]);
    assert.deepEqual({...ablated,[key]:false},current);
  }
});
test('an incomplete remembered carrier never cuts a co-moving part off the current body',async()=>{
  const {ground}=await import('../../src/gsa/factors/relations.mjs');
  const {episode}=await import('../../src/gsa/factors/effects.mjs');
  const {scan}=await import('../../src/gsa/factors/scene.mjs');
  const s=scan(Array.from({length:15},(_,y)=>Array.from({length:15},(_,x)=>
    x>=3&&x<7&&y>=3&&y<=7?(y<5?2:7):x===10&&y===10?9:0)));
  const e=episode();
  const [a,b,c]=[2,7,9].map(k=>s.objects.find(t=>t.color===k));
  for(const t of s.objects)t.ranks={translated:.7,responded:.5};
  for(const t of [a,b,c]){
    e.tracks.set(t.signature,{moves:5,causes:new Set([1,3]),steps:new Map([[2,4]]),
      last:'o12',floor:new Map([[0,4]])});
  }
  e.accord={certified:new Map(),contributors:new Set([a.shape]),options:{}};
  assert.deepEqual(new Set(ground(e,s).bodies.map(r=>r.t.color)),new Set([2,7]));
  e.tracks.get(b.signature).last='o13';
  assert.deepEqual(ground(e,s).bodies.map(r=>r.t.color),[2]);
});
