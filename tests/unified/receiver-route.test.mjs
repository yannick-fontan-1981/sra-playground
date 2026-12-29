import test from 'node:test';
import assert from 'node:assert/strict';
import {Passage} from '../../src/gsa/factors/passage.mjs';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {ReceiverInquiry,routes,compareDestinations} from '../../src/gsa/factors/receiver-route.mjs';

const plain=belief=>({belief,yes:3,no:3});
const testFor=(test,a=.95,b=.05)=>({...plain(.5),test,then:plain(a),else:plain(b)});
const rules={credit:{local:testFor('rare'),site:testFor('framed')},
  advance:{local:testFor('occupied',.1,.9),site:testFor('plain')}};
const prior={parts:testFor('socket'),site:testFor('framed'),position:testFor('inset')};
const plan=d=>({command:{d},relation:'response',utility:1});
const controls=[1,2,3,4];
const identity=x=>x;
function board(x,wall=false,target=6){
  const d=5,a=Array.from({length:d*7},(_,j)=>Array.from({length:d*9},(_,i)=>
    i<d||j<d||i>=d*8||j>=d*6||wall&&i>=4*d&&i<5*d?1:0));
  for(let i=0;i<d;i++)for(let j=0;j<d;j++){
    if(!i||!j||i===d-1||j===d-1)a[3*d+j][target*d+i]=6;
    if(i===j||i+j===d-1)a[3*d+j][x*d+i]=4;
  }
  return scan(a);
}
function prepared(){
  const reader=new ReceiverInquiry(rules,prior);
  reader.observe(board(1),{d:4},board(2),false,false);
  reader.observe(board(2),{d:4},board(3),false,false);
  return reader;
}
test('use a previously observed substrate for a route to a hypothetical receiver, respecting budget and directions',()=>{
  const r=prepared(),view=r.view(board(3));
  assert(view);
  const choices=(left,menu=controls)=>routes(view,r.sensor,rules,prior,menu,left).plans;
  const best=choices(3).find(t=>t.name==='6,3');
  assert(best);assert.deepEqual(best.path.map(t=>t.command),[4,4,4]);
  assert(!choices(2).some(t=>t.name===best.name));
  assert(!choices(9,[1,2,3]).some(t=>t.name===best.name));
  assert.equal(key(view.actor.p),'3,3');
});
test('a refused directed contact is local, not a permanent ban on the receiver',()=>{
  const r=prepared(),current=board(3),view=r.view(current),tile=view.m.at([4,3]);
  const forward=()=>routes(view,r.sensor,rules,prior,controls,3,r.refusals).plans.find(t=>t.name==='6,3');
  assert(forward());
  r.observe(current,{d:4},current,false,false);
  assert(r.refusals.has('3,3>4,3|'+tile.code));
  assert(!forward());
  const detour=routes(view,r.sensor,rules,prior,controls,6,r.refusals).plans.find(t=>t.name==='6,3');
  assert(detour&&detour.steps===5);
  r.observe(current,{d:4},board(4),false,false);assert(forward());
});
test('an informative direction must fit out and back before displacing an equal alternative',()=>{
  const travel=(d,name,early,ancestral)=>({name,early,ancestral,common:Math.min(early,ancestral),
    consensus:(early+ancestral)/2,path:[{command:d},{command:d}],steps:2,risk:0,back:true});
  const paths=[travel(4,'a',.6,.9),travel(3,'b',.9,.6)];
  assert.equal(compareDestinations(paths,3,true),undefined);
  assert.equal(compareDestinations(paths,5,false),undefined);
  const choice=compareDestinations(paths,4,true);
  assert(choice?.conflict);assert.equal(choice.investigation.cost,4);
  const common=compareDestinations([paths[0],travel(4,'b',.9,.6)],2,true);
  assert(!common.conflict);assert(!common.investigation);
});
test('a committed path and a missing direction cannot be displaced, a different physical command is not a test',()=>{
  const r=prepared(),s=board(3),options=controls.map(plan);
  assert(!r.decide(s,{...plan(1),route:[1]},options,15,identity));
  assert(!r.decide(s,plan(1),[plan(1)],15,identity));
  const choice=r.decide(s,plan(1),options,15,identity);
  assert(choice?.proof.changed);assert.equal(choice.choice.command.d,4);
  r.observe(s,{d:3},board(2),false,false);
  assert.equal(r.counts.interrupted,1);assert.equal(r.counts.taken,0);
  assert.equal(r.counts.terminal,0);
  r.boundary();assert.equal(r.sensor.read(s),undefined);
});
test('an arrival without a public transition retires a particular visit and grants no credit',()=>{
  const r=prepared(),s=board(5),options=controls.map(plan);
  const choice=r.decide(s,plan(2),options,7,identity);
  assert.equal(choice.proof.projected,1);
  r.observe(s,choice.choice.command,board(6,false,7),false,false);
  assert.equal(r.counts.terminal,0);
  assert.equal(r.counts.reached,1);assert.equal(r.counts.refused,1);
});

test('an agreed intermediate motion can continue a test, never after a block or an identity change',()=>{
  const r=prepared(),s=board(3),options=controls.map(plan);
  r.carry=true;
  const start=r.decide(s,plan(1),options,12,identity);
  assert.equal(start.proof.projected,3);
  const next=board(4);
  r.observe(s,start.choice.command,next,false,false);
  assert(r.promise);
  const other={...plan(1),relation:'contact',route:[1,1],utility:4};
  const follow=r.decide(next,other,options,11,identity);
  assert(follow.proof.continued);assert.equal(follow.proof.projected,2);
  assert.equal(follow.choice.command.d,4);
  r.observe(next,follow.choice.command,next,false,false);
  assert(!r.promise);assert.equal(r.counts.blocked,1);
  assert(!r.decide(next,other,options,10,identity));
  assert.equal(r.counts.continued,1);
});
test('only a shorter route to the unchanged target can keep its claim against a contact proposal',()=>{
  const r=prepared(),s=board(3),options=controls.map(plan);
  r.carry=true;
  const offer=r.decide(s,plan(1),options,12,identity);
  r.observe(s,offer.choice.command,board(4),false,false);
  assert(r.promise);
  const saved=r.promise,p={...plan(2),relation:'contact',route:[2]};
  assert(!r.decide(s,p,options,10,identity));
  r.promise=saved;
  assert(!r.decide(board(4,false,7),p,options,10,identity));
  r.promise=saved;
  assert(!r.decide(board(4),{...p,terminal:true},options,9,identity));
  assert(!r.promise);
});
