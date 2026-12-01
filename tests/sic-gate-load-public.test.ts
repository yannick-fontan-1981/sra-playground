import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState,hydrateNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
const evidence=JSON.parse(gunzipSync(await readFile(new URL('./fixtures/sic-gate-load-public.json.gz',import.meta.url))).toString());
const capture=evidence.captures[0];
const restored=()=>{const family=createObservedActorComposition(undefined,true);family.restore(capture.priorHistory);return family;};
const native=(value:unknown)=>{const graph=splitNativeState(value,'public-gate-load-contract');
  const fragments=new Map(graph.fragments.map(fragment=>[fragment.id,fragment.value]));
  assert.deepEqual(hydrateNativeState(graph.root,id=>fragments.get(id)),value);};

test('the public release return establishes a local cargo displacement and its own evidence',async()=>{
  assert.equal(capture.operation,77);const family=restored(),p=capture.proposal,i=capture.index;
  assert.equal(family.state().gateLoadTransformations,undefined);
  assert.equal((await family.before(p,i,capture.before.packet,capture.before.observation)).admitted,true);
  assert.equal(family.state().gateLoadTransformations,undefined,'admission is not a physical return');
  await family.record(capture.before.observation,capture.after.observation,p.actions[i],capture.before.packet.frame_rows,
    capture.after.packet.frame_rows,p,i,[]);
  const learned=family.state().gateLoadTransformations;
  assert.equal(learned?.length,1);assert.equal(learned![0]!.kind,'displacement');
  assert.equal(learned![0]!.from,p.steps[i].gateLoadInquiry.gate);
  assert.ok(learned![0]!.to&&learned![0]!.to!==learned![0]!.from);
  assert.deepEqual(learned![0]!.evidence,[capture.before.observation.observation_ref,capture.after.observation.observation_ref]);
  native(learned);native(family.state());
});
test('a changed cargo context or missing gate law cancels a previously prepared release',async()=>{
  const p=structuredClone(capture.proposal),i=capture.index;
  p.steps[i].gateLoadInquiry.loadContext='incompatible-public-body';
  assert.equal((await restored().before(p,i,capture.before.packet,capture.before.observation)).admitted,false);
  const family=restored(),history=structuredClone(family.state());
  delete history.arrivalGateLaws!.laws[capture.proposal.steps[i].gateLoadInquiry.gate];family.restore(history);
  assert.equal((await family.before(capture.proposal,i,capture.before.packet,capture.before.observation)).admitted,false);
  assert.equal(family.state().gateLoadTransformations,undefined);
});
test('an unchanged causal return supplies no transformation and preserves acquired actor effects',async()=>{
  const family=restored(),p=capture.proposal,i=capture.index,prior=structuredClone(family.state().observedLoadEffects);
  const packet={...capture.after.packet,frame_rows:capture.before.packet.frame_rows,frame_hash:capture.before.packet.frame_hash};
  const after=await measureNativeObservation(packet,78,'unchanged-public-gate-load');
  await family.record(capture.before.observation,after,p.actions[i],capture.before.packet.frame_rows,packet.frame_rows,p,i,[]);
  assert.equal(family.state().gateLoadTransformations,undefined);
  assert.deepEqual(family.state().observedLoadEffects,prior);
});
