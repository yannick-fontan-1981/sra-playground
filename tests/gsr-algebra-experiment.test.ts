import assert from 'node:assert/strict';
import test from 'node:test';
import { NativeV6Runtime } from '../src/logos-engine/v6-native-runtime.ts';
import { V6AgentService } from '../src/runtime/v6-agent-service.ts';
import { toV6PublicObservation, type V6Ticket } from '../src/runtime/v6-agent-protocol.ts';
import { createSignalBackend } from '../src/games/signal/backend.ts';
import { campaign } from '../src/games/signal/round.ts';
import { createConditionalExperiment, type ExperimentPilot } from '../src/sic/conditional-experiment.ts';
import { chooseExperiment, reviewExperiment, type Experiment } from '../src/sic/algebra/experiment.ts';
import { predictExperiment } from '../src/sic/inner-voice-experiment-comparison.ts';
import type { TransitionPilot } from '../src/sic/algebra/transitions.ts';

test('require a reachable, affordable, complete split and a gain over the common policy', () => {
  const q = { source: 's', goal: 'g', available: ['a'], models: [0,1], remaining: 2,
    common: { wins: 1, cost: 4 } };
  const offer = (rows: number[][], domain = q) => ({
    projection: predictExperiment({ ...domain, horizon: 1 }, { action: 'a', effects: rows, readings: rows }),
    wins: domain.models.length, cost: 4,
  });
  const candidate = offer([[0],[1]]);
  const plan = chooseExperiment(q, [candidate])!;
  assert.ok(plan);
  assert.equal(plan.value.rescued, 1);
  for (const change of [{remaining:1}, {source:'stale'}, {goal:'other'}, {available:[]},
    {models:[1,0]}, {common:{wins:2,cost:4}}])
    assert.equal(chooseExperiment({...q,...change},[candidate]), undefined);
  assert.equal(chooseExperiment(q,[offer([[1],[1]])]), undefined);
  const three = {...q, models:[0,1,2]};
  assert.equal(chooseExperiment(three,[offer([[0],[1],[1]],three)]), undefined);
  const feedback = { source:'s', subject:'g', input:'a', after:'t', reading:[0] };
  assert.equal(reviewExperiment(plan, feedback)?.unique, '0');
  for (const change of [{input:'b'}, {source:'z'}, {after:'s'}, {subject:'other'}])
    assert.equal(reviewExperiment(plan,{...feedback,...change}), undefined);
  for (const reading of [null,[],[NaN],[2]])
    assert.ok(reviewExperiment(plan,{...feedback,reading})?.answers.every(a =>
      a.status === (reading?.[0] === 2 ? 'refuted' : 'unknown')));
});

async function run(code: 'RLAI' | 'RSRV', level: number, side: 0 | 1,
  mode?: ExperimentPilot['mode'], unreadable = false, transitions?: TransitionPilot) {
  const room = createSignalBackend(code, level ? {level, seed:campaign[level-1]!, side} : undefined);
  const plans: Experiment[] = [], reviews: ReturnType<typeof reviewExperiment>[] = [];
  const family = createConditionalExperiment(mode && {mode,
    observe: (_, plan) => { if (plan) plans.push(plan); },
    review: result => { reviews.push(result); },
  },transitions);
  const sessionId = code + level;
  const service = new V6AgentService(() => new NativeV6Runtime({
    families:[family], sourceDigest:'conditional-lab', maxPointOccurrences:250, now:()=>0,
  }));
  let packet = await room.dispatch({type:'load',code});
  const initial = toV6PublicObservation(packet);
  const targetLevels = level ? 1 : campaign.length;
  let reply = await service.handle({type:'init',sessionId,sequence:0,
    observation:initial, budgets:{targetLevels,levelActionCaps:Array(targetLevels).fill(6)}});
  const first = {ticket:reply.ticket, proposal:reply.snapshot.proposal, trace:reply.snapshot.trace};
  const tickets: V6Ticket[] = [];
  while (reply.ticket && (!level || mode === 'activate')) {
    const ticket = reply.ticket;
    tickets.push(ticket);
    assert.equal(ticket.actionRef,'ACTION6');
    assert.ok(tickets.length <= 6*targetLevels);
    packet = await room.dispatch({type:'action',actionId:6,data:ticket.data});
    const sequence = tickets.length;
    reply = await service.handle({type:'advance',sessionId,sequence,ticketId:ticket.id,executionMs:1,
      observation:toV6PublicObservation(unreadable ? {...packet,frame:initial.frame,frames:[initial.frame]} : packet,sequence)});
    if (unreadable) break;
    if (reply.kind === 'boundary' && packet.state === 'NOT_FINISHED')
      reply = await service.handle({type:'resume',sessionId,sequence});
  }
  return {initial, first, tickets, plans, reviews, state:packet.state, memory:family.state(),reply,
    completed:packet.levelsCompleted, reason:reply.snapshot.reason};
}

for (const [code,level] of [['RLAI',2],['RSRV',5]] as const) {
  test(code + ' chronological campaign from L1, at most one probe per question',async()=>{
    const off = await run(code,0,0);
    const observed = await run(code,0,0,'observe');
    const active = await run(code,0,0,'activate');
    const checked: string[] = [];
    const projected = await run(code,0,0,'activate',false,{
      planned(p) { assert.equal(p.status,'complete'); assert.ok(p.steps.length>=2); },
      checked(_p,_i,_after,status) { checked.push(status); },
    });
    const path = (r:typeof active) => r.tickets.map(t=>[t.frameHash,t.data]);
    assert.deepEqual(path(projected),path(active));
    assert.equal(projected.completed,campaign.length);
    assert.deepEqual(checked,Array.from({length:5},(_,i)=>
      code==='RSRV' && i>=3 ? ['confirmed','confirmed','boundary'] : ['confirmed','boundary']).flat());
    assert.deepEqual(observed.tickets,off.tickets);
    for (const result of [off,observed,active]) {
      assert.equal(result.reason,'target_levels_completed');
      assert.equal(result.completed,campaign.length);
      assert.equal(result.state,'WIN');
      assert.equal(result.tickets.length,code==='RLAI'?16:18);
    }
    assert.equal(active.reviews.length,3);
    assert.deepEqual(active.reviews.map(r=>r?.source),active.plans.map(p=>p.source));
    assert.equal(new Set(active.plans.map(p=>p.source)).size,3);
    assert.ok(active.reviews.every(r=>r?.unique!=null));
  });

  test(code + ' native shadow preserves the ticket, one active probe selects a real continuation', async () => {
    const off = await run(code,level,0);
    const shadow = await run(code,level,0,'observe');
    assert.deepEqual(shadow.first, off.first);
    assert.deepEqual(shadow.memory, off.memory);
    assert.equal(shadow.plans.length,1);
    const left = await run(code,level,0,'activate'), right = await run(code,level,1,'activate');
    assert.deepEqual(left.initial,right.initial);
    assert.deepEqual(left.first.ticket,right.first.ticket);
    if (code === 'RSRV') assert.notDeepEqual(left.first.ticket?.data,off.first.ticket?.data);
    for (const [side, result] of [left,right].entries()) {
      const {tickets,plans,reviews} = result;
      assert.deepEqual(plans,shadow.plans);
      assert.equal(reviews.length,1);
      assert.equal(reviews[0]?.unique,String(side));
      assert.equal(reviews[0]?.source,tickets[0]!.observationRef);
      assert.equal(reviews[0]?.after,tickets[1]!.observationRef);
      assert.equal(plans[0]!.input,'ACTION6:'+tickets[0]!.data.x+','+tickets[0]!.data.y);
      assert.equal(result.state,'WIN');
    }
    assert.notDeepEqual(left.tickets.slice(1).map(t=>t.data),right.tickets.slice(1).map(t=>t.data));
  });
}

test('no pilot intervention when a common route suffices, no inference on an unreadable return',async()=>{
  const common = await run('RLAI',1,0,'activate');
  assert.equal(common.plans.length,0);
  assert.equal(common.state,'WIN');
  const broken = await run('RLAI',2,0,'activate',true);
  assert.equal(broken.reviews.length,1);
  assert.equal(broken.reviews[0]?.unique,null);
  assert.equal(broken.memory.memory?.belief,undefined);
});

test('a contrary first reading closes a two-click prefix before ticket two',async()=>{
  const events: string[] = [];
  const result = await run('RLAI',1,0,'activate',true,{
    planned(p) { events.push('planned/'+p.steps.length); },
    checked(_p,i,_after,status) { events.push(i+'/'+status); },
  });
  assert.deepEqual(events,['planned/2','0/contradicted']);
  assert.equal(result.reply.snapshot.actions,1);
  assert.equal(result.reply.kind,'boundary');
  assert.ok(!result.reply.ticket);
});
