import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {examples} from '../../src/gsa/knowledge/common/scaled-registrations.mjs';
import {matches,bearing} from '../../src/gsa/knowledge/common/correlated-sites.mjs';
import {connect} from '../../src/gsa/knowledge/common/priced-continuations.mjs';
import {exchange,identifyEffect,update,resized} from '../../src/gsa/knowledge/common/measured-transformations.mjs';
import {aimed} from '../../src/gsa/knowledge/common/extent-routing.mjs';
import {derive,asset} from '../../scripts/unified/transmission/transcription-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/transcriptions.mjs';
import {read} from '../../scripts/unified/harness.mjs';
function room(values={}){
  const cost=measure({...initialEffort(),...values},{direct:true});
  return {cost,g:generation(cost,'unit')};
}

const blank=()=>Array.from({length:36},()=>Array(54).fill(1));
function paint(data,x,y,w,h,c){
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)data[j][i]=c;
}
function image(){
  const d=blank();
  paint(d,3,3,21,9,8);
  for(let i=0;i<8;i++)paint(d,4+5*(i%4),4+4*Math.floor(i/4),4,3,3);
  paint(d,30,1,12,6,8);
  paint(d,31,2,10,4,3);
  for(const i of [0,2,7])paint(d,31+3*(i%4),2+3*Math.floor(i/4),1,1,7);
  return d;
}
test('infer addresses on a rectangular support with different unit changes',()=>{
  const data=image();
  const get=()=>examples(scan(data),room().g);
  const p=get();
  assert.equal(p.grid.width,4);
  assert.deepEqual(p.signs[0].positions,[0,2,7]);
  assert.equal(p.highlight,null);
  paint(data,4,4,4,3,12);
  assert.equal(get(),undefined);
  for(const i of [2,7])paint(data,4+5*(i%4),4+4*Math.floor(i/4),4,3,12);
  assert.equal(get().highlight,p.signs[0].signature);
  paint(data,35,4,1,1,7);
  assert.equal(get(),undefined);
});
function pair(d,x,y,u){
  paint(d,x,y,u,u,4);
  paint(d,x,y,u,u/2,3);
}
test('incomplete pairing does not identify a participant',()=>{
  const d=blank();
  pair(d,6,17,6);
  assert(!bearing(scan(d).objects,room().g));
  paint(d,29,14,10,8,3);
  paint(d,31,16,6,6,4);
  const p=bearing(scan(d).objects,room().g);
  assert.deepEqual(p.body,{x:6,y:17,a:6,b:6,d:1});
  assert(matches(scan(d),p,p.body));
  pair(d,19,5,6);
  assert(!bearing(scan(d).objects,room().g));
});
test('infer size in both directions and distinguish phase from unrestricted growth',()=>{
  const d=blank();
  pair(d,5,9,6);
  const change={kind:'extent',before:[6,6],after:[2,2]};
  const p={x:9,y:13,a:2,b:2,d:1,origin:[5,9],free:0};
  const x={role:{front:3,tail:4},state:p,barriers:[],seats:[]};
  const q=identifyEffect(scan(d),x,{inks:[]},room().g);
  assert.deepEqual(q.change,{kind:'extent',before:[2,2],after:[6,6]});
  assert.deepEqual(resized(p,change,{}),q.state);
  assert.equal(resized(p,change,{oneWayExtent:true}),undefined);
  assert.notDeepEqual(resized(p,change,{noResidual:true}),q.state);
  assert.equal(identifyEffect(scan(blank()),x,{inks:[]},room().g),undefined);
});
test('crossing an opaque interval or turning the wrong way invalidates a remote operation',()=>{
  const p={x:4,y:7,a:4,b:4,d:4,free:0},target=[20,5,21,10];
  const clear=()=>true;
  assert(aimed(p,target,0,clear,{}));
  assert(!aimed(p,target,0,r=>r.x+r.a<=12,{}));
  assert(!aimed({...p,d:3},target,0,clear,{}));
  assert(!aimed({...p,y:15},target,0,clear,{}));
});
test('compare distinct mechanisms by total visible price and abstain on exhaustion',()=>{
  const run=(remaining,c={})=>{
    const rules=[{price:4,action:'one',apply:()=>({state:3})},
      {price:1,action:'next',apply:i=>({state:i+1})}];
    return connect(0,rules,{id:x=>x,complete:i=>i===3,remaining,cost:room(c).cost});
  };
  assert.deepEqual(run(5).path.map(t=>t.step),['next','next','next']);
  assert.equal(run(2).stop,'no-connected-future');
  assert(run(5,{search:2}).stats.cut);
  assert(run(5,{edges:1}).stats.cut);
});
test('credit must precede inheritance and contradictory evidence retracts the relation',()=>{
  const q=exchange(),x={terms:new Map(),acquired:[],projection:{}},sign={signature:'a',positions:[2]};
  const learn=kind=>update(x,sign,{change:{kind}},room().g);
  learn('displacement');
  assert.equal(q.settle(x,room().cost),undefined);
  q.boundary(false);
  assert.equal(q.load().size,0);
  x.projection.finish=true;
  q.settle(x,room().cost);
  q.boundary(false);
  assert.equal(q.load().size,1);
  assert.equal(learn('release').withdrawn.kind,'displacement');
  assert.equal(x.terms.size,0);
  assert.equal(q.load().size,1);
  q.boundary(true);
  assert.equal(q.load().size,0);
});
test('the interpreter receives the same course with no teacher data or link to the examiner',()=>{
  const a=read(asset),{result,lessons}=derive(a.sources);
  assert.deepEqual(result,a.result);
  assert.deepEqual(lessons,paired.active.lessons);
  assert.deepEqual(contrast.neither,contrast.previous);
  assert.deepEqual(contrast.combined,paired.active);
  assert.equal(result.cases.filter(t=>t.received).length,18);
});
