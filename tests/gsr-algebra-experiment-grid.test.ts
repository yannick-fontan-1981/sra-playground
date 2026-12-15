import assert from 'node:assert/strict';
import test from 'node:test';
import { createHdl3Backend } from '../src/games/hdl3/backend.ts';
import { SinkingStarSession } from '../src/games/sinking-star/core.ts';
import { SS01_LEVELS } from '../src/games/sinking-star/levels.ts';
import { NativeV6Runtime } from '../src/logos-engine/v6-native-runtime.ts';
import type { NativeFamily, NativeRows } from '../src/logos-engine/v6-native-types.ts';
import { V6AgentService } from '../src/runtime/v6-agent-service.ts';
import { toV6PublicObservation } from '../src/runtime/v6-agent-protocol.ts';
import { episodes } from '../src/sic/algebra/episodes.ts';
import { induce } from '../src/sic/algebra/conditions.ts';
import { chooseExperiment, projectConditions, reviewExperiment } from '../src/sic/algebra/experiment.ts';
import { jointAssignments } from '../src/sic/inner-voice-joint-assignments.ts';

const offsets = [[0,-1],[0,1],[-1,0],[1,0]] as const;
const limits = { maxColumns: 2, maxFeatures: 2, nodes: 16, pairs: 28 };

// Fixture adapters only. Measure the public centre of a moving sprite and
// the colour ahead. No level geometry or private position enters induction.
for (const code of ['SS01','HDL3'] as const) test(code + ' L1 separates terrain from axis through a native movement ticket', async () => {
  const star = code === 'SS01' ? new SinkingStarSession(SS01_LEVELS) : undefined;
  const assembly = createHdl3Backend();
  let packet = star ? star.observe() : await assembly.dispatch({ type:'load',code:'HDL3' });
  const size = star ? 3 : 5, floor = star ? 3 : 1;
  function centre(rows: NativeRows) {
    const hits = [];
    for (let y=2+(size>>1); y<62; y+=size) for (let x=2+(size>>1); x<62; x+=size) {
      const arms = offsets.map(([dx,dy])=>rows[y+dy]![x+dx]);
      if (star ? rows[y]![x]===12 && arms.includes(0) && arms.filter(v=>v===12).length===3
        : rows[y]![x]===0 && arms.every(v=>v===12)) hits.push({x,y});
    }
    assert.equal(hits.length,1);
    return hits[0]!;
  }
  function features(rows: NativeRows, action: number) {
    const {x,y} = centre(rows), [dx,dy] = offsets[action-1]!;
    return {vertical:dx===0, floorAhead:rows[y+dy*size]![x+dx*size]===floor};
  }
  const step = async (actionId: number) => {
    packet = star ? star.action(actionId) : await assembly.dispatch({type:'action',actionId});
  };
  const moved = (a: NativeRows,b: NativeRows) => {
    const p = centre(a), q = centre(b);
    return p.x!==q.x || p.y!==q.y;
  };
  // Two observed examples at perpendicular boundaries. The warm-up is
  // controlled. Only the subsequent diagnostic choice is made by SIC.
  if (star) { await step(1); await step(1); }
  const domain = {scope:code+'/1',command:'translate',role:'sprite'};
  const history = [];
  for (const action of star ? [1,3] : [3,1]) {
    const prior = packet.frame, revision = history.length+1;
    const before = features(prior, action);
    await step(action);
    history.push({...domain,revision,source:'sample/'+revision,before,outcome:moved(prior,packet.frame)});
  }
  const fit = () => induce(episodes(history),{...domain,asOf:history.length},limits);
  const trained = fit();
  assert.equal(trained.status,'complete');
  assert.deepEqual(trained.models.map(m=>m.keys),[['floorAhead'],['vertical']]);
  const goal = 'identify movement condition', models = trained.models.map((_,i)=>i);
  // The local objective is to identify the law. Any fixed answer before a
  // measurement covers one world only. No level completion is inferred.
  const fixed = jointAssignments([models],[models],[{id:goal,holds:([guess,world])=>guess===world}],16);
  assert.equal(fixed.status,'supported');
  assert.ok(fixed.possible.every(answer=>answer.counter));
  const reviews: ReturnType<typeof reviewExperiment>[] = [];
  const family: NativeFamily = {
    id:'grid_condition_trial',state:()=>({}),restore:()=>{},
    propose(o,rows,_inputs,remaining) {
      const available = o.available_action_refs.filter(a=>/^ACTION[1-4]$/.test(a));
      const q = {source:o.observation_ref,goal,models,available,remaining,common:{wins:1,cost:0}};
      const offers = available.map(input=>{
        const before = features(rows,Number(input.slice(6)));
        const projection = projectConditions(q,trained.models,input,before,Number);
        assert.equal(projectConditions(q,trained.models,input,{vertical:before.vertical},Number),undefined);
        return {projection,wins:models.length,cost:models.length};
      });
      const experiment = chooseExperiment(q,offers);
      if (!experiment) return null;
      const action = {action_ref:experiment.input,data:{}}, evidence = [q.source];
      const ref = 'condition/'+o.revision;
      return {status:'proposed',kind:'movement_test',actions:[action],experiment,
        steps:[{action,mode:'calibrate',expected_after:null}],
        binding:{observation_ref:q.source,level_epoch:o.level_epoch},
        compositions:[{id:ref,observed:false,open_question:goal,relations:['contributes_to:G_official_completion']}],
        question:{reason:goal,hypothesis_refs:evidence},route_refs:evidence,
        bundle_template:{operation_key:'OP18',composition_ref:ref,objective_ref:'G_official_completion',
          preserve_refs:[],purpose:goal,preconditions:{},evidence,actions:[action],outcome_guard:{path:['value'],contains:ref}}};
    },
    before:(p,_i,packet,o)=>({admitted:p.binding?.observation_ref===o.observation_ref &&
      packet.available_action_refs.includes(p.actions[0]!.action_ref),reason:'bound_control'}),
    after:()=>({matched:null,seal_prefix:true,reason:'read_displacement'}),
    record(before,after,command,rows,returned,p) {
      const outcome = moved(rows,returned);
      reviews.push(reviewExperiment(p.experiment,{source:before.observation_ref,input:command.action_ref,
        subject:goal,after:after.observation_ref,reading:[Number(outcome)]}));
      history.push({...domain,revision:3,source:after.observation_ref,
        before:features(rows,Number(command.action_ref.slice(6))),outcome});
      return {events:[]};
    },
  };
  const service = new V6AgentService(()=>new NativeV6Runtime({families:[family],sourceDigest:'grid-lab',maxPointOccurrences:250}));
  const sessionId = code+'-grid';
  const {ticket} = await service.handle({type:'init',sequence:0,sessionId,
    observation:toV6PublicObservation(packet),budgets:{targetLevels:1,levelActionCaps:[1]}});
  assert.ok(ticket);
  assert.equal(ticket.actionRef,star?'ACTION2':'ACTION4');
  await step(Number(ticket.actionRef.slice(6)));
  const reply = await service.handle({type:'advance',sequence:1,sessionId,ticketId:ticket.id,
    observation:toV6PublicObservation(packet,1),executionMs:1});
  assert.equal(reply.snapshot.actions,1);
  assert.equal(reviews.length,1);
  assert.equal(reviews[0]?.source,ticket.observationRef);
  assert.equal(reviews[0]?.unique,'0');
  const updated = fit();
  assert.equal(updated.status,'complete');
  assert.deepEqual(updated.models.map(m=>m.keys),[['floorAhead']]);
});
