import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';
import {anticipate,extendPast,distinguish,answerCondition} from '../../src/gsa/factors/effect-refinement.mjs';
import {subset,before,local} from '../../scripts/unified/condition-admissions.mjs';
const view=(a,b,c)=>({space:{a},time:{b,c}});
const record=(ref,a,b,c,yes)=>({ref,view:view(a,b,c),facts:{arrival:yes}});

test('A condition combining motion history and contact predicts a held out variation',()=>{
  const rows=[record(0,true,true,true,true),record(1,true,true,false,true),
    record(2,true,false,true,false),record(3,false,true,false,false),record(4,false,false,true,false)];
  const r=distinguish(rows,'arrival');
  assert.equal(r.width,2);
  assert.equal(answerCondition(r,view(true,true)),true);
  assert.equal(answerCondition(r,view(false,true)),false);
  assert.equal(answerCondition(r,view(true,undefined)),undefined);
  assert.equal(answerCondition(r,view(false,undefined)),false);
  for(const options of [{width:1},{fields:['time']},{fields:['space']}])
    assert.equal(distinguish(rows,'arrival',options).status,'unexplained');
  const inverted=rows.map(t=>({...t,facts:{arrival:!t.facts.arrival}}));
  assert.equal(answerCondition(distinguish(inverted,'arrival'),view(true,true)),false);
  assert.equal(distinguish(rows,'arrival',{limit:1}).status,'limited');
  assert.throws(()=>distinguish(rows,'arrival',{limit:257}));
  assert.throws(()=>distinguish(rows,'arrival',{width:4}));
});

test('Do not infer from a duplicate, a tie, a missing reading, or an incomplete search',()=>{
  const rows=[record(0,true,true,true,true),record(1,true,true,false,true),
    record(2,false,false,true,false),record(3,false,false,false,false)];
  const model=distinguish(rows,'arrival');
  assert.equal(answerCondition(model,view(true,false)),undefined);
  assert.equal(answerCondition(model,view(true,true)),true);
  assert.equal(distinguish([...rows,record(4,true,true,false,false)],'arrival').status,'unexplained');
  assert.equal(distinguish([...rows.slice(0,3),rows[2]],'arrival').status,'sparse');
  assert.equal(distinguish(rows,'remote').status,'uniform');
  const ledger=new Map([['translation',rows]]),original=structuredClone(rows);
  const v=before(ledger,'translation','arrival',view(true,false));
  assert.equal(v.time.value,false);assert.equal(v.space.value,true);
  assert.equal(v.combined.value,undefined);
  assert.deepEqual(rows,original);
});

test('Context binds by relations, retains a stationary candidate once, then releases it',()=>{
  const step={d:4},empty=anticipate({},step,[]);
  function state(x,a=1,b=2){
    return scan(Array.from({length:11},(_,j)=>Array.from({length:11},(_,i)=>j===4&&i===x?a:b)));
  }
  const s=state(3),n=state(4),event=transition(s,step,n,0).public;
  const h=extendPast([],step,n,event);
  const v=anticipate(n,step,h);
  assert.equal(v.space.moving,true);
  assert.equal(v.space['every.vacated'],true);
  const w=state(4,7,5);
  assert.deepEqual(v,anticipate(w,step,extendPast([],step,w,transition(state(3,7,5),step,w,0).public)));
  const still=transition(n,step,n,1).public;
  const held=extendPast(h,step,n,still);
  assert.equal(anticipate(n,step,held).space['every.stationary'],true);
  assert.equal(extendPast(held,step,n,still).at(-1).motion.length,0);
  assert.equal(extendPast(h,step,w,still).at(-1).motion.length,0);
  assert.deepEqual(anticipate(n,step,extendPast(h,step,undefined)),empty);
  assert(!Object.hasOwn(empty.time,'after.shifted'));
});

test('The two public development groups are fixed and disjoint',()=>{
  const a=subset('development'),b=subset('confirmation');
  assert.equal(a.length,40);assert.equal(b.length,20);
  assert.equal(new Set(a.concat(b)).size,60);
  assert.throws(()=>subset('other'));
});

test('The local representation must project back to the real public click',()=>{
  const f={command:{action_ref:'ACTION6',data:{x:2,y:0}},right:[-1,0],out:[0,-1]};
  const e={view:[[1,2,3],[4,5,6]],action:6,point:{x:0,y:1}};
  const x=local(e,f);
  assert.deepEqual(x.rows,[[6,5,4],[3,2,1]]);
  assert.deepEqual(x.c,{d:6,p:[2,0]});
  assert.deepEqual(x.read([[0,1,2],[3,4,5]]),[[5,4,3],[2,1,0]]);
  assert.throws(()=>local({...e,point:{x:1,y:1}},f));
});
