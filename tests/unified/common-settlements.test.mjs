import {test} from 'node:test';
import assert from 'node:assert/strict';
import {detached} from '../../scripts/unified/detached-model.mjs';
import {summarizeDeposits,isolate} from '../../src/gsa/knowledge/common/deposits.mjs';

const {createCommon,receipt}=await detached('acquisition');
const sites=[12,28,44,60];
const menu=[6];
function paint(holds,available,open=holds.map((_,i)=>i)){
  const f=Array.from({length:48},()=>Array(72).fill(0));
  for(const i of open){
    const x=sites[i];
    for(let j=-4;j<=4;j++)for(let k=-1;k<=1;k++)f[12+k][x+j]=i+1;
    for(let j=-1;j<=1;j++)f[16][x+j]=holds[i]?8:7;
  }
  for(let i=0;i<available;i++)for(let j=0;j<3;j++)f[41][12+i*7+j]=8;
  return f;
}
const sense=(actor,frame,remaining,menu=[6])=>actor.consider({frame,remaining,menu});
function attempt(holds,purse,settings={}){
  const actor=createCommon(settings),open=holds.map((_,i)=>i),events=[];
  while(open.length&&purse){
    const v={frame:paint(holds,purse,open),remaining:open.length,menu};
    const action=actor.consider(v);
    assert.deepEqual(action,actor.consider(v));
    assert.equal(action.command.d,6);
    const sent=actor.commit({command:action.command});
    const i=sites.indexOf(action.command.p[0]);
    assert(open.includes(i));
    open.splice(open.indexOf(i),1);
    purse-=Number(!holds[i]);
    const got=actor.receive(open.length?{credit:false,frame:paint(holds,purse,open),menu}:{credit:true});
    events.push({action,sent,got});
  }
  return {evidence:actor.experience(),events,credit:!open.length};
}
test('cold cycle emits all training gestures, terms alter a new first choice without a supplied skill',()=>{
  for(const path of Object.keys(receipt))
    assert(!/inventory-reader|protect-schedule|possibility-family|inherited|common-coverage|supplied/.test(path));
  const a=attempt([false,true,true],3),b=attempt([true,false,true,false],4);
  assert(a.credit&&b.credit);
  assert.equal(a.evidence.measurements.length,2);
  assert.equal(b.evidence.measurements.length,3);
  assert.equal(a.events.at(-1).got.reads[0].status,'unmeasured');
  const inherited=summarizeDeposits([a.evidence,b.evidence]);
  const packet=isolate(inherited);
  assert.deepEqual(packet.profiles[0].tests,[[['echo',true]]]);
  const world=[false,true,true,true];
  const active=attempt(world,1,{packet});
  const withdrawal=attempt(world,1,{packet,acquired:{readOnly:true}});
  const cold=attempt(world,1);
  assert.equal(active.credit,true);
  assert.equal(cold.credit,false);
  assert.equal(withdrawal.credit,false);
  assert.deepEqual(cold.events[0].action.command,withdrawal.events[0].action.command);
  assert.notDeepEqual(active.events[0].action.command,cold.events[0].action.command);
  assert.deepEqual(active.events[0].action.proof.cost,withdrawal.events[0].action.proof.cost);
  for(const settings of [{direct:true},{acquired:{reverse:true}},{invert:true,repeat:true,reverseSensors:true,reverseOptions:true}]){
    const other=attempt(world,1,{...settings,packet});
    assert.deepEqual(other.events.map(t=>t.action.command),active.events.map(t=>t.action.command));
  }
});
test('a third-party command gets a separate actual forecast, an intermediate hold carries no settlement',()=>{
  const actor=createCommon();
  const holds=[false,true,true];
  const pending=paint(holds,0);
  const chosen=sense(actor,paint(holds,1),6);
  const actual={d:6,p:[sites[1],12]};
  assert.notDeepEqual(actual,chosen.command);
  const commit=actor.commit({command:actual});
  assert(!commit.aligned&&commit.forecasts.some(t=>t.i===1));
  const observed=actor.receive({credit:false,frame:pending,menu:[3]});
  assert.equal(observed.reads[0].revision,'outstanding-intermediate');
  assert.deepEqual(actor.experience().measurements,[]);
  const q=sense(actor,pending,5,[3]);
  assert.deepEqual(q.command,{d:3});
  actor.commit({command:q.command});
  const after=actor.receive({credit:false,frame:paint(holds,1,[0,2]),menu});
  assert.equal(after.reads[0].signal,true);
  const e=actor.experience().measurements;
  assert.equal(e.length,1);
  assert.equal(e[0].duration,2);
  assert.equal(e[0].facts.echo,true);
  assert.deepEqual(e[0].before,[3,1]);
  assert.deepEqual(e[0].after,[2,1]);
  assert.throws(()=>actor.receive({credit:true}));
});
test('undo restores the verified positions without refunding action or investigation, and avoids the lost route',()=>{
  const actor=createCommon();
  const holds=[false,true,true],start=paint(holds,1),spent=paint(holds,0,[1,2]);
  const p=sense(actor,start,5);
  actor.commit({command:p.command});
  const first=actor.receive({credit:false,frame:spent,menu:[6,7]});
  const undo=sense(actor,spent,4,[6,7]);
  assert.deepEqual(undo.command,{d:7});
  actor.commit({command:undo.command});
  const restored=actor.receive({credit:false,frame:start,menu});
  assert.equal(restored.reads[0].revision,'physical-restoration-only');
  const next=sense(actor,start,3);
  assert.notDeepEqual(next.command,p.command);
  assert.equal(next.proof.remaining,3);
  assert.equal(next.proof.cost.left.probes,first.cost.left.probes);
  assert(next.proof.cost.left.walks<first.cost.left.walks);
  assert.equal(actor.experience().measurements.length,1);
  actor.boundary('reset');
  const fresh=sense(actor,start,2);
  assert.equal(fresh,undefined);
  assert(actor.trace().proof.cost.left.walks<=next.proof.cost.left.walks);
  actor.boundary();
  assert.deepEqual(actor.experience().measurements,[]);
});
test('no effect cannot be archived as a payment, a stale identity cannot be accepted as undo',()=>{
  const actor=createCommon();
  const holds=[false,true,true],start=paint(holds,1);
  const p=sense(actor,start,7);
  actor.commit({command:p.command});
  const no=actor.receive({credit:false,frame:start,menu});
  assert.equal(no.reads[0].revision,'ineffective-here');
  assert.deepEqual(actor.experience().measurements,[]);
  assert.notDeepEqual(sense(actor,start,6).command,p.command);
  actor.boundary();
  actor.commit({command:sense(actor,start,6).command});
  const spent=paint(holds,0,[1,2]);
  actor.receive({credit:false,frame:spent,menu:[6,7]});
  actor.commit({command:sense(actor,spent,5,[6,7]).command});
  const invalid=actor.receive({credit:false,frame:paint(holds,1,[0,2]),menu});
  assert.equal(invalid.reads[0].stop,'unverified-undo');
});
