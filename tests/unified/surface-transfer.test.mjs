import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {ReceiverInquiry,routes} from '../../src/gsa/factors/receiver-route.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {overlap,proposedSupport,fallback,anticipate,examineSurface,surfaceCounts} from '../../src/gsa/factors/surface-transfer.mjs';

const square=(n,f)=>Array.from({length:n},(_,j)=>Array.from({length:n},(_,i)=>f(i,j)));
const plain=belief=>({belief,yes:4,no:4});
const rules={credit:{local:plain(.4),site:plain(.4)},advance:{local:plain(.1),site:plain(.1)}};
const prior={parts:plain(.3),site:plain(.2),position:plain(.4)};
const allowed=[1,2,3,4];
function board(x,cover){
  const d=5,a=Array.from({length:d*7},(_,j)=>Array.from({length:d*9},(_,i)=>
    i<d||j<d||i>=d*8||j>=d*6?1:0));
  for(let j=0;j<d;j++)for(let i=0;i<d;i++){
    if(!i||!j||i===d-1||j===d-1)a[3*d+j][6*d+i]=6;
    if(cover&&i>=3)a[3*d+j][4*d+i]=7;
    if(i===j||i+j===d-1)a[3*d+j][x*d+i]=4;
  }
  return scan(a);
}
function setup(){
  const r=new ReceiverInquiry(rules,prior);
  r.observe(board(1),{d:4},board(2),false,false);
  r.observe(board(2),{d:4},board(3,true),false,false);
  const view=r.view(board(3,true));
  const calls=(menu,refusals=new Set(),avoid=new Set(),steps=3)=>possible=>
    routes(view,r.sensor,rules,prior,menu,steps,refusals,new Set(),undefined,
      {possible,goals:new Set(['6,3']),avoid});
  return {r,view,entry:view.m.at([4,3]),calls};
}
test('access can depend on approach even if the centre is hidden, independently of grain and direction',()=>{
  for(const n of [4,6,8,10])for(const color of [2,7]){
    const base=square(n,()=>color),left=square(n,x=>x<n/2?color:4);
    const above=square(n,(_,y)=>y<n/2?color:4);
    assert.equal(overlap(left,base,4).approach,true);
    assert.equal(overlap(left,base,3),undefined);
    assert.deepEqual(overlap(left,base,4),overlap(above,base,2));
    assert.equal(overlap(above,base,1),undefined);
  }
});
test('seeing a repeated tile is insufficient without its disclosure by movement',()=>{
  const {r,view,entry}=setup();
  assert.equal(proposedSupport(view,r.sensor)(entry,4).mass,true);
  assert.equal(proposedSupport(view,{...r.sensor,revealed:new Set()})(entry,4),undefined);
  assert.equal(proposedSupport(view,r.sensor)(view.m.at([0,0]),4),undefined);
  r.sensor.classes.set(entry.code,{stopped:1});
  assert.equal(proposedSupport(view,r.sensor)(entry,4),undefined);
  assert.equal(proposedSupport(view,r.sensor,{unrestrictedSurface:true})(entry,4),undefined);
});
test('reconsider one unsupported transition when necessary, preserve refusals, cost and action availability',()=>{
  const {r,view,entry,calls}=setup(),counts=surfaceCounts();
  const test=(menu=allowed,refusals,avoid,steps=3)=>
    fallback(calls(menu,refusals,avoid,steps),view,r.sensor,{},counts,menu,steps)?.plans??[];
  assert.deepEqual(calls(allowed)().plans,[]);
  const [path]=test();
  assert.deepEqual(path.path.map(t=>t.command),[4,4,4]);
  assert(path.risk>1);
  const proof=anticipate(path,counts);
  assert.equal(proof.count,1);
  assert.equal(proof.first.after,0);
  assert.equal(test([4]).length,0);
  assert.equal(test(allowed,new Set(['3,3>4,3|'+entry.code])).length,0);
  assert.equal(test(allowed,undefined,new Set(['4,3'])).length,0);
  assert.equal(test(allowed,undefined,undefined,2).length,0);
  assert.equal(counts.issued,0);
});
test('a preparation, a suggestion from a different plan and an unavailable reply do not prove passage',()=>{
  const counts=surfaceCounts();
  const check=(after,d,kind)=>examineSurface(counts,{command:{d:3},proof:{surface:{first:{after}}}},d,{kind});
  check(1,3,'moves');check(0,1,'moves');check(0,3,'absent');
  assert.equal(counts.crossed,0);
  assert.equal(counts.issued,1);
  assert.equal(counts.unresolved,1);
  assert.equal(counts.suppressed,1);
  check(0,3,'stays');check(0,3,'moves');
  assert.equal(counts.crossed,1);assert.equal(counts.stopped,1);
});
test('masked development interventions separate inherited permissions and indiscriminate access',()=>{
  const choices=['choiceprior','rebuiltarrival','continuityarrival','localcontinuity','possiblearrival','continuityvisits'];
  assert.deepEqual(choices.map(t=>configuration('factored'+t)).map(t=>[t.hideArrival,t.preparedVisits,t.inferSurface,t.unrestrictedSurface,t.isolateVisits].map(Number).join('')),
    ['00000','11000','11100','11101','11110','01100']);
});
