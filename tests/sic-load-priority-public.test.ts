import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { splitNativeState,hydrateNativeState } from '../src/logos-engine/v6-native-state-graph.ts';

const fixture=JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-load-priority-public.json.gz',import.meta.url))).toString());
const checkpoint=(id:string)=>structuredClone(fixture.checkpoints.find((item:{id:string})=>item.id===id));
const roundTrip=(value:unknown)=>{
  const graph=splitNativeState(value,'load-priority-public-contract');
  const fragments=new Map(graph.fragments.map(fragment=>[fragment.id,fragment.value]));
  assert.deepEqual(hydrateNativeState(graph.root,id=>fragments.get(id)),value);
};
async function decide(item:ReturnType<typeof checkpoint>){
  const family=createObservedActorComposition(undefined,true);
  family.restore(item.history);
  const proposal=await family.propose(item.public.observation,item.public.packet.frame_rows,[],96-item.through);
  assert.ok(proposal);
  const guard=await family.before(proposal,0,item.public.packet,item.public.observation);
  assert.equal(guard.admitted,true);
  roundTrip(family.state());
  return {family,proposal};
}

test('an optional cargo question preserves the reachable unmeasured pressure test',async()=>{
  const {proposal}=await decide(checkpoint('resource-control'));
  assert.equal(proposal.offer.kind,'test_reachable_pressure_composition');
  assert.equal(proposal.steps[0]!.select,14);
  assert.equal(proposal.offer.steps.at(-1)!.to,'9,10');
  assert.equal(proposal.offer.loadExperiment,undefined);
});

test('an optional cargo question preserves the already justified route to a free destination',async()=>{
  const {proposal}=await decide(checkpoint('resource-destination'));
  assert.equal(proposal.offer.kind,'bring_actor_to_unoccupied_destination');
  assert.equal(proposal.steps[0]!.select,8);
  assert.equal(proposal.offer.steps.at(-1)!.to,'13,11');
  assert.ok(proposal.offer.steps.slice(1).every(step=>step.arrivalGates?.every(gate=>gate.after)));
});

test('an optional cargo question preserves an available public contact experiment',async()=>{
  const {proposal}=await decide(checkpoint('resource-contact'));
  assert.equal(proposal.offer.kind,'test_observed_object_interaction');
  assert.equal(proposal.actions[0]!.action_ref,'ACTION3');
  assert.ok(proposal.offer.steps.some(step=>step.contact!==undefined));
});

test('a measured cargo preparation retains its actor even when that actor already occupies a destination',async()=>{
  const {proposal}=await decide(checkpoint('course-preparation'));
  assert.equal(proposal.offer.kind,'prepare_admissible_load_effect');
  assert.equal(proposal.actions[0]!.action_ref,'ACTION3');
  assert.equal(proposal.steps[0]!.from,'14,13');
  assert.ok(proposal.offer.steps.some(step=>step.loads?.to.includes('11,9')&&!step.loads.from.includes('11,9')));
  assert.ok(proposal.offer.loadExperiment);
});

test('an unacquired cargo effect cannot justify prioritizing the same preparation',async()=>{
  const item=checkpoint('course-preparation');
  item.history.observedLoadEffects=[];
  const {proposal}=await decide(item);
  assert.notEqual(proposal.offer.kind,'prepare_admissible_load_effect');
});

test('contradictory cargo returns retain other facts and cannot justify the prior preparation',async()=>{
  const item=checkpoint('course-preparation');
  const effect=item.history.observedLoadEffects.find((entry:{motion:string})=>entry.motion==='push');
  assert.ok(effect);
  item.history.observedLoadEffects.push({...effect,motion:'no_push',evidence:['public-contrary-cargo-return']});
  const expected=structuredClone(item.history.observedLoadEffects);
  const motors=structuredClone(item.history.directions);
  const {family,proposal}=await decide(item);
  assert.notEqual(proposal.offer.kind,'prepare_admissible_load_effect');
  assert.deepEqual(family.state().observedLoadEffects,expected);
  assert.deepEqual(family.state().directions,motors);
});
