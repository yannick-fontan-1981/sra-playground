import assert from 'node:assert/strict';
import test from 'node:test';
import {AccessWindows} from '../../../src/gsa/knowledge/atlas/access-window.mjs';
import {datePremise,precondition,evidenceFor} from '../../../src/gsa/knowledge/atlas/access-premises.mjs';
import {createLearner} from '../../../src/gsa/knowledge/atlas/learner.mjs';
import {PassageReceipts} from '../../../src/gsa/factors/access-window-reader.mjs';

const places=Array.from({length:7},(_,i)=>({source:[3*i+2,5]}));
const map=open=>({cells:places.map(c=>({...c,center:open?0:2}))});
const pose=(x,p=3)=>({turn:0,agents:[x,p],crates:[],bridges:[],threats:[],mirrors:[]});
function example({inverse=false,on=true}={}){
  const link={op:'all',plates:[3]},door={condition:link,reversed:inverse,i:1};
  return {g:{cells:places,tones:[2,6],floor:0,m:map(on!==inverse),water:[],barrier:[,door]},
    state:pose(0,on?3:4)};
}
const event=(op,...xs)=>({forecast:{op,indices:xs.map((_,i)=>i),projections:xs.map(state=>({state}))}});
const right={d:4},down={d:2};
function propose(w,m,n,path,paid=0){return w.before(m,n,right,event(4,path[0]),path,paid)}
function returnTo(w,m,s,reading=true){
  m.state=s;
  return w.after(m,{readable:true,map:map(reading)});
}
test('Typed access requests require a prescribed future crossing within the paid horizon',()=>{
  const m=example(),w=new AccessWindows();
  assert.equal(w.read(),undefined);
  assert.equal(propose(w,m,0,[]),undefined);
  assert.equal(propose(w,m,0,[pose(1)]),undefined);
  assert.equal(propose(w,m,0,[pose(1),pose(0)]),undefined);
  assert.equal(propose(w,m,0,[pose(1),pose(2)],24),undefined);
  assert.equal(propose(w,m,0,[...Array(25).fill(pose(0)),pose(1),pose(2)]),undefined);
  const p=propose(w,m,0,[pose(1),pose(2)]);
  assert.equal(p.items[0].state,'maintain');
  assert.equal(p.cost.branches,1);
  const view=w.read();view.items[0].origin[0]=100;
  assert.deepEqual(w.read().items[0].origin,[2,5]);
  const effective=w.commit(down,event(2,pose(0,4),pose(0)),false);
  assert.equal(w.read(),undefined);
  assert.deepEqual(effective.items[0].predictions.map(p=>p.open),[false,true]);
  assert(effective.items[0].predictions.every(p=>p.command.d===2));
  assert.equal(returnTo(w,m,pose(0,4),false).items[0].status,'lost');
});
test('An occupied or reversed trigger, a hidden marker, and a deferred reopening have different meanings',()=>{
  for(const direct of [true,false]){
    const w=new AccessWindows({direct});
    const closed=example({inverse:true});
    let item=propose(w,closed,0,[pose(0,4),pose(1,4),pose(2,4)]).items[0];
    assert.equal(item.state,'establish');assert.equal(item.supports[0].present,true);
    assert.equal(item.supports[0].kind,'inverse');
    let m=example();
    item=propose(w,m,2,[pose(0,4),pose(0,3),pose(1),pose(2)]).items[0];
    assert.deepEqual([item.state,item.from,item.entry,item.until],['defer',3,4,5]);
    m.g.m=map(false);
    item=propose(w,m,0,[pose(1),pose(2)]).items[0];
    assert.equal(item.contradictions.length,1);assert.equal(item.state,'insufficient');
    m.g.m=undefined;
    item=propose(w,m,0,[pose(1),pose(2)]).items[0];
    assert.equal(item.open,null);assert.equal(item.state,'insufficient');
  }
});
test('From two live alternatives to a measured closing displacement and independent verification',()=>{
  const m=example(),w=new AccessWindows(),receipts=new PassageReceipts();
  const inside=pose(1),beyond=pose(2,4);
  const enter=event(4,inside,pose(0));
  const p=w.before(m,0,right,enter,[inside,beyond],2);
  const x=p.items[0];
  assert.equal(x.departure,'closure');
  assert.deepEqual(x.predictions.map(t=>[t.coverage,t.progress]),[['live','via'],['live','elsewhere']]);
  receipts.before(p);w.commit(right,enter,true);
  const a=returnTo(w,m,inside);
  assert.equal(a.items[0].open,null);
  assert.equal(receipts.after(a)[0].status,'via');
  const q=propose(w,m,1,[beyond]);
  assert.equal(x.id,q.items[0].id);
  assert(q.items[0].visited);
  assert.equal(q.items[0].state,'insufficient');
  receipts.before(q);w.commit(right,event(4,beyond),true);
  const b=returnTo(w,m,beyond,false);
  assert.deepEqual([b.items[0].open,b.items[0].status],[false,'crossed']);
  assert.equal(receipts.after(b)[0].status,'crossed');
});
test('An apparent later exit is not a crossing after intervening changes of identity or visibility',()=>{
  for(const kind of ['boundary','model','condition','actor','credit','no-reading','return']){
    const w=new AccessWindows();let m=example();
    const v=pose(1),end=pose(2);
    propose(w,m,0,[v,end]);w.commit(right,event(4,v),true);returnTo(w,m,v);
    if(kind==='boundary')w.boundary();
    if(kind==='model')m={...m};
    if(kind==='condition')m.g.barrier[1].reversed=true;
    if(kind==='actor')m.g.tones[0]=5;
    const p=propose(w,m,1,[kind==='return'?pose(0):end]);
    if(kind==='return'){assert.equal(p,undefined);continue}
    w.commit(right,event(4,end),true);
    const r=kind==='credit'?w.after(m,{credit:true}):
      kind==='no-reading'?w.after(m,{readable:false}):returnTo(w,m,end);
    assert.notEqual(r.items[0].status,'crossed',kind);
  }
});
test('Only an observed bearer counts as evidence on a superposed surface',()=>{
  const m={g:{cells:places,owners:[0,1,0,1],ties:[]},rules:{supports:[[{role:'cargo',layer:1}]]},
    state:{agents:[0,3],boxes:[[],[1]]}};
  const x=precondition(m,0,1);
  assert.equal(evidenceFor(m,m.state,x).open,true);
  const opaque=evidenceFor(m,m.state,x,{latent:[[1,1]]});
  assert.equal(opaque.open,null);
  assert.equal(datePremise(opaque,0,1,0).state,'insufficient');
  assert.equal(precondition(m,0,2),undefined);
  const s={...m.state,agents:[1,3]},t={...m.state,agents:[2,3]};
  const p=new AccessWindows().before(m,0,right,
    {preview:{op:4},alternatives:[{state:s,kind:'preferred'}]},[s,t],8);
  assert.equal(p.items[0].predictions[0].coverage,'partial');
});
test('Access exports do not require either of the examiner outputs or any new input',()=>{
  assert(!createLearner().access);
  assert.throws(()=>createLearner({exportAccess:'yes'}));
  const l=createLearner({exportAccess:true});
  assert.equal(l.access(),undefined);
  const input={frame:[[3,3],[3,3]],menu:[1,2,3,4],remaining:10};
  assert.equal(l.consider(input),undefined);assert.equal(l.access(),undefined);
  l.commit({command:right});l.receive({credit:true});l.boundary();
  assert.equal(l.access(),undefined);
});

test('Suppression of the sign, with stable supports and the same law, is a dispute, not a verified loss',()=>{
  const m=example(),w=new AccessWindows();
  propose(w,m,0,[pose(0),pose(1),pose(2)]);
  w.commit(right,event(4,pose(0)),true);
  const reply=returnTo(w,m,pose(0),false).items[0];
  assert.equal(reply.status,'revised');
  assert.equal(reply.contradiction,'mark');
  assert(reply.refuted);
});
