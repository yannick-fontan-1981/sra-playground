import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { linkedSpec, programAt } from './sic-linked-cascade-worlds.mjs';
import { executePublicWorld, loadNative } from './sic-public-world-replay.mjs';
import { loadRosterPhysics, playRosterWorld } from './sic-roster-worlds.mjs';

const [output, depthText, sideText, ordinalText = '0', reference] = process.argv.slice(2);
const depth = Number(depthText), side = Number(sideText), ordinal = Number(ordinalText);
assert.ok(output && Number.isInteger(depth) && depth >= 1 && depth <= 6 && [0, 1].includes(side));
const budget = { actions: 48, activeTimeMs: 60000, source: 'matched_comparison' };
const hash = frame => createHash('sha256').update(JSON.stringify(frame)).digest('hex');
const core = await loadRosterPhysics();
const program = programAt(ordinal);
const spec = linkedSpec({ ...program, layers: program.layers.slice(0, depth) }, side);
const result = await executePublicWorld(playRosterWorld(core, spec), await loadNative(reference), budget, { recovery: true });

const model = core.compileLevel(spec);
const first = {};
const steps = [];
let state = core.initialState(model);
const history = [];
let recovery = 0;
function applyRecoveries(index) {
  while (result.recoveries[recovery]?.at === index) {
    const item = result.recoveries[recovery++];
    assert.equal(hash(core.renderWorld(model, state)), item.before);
    if (item.method === 'undo') state = history.pop() ?? state;
    else {
      assert.equal(item.method, 'reset');
      state = core.initialState(model);
      history.length = 0;
    }
    assert.equal(hash(core.renderWorld(model, state)), item.after);
  }
}
for (const [index, command] of result.issued.entries()) {
  applyRecoveries(index);
  assert.equal(hash(core.renderWorld(model, state)), command.before);
  const detail = core.stepDetailed(model, state, command.id, command.data ?? undefined);
  if (JSON.stringify(detail.state) !== JSON.stringify(state) && !detail.blockedMirrorIndices?.length) history.push(state);
  state = detail.state;
  assert.equal(hash(core.renderWorld(model, state)), command.after);
  const [controller, peer] = state.heroes;
  const labels = [
    controller.at.x === 2 && controller.at.y === 2 ? 'leftContact' : null,
    controller.at.x === 4 && controller.at.y === 2 ? 'rightContact' : null,
    peer.at.x === 8 ? 'arrival' : null,
    peer.at.x === 9 ? 'arrivalConsumed' : null,
  ].filter(Boolean);
  for (const label of labels) first[label] ??= index + 1;
  steps.push({ turn: index + 1, action: command.id, owner: command.family, mechanism: command.strategy,
    activeRole: state.heroes[state.active].kind, controller: controller.at.x + ',' + controller.at.y,
    peer: peer.at.x + ',' + peer.at.y, pistonCount: detail.phases.filter(phase => phase.kind === 'piston').length });
}
applyRecoveries(result.issued.length);
assert.equal(recovery, result.recoveries.length);
assert.equal(state.complete, result.won);
const data = { reference: reference ?? null, budget, depth, side, ordinal, first, won: result.won,
  operations: result.operations, recoveryCount: result.recoveries.length, reason: result.reason,
  trace: result.trace, steps };
await writeFile(output, JSON.stringify(data, null, 2) + '\n');
console.log(JSON.stringify({ depth, side, first, won: result.won, operations: result.operations, reason: result.reason }));
