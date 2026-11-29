import assert from 'node:assert/strict';
import test from 'node:test';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';

import { createNativeGoalRoom as room, trainNativeGoalWitness as train } from '../scripts/sic-active-native-comparison.mjs';
type Point = readonly [number, number];

test('unconfirmed visual destinations cannot become a qualified goal in a new room', async (t) => {
  const { family, after, gestures } = await train(false);
  assert.equal(after.observation.state, 'NOT_FINISHED');
  assert.equal(family.state().transfer?.goalColor, undefined);
  assert.equal(family.state().transfer?.goalColorEvidence, undefined);
  assert.equal(family.state().goalRefutations?.[0]?.returnRef, after.observation.observation_ref);
  assert.ok(family.state().directions.length >= 4);
  const next = await room({ level: 2, single: true, alternativeMarker: true }).observation();
  const proposal = await family.propose(next.observation, next.packet.frame_rows, [], 24);
  assert.equal(family.state().goalInk, undefined);
  assert.deepEqual(family.state().goals, []);
  assert.notEqual(proposal?.offer.kind, 'bring_actor_to_unoccupied_destination');
  assert.ok(family.state().directions.length >= 4, 'motor evidence survives the new scene');
  t.diagnostic(JSON.stringify({ scenario: 'material-placement-official-negative', gestures,
    verdictRef: after.observation.observation_ref, inheritedUnprovenGoal: false }));
});

for (const variation of [
  { offset: [1, 0] as Point, paletteShift: 0 },
  { offset: [0, 1] as Point, paletteShift: 5 },
]) test('an official placement witness is reused under public marker rebinding ' + JSON.stringify(variation), async (t) => {
  const { family, before, after, gestures } = await train(true);
  assert.equal(after.observation.state, 'WIN');
  const witnessed = structuredClone(family.state());
  assert.deepEqual(witnessed.transfer?.goalColorEvidence,
    { beforeRef: before.observation.observation_ref, returnRef: after.observation.observation_ref, occupant: 'actor' });
  assert.equal(witnessed.transfer?.goalColor, 'pigment-8');
  const game = room({ level: 2, single: true, acceptsActors: true, ...variation });
  const next = await game.observation();
  const proposal = await family.propose(next.observation, next.packet.frame_rows, [], 24);
  assert.deepEqual(family.state().goals, [[6 + variation.offset[0], 3 + variation.offset[1]].join(',')]);
  assert.equal(family.state().goalInk, (8 + variation.paletteShift) % 16);
  assert.equal(proposal?.offer.kind, 'bring_actor_to_unoccupied_destination');
  assert.ok(proposal?.question.hypothesis_refs.includes(after.observation.observation_ref), 'the goal return must be cited');
  let transferredGestures = 0;
  for (const [index, command] of proposal!.actions.entries()) {
    const start = await game.observation();
    assert.equal((await family.before(proposal!, index, start.packet, start.observation)).admitted, true);
    game.perform(command);
    transferredGestures++;
    const returned = await game.observation();
    const checked = await family.after(proposal!, index, start.observation, returned.observation,
      start.packet.frame_rows, returned.packet.frame_rows);
    assert.equal(checked.matched, true);
    await family.record(start.observation, returned.observation, command, start.packet.frame_rows,
      returned.packet.frame_rows, proposal!, index, []);
    if (checked.seal_prefix) break;
  }
  assert.equal((await game.observation()).observation.state, 'WIN');

  const ablated = createObservedActorComposition();
  delete witnessed.transfer!.goalColorEvidence;
  ablated.restore(witnessed);
  await ablated.propose(next.observation, next.packet.frame_rows, [], 24);
  assert.equal(ablated.state().goalInk, undefined);
  assert.deepEqual(ablated.state().goals, []);
  assert.ok(ablated.state().directions.length >= 4);
  t.diagnostic(JSON.stringify({ scenario: 'witnessed-marker-transfer', variation,
    trainingGestures: gestures, transferredGestures, officialAccepted: true,
    verdictRef: after.observation.observation_ref, ablatedGoalBinding: false }));
});
