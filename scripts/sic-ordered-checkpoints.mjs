import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const resources = ['stones', 'supports', 'monsters', 'mirrors'];
const point = ({ x, y }) => 20 * y + x;
const digest = frame => createHash('sha256').update(JSON.stringify(frame)).digest('hex');

function project(core, model, state) {
  return {
    heroes: Object.fromEntries(state.heroes.map(hero => [hero.kind, point(hero.at)])),
    materials: Object.fromEntries(resources.map(key => [key, state[key].map(item => point(item.at ?? item))])),
    facing: Object.fromEntries(state.mirrors.map(item => [point(item.at), item.facing])),
    pressure: model.circuits.filter(circuit => core.circuitPressed(model, state, circuit.id)).map(({ id }) => id),
  };
}

export function checkpoints(core, model, commands, recoveries = [], { requireWin = true, onReturn } = {}) {
  let state = core.initialState(model);
  let history = [state];
  let cursor = 0;
  const phases = [];
  const undoStack = [];
  function applyRecoveries(index) {
    while (recoveries[cursor]?.at === index) {
      const recovery = recoveries[cursor++];
      assert.equal(digest(core.renderWorld(model, state)), recovery.before);
      if (recovery.method === 'reset') {
        state = core.initialState(model);
        history = [state];
        phases.length = 0;
        undoStack.length = 0;
      } else {
        assert.equal(recovery.method, 'undo');
        const previous = undoStack.pop();
        if (previous) {
          state = previous.state;
          history.length = previous.history;
          phases.length = previous.phases;
        }
      }
      assert.equal(digest(core.renderWorld(model, state)), recovery.after);
    }
  }
  for (const [index, command] of commands.entries()) {
    applyRecoveries(index);
    if (command.before) assert.equal(digest(core.renderWorld(model, state)), command.before);
    const detail = core.stepDetailed(model, state, command.id, command.data ?? undefined);
    onReturn?.(state, detail, command, index + 1);
    const changed = JSON.stringify(detail.state) !== JSON.stringify(state);
    if (changed && !detail.blockedMirrorIndices?.length) {
      undoStack.push({ state, history: history.length, phases: phases.length });
    }
    state = detail.state;
    if (command.after) assert.equal(digest(core.renderWorld(model, state)), command.after);
    for (const phase of detail.phases) phases.push({ kind: phase.kind, gateIndex: phase.gateIndex ?? null, at: index + 1 });
    if (changed) history.push(state);
  }
  applyRecoveries(commands.length);
  assert.equal(cursor, recoveries.length);
  assert.equal(state.complete, requireWin);
  return { states: history.map(state => project(core, model, state)), phases };
}

function delta(first, second) {
  const count = key => {
    const before = new Set(first.materials[key]), after = new Set(second.materials[key]);
    return { appeared: [...after].filter(cell => !before.has(cell)).length,
      disappeared: [...before].filter(cell => !after.has(cell)).length };
  };
  const materials = Object.fromEntries(resources.map(key => [key, count(key)])
    .filter(([, { appeared, disappeared }]) => appeared || disappeared));
  return {
    moved: Object.keys(second.heroes).filter(role => first.heroes[role] !== second.heroes[role]).sort(),
    resources: materials,
    rotated: Object.entries(second.facing).filter(([cell, value]) => first.facing[cell] && first.facing[cell] !== value).length,
    pressureOn: second.pressure.filter(id => !first.pressure.includes(id)),
    pressureOff: first.pressure.filter(id => !second.pressure.includes(id)),
  };
}

const signature = step => JSON.stringify([step.moved, resources.map(key =>
  [step.resources[key]?.appeared ?? 0, step.resources[key]?.disappeared ?? 0]),
step.rotated, step.pressureOn.length, step.pressureOff.length]);

// Compare which pressure change belongs to the same circuit over the whole
// sequence. Circuit names and coordinates are local to their respective worlds.
function bindings(steps, initial = []) {
  const words = new Map();
  for (const id of initial) words.set(id, 'I');
  for (const [index, step] of steps.entries()) {
    for (const [sign, ids] of [['+', step.pressureOn], ['-', step.pressureOff]]) {
      for (const id of ids) words.set(id, (words.get(id) ?? '') + index + sign);
    }
  }
  return JSON.stringify([...words.values()].sort());
}

export function indexHistory({ id, states, relay, projectState }) {
  const experimental = states;
  if (projectState) states = states.map(projectState);
  const byKey = new Map();
  const byStart = states.map(() => new Map());
  for (let start = 0; start < states.length - 1; start++) for (let end = start + 1; end < states.length; end++) {
    const movement = delta(states[start], states[end]);
    const key = signature(movement);
    const relayRaised = !experimental[start].pressure.includes(relay) && experimental[end].pressure.includes(relay);
    const edge = { start, end, movement, relayRaised };
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(edge);
    if (!byStart[start].has(key)) byStart[start].set(key, []);
    byStart[start].get(key).push(edge);
  }
  return { id, states, byKey, byStart };
}

export function adjacentWitness(first, second, runs, requireRelay = false) {
  const start = signature(first), end = signature(second);
  const pressure = bindings([first, second]);
  for (const run of runs) for (const left of run.byKey.get(start) ?? []) {
    if (requireRelay && !left.relayRaised) continue;
    for (const right of run.byStart[left.end].get(end) ?? []) {
      if (bindings([left.movement, right.movement]) === pressure)
        return { id: run.id, states: [left.start, left.end, right.end] };
    }
  }
  return null;
}

export function completeWitness(initial, steps, runs) {
  const keys = steps.map(signature);
  const expectedPressures = bindings(steps, initial.pressureHeld);
  for (const run of runs) {
    const starting = run.states[0];
    if (JSON.stringify(Object.keys(starting.heroes).sort()) !== JSON.stringify(initial.observedRoles)
      || starting.pressure.length !== initial.pressureHeld.length || run.states.length <= steps.length) continue;
    let checked = 0;
    const capped = 50000;
    const search = (slot, at, movements, positions) => {
      if (++checked > capped) return null;
      if (slot === keys.length)
        return at === run.states.length - 1 && bindings(movements, starting.pressure) === expectedPressures ? positions : null;
      for (const edge of run.byStart[at].get(keys[slot]) ?? []) {
        if (run.states.length - edge.end < keys.length - slot) break;
        const next = [...movements, edge.movement];
        if (bindings(next, starting.pressure) !== bindings(steps.slice(0, slot + 1), initial.pressureHeld)) continue;
        const found = search(slot + 1, edge.end, next, [...positions, edge.end]);
        if (found) return found;
        if (checked > capped) break;
      }
      return null;
    };
    const witness = search(0, 0, [], [0]);
    if (witness) return { id: run.id, states: witness };
  }
  return null;
}
