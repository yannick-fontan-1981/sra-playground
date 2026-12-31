import assert from 'node:assert/strict';
import {test} from 'node:test';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {realign,partition} from '../../../src/gsa/knowledge/atlas/instrument-roles.mjs';
import {receiverReview} from '../../../src/gsa/knowledge/atlas/receiver-review.mjs';
import {createLearner} from '../../../src/gsa/knowledge/atlas/learner.mjs';

const book=compileAtlas(),menu=[1,2,3,4,5,6];
function movable(f=(x,y)=>[x,y]){
  const w=16,h=16,count=w*h;
  const at=(x,y)=>{const [a,b]=f(x,y);return a+b*w};
  const step=[[0,0],[0,-1],[0,1],[-1,0],[1,0]].map(([u,v])=>
    Array.from({length:count},(_,i)=>{
      const x=i%w+u,y=Math.floor(i/w)+v;
      return x<0||x>=w||y<0||y>=h?-1:x+y*w;
    }));
  const faces=(i,j)=>step.findIndex(r=>r[i]===j);
  const sites=[at(3,6),at(11,6)],dry=new Set(sites);
  const state={agents:[at(1,3),at(11,3)],turn:0,crates:[],mirrors:[at(2,3),at(10,3)],bridges:[],threats:[]};
  const reflectors=[];
  for(const x of [3,11]){
    for(let i=x-2;i<=x+2;i++)dry.add(at(i,3));
    dry.add(at(x,5));
    reflectors.push({directions:[faces(at(x,3),at(x+1,3)),faces(at(x,3),at(x,4))]});
  }
  const g={w,h,count,sites,step,wall:[],barrier:[],conditions:[],reflectors,
    water:Array.from({length:count},(_,i)=>Number(!dry.has(i)))};
  const goal={role:'agents',sites,missing:sites};
  // Invert both the useful operations and their order in the two domains.
  const precede={translation:true,from:[-1,0],to:[0,0]},follow={translation:true,from:[1,0],to:[2,0]};
  const candidates=[[precede,{},follow],[{},precede,follow]];
  const m={g,state,candidates,live:candidates.map(r=>r.slice())};
  const read=(q=account(book),o={},b=initialEffort())=>realign(m,goal,menu,q,b,32,o);
  return {m,at,goal,read};
}
test('Dry continuations in separate regions need two moved instruments, with roles derived from contacts',()=>{
  for(const x of [true,false])for(const y of [true,false])for(const swap of [true,false]){
    const {m,read,at}=movable((a,b)=>{
      const i=x?15-a:a,j=y?15-b:b;
      return swap?[j,i]:[i,j];
    });
    const snap=structuredClone(m);
    const q=account(book),budget=initialEffort(),r=read(q,{},budget),direct=read(directAccount({limit:32}));
    assert.deepEqual(r.proof,direct.proof);
    assert.deepEqual(m,snap);
    assert.equal(q.cost.branches<=32,true);
    assert.equal(budget.tests+r.proof.checks,12288);
    assert.equal(budget.edges+r.proof.simulations,300000);
    assert(r.proof.simulations>0);
    assert.deepEqual(r.proof.laws,[2,1]);
    assert.deepEqual(r.proof.contacts.map(t=>t.stand),m.state.agents);
    assert.deepEqual(r.proof.contacts.map(t=>t.to),[at(3,3),at(11,3)]);
    assert(r.order()({...m.state,agents:m.g.sites})<r.order()(m.state));
    assert.equal(read(account(book),{pointsOnly:true}),undefined);
    m.live.reverse();m.candidates.reverse();m.state.agents.reverse();
    assert.deepEqual(read().proof.laws,[1,2]);
  }
});
test('A trial is conditional on distinct carriers, available interpretation, and a genuine combination gap',()=>{
  const {m,read,goal}=movable();
  for(const k of ['tests','edges','search','walks'])
    assert.equal(read(account(book),{},{...initialEffort(),[k]:0}),undefined);
  assert.equal(realign(m,goal,[1,2,3,4,6],account(book),initialEffort(),32),undefined);
  assert.equal(read(account(book,{limit:1})),undefined);
  const rows=[0,1].map(()=>({candidates:[{actor:0,price:3,law:2}]}));
  assert.equal(partition(m,rows,account(book)),undefined);
  m.live[0]=[m.live[0][2]];
  assert.equal(read(),undefined);
  assert(read(account(book),{singlePartner:true}));
  assert.throws(()=>createLearner({omitAssignment:true}));
  assert.throws(()=>createLearner({forecastOnly:true}));
});

test('Withhold a covered receiver, take a later measurement even without a new input change and allow disproof',()=>{
  for(const revealed of [true,false]){
    const state=(i)=>({agents:[i],crates:[],mirrors:[],threats:[],bridges:[]});
    const gate={i:2,key:7,condition:{plates:[1],op:'all'},open:false,reversed:false};
    const g={gates:[gate],floor:4},m={g,state:state(0),version:0},budget=initialEffort(),memo=new WeakMap();
    const reading=(ends,center)=>({state:state(1),map:{cells:[,,{ends,center}]}});
    const painted=reading([8,8,8,8],8);
    const saved=structuredClone(painted);
    const first=receiverReview(m,painted,memo,budget);
    assert.equal(first.observation.map.cells[2],undefined);
    assert.deepEqual(painted,saved);
    m.state=painted.state;m.version++;
    gate.reversed=true; // as if the unavailable sample had calibrated the condition
    const r={};first.reconcile(r);
    assert.equal(r.receivers[0].status,'deferred');
    assert.equal(gate.open,true);
    assert.equal(gate.reversed,false);
    const after=receiverReview(m,reading([7,7,4,7],revealed?4:9),memo,budget);
    const actual={};after.reconcile(actual);
    assert.equal(actual.receivers[0].status,revealed?'supported':'refuted');
    assert.equal(!!actual.revised,!revealed);
    assert.equal(gate.open,revealed);
    assert.equal(memo.has(gate),false);
    assert.equal(budget.tests,12286);
  }
});
