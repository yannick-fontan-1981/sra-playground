import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { canonical } from '../src/logos-engine/canonical.ts';
import { compose, reviewStep, type Projection, type Transformation } from '../src/sic/algebra/transitions.ts';
import { createHdl2Backend } from '../src/games/hdl2/backend.ts';
import { createHdl3Backend } from '../src/games/hdl3/backend.ts';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { NativeV6Runtime } from '../src/logos-engine/v6-native-runtime.ts';
import { V6AgentService } from '../src/runtime/v6-agent-service.ts';
import { toV6PublicObservation } from '../src/runtime/v6-agent-protocol.ts';

const toggle = (key: string, other: string): Transformation => ({
  input:key,when:{},preserve:[other],evidence:['switch/'+key],
  effects:s=>[typeof s[key]==='boolean'?{[key]:!s[key]}:undefined],
});

test('all two-switch prefixes up to four actions agree with an independent bit mask',()=>{
  const moves = [toggle('a','b'),toggle('b','a')];
  for(let initial=0;initial<4;initial++) for(let script=0;script<16;script++){
    const values = (mask:number)=>({a:!!(mask&1),b:!!(mask&2)});
    const plan = compose('observation',values(initial),
      Array.from({length:4},(_,i)=>moves[(script>>i)&1]!),4);
    assert.equal(plan.status,'complete');
    let mask=initial;
    for (const [i,step] of plan.steps.entries()){
      assert.deepEqual(step.before,values(mask));
      mask ^= 1 << ((script>>i)&1);
      assert.deepEqual(step.after,values(mask));
      assert.ok(Object.isFrozen(step.after));
    }
  }
});

test('only explicit invariants and justified unanimous effects feed the next guard',()=>{
  const first=toggle('a','b'), second={...toggle('b','a'),when:{a:true,b:false}};
  const plan=(change:Partial<Transformation>,limit=2)=>
    compose('start',{a:false,b:false},[{...first,...change},second],limit);
  const complete=plan({});
  assert.deepEqual(complete.steps[1]!.sources,['start','switch/a','switch/b']);
  assert.equal(plan({preserve:[]}).status,'unknown');
  assert.equal(plan({preserve:['a']}).status,'contradicted');
  assert.equal(plan({evidence:[]}).status,'unknown');
  assert.equal(plan({effects:()=>[{a:true},undefined]}).status,'unknown');
  assert.equal(plan({effects:()=>[{a:true},{a:false}]}).status,'ambiguous');
  assert.equal(plan({effects:()=>[{a:false}]}).status,'contradicted');
  assert.equal(plan({effects:()=>[{a:true},{a:true}]}).status,'complete');
  assert.equal(plan({},1).status,'budget');
  assert.equal(plan({effects:()=>{throw Error('over budget');}},0).steps.length,0);
  assert.equal(reviewStep(complete,0,'a','start','next',{a:true},false),'unknown');
  assert.equal(reviewStep(complete,0,'a','start','next',{a:false},false),'contradicted');
  assert.equal(reviewStep(complete,0,'b','start','next',{a:true,b:false},false),'unknown');
  assert.equal(reviewStep(complete,0,'a','other','next',{a:true,b:false},false),'unknown');
  assert.equal(reviewStep(complete,1,'b','start','next',{a:true,b:true},false),'unknown');
  assert.equal(reviewStep(complete,0,'a','start','next',null,true),'boundary');
});

// Reference runs use the original native reader with the pilot omitted.
// Hash every ticket's public frame, action and point, not just the score.
for(const [code,levels,digest] of [
  ['HDL2',[48,89,97,147,202],'a7318ebf182a234e7dd9bae4e6a8f62f484cbdbf5e747a6b3544a1ea365c689c'],
  ['HDL3',[29,78,130],'4c6fd22847bf3f659448e1307fd762b8bcd3c24e8ad854f3d47f252210f490b4'],
] as const) test(code+' projects each grid series before its first ticket',async()=>{
  const game=code==='HDL2'?createHdl2Backend():createHdl3Backend();
  const sessionId=code+'05', targetLevels=levels.length;
  const planned = new Map<string,Projection>(), checked:string[]=[], log:unknown[]=[], credits:number[]=[];
  const conflicts:number[]=[], doors:number[]=[], unresolved:number[]=[];
  let crossings = 0;
  const family=createObservedActorComposition(undefined,true,{
    planned(plan) {
      if(plan.status==='ambiguous') {unresolved.push(log.length+1);return;}
      assert.equal(plan.status,'complete');
      assert.ok(plan.steps.length>0 && plan.steps.length<=16);
      assert.ok(Object.isFrozen(plan));
      for (const [index,step] of plan.steps.entries()) {
        if (index>0) assert.deepEqual(step.before,plan.steps[index-1]!.after);
        for (const [key,value] of Object.entries(step.before)) {
          if(key.startsWith('gate/') && !Object.hasOwn(step.after,key)) {
            assert.equal(value,true);
            crossings++;
          }
        }
      }
      planned.set(plan.source,plan);
    },
    checked(plan,i,after,status) {
      const original=planned.get(plan.source)!;
      assert.deepEqual(plan.steps[i],original.steps[i]);
      assert.notEqual(after,plan.source);
      checked.push(status);
      if(status==='contradicted') conflicts.push(log.length);
      if(status==='confirmed' && Object.keys(plan.steps[i]!.after).some(k=>k.startsWith('gate/')))
        doors.push(log.length);
    },
  });
  const service=new V6AgentService(()=>new NativeV6Runtime({
    families:[family],sourceDigest:'grid05',maxPointOccurrences:250,now:()=>0,
  }));
  let packet=await game.dispatch({type:'load',code}), sequence=0;
  let reply=await service.handle({type:'init',sessionId,sequence,observation:toV6PublicObservation(packet),
    budgets:{targetLevels,levelActionCaps:Array(targetLevels).fill(160)}});
  while (packet.levelsCompleted<targetLevels) {
    if(reply.kind==='boundary') reply=await service.handle({type:'resume',sessionId,sequence});
    const t=reply.ticket;
    assert.ok(t && sequence<levels.at(-1)!);
    const first=planned.get(t.observationRef);
    if(first) assert.equal(first.steps[0]!.input,canonical({action_ref:t.actionRef,data:t.data}));
    log.push([t.actionRef,t.data.x??null,t.data.y??null,t.frameHash]);
    packet=await game.dispatch({type:'action',actionId:Number(t.actionRef.slice(6)),data:t.data});
    if(packet.levelsCompleted>credits.length)credits.push(sequence+1);
    reply=await service.handle({type:'advance',sessionId,sequence:++sequence,ticketId:t.id,
      observation:toV6PublicObservation(packet,sequence),executionMs:1});
  }
  assert.deepEqual(credits,levels);
  assert.equal(createHash('sha256').update(JSON.stringify(log)).digest('hex'),digest);
  assert.equal(checked.filter(s=>s==='confirmed').length,code==='HDL2'?147:94);
  assert.equal(checked.filter(s=>s==='boundary').length,3);
  assert.ok(!checked.includes('unknown'));
  assert.deepEqual(conflicts,code==='HDL2'?[34]:[]);
  assert.equal(unresolved.length,code==='HDL2'?4:0);
  assert.equal(doors.length,code==='HDL2'?76:0);
  if (code==='HDL2') assert.ok(crossings>0);
});
