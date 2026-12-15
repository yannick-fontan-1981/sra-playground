import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { decode } from '../rs10g/controle.mjs';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { createFrameContactTrial } from '../../../../src/sic/frame-contact-trial.ts';
import { observedPressureRecoveryGroup } from '../../../../src/sic/public-input-exploration.ts';
import {
  publicFrameHash,
  measureNativeObservation,
} from '../../../../src/logos-engine/v6-native-observer.ts';
const src = process.argv[2] + '/10G/witness.jsonl.SS10';
const frames = decode(src + '.frames'),
  records = decode(src + '.rs').records;
const game = createGameDispatcher(async () => {
  throw Error('native only');
});
// Recover the intermediate public frames using only the commands sealed in 10G.
let root = await game.dispatch({ type: 'load', code: 'SS10' });
const reader = createFrameContactTrial();
const observations = [],
  packets = [];
for (const [i, t] of records.entries()) {
  if (i) {
    const previous = records[i - 1];
    root = await game.dispatch({
      type: 'action',
      actionId: Number(previous.actionRef.slice(6)),
      ...(previous.actionRef === 'ACTION6' ? { data: previous.data } : {}),
    });
  }
  assert.deepEqual(root.frame, frames[i]);
  assert.equal(root.level, t.level);
  packets.push(root.frames);
  const frame = frames[i],
    frame_hash = await publicFrameHash(frame);
  const packet = {
    frame_rows: frame,
    frame_packet: root.frames,
    level: t.level,
    levels_completed: t.level - 1,
    state: root.state,
    step_index: i,
    palette: root.palette,
    available_action_refs: root.availableActionIds.map((n) => 'ACTION' + n),
    frame_hash,
  };
  const o = await measureNativeObservation(packet, i + 1, 'frozen');
  assert.equal(frame_hash, t.ref.split('frame:').at(-1));
  observations.push({ ...o, observation_ref: t.ref });
}
let offer;
for (const [i, t] of records.entries()) {
  const o = observations[i],
    next = observations[i + 1],
    rows = frames[i];
  if (!t.index) {
    offer =
      (await reader.proposeInGroup(observedPressureRecoveryGroup, o, rows, [], 16)) ??
      (await reader.propose(o, rows, [], 16));
  }
  assert.ok(offer, i);
  const action = offer.actions[t.index];
  assert.equal(action.action_ref, t.actionRef, 'command ' + t.order);
  if (t.actionRef === 'ACTION6') assert.deepEqual(action.data, t.data);
  const pressure = offer.discoveryFollowUp?.choice.pressure;
  if (pressure?.information) {
    const state = reader.state();
    console.log({
      code: 'SS10',
      level: t.level,
      order: t.order,
      check: state.pressureCircuit.checks.map((c) => [c.active, c.gate]),
      release: pressure.releases.length,
      selected: pressure.kind,
      value: pressure.information.value,
      exit: pressure.information.exitSteps,
    });
    const witness = {
      revision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
      level: t.level,
      order: t.order,
      control: pressure,
      memory: state.pressureMemory,
      circuit: state.pressureCircuit,
      source: o,
      rows,
      actions: offer.actions,
    };
    if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(witness), { flag: 'wx' });
    break;
  }
  await reader.after(offer, t.index, o, next, rows, frames[i + 1], packets[i + 1]);
  await reader.record(o, next, action, rows, frames[i + 1], offer, t.index, packets[i + 1]);
}
assert.ok(offer.discoveryFollowUp?.choice.pressure?.information);
