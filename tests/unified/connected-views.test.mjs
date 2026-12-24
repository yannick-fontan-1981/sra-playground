import assert from 'node:assert/strict';
import test from 'node:test';
import { ConnectedViews,inferLattice } from '../../src/gsa/connected-views.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { Review,refutationKey } from '../../src/gsa/review.ts';
import { session } from '../../src/gsa/live.mjs';
import { measureNativeObservation,publicFrameHash } from '../../src/logos-engine/v6-native-observer.ts';

function chamber(size=1,palette=[2,7,4,10,8,12,9],extra=false,shift=0){
  const n=size+2,step=n+1;
  let revision=0;
  return async (x,y,side,flag=false)=>{
    const [wall,road,mover,end,first,inverse,noise]=palette;
    const frame=Array.from({length:6*step},()=>Array(7*step).fill(wall));
    for(const [i,j]of (side?[[1,1],[2,1],[3,1],[2,2]]:[[0,3],[1,3],[3,3],[4,3]]))
      for(let r=0;r<n;r++)frame[step*j+r].fill(road,step*i,step*i+n);
    for(const i of [1,3]){
      const a=step*i,b=step*(2+(side?shift:0));
      for(let r=0;r<n;r++)frame[b+r].fill(r===0?(side?inverse:first):road,a,a+n);
    }
    const paint=(i,j,c)=>{
      for(let r=1;r<=size;r++)frame[step*j+r].fill(c,step*i+1,step*i+1+size);
    };
    paint(x,y,mover);
    if(!side)paint(3,3,end);
    if(extra){for(let r=0;r<n;r++)frame[step*3+r].fill(road,5*step,5*step+n);paint(5,3,11)}
    if(flag)frame.at(-1)[0]=noise;
    const o=await measureNativeObservation({frame_rows:frame,frame_hash:await publicFrameHash(frame),
      level:1,levels_completed:0,state:'NOT_FINISHED',available_action_refs:['ACTION1','ACTION2','ACTION3','ACTION4']},++revision,'isolated');
    return {o,rows:frame,left:30-revision};
  };
}
const options={local:true,reverse:true,similarity:true,episodes:true};
const atlas=(charts=options)=>new ConnectedViews({options:{charts},knowledge:new Knowledge(),scope:'scene/test'});
const feedback=(m,b,c,i,credit=false)=>m.observe({before:b,after:c,trial:{action:{action_ref:'ACTION'+i}},credit});

test('new chart at the same pitch, transfer by role and detour after a localized negative return',async()=>{
  for(const draw of [chamber(),chamber(3,[11,9,6,5,14,3,12])]){
    const start=await draw(1,3,0),other=await draw(1,2,1),wait=await draw(1,2,1,true);
    const m=atlas();
    const change=feedback(m,start,other,1);
    assert.equal(change.to,1);
    const run=session(),shortcut=m.propose(other,run);
    assert.deepEqual(run.receipt().calls,['D02','C05']);
    assert.equal(shortcut.cost,3);
    assert.equal(shortcut.command.action_ref,'ACTION4');
    assert.equal(shortcut.test(wait),false);
    assert(feedback(m,other,wait,4).stationary);
    const plan=m.propose(wait,session());
    assert.equal(plan.cost,5);
    const q=plan.induction.intent.inference;
    assert.equal(q.complete,true);
    assert.equal(q.route.at(-2).rule,'role');
    assert.equal(q.route[0].d,1);
    assert.equal(q.route.at(-1).at,q.goal);
    assert.equal(q.route.at(-1).zone,0);
    assert.equal(q.route.at(-1).d,2);
    const review=new Review();
    review.observe(other,wait,shortcut,false);
    assert(review.priority(shortcut)<0);
    assert.equal(review.priority(plan),0);
    assert.equal(refutationKey({rule:'x'}),'x');
    assert.equal(plan.test(await draw(1,1,1)),true);
    assert.equal(m.rooms.length,2);
    m.boundary();
    assert.equal(m.propose(wait,session()),undefined);
  }
});
test('an untried return via a counterpart is a hypothesis requiring the role and reversibility',async()=>{
  const draw=chamber(2);
  const a=await draw(1,3,0),b=await draw(1,2,1);
  for(const omit of ['similarity','reverse']){
    const m=atlas({...options,[omit]:false});
    feedback(m,a,b,1);
    const plan=m.propose(b,session());
    assert(!plan?.induction.intent.inference.complete);
  }
  assert.equal(inferLattice(a,b,2),undefined);
  const multiple=chamber(2,undefined,true);
  assert.equal(inferLattice(await multiple(1,3,0),await multiple(1,2,1),1),undefined);
});

import { PassageLaws,compatibleApproaches } from '../../src/gsa/passage-laws.mjs';

test('competing directional models widen from one direction to an axis, or reject contradictory cases',()=>{
  const run=session();
  assert.equal(compatibleApproaches(run,3)?.model,'converse');
  const see=(...xs)=>compatibleApproaches(run,3,new Set(xs));
  assert.deepEqual(see('3/cross').candidates,['oriented','axial','free']);
  assert.equal(see('3/cross','4/cross','1/block').model,'axial');
  assert.equal(see('3/cross','1/cross').model,'free');
  assert.equal(see('3/cross','3/block'),undefined);
  assert.deepEqual(run.receipt().calls,Array(4).fill('K01'));
});

test('induced approach on the first crossing, change of context without movement and revision',async()=>{
  const draw=chamber(2);
  const a=await draw(1,3,0),b=await draw(1,2,1),c=await draw(1,2,0);
  const m=atlas({...options,incremental:true,directional:true,stationary:true});
  feedback(m,a,b,1);
  const run=session();
  const path=m.propose(b,run).induction.intent.inference;
  assert.deepEqual(run.receipt().calls,['D02','C05','C05','K01']);
  assert.deepEqual(path.route.map(x=>x.d),[1,4,4,2,2]);
  assert.equal(path.route.at(-2).rule,'converse');
  assert.equal(path.constraints.find(t=>t.model==='oriented').examples[0],'1/cross');
  assert.equal(m.laws.successor(1,path.position,0,2)?.reverse,true);
  assert.equal(m.laws.successor(1,path.position,0,3),undefined);
  const back=feedback(m,b,c,2);
  assert.equal(back.reverse,true);
  assert.equal(back.from,1);
  assert.equal(back.to,0);
  assert.equal(back.position,path.position);
  m.laws.update(session());
  const repeated=m.laws.successor(1,path.position,0,2);
  assert.deepEqual(repeated,{zone:0,rule:'witness',at:path.position,reverse:true});
  const again=session();
  m.laws.update(again);
  assert.deepEqual(again.receipt().calls,[]);
  m.boundary();
  assert.equal(m.laws.entries.size,0);
});

test('incremental projections preserve competing outcomes and do not supersede direct evidence',()=>{
  const rooms=['a','b','c'].map(t=>({cells:new Map([[0,t],[1,t],[2,t]])}));
  const m=new PassageLaws(rooms,{...options,stationary:true,directional:true});
  m.record(0,0,3,1,false,'after/0');
  m.update(session());
  assert.deepEqual(m.crossing(0,2,3,false),{zone:1,rule:'role'});
  m.record(0,1,3,2,false,'after/1');
  m.update(session());
  assert.deepEqual(m.crossing(0,2,3,false),{zone:0,rule:'unknown'});
  assert.deepEqual(m.crossing(0,0,3,false),{zone:1,rule:'witness'});
  assert.deepEqual(m.crossing(0,1,3,false),{zone:2,rule:'witness'});
});

import { Crossings,projectApproach } from '../../src/gsa/crossing-analogy.mjs';
test('only the activation condition can transfer across contexts',()=>{
  const rooms=[0,1,2].map(z=>({cells:new Map([[3,'bright'],[4,'dark']])}));
  const laws=new PassageLaws(rooms,{...options,directional:true,across:true});
  laws.record(0,3,1,1,false,'first');
  laws.update(session());
  assert.equal(laws.crossing(2,3,3,false),undefined);
  assert.deepEqual(laws.crossing(2,3,1,false),{zone:2,rule:'unknown'});
  assert.deepEqual(laws.constraints().find(x=>x.role==='2/bright').origins,['0/bright']);
  laws.evidence(2,3,1,false);
  laws.update(session());
  assert.deepEqual(laws.crossing(2,3,3,false),{zone:2,rule:'unknown'});
  assert.equal(projectApproach('2/b',new Map([['1/b',new Set([1])],['0/b',new Set([3])]]),new Map()),undefined);
  laws.record(0,3,2,1,false,'other');
  laws.update(session());
  assert.equal(laws.constraints().find(x=>x.role==='0/bright').model,'axial');
});
test('a relative discovery earns support and an immediate return revises its preference',()=>{
  const rooms=[0,1,2,3].map(z=>({cells:new Map([[z,'in'],[z+1,'out'],[z+2,'out']])}));
  const log=new Crossings(rooms);
  log.observe(0,1,1,'a');
  assert.equal(log.anticipate(1,2),undefined);
  log.observe(1,2,2,'b');
  assert.equal(log.anticipate(2,4),undefined);
  assert.equal(log.anticipate(2,3).weight,0.5);
  log.observe(2,2,1,'c');
  assert.equal(log.anticipate(2,3).weight,-0.5);
  assert.deepEqual(log.anticipate(2,3).evidence,[['a','b','c']]);
});
test('a second ingress can expose a different part of an already discovered view',()=>{
  const rooms=[
    new Map([[1,'out']]),new Map([[1,'in'],[2,'out'],[3,'out']]),
    new Map([[2,'in'],[3,'in'],[5,'out']]),new Map([[5,'in'],[7,'out']]),
  ].map(cells=>({cells}));
  const q=new Crossings(rooms);
  q.observe(0,1,1,'a');
  q.observe(1,2,2,'b');
  q.observe(2,2,1,'c');
  q.observe(1,3,2,'d');
  q.observe(2,5,3,'e');
  const match=q.anticipate(3,7);
  assert.deepEqual(match.evidence,[['a','d','e'],['d','e',null]]);
  assert.equal(match.supported,2);
  assert.equal(match.context.delta,2);
  assert.equal(match.weight,2/3);
});
test('transport retains an observed offset across instances and inverts it for untried returns',()=>{
  const rooms=[{cells:new Map([[12,'entry'],[18,'entry'],[23,'entry']])},
    {cells:new Map([[11,'leave'],[17,'leave'],[19,'other']])}];
  const laws=new PassageLaws(rooms,{...options,directional:true,stationary:true,translations:true});
  laws.record(0,12,4,1,false,'first',11);
  const run=session();
  laws.update(run);
  assert.equal(laws.successor(0,22,23,4),undefined);
  assert.deepEqual(laws.successor(0,11,12,4),{zone:1,rule:'witness',offset:-1,at:11,departure:12});
  assert.deepEqual(laws.successor(0,17,18,4),{zone:1,rule:'role',offset:-1,at:17,departure:18});
  assert.deepEqual(laws.successor(1,11,10,3),{zone:0,rule:'converse',offset:1,at:12,departure:11,reverse:true});
  assert.deepEqual(laws.successor(1,19,17,3),{zone:0,rule:'converse',offset:1,at:18,departure:17});
  assert.equal(laws.successor(1,19,17,2),undefined);
  assert.deepEqual(laws.successor(1,19,17,2,true),{zone:0,rule:'converse',offset:1,at:18,departure:17});
});
test('a blocked approach remains ineligible even during a broader second search',()=>{
  const m=new PassageLaws([{cells:new Map([[1,'alpha']])},{cells:new Map([[1,'beta']])}],
    {...options,directional:true,stationary:true,relax:true});
  m.record(0,1,4,1,false,'start');
  m.evidence(0,1,2,false);
  m.update(session());
  assert.equal(m.successor(0,3,1,2,true),undefined);
  assert.equal(m.successor(0,2,1,3),undefined);
  assert.deepEqual(m.successor(0,2,1,3,true),{zone:1,rule:'role',at:1});
});
test('a move cancelled by the displacement of its endpoint is not a failed move or a reversal',async()=>{
  const draw=chamber(2,undefined,false,1);
  const m=atlas({...options,incremental:true,directional:true,stationary:true,translations:true});
  const start=await draw(0,3,0),before=await draw(1,3,0),after=await draw(1,3,1);
  feedback(m,start,before,4);
  const beforeAt=m.current.position;
  const q=feedback(m,before,after,1);
  assert.equal(q.position,beforeAt);
  assert.equal(q.departure,beforeAt-m.model.pitch*m.model.width);
  assert.equal(q.offset,m.model.pitch*m.model.width);
  assert(q.marked&&!q.stationary&&!q.reverse);
  assert.equal(m.current.zone,1);
  m.laws.update(session());
  assert.equal(m.laws.successor(1,beforeAt,beforeAt+q.offset,2)?.at,q.departure);
});
