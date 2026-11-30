import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { searchArena } from './sic-shared-arena-search.mjs';

const observationKey = frame => createHash('sha256').update(JSON.stringify(frame)).digest('hex');
const physicalKey = state => JSON.stringify(state);

function candidateActions(core, pair) {
  const actions = [1, 2, 3, 4, 5].map(id => ({ id }));
  const clicks = new Set();
  for (const { state } of pair) for (const [index, hero] of state.heroes.entries()) {
    if (index === state.active || hero.dead) continue;
    const p = core.cellToPixel(hero.at);
    const key = p.x + ',' + p.y;
    if (clicks.has(key)) continue;
    clicks.add(key);
    actions.push({ id: 6, data: { x: p.x + 1, y: p.y + 1 } });
  }
  return actions;
}

function bindSuffix(core, branch, actions) {
  let state = branch.state;
  return actions.map(action => {
    state = core.stepDetailed(branch.model, state, action.id, action.data).state;
    return { ...action, observation: observationKey(core.renderWorld(branch.model, state)) };
  });
}

// Each model is an explicit shared hypothesis in the briefing. The search is
// independent of which member will actually be played. A prefix is accepted
// only when all its remaining branches have a bounded winning suffix.
export function synthesizePublicPair(core, models, { budget, pairCap, suffixCap }) {
  assert.equal(models.length, 2);
  const initial = models.map(model => ({ model, state: core.initialState(model) }));
  const key = ({ model, state }) => observationKey(core.renderWorld(model, state));
  const initialObservation = key(initial[0]);
  assert.equal(key(initial[1]), initialObservation);
  const queue = [{ pair: initial, path: [] }];
  const visited = new Set([JSON.stringify(initial.map(({ state }) => physicalKey(state)))]);
  const foundSuffix = new Map();
  let expanded = 0, distinguishers = 0;
  const finish = (branch, index, remaining) => {
    const id = JSON.stringify([index, physicalKey(branch.state), remaining]);
    if (!foundSuffix.has(id)) {
      const scoped = { ...core, initialState: () => branch.state };
      const result = searchArena(scoped, branch.model, { budget: remaining, stateCap: suffixCap });
      foundSuffix.set(id, result.status === 'solved' ? bindSuffix(core, branch, result.actions) : null);
    }
    return foundSuffix.get(id);
  };
  for (const { pair, path } of queue) {
    if (path.length === budget) continue;
    if (expanded === pairCap) return { status: 'pair_cap', expanded, distinguishers };
    expanded++;
    for (const action of candidateActions(core, pair)) {
      const next = pair.map(({ model, state }) =>
        ({ model, state: core.stepDetailed(model, state, action.id, action.data).state }));
      if (next.some(({ state }) => state.dead)) continue;
      const identity = JSON.stringify(next.map(({ state }) => physicalKey(state)));
      if (visited.has(identity)) continue;
      visited.add(identity);
      const [a, b] = next.map(key);
      if (a !== b) {
        distinguishers++;
        const remaining = budget - path.length - 1;
        const suffix = next.map((branch, index) => finish(branch, index, remaining));
        if (suffix.every(Boolean)) {
          return { status: 'solved', expanded, distinguishers, initialObservation,
            common: path, opening: action, branches: { [a]: suffix[0], [b]: suffix[1] } };
        }
      } else if (next.every(({ state }) => state.complete)) {
        return { status: 'solved', expanded, distinguishers, initialObservation,
          common: path, opening: action, branches: { [a]: [] } };
      } else {
        queue.push({ pair: next, path: [...path, { ...action, observation: a }] });
      }
    }
  }
  return { status: 'no_policy_found', expanded, distinguishers };
}

export function playSynthesizedPolicy(world, policy, budget) {
  let observation = world.observe();
  let operations = 0;
  const mismatch = phase => {
    throw Object.assign(new Error('The public observation is outside the hypothesized policy'),
      { code: 'SIC_PUBLIC_OBSERVATION_OUTSIDE_MODEL', phase, operations });
  };
  assert.equal(observationKey(observation.frame), policy.initialObservation);
  const dispatch = ({ id, data, observation: expected }) => {
    assert.ok(operations < budget);
    assert.ok(observation.availableActionIds.includes(id));
    operations++;
    observation = world.step(id, data);
    if (expected && observationKey(observation.frame) !== expected) mismatch('predicted_return');
  };
  for (const action of policy.common) dispatch(action);
  dispatch(policy.opening);
  const observedBranch = observationKey(observation.frame);
  if (!Object.hasOwn(policy.branches, observedBranch)) mismatch('separating_return');
  for (const action of policy.branches[observedBranch]) dispatch(action);
  return { won: observation.levelsCompleted === 1, operations };
}
