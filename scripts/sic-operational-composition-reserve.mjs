import assert from 'node:assert/strict';
import { composePlan } from '../src/sic/effect-composer.ts';

// Six separately observed effects plus two initial facts. The graph controls
// what an action can prove, consume or invalidate. These are abstract worlds
// for the production planner, separate from native game qualification.
const graphs = [
  [[6,7],[0,6],[1,7],[2,0],[3,1],[4,2]],
  [[6,7],[6,7],[0,1],[0,1],[2,3],[2,3]],
  [[1,6],[0,7],[3,0],[2,1],[1,3],[2,4]],
  [[6,7],[0,6],[0,1],[0,2],[3,1],[0,4]],
];
const names = ['chain', 'parallel', 'cycle', 'shared'];
const relationNames = ['one', 'joint', 'alternative', 'exclusive', 'inhibit',
  'maintain_during', 'require_after', 'delayed_consuming'];
const mask = 255;
const completed = 63;
const pause = 6;
const bit = id => 1 << id;

const initial = (bit(6) | bit(7)) << 8;
const budget = {commands: 8, states: 256};
const goal = {relation: 'all_actions_and_two_current_proofs', holds: state =>
  (state & mask) === completed && ((state >>> 8) & 48) === 48};
const bound = Array.from({length: 8}, (_, id) => ({
  relation: 'bound_' + id, holds: state => Boolean(state & (bit(id) << 8)),
}));
const absent = bound.map((fact, id) => ({
  relation: 'absent_' + id, holds: state => !fact.holds(state),
}));

function conditions(a, b) {
  return [
    {requires: [bound[a]]},
    {requires: [bound[a], bound[b]]},
    {requires: [{relation: 'either', holds: state => bound[a].holds(state) || bound[b].holds(state)}]},
    {requires: [{relation: 'exactly_one', holds: state => bound[a].holds(state) !== bound[b].holds(state)}]},
    {requires: [absent[a]]},
    {maintains: [bound[a]]},
    {ensures: [bound[b]]},
    {},
  ];
}
const templates = graphs.map(graph => graph.map(([a, b]) => conditions(a, b)));

function composerChoices(graph, contracts, modes, state, omitted) {
  const done = state & mask, held = (state >>> 8) & mask, pending = state >>> 16;
  const options = [];
  for (let id = 0; id < graph.length; id++) {
    const target = bit(id);
    if (done & target) continue;
    const [a, b] = graph[id], law = modes[id];
    const next = law === 7
      ? ((held | pending) & ~bit(a)) << 8 | target << 16
      : (held | pending | target) << 8;
    const contract = law === 6 && (omitted & 2) ? {} : contracts[id][law];
    const effect = {action: id, after: (done | target) | next, ...contract};
    if (law === 5 && !(omitted & 1) && !(held & bit(b))) effect.during = [state & ~(bit(a) << 8)];
    options.push(effect);
  }
  if (pending) options.push({action: pause, after: done | (held | pending) << 8});
  return options;
}

// Direct operational interpreter for the reference. Executable edges are
// computed from the physical rules without the composer's condition objects.
function apply(graph, modes, state, action) {
  const done = state % 256, held = Math.floor(state / 256) % 256, waiting = Math.floor(state / 65536);
  if (action === pause) return waiting === 0 ? undefined : done + 256 * (held | waiting);
  const target = 2 ** action;
  if (done & target) return;
  const [left, right] = graph[action];
  const a = 2 ** left, b = 2 ** right, hasA = Boolean(held & a), hasB = Boolean(held & b);
  switch (modes[action]) {
    case 0: if (!hasA) return; break;
    case 1:
    case 5: if (!hasA || !hasB) return; break;
    case 2: if (!hasA && !hasB) return; break;
    case 3: if (hasA === hasB) return; break;
    case 4: if (hasA) return; break;
    case 6: if (!((held | waiting | target) & b)) return; break;
    case 7: return done + target + 256 * ((held | waiting) & ~a) + 65536 * target;
  }
  return done + target + 256 * (held | waiting | target);
}

function reference(graph, modes) {
  const queue = [[initial, 0]], seen = new Set([initial]);
  for (let i = 0; i < queue.length && i < budget.states; i++) {
    const [state, depth] = queue[i];
    if (state % 256 === 63 && Math.floor(state / 4096) % 4 === 3) return depth;
    if (depth === budget.commands) continue;
    for (let action = 0; action <= pause; action++) {
      const next = apply(graph, modes, state, action);
      if (next === undefined || seen.has(next)) continue;
      seen.add(next);
      queue.push([next, depth + 1]);
    }
  }
}

const limit = Number(process.argv[2] ?? 8 ** 6);
if (!Number.isInteger(limit) || limit < 1 || limit > 8 ** 6) throw Error('Invalid number of assignments per graph');
const withdrawalNames = ['intermediate', 'return', 'both'];
const measured = [];
for (let index = 0; index < graphs.length; index++) {
  const graph = graphs[index], contracts = templates[index];
  const modes = new Uint8Array(graph.length);
  const stats = {topology: names[index], cases: limit, solved: 0, actions: {}, paused: 0,
    checkedTransitions: 0, distinctPrograms: 0, invalidOnlyWithBothWithdrawn: 0,
    withdrawals: Object.fromEntries(withdrawalNames.map(name => [name,
      {newInvalidPlan: 0, falseReachability: 0, invalidShortcut: 0, changedLegalPlan: 0}]))};
  const programs = new Set();
  for (let code = 0; code < limit; code++) {
    for (let id = 0; id < modes.length; id++) modes[id] = (code >>> (id * 3)) & 7;
    const expected = reference(graph, modes);
    const compose = omitted => composePlan({initial, key: state => state, goal, budget,
      choices: state => composerChoices(graph, contracts, modes, state, omitted)});
    const plan = compose(0);
    if (plan?.effects.length !== expected) throw Error(names[index] + '/' + code + ': unexpected shortest length');
    let program;
    if (plan) {
      let state = initial;
      for (const effect of plan.effects) {
        state = apply(graph, modes, state, effect.action);
        assert.equal(state, effect.after, names[index] + '/' + code + ': illegal forecast');
        stats.checkedTransitions++;
      }
      assert.equal(state, plan.end);
      const length = plan.effects.length;
      stats.solved++;
      stats.actions[length] = (stats.actions[length] ?? 0) + 1;
      program = plan.effects.map(effect => effect.action);
      programs.add(program.join(','));
      if (program.includes(pause)) stats.paused++;
    }
    let invalidUnder = 0;
    for (let lost = 1; lost <= withdrawalNames.length; lost++) {
      if (!((lost & 1 && modes.includes(5)) || (lost & 2 && modes.includes(6)))) continue;
      const unchecked = compose(lost);
      if (!unchecked) continue;
      let state = initial;
      for (const effect of unchecked.effects) {
        state = apply(graph, modes, state, effect.action);
        if (state !== effect.after) break;
      }
      const verdict = stats.withdrawals[withdrawalNames[lost - 1]];
      if (state === unchecked.end) {
        if (program && program.some((action, i) => action !== unchecked.effects[i]?.action)) verdict.changedLegalPlan++;
      } else {
        invalidUnder |= 1 << lost;
        verdict.newInvalidPlan++;
        if (!plan) verdict.falseReachability++;
        else if (unchecked.effects.length < plan.effects.length) verdict.invalidShortcut++;
      }
    }
    if (invalidUnder === 8) stats.invalidOnlyWithBothWithdrawn++;
  }
  stats.distinctPrograms = programs.size;
  measured.push(stats);
}
console.log(JSON.stringify({relationNames, budget, measured}));
