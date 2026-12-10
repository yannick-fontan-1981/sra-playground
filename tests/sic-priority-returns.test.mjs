// Replay only the native return readers. These public boards and minimal proposal
// fields are from the retained priority audit, identified in the fixture header.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { geometricComponents } from '../src/logos-engine/v6-native-observer.ts';
import { createSicLinkedGroupRoute } from '../src/sic/linked-group-route.ts';
import { createSicVerifyCompartmentGrowth } from '../src/sic/compartment-growth.ts';
import { createSicObservedSharedRelations } from '../src/sic/observed-shared-relations.ts';

const { cases } = JSON.parse(gunzipSync(readFileSync(
  new URL('./fixtures/sic-priority-returns-046.json.gz', import.meta.url))));
const fingerprint = board => createHash('sha256').update(JSON.stringify(board)).digest('hex').slice(0,16);

async function measure(create, key, unchanged = false) {
  const { before, after, proposal, br, ar, level } = structuredClone(cases[key]);
  assert.ok(br.endsWith(fingerprint(before)) && ar.endsWith(fingerprint(after)));
  // The original proposal shares the gate object with its acquired layout.
  // JSON repeats the gate by value, so restore its identity.
  if (proposal.choice?.gate) {
    const gate = proposal.local.layout.gates.find(g => String(g.point) === String(proposal.choice.gate.point));
    assert.deepEqual(gate, proposal.choice.gate);
    proposal.choice.gate = gate;
  }
  const obs = (observation_ref, rows) => ({ state: 'RUNNING', observation_ref, level_epoch: level,
    levels_completed: level - 1, entities: geometricComponents(rows).map(p => ({ ...p, palette_value: p.color })) });
  const next = unchanged ? before : after;
  const ref = unchanged ? ar.replace(/:frame:.+$/, ':frame:' + fingerprint(before)) : ar;
  const result = await create().record(obs(br, before), obs(ref, next), proposal.actions[0],
    before, next, proposal, 0, []);
  const fact = result.resolutionObservation;
  if (fact) {
    assert.equal(fact.beforeObservationRef, br);
    assert.equal(fact.afterObservationRef, ref);
    assert.deepEqual(JSON.parse(JSON.stringify(fact)), fact);
  }
  return fact;
}

test('refusal is about a missing pattern, not the marker address or an observed move', async () => {
  const x = await measure(createSicLinkedGroupRoute, 'R11L42');
  assert.equal(x.kind, 'refused_pattern');
  assert.deepEqual(x.testedCenter, [32, 55]);
  assert.deepEqual(x.plannedPlacement, [19, 58]);
  assert.deepEqual(x.actual, [46, 44]);
  assert.equal(x.excluded, true);
});

test('the next click selects a new marker, then the later move changes the center', async () => {
  const a = await measure(createSicLinkedGroupRoute, 'R11L43');
  const b = await measure(createSicLinkedGroupRoute, 'R11L44');
  assert.equal(a.kind, 'selected');
  assert.equal(b.kind, 'moved');
  assert.deepEqual(a.from, a.actual);
  assert.deepEqual(a.activeMarker, [46, 52]);
  assert.equal(a.afterObservationRef, b.beforeObservationRef);
  assert.deepEqual(b.from, a.actual);
  assert.deepEqual(b.actual, [24, 43]);
  assert.notEqual((await measure(createSicLinkedGroupRoute, 'R11L44', true))?.kind, 'moved');
});

test('one new room contains two targets, without evidence of immediate contact', async () => {
  const x = await measure(createSicVerifyCompartmentGrowth, 'UPST28');
  assert.deepEqual([x.turnsBefore, x.turnsAfter], [9, 8]);
  assert.deepEqual(x.reachableRooms.filter(id => !x.priorRooms.includes(id)), x.targetRooms);
  assert.equal(x.targetRooms.length, 1);
  assert.equal(x.targetsBefore.length, 2);
  assert.ok(x.targetsBefore.every(p => x.targetRooms.includes(p.room)));
  assert.equal(await measure(createSicVerifyCompartmentGrowth, 'UPST28', true), undefined);
});

test('the measured panel samples move apart without reversing the order of the colors', async () => {
  const x = await measure(createSicObservedSharedRelations, 'CATR111');
  assert.deepEqual(x.samplesBefore.map(p => p.ink), [9, 12]);
  assert.deepEqual(x.samplesAfter.map(p => p.ink), [9, 12]);
  assert.deepEqual(x.samplesAfter.map((p,i) => p.box[0] - x.samplesBefore[i].box[0]), [-3, 3]);
  assert.deepEqual([x.moved, x.seated, x.targets], [2, 5, 7]);
  assert.equal(await measure(createSicObservedSharedRelations, 'CATR111', true), undefined);
});

test('newly visible targets cannot retroactively enter the comparison set', async () => {
  for (const [key, seated, targets] of [['CATR44',1,5], ['CATR45',2,6], ['CATR49',2,4]]) {
    const x = await measure(createSicObservedSharedRelations, key);
    assert.deepEqual(x.positions.map(p => p.targetBefore),
      cases[key].proposal.scene.rooms.map(room => room.destination));
    const prior = x.positions.filter(p => p.targetBefore);
    assert.equal(prior.length, targets);
    assert.equal(prior.filter(p => String(p.to) === String(p.targetBefore)).length, seated);
    assert.deepEqual([x.seated, x.targets], [seated, targets]);
  }
});
