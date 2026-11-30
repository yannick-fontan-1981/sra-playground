import assert from 'node:assert/strict';
import { composePlan } from '../src/sic/effect-composer.ts';

const topologies = [
  ['chain', [[6,7],[0,6],[1,7],[2,0],[3,1],[4,2]]],
  ['parallel-join', [[6,7],[7,6],[0,1],[1,0],[2,3],[3,2]]],
  ['reuse', [[6,7],[0,6],[0,1],[0,2],[0,3],[0,4]]],
  ['cycle', [[1,6],[0,7],[3,1],[2,6],[0,3],[2,4]]],
  ['handoff', [[6,7],[7,0],[1,6],[2,7],[3,0],[4,1]]],
  ['alternation', [[7,6],[6,0],[1,7],[6,2],[3,7],[4,6]]],
  ['two-leases', [[6,7],[0,6],[7,6],[2,7],[1,3],[3,4]]],
  ['competing-witnesses', [[6,1],[7,0],[0,3],[1,2],[2,3],[0,4]]],
];
const laws = [
  'publish_from_one_witness', 'acquire_from_join', 'switch_and_expire',
  'transport_under_intermediate_hold', 'apply_with_delayed_observation',
  'substitute_one_holder', 'confirm_after_return', 'rebind_to_selected_actor',
];
const budget = { commands: 8, states: 256 };
const wait = 6;
const finished = 63;
const holdBit = 1 << 20, actorBit = 1 << 21;
const bit = index => 1 << index;
const composeState = (done, known, pending, held, actor) =>
  done | (known << 6) | (pending << 14) | (held ? holdBit : 0) | (actor ? actorBit : 0);
const held = state => (state & holdBit) !== 0;
const actor = state => (state & actorBit) !== 0;
const known = (state, index) => (state & (bit(index) << 6)) !== 0;
const goal = { relation: 'finished_with_both_outputs_and_persistent_hold',
  holds: state => (state & finished) === finished && held(state) && known(state, 4) && known(state, 5) };
const holding = { relation: 'hold_preserved', holds: held };

const assignmentCount = laws.length ** 6;
const bounded = Number(process.argv[2] ?? assignmentCount);
const selectedFamily = process.argv[3];
const start = Number(process.argv[4] ?? 0);
if (!Number.isInteger(start) || start < 0 || !Number.isInteger(bounded) || bounded < 1 || start + bounded > assignmentCount) {
  throw Error('Invalid assignment range');
}
if (selectedFamily && !topologies.some(([family]) => family === selectedFamily)) throw Error('Unknown composition family');
const contracts = ([left,right]) => {
  const first = { relation: 'first_witness_current', holds: state => known(state,left) };
  const second = { relation: 'second_witness_current', holds: state => known(state,right) };
  return [
    { requires: [first] },
    { requires: [first,second] },
    { requires: [{ relation: 'one_of_the_witnesses_current', holds: state => first.holds(state) || second.holds(state) }] },
    { requires: [first], maintains: [holding] },
    { requires: [second] },
    { requires: [{ relation: 'exactly_one_sustaining_cause', holds: state => first.holds(state) !== second.holds(state) }] },
    { ensures: [second] },
    { requires: [first, { relation: 'actor_matches_witness_owner', holds: state => actor(state) === (left >= 4) }] },
  ];
};

function choices(graph, modes, modifiers, state, omit) {
  const done = state & finished, fresh = (state >>> 6) & 255, pending = (state >>> 14) & 63;
  const output = [];
  for (let action = 0; action < graph.length; action++) {
    const emitted = bit(action);
    if (done & emitted) continue;
    const [left,right] = graph[action];
    const law = modes[action], conditions = modifiers[action][law];
    let bits = fresh | pending | emitted, later = 0, keeping = held(state), owner = actor(state);
    if (law === 1) keeping = true;
    if (law === 2) {
      bits &= ~bit(right);
      owner = !owner;
    }
    if (law === 4) {
      bits = (fresh | pending) & ~bit(left);
      later = emitted;
    }
    if (law === 5) {
      const firstOwns = known(state,left);
      keeping = firstOwns;
      owner = !firstOwns;
    }
    if (law === 7) bits |= bit(right);
    output.push({
      action, after: composeState(done | emitted, bits, later, keeping, owner),
      ...((omit & 1) || !conditions.requires ? {} : { requires: conditions.requires }),
      ...((omit & 2) || !conditions.maintains ? {} : { maintains: conditions.maintains }),
      ...((omit & 4) || !conditions.ensures ? {} : { ensures: conditions.ensures }),
      ...(law === 3 && !known(state,right) ? { during: [state & ~holdBit] } : {}),
    });
  }
  if (pending) output.push({ action:wait, after:composeState(done,fresh|pending,0,held(state),actor(state)) });
  return output;
}

/** Physical rules of the finite model. No composer conditions are used here. */
function execute(graph, modes, state, action) {
  const played = state % 64, opinions = Math.floor(state / 64) % 256, due = Math.floor(state / 16384) % 64;
  const carrier = Boolean(Math.floor(state / 1048576) % 2), driver = state >= 2097152;
  if (action === wait) return due ? composeState(played,opinions|due,0,carrier,driver) : undefined;
  const emit = 2 ** action;
  if (played & emit) return;
  const [a,b] = graph[action], hasA = !!(opinions & 2 ** a), hasB = !!(opinions & 2 ** b);
  const next = played + emit, arrived = opinions | due, informed = arrived | emit;
  switch (modes[action]) {
    case 0: return hasA ? composeState(next,informed,0,carrier,driver) : undefined;
    case 1: return hasA && hasB ? composeState(next,informed,0,true,driver) : undefined;
    case 2: return hasA || hasB ? composeState(next,informed & ~(2 ** b),0,carrier,!driver) : undefined;
    case 3: return hasA && hasB && carrier ? composeState(next,informed,0,carrier,driver) : undefined;
    case 4: return hasB ? composeState(next,arrived & ~(2 ** a),emit,carrier,driver) : undefined;
    case 5: return hasA !== hasB ? composeState(next,informed,0,hasA,!hasA) : undefined;
    case 6: return informed & 2 ** b ? composeState(next,informed,0,carrier,driver) : undefined;
    case 7: return hasA && driver === (a >= 4) ? composeState(next,informed | 2 ** b,0,carrier,driver) : undefined;
  }
}

function reference(graph, modes, initial) {
  const queue = [[initial,0]], reached = new Set([initial]);
  for (let index = 0; index < queue.length && index < budget.states; index++) {
    const [state, depth] = queue[index];
    if (state % 64 === finished && Math.floor(state / 1048576) % 2 && (Math.floor(state / 64) & 48) === 48) return depth;
    if (depth === budget.commands) continue;
    for (let action = 0; action <= wait; action++) {
      const next = execute(graph,modes,state,action);
      if (next === undefined || reached.has(next)) continue;
      reached.add(next);
      queue.push([next,depth+1]);
    }
  }
}

function agrees(graph,modes,initial,plan) {
  let state = initial;
  for (const step of plan.effects) {
    state = execute(graph,modes,state,step.action);
    if (state !== step.after) return false;
  }
  return state === plan.end;
}

for (const [index,[family,graph]] of topologies.entries()) {
  if (selectedFamily && selectedFamily !== family) continue;
  const modifiers = graph.map(contracts), modes = new Uint8Array(graph.length);
  const initial = composeState(0,192,0,index % 4 !== 0,index % 2 !== 0);
  const reports = Array.from({length:7}, () => ({ attempted: 0, invalid: 0, falseReach: 0, invalidShortcut: 0 }));
  const programs = new Set();
  const seenModes = new Set();
  let passed = 0, checked = 0, waited = 0, comboOnly = 0, changedOwner = 0;
  let firstJointFailure;
  const singleRemovalFailures = (1 << 1) | (1 << 2) | (1 << 4);
  for (let sample = start; sample < start + bounded; sample++) {
    for (let action = 0; action < graph.length; action++) modes[action] = sample >>> (action * 3) & 7;
    const shortest = reference(graph,modes,initial);
    const compose = omit => composePlan({ initial, key: state => state, goal, budget,
      choices: state => choices(graph,modes,modifiers,state,omit) });
    const plan = compose(0);
    if (plan?.effects.length !== shortest) throw Error(family+'/'+sample+': shortest witness differs');
    if (plan) {
      if (!agrees(graph,modes,initial,plan)) throw Error(family+'/'+sample+': an accepted composition is invalid');
      passed++;
      checked += plan.effects.length;
      waited += Number(plan.effects.some(effect=>effect.action===wait));
      changedOwner += Number(plan.effects.some(effect=>actor(effect.after)!==actor(initial)));
      programs.add(plan.effects.map(effect=>effect.action).join(''));
      seenModes.add([...modes].sort().join(''));
    }
    let invalid = 0;
    for (let omit = 1; omit <= 7; omit++) {
      if (((omit & 2) && !modes.includes(3)) || ((omit & 4) && !modes.includes(6))) continue;
      const report = reports[omit - 1];
      report.attempted++;
      const trial = compose(omit);
      if (!trial || agrees(graph, modes, initial, trial)) continue;
      invalid |= 1 << omit;
      report.invalid++;
      if (!plan) report.falseReach++;
      else if (trial.effects.length < plan.effects.length) report.invalidShortcut++;
    }
    if ((invalid & singleRemovalFailures) === 0 && invalid > 0) {
      comboOnly++;
      if (!firstJointFailure) {
        const invalidRemovals = Array.from({ length: 7 }, (_, index) => index + 1).filter(mask => invalid & (1 << mask));
        firstJointFailure = {
          sample,
          laws: [...modes].map(mode => laws[mode]),
          shortest: shortest ?? null,
          validPlan: plan?.effects.map(effect => effect.action) ?? null,
          invalidRemovals,
          invalidPlan: compose(invalidRemovals[0]).effects.map(effect => effect.action),
        };
      }
    }
  }
  assert.ok(checked >= passed * graph.length);
  console.log(JSON.stringify({ family, start, assignments: bounded, passed, checked, waited, changedOwner,
    distinctPrograms: programs.size, distinctLawMultisets: seenModes.size, comboOnly, firstJointFailure, reports, budget }));
}