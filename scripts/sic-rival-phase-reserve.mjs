import assert from 'node:assert/strict';
import { composePlan } from '../src/sic/effect-composer.ts';

// Each bit of the environment changes a relation rather than a position or color.
const families = [
  'controlled-stable',
  'autonomous-stable',
  'controlled-releases-on-selection',
  'autonomous-releases-on-selection',
  'controlled-owner-dependent',
  'autonomous-owner-dependent',
  'controlled-owner-and-release',
  'autonomous-owner-and-release',
];
const commands = 6;
const trialsPerFamily = 8 ** commands;
const limit = Number(process.argv[2] ?? trialsPerFamily);
assert.ok(Number.isInteger(limit) && limit >= 1 && limit <= trialsPerFamily);

const usedMask = (1 << commands) - 1;
const actor = 1 << 8, held = 1 << 9, ready = 1 << 10;
const sensorA = 1 << 11, sensorB = 1 << 12, finished = 1 << 13;
const phaseOf = state => (state >> 6) & 3;
const withPhase = (state, phase) => (state & ~(3 << 6)) | (phase << 6);
const won = state => !!(state & finished);
const initial = [0, 1 << 6, 2 << 6];
const commandKeys = Array.from({ length: commands }, (_, index) => 1 << index);

function dynamics(environment, laws) {
  const autonomous = (environment & 1) !== 0;
  const releases = (environment & 2) !== 0;
  const ownerDependent = (environment & 4) !== 0;
  const direction = ownerDependent ? (phase => phase === 0 ? actor : 0) : (phase => phase === 2 ? actor : 0);
  return (state, command) => {
    const bit = commandKeys[command];
    if ((state & bit) || won(state)) return undefined;
    const before = phaseOf(state), after = (before + 1) % 3;
    const oldOwner = state & actor;
    let result = state | bit;
    switch (laws[command]) {
      case 0:
      case 1: {
        const newOwner = laws[command] === 1 ? actor : 0;
        if (newOwner !== oldOwner) result = (result & ~(actor | ready | (releases ? held : 0))) | newOwner;
        break;
      }
      case 2:
        if (ownerDependent && oldOwner !== direction(before)) return undefined;
        result |= held;
        break;
      case 3:
        if (ownerDependent && !(state & held)) return undefined;
        result = withPhase(result, after);
        if (direction(before) !== direction(after)) result &= ~ready;
        break;
      case 4:
        result |= sensorA;
        break;
      case 5:
        if (ownerDependent && !(state & held)) return undefined;
        result |= sensorB;
        break;
      case 6:
        if (!(state & held) || oldOwner !== direction(before)) return undefined;
        result |= ready;
        break;
      case 7: {
        if (!(state & held) || !(state & ready) || oldOwner !== direction(before)) return undefined;
        const future = autonomous ? after : before;
        if (ownerDependent && direction(future) !== oldOwner) return undefined;
        result |= finished;
        break;
      }
    }
    if (autonomous && laws[command] !== 3 && !won(result)) result = withPhase(result, after);
    return result;
  };
}

function reading(state, sensors) {
  const phase = phaseOf(state);
  return (state & (actor | held | ready | finished))
    | (((sensors & 1) && (state & sensorA) && phase === 1) ? 1 : 0)
    | (((sensors & 2) && (state & sensorB) && phase !== 0) ? 2 : 0);
}

function partition(states, sensors) {
  const groups = new Map();
  for (const state of states) {
    const observed = reading(state, sensors);
    const group = groups.get(observed);
    if (group) group.push(state);
    else groups.set(observed, [state]);
  }
  return [...groups.values()];
}

// Retain a common ticket while public readings agree, then branch on the return.
// Every state in a child hypothesis set has spent the same commanded prefix.
function policy(advance, sensors) {
  const decisions = new Map();
  function search(states) {
    if (states.every(won)) return true;
    const signature = states.join('/');
    if (decisions.has(signature)) return decisions.get(signature) !== null;
    const used = states[0] & usedMask;
    for (let command = 0; command < commands; command++) {
      if (used & commandKeys[command]) continue;
      const after = states.map(state => advance(state, command));
      if (after.some(state => state === undefined)) continue;
      const groups = partition(after, sensors);
      if (groups.every(search)) {
        decisions.set(signature, command);
        return true;
      }
    }
    decisions.set(signature, null);
    return false;
  }
  return { search, decisions };
}

function verify(advance, sensors, program) {
  function replay(states, steps) {
    if (states.every(won)) return;
    assert.ok(steps < commands && new Set(states.map(state => reading(state, sensors))).size === 1);
    const command = program.decisions.get(states.join('/'));
    assert.ok(Number.isInteger(command));
    const next = states.map(state => advance(state, command));
    assert.ok(next.every(state => state !== undefined));
    for (const group of partition(next, sensors)) replay(group, steps + 1);
  }
  replay(initial, 0);
}

const counts = [];
for (const [environment, family] of families.entries()) {
  const laws = new Uint8Array(commands);
  const row = { family, assignments: limit, compatible: 0, impossibleWithFullState: 0,
    noSensors: 0, sensorA: 0, sensorB: 0, both: 0, bothOnly: 0, stillAmbiguous: 0,
    sampledFullStateChecks: 0, firstJointWitness: null };
  for (let sample = 0; sample < limit; sample++) {
    for (let action = 0; action < commands; action++) laws[action] = (sample >>> (action * 3)) & 7;
    if (!laws.includes(2) || !laws.includes(6) || !laws.includes(7)) continue;
    row.compatible++;
    const advance = dynamics(environment, laws);
    const known = policy(advance, 3);
    const independentlyReachable = initial.every(state => known.search([state]));
    if (sample % 257 === 0) {
      const independent = initial.every(state => !!composePlan({
        initial: state, key: value => value, goal: { relation: 'completed', holds: won },
        choices: function* (before) {
          for (let action = 0; action < commands; action++) {
            const after = advance(before, action);
            if (after !== undefined) yield { action, after };
          }
        },
        budget: { commands, states: 4096 },
      }));
      assert.equal(independentlyReachable, independent);
      row.sampledFullStateChecks++;
    }
    if (!independentlyReachable) { row.impossibleWithFullState++; continue; }
    if (!known.search(initial)) { row.stillAmbiguous++; continue; }
    verify(advance, 3, known);
    row.both++;
    const runWithout = sensors => {
      const partial = policy(advance, sensors);
      const solvable = partial.search(initial);
      if (solvable) verify(advance, sensors, partial);
      return solvable;
    };
    const noSensors = runWithout(0);
    const onlyA = runWithout(1);
    const onlyB = runWithout(2);
    assert.ok(!noSensors || onlyA && onlyB);
    row.noSensors += Number(noSensors);
    row.sensorA += Number(onlyA);
    row.sensorB += Number(onlyB);
    if (!onlyA && !onlyB) {
      row.bothOnly++;
      row.firstJointWitness ??= { sample, laws: [...laws], firstCommand: known.decisions.get(initial.join('/')) };
    }
  }
  counts.push(row);
  console.log(JSON.stringify(row));
}
const sums = Object.fromEntries(Object.keys(counts[0]).filter(key => typeof counts[0][key] === 'number')
  .map(key => [key, counts.reduce((sum, item) => sum + item[key], 0)]));
console.log(JSON.stringify({ total: sums }));
