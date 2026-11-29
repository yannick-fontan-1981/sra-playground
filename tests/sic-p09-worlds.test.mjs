import assert from 'node:assert/strict';
import test from 'node:test';
import { generateCases, causalSignature } from '../experiments/sic-p09-compositions/generator.mjs';
import { createWorld } from '../experiments/sic-p09-compositions/environment.mjs';
import { decodePacket, decodeRows, encodePanel } from '../experiments/sic-p09-compositions/codec.mjs';
import { validateV6PublicObservation } from '../src/runtime/v6-agent-protocol.ts';

function acquire(world) {
  let snapshot = decodePacket(world.step('ACTION5'));
  for (const command of ['ACTION1', 'ACTION2']) {
    if (snapshot.facts.armed) break;
    snapshot = decodePacket(world.step(command));
  }
  assert.equal(snapshot.facts.armed, true);
  return decodePacket(world.step('ACTION5'));
}

test('cycle one is reproducible, balanced and command-placement invariant', () => {
  const first = generateCases({ cycle: 1, seed: 26112809 });
  const replay = generateCases({ cycle: 1, seed: 26112809 });
  assert.deepEqual(replay, first);
  assert.equal(first.length, 60);
  assert.equal(new Set(first.map(item => item.signature)).size, 60);
  const quota = Object.groupBy(first, item => item.family);
  assert.equal(Object.keys(quota).length, 6);
  for (const values of Object.values(quota)) assert.equal(values.length, 10);
  const renamed = structuredClone(first[0]);
  for (const rule of [...renamed.controls, ...renamed.private.rules, ...renamed.private.refusal.revealControls]) {
    rule.label = 'An unrelated printed name'; rule.command = { action_ref: 'renamed', data: { x: 71, y: 11 } };
  }
  renamed.seed = 99999;
  assert.equal(causalSignature(renamed), first[0].signature);
  assert.notEqual(first[0].signature, first[1].signature, 'A longer dependency chain is structurally different.');
});

test('only actual wait and positive return qualify the first-room transfer', () => {
  const spec = generateCases({ cycle: 1, perFamily: 1 })[0];
  const world = createWorld(spec);
  let snapshot = decodePacket(world.read());
  assert.equal(snapshot.calibration.waited, false);
  snapshot = decodePacket(world.step(spec.private.positiveCommand));
  assert.equal(snapshot.level, 1);
  assert.equal(snapshot.calibration.waited, false);
  assert.equal(snapshot.facts.armed, true);
  snapshot = decodePacket(world.step('ACTION5'));
  assert.equal(snapshot.level, 1, 'A positive trial alone does not provide its counter-wait.');
  assert.equal(snapshot.calibration.waited, false, 'The counter-wait must start from the same unarmed state.');
  snapshot = decodePacket(world.step('ACTION5'));
  assert.equal(snapshot.level, 1);
  assert.equal(world.evaluation().commands, 3);
  const ordered = createWorld(spec);
  assert.equal(acquire(ordered).level, 2);
});

test('public panel excludes case identity, solution, seed and private positive command', () => {
  const world = createWorld(generateCases({ cycle: 1, perFamily: 1 })[0]);
  const publicBefore = decodePacket(world.read());
  for (const name of ['seed', 'family', 'private', 'solution', 'positiveCommand', 'oracle']) assert.equal(name in publicBefore, false);
  assert.equal(JSON.stringify(publicBefore).includes('positiveCommand'), false);
  const snapshot = acquire(world);
  const frame = encodePanel(snapshot);
  assert.deepEqual(decodeRows(frame), snapshot);
  for (const control of snapshot.controls) {
    const { x, y } = control.command.data;
    assert.equal(frame[y][x], 15);
    const moved = encodePanel({ ...snapshot, tick: snapshot.tick + 17 });
    assert.equal(moved[y][x], 15, 'A changing clock cannot change the native button locus.');
  }
  assert.ok(frame.length * frame[0].length <= 65536);
  assert.equal(frame.length, 64);
  assert.ok(frame.every(row => row.length === 64));
  assert.ok(frame.every(row => row.every(value => Number.isInteger(value) && value >= 0 && value <= 15)));
  const packet = world.read();
  assert.doesNotThrow(() => validateV6PublicObservation({ frame: packet.frame_rows, frames: packet.frame_packet,
    availableActionIds: [1, 2, 5, 6], state: packet.state, level: packet.level,
    levelsCompleted: packet.levels_completed, stepIndex: packet.step_index }));
});

test('a charged side effect destroys an observed bridge and restoring it is a real later command', () => {
  const world = createWorld(generateCases({ cycle: 1, perFamily: 1 })[4]);
  let snapshot = acquire(world);
  assert.equal(snapshot.facts.bridge, true);
  const positive = snapshot.calibration.tried.find(command => command !== undefined);
  // Observe both possible commands rather than read the evaluator's private law.
  for (const command of [positive, ...['ACTION1', 'ACTION2'].filter(command => command !== positive)]) {
    if (snapshot.facts.armed) break;
    snapshot = decodePacket(world.step(command));
  }
  const charge = snapshot.controls.find(control => control.writes.charged === true);
  snapshot = decodePacket(world.step(charge.command));
  assert.equal(snapshot.facts.charged, true);
  assert.equal(snapshot.facts.bridge, false);
  assert.equal(snapshot.lastReturn.accepted, true);
  const prepare = snapshot.controls.find(control => control.writes.access_0 === true);
  snapshot = decodePacket(world.step(prepare.command));
  const lift = snapshot.controls.find(control => control.writes.bridge === true);
  snapshot = decodePacket(world.step({ action_ref: lift.command.action_ref, data: { y: lift.command.data.y, x: lift.command.data.x } }));
  assert.equal(snapshot.facts.bridge, true);
  assert.equal(snapshot.facts.charged, true);
});

test('goal reinterpretation is published only after the terminal contact is actually refused', () => {
  const world = createWorld(generateCases({ cycle: 1, perFamily: 1 })[5]);
  let snapshot = acquire(world);
  for (const command of ['ACTION1', 'ACTION2']) { if (!snapshot.facts.armed) snapshot = decodePacket(world.step(command)); }
  const originalGoal = snapshot.goal.id;
  assert.equal(snapshot.controls.some(control => control.writes.cargo_arrived), false);
  const prepare = snapshot.controls.find(control => control.writes.access_0);
  snapshot = decodePacket(world.step(prepare.command));
  const arrival = snapshot.controls.find(control => control.writes.actor_arrived);
  snapshot = decodePacket(world.step(arrival.command));
  assert.equal(snapshot.goal.id, originalGoal);
  const terminal = snapshot.controls.find(control => control.submit);
  const returned = world.step(terminal.command); snapshot = decodePacket(returned);
  assert.equal(returned.state, 'NOT_FINISHED');
  assert.equal(snapshot.facts.accepted, false);
  assert.equal(snapshot.facts.refused, true);
  assert.notEqual(snapshot.goal.id, originalGoal);
  assert.equal(snapshot.official.outcome, 'refused');
  assert.equal(snapshot.controls.some(control => control.writes.cargo_arrived), true);
  assert.equal(snapshot.controls.some(control => control.id === terminal.id), false);
});

