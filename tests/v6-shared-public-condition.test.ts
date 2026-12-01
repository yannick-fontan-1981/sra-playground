import assert from 'node:assert/strict';
import test from 'node:test';
import { NativeV6Runtime } from '../src/logos-engine/v6-native-runtime.ts';
import { V6AgentService } from '../src/runtime/v6-agent-service.ts';
import { toV6PublicObservation } from '../src/runtime/v6-agent-protocol.ts';
import type { NativeFamily, NativeCommand } from '../src/logos-engine/v6-native-types.ts';
import type { GameObservation } from '../src/runtime/browser-games.ts';

// No game kernel or autonomous arena episode. Two injected owners exercise
// actual native selection and per-prefix authorization with public packets.
const command=(action_ref:string):NativeCommand=>({action_ref,data:{}});
function board(pixel:number):GameObservation {
  const frame=Array.from({length:64},()=>Array<number>(64).fill(0));frame[1]![1]=pixel;
  return {gameCode:'PUBLIC-CONDITION-CONTRACT',frame,frames:[frame],state:'NOT_FINISHED',availableActionIds:[1,2],
    canUndo:false,canSelectLevel:false,level:1,levelCount:1,levelsCompleted:0,defaultFps:10};
}
function runtimeRig(first:string,unbound=false) {
  const consultations:any[]=[];
  const owner:NativeFamily={id:'public_condition_owner',propose:()=>null,
    before:()=>({admitted:false,reason:'observer_only'}),after:()=>({matched:null,seal_prefix:true,reason:'observer_only'}),
    record:()=>({events:[]}),state:()=>({}),restore:()=>{},
    publicCommandCondition(cmd,o,rows) {
      consultations.push({command:cmd,observation:o.observation_ref,pixel:rows[1]![1]});
      if(cmd.action_ref!=='ACTION2'||rows[1]![1]!==1)return null;
      return {admitted:false,reason:'public_condition_still_required',observation_ref:unbound?'earlier_observation':o.observation_ref,
        command:cmd,evidence_refs:[o.observation_ref],condition:{status:'measured',consumer:'current_public_marker'}};
    }};
  let acquired=0;
  const selected:NativeFamily={id:'public_other_plan',
    propose() {const actions=acquired?[command('ACTION2')]:[command(first),command('ACTION2')];
      return {status:'proposed',kind:'public_other_plan',actions,steps:actions.map(()=>({})),
        sicLocalDecision:{strategy:'compare_public_input'}};},
    before:()=>({admitted:true,reason:'own_plan_bound'}),
    after:()=>({matched:true,seal_prefix:false,reason:'public_return_confirmed'}),
    record:()=>{acquired++;return {events:[]};},state:()=>({acquired}),restore:s=>{acquired=Number(s.acquired);}};
  const backend=new NativeV6Runtime({families:[selected,owner],sourceDigest:'shared-condition-contract',maxPointOccurrences:8,now:()=>0});
  const service=new V6AgentService(()=>backend),sessionId='shared-condition-test';
  const init=(pixel:number)=>service.handle({type:'init',sessionId,sequence:0,
    budgets:{targetLevels:1,levelActionCaps:[3],maxActions:3},observation:toV6PublicObservation(board(pixel),0)});
  return {backend,service,sessionId,init,consultations};
}

test('a current condition owned by another family refuses a conflicting first ticket',async()=>{
  const rig=runtimeRig('ACTION2'),result=await rig.init(1);
  assert.equal(result.ticket,null);
  assert.equal(result.command,null);
  assert.ok(rig.consultations.some(item=>item.command.action_ref==='ACTION2'&&item.pixel===1));
  assert.equal(result.snapshot.actions,0);
});

test('a changed current condition is checked again before a later primitive of the same prefix',async()=>{
  const rig=runtimeRig('ACTION1'),first=await rig.init(0);
  assert.equal(first.ticket?.actionRef,'ACTION1');
  const next=await rig.service.handle({type:'advance',sessionId:rig.sessionId,sequence:1,ticketId:first.ticket!.id,
    executionMs:0,observation:toV6PublicObservation(board(1),1)});
  assert.equal(next.ticket,null,'The second action cannot reuse an earlier absence of conflict');
  assert.equal(next.snapshot.actions,1);
  assert.ok(rig.consultations.some(item=>item.command.action_ref==='ACTION2'&&item.pixel===1));
});

test('a stale condition witness cannot authorize or silently override a fresh command',async()=>{
  const rig=runtimeRig('ACTION2',true),result=await rig.init(1);
  assert.equal(result.ticket,null);
  assert.equal(result.snapshot.actions,0);
});

test('when no consumer condition applies, an unchanged public command remains admissible',async()=>{
  const rig=runtimeRig('ACTION2'),result=await rig.init(0);
  assert.equal(result.ticket?.actionRef,'ACTION2');
});
