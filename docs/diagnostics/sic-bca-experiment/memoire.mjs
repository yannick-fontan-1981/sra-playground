// Counterfactual on public observations only. Never submit a fabricated
// observation to the game, never interpret these tickets as game credit.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {createPrismesBackend} from '../../../src/runtime/prismes-backend.ts';
import {V6AgentService} from '../../../src/runtime/v6-agent-service.ts';
import {V6_REFERENCE_COMMIT, toV6PublicObservation} from '../../../src/runtime/v6-agent-protocol.ts';
import {createNativeV6Runtime} from '../../../src/logos-engine/v6-native-runtime.ts';
import {defaultRecoveryPack} from '../../../src/sic/active-recovery.ts';
import {locateDisplays, reading} from '../../../src/sic/linked-displays.ts';

const base=new URL('../../../reference/v6/'+V6_REFERENCE_COMMIT+'/source/agents/yf_arc3_v6/',import.meta.url);
const read=async path=>JSON.parse(await readFile(new URL(path,base),'utf8'));
const [common,strategy]=await Promise.all([
  read('laya_proto/common_frontier_policy.drm.json'), read('morphology_policy/strategy.drm'),
]);
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const game=createPrismesBackend();
const observations=[toV6PublicObservation(await game.dispatch({type:'load',code:'PRSM'}),0)];
const layout=locateDisplays(observations[0].frame);
assert.ok(layout);

// Collect a real opening from the live tickets, with no path supplied.
const recovery={...defaultRecoveryPack,solver:'sic'};
const budgets={targetLevels:6,levelActionCaps:Array(6).fill(600)};
async function pair(altered,mask) {
  const service=new V6AgentService(config=>createNativeV6Runtime({common,strategy},
    {recovery:config,coherenceEvidence:mask}));
  const sessionId='paired-observations';
  const packets=[],actions=[];
  let result;
  for(let i=0;i<3;i++) {
    if(!observations[i]) {
      assert.ok(!altered && mask==='all');
      observations.push(toV6PublicObservation(await game.dispatch({type:'action',actionId:6,data:result.ticket.data}),i));
    }
    const packet=structuredClone(observations[i]);
    if(altered && i===1) {
      const {display:{x,y},radius:r}=layout;
      for(let j=y-r;j<=y+r;j++) for(let k=x-r;k<=x+r;k++)
        packet.frame[j][k]=observations[2].frame[j][k];
    }
    // The same stable-only channel in both arms avoids leaving an
    // unmodified copy of the measurement in the animation.
    packet.frames=[packet.frame];
    packets.push(packet);
    result=await service.handle(i===0 ?
      {type:'init',sessionId,sequence:i,observation:packet,budgets,recovery}:
      {type:'advance',sessionId,sequence:i,ticketId:result.ticket.id,executionMs:1,observation:packet});
    if(result.kind==='boundary') result=await service.handle({type:'resume',sessionId,sequence:i});
    const ticket=result.ticket;
    assert.ok(ticket,JSON.stringify({i,mask,altered,kind:result.kind,reason:result.reason,trace:result.snapshot?.trace?.slice(-3)}));
    assert.equal(ticket.actionRef,'ACTION6');
    const plan=result.snapshot.trace.findLast(t=>t.kind==='sic_native_plan');
    assert.equal(plan.observationRef,ticket.observationRef);
    actions.push([ticket.data.x,ticket.data.y]);
  }
  const plan=result.snapshot.trace.findLast(t=>t.kind==='sic_native_plan');
  const q=plan.coherenceForecast;
  const values=packets.slice(1).map(p=>reading(p.frame,layout));
  if(mask==='all') {
    assert.equal(q.kind,'reply');
    assert.deepEqual(q.known.map(f=>f.value),values);
    assert.equal(q.known[0].source,q.source);
    assert.equal(q.control,actions[2].join(','));
    assert.ok(plan.need.evidence.includes(q.known[0].returned));
  } else assert.notEqual(plan.family,'sic_measure_and_match');
  return {mask,altered,packets:packets.map(hash),actions,first:hash(values[0]),second:hash(values[1]),
    family:plan.family,request:q?.source??null,alternatives:q?.alternatives??[]};
}
const runs=[];
for(const mask of ['all','without-value']) {
  const a=await pair(false,mask), b=await pair(true,mask);
  runs.push(a,b);
  assert.equal(a.packets[0],b.packets[0]);
  assert.notEqual(a.packets[1],b.packets[1]);
  assert.equal(a.packets[2],b.packets[2]);
  assert.deepEqual(a.actions.slice(0,2),b.actions.slice(0,2));
  assert.notEqual(a.first,b.first);
  assert.equal(a.second,b.second);
  assert.equal(a.request,b.request);
  assert.equal(b.first,b.second);
  if(mask==='all') assert.notDeepEqual(a.actions[2],b.actions[2]);
  else assert.deepEqual(a.actions[2],b.actions[2]);
}
assert.deepEqual(runs[0].packets,runs[2].packets);
assert.deepEqual(runs[1].packets,runs[3].packets);
console.log(JSON.stringify(runs,null,2));
