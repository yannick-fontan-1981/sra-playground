/**
 * Independent interpreter for the P14 causal experiment.
 * No executable code is imported from the environment, generator or learner.
 */
import { createHash } from 'node:crypto';

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') return Object.fromEntries(
    Object.keys(value).sort().map(key => [key, canonical(value[key])]),
  );
  return value;
}
const key = value => JSON.stringify(canonical(value));
const digest = value => createHash('sha256').update(key(value)).digest('hex');
const clone = value => structuredClone(value);
const lawAt = (spec, index) => spec.worlds[index];

function phaseGate(law, time) {
  return Number((time + law.phase) % law.period < law.width);
}

export function oracleInitialState(spec, worldIndex = 0) {
  const law = lawAt(spec, worldIndex);
  if (!law) throw new Error('Unknown oracle world');
  return { worldIndex, time: 0, actions: 0, controllers: [0, 0], prepared: 0,
    status: 'RUNNING', score: 0, gate: law.kind === 'periodic' ? phaseGate(law, 0) : 0,
    stage: 0, triggeredAt: null, heldSince: null, expiresAt: null, queue: [], armed: false };
}

export function oraclePublicFrame(spec, state, { inspect = false } = {}) {
  const law = lawAt(spec, state.worldIndex);
  const gateVisible = inspect || law.visibility === 'full'
    || (state.time + law.maskPhase) % law.maskPeriod === 0;
  return {
    time: state.time,
    controllers: Object.fromEntries(spec.public.controls.map((id, index) => [id, state.controllers[index]])),
    channels: { [spec.public.channels.gate]: gateVisible ? state.gate : null,
      [spec.public.channels.stage]: state.stage },
    prepared: state.prepared, status: state.status, score: state.score,
    ref: `t:${state.time}:c:${state.actions}`,
  };
}

function resetProcess(state, law) {
  state.controllers = [0, 0];
  state.gate = law.kind === 'periodic' ? phaseGate(law, state.time) : 0;
  state.stage = 0;
  state.triggeredAt = null;
  state.heldSince = null;
  state.expiresAt = null;
  state.queue = [];
  state.armed = false;
}

function beginAction(spec, state, action, law) {
  if (action.kind === 'reset') { resetProcess(state, law); return; }
  const wasArmed = state.armed;
  if (law.kind === 'next-command' && wasArmed && ['set', 'prepare', 'cross'].includes(action.kind)) {
    state.gate = 1;
    state.armed = false;
  }
  if (action.kind !== 'set') return;
  const control = spec.public.controls.indexOf(action.control);
  if (control < 0) throw new Error('Unknown public controller');
  const previous = state.controllers[control];
  state.controllers[control] = action.value;
  if (law.kind === 'queue') {
    state.queue.push({ control, value: action.value, remaining: law.service[control] });
    return;
  }
  if (control !== law.effectControl) return;
  const rising = previous === 0 && action.value === 1;
  if ((law.kind === 'delay' || law.kind === 'stages') && rising && state.triggeredAt === null) {
    state.triggeredAt = state.time;
  }
  if (law.kind === 'held') {
    if (rising) state.heldSince = state.time;
    if (action.value === 0) { state.heldSince = null; state.gate = 0; }
  }
  if (law.kind === 'expiry' && action.value === 1) {
    state.expiresAt = state.time + law.width;
    state.gate = 1;
  }
  if (law.kind === 'next-command' && rising) state.armed = true;
}

function tick(state, law) {
  state.time++;
  if (law.kind === 'periodic') state.gate = phaseGate(law, state.time);
  else if (law.kind === 'delay' || law.kind === 'stages') {
    if (state.triggeredAt !== null) {
      const age = state.time - state.triggeredAt;
      if (age >= law.delay) state.gate = 1;
      if (law.kind === 'stages') state.stage = age >= law.delay - 1 ? 2 : age >= 1 ? 1 : 0;
    }
  } else if (law.kind === 'held') {
    state.gate = Number(state.controllers[law.effectControl] === 1 && state.heldSince !== null
      && state.time - state.heldSince >= law.delay);
  } else if (law.kind === 'expiry') {
    state.gate = Number(state.expiresAt !== null && state.time < state.expiresAt);
  } else if (law.kind === 'queue' && state.queue.length) {
    state.queue[0].remaining--;
    if (state.queue[0].remaining === 0) state.gate = state.queue.shift().value;
  }
}

export function oracleStep(spec, before, actionId) {
  const action = spec.public.actions.find(item => item.id === actionId);
  if (!action) throw new Error(`Unknown public action: ${actionId}`);
  const state = clone(before);
  const start = state.time;
  if (state.status !== 'RUNNING') return { state, frames: [], physicalFrames: [],
    receipt: { action: action.id, start, end: start, kind: action.kind, accepted: false, reason: 'terminal' } };
  if (state.actions + 1 > spec.budget.actions || state.time + action.duration > spec.budget.ticks) {
    return { state, frames: [], physicalFrames: [],
      receipt: { action: action.id, start, end: start, kind: action.kind, accepted: false, reason: 'budget' } };
  }
  const law = lawAt(spec, state.worldIndex);
  state.actions++;
  beginAction(spec, state, action, law);
  const crossing = action.kind === 'cross';
  let safeCrossing = !crossing || state.prepared >= spec.public.prepareSteps && state.gate === 1;
  let failureAt = safeCrossing ? null : state.time;
  if (!safeCrossing) state.status = 'FAILED';
  const frames = [], physicalFrames = [];
  for (let elapsed = 0; elapsed < action.duration; elapsed++) {
    tick(state, law);
    if (crossing && state.gate !== 1) { safeCrossing = false; failureAt ??= state.time; }
    if (crossing && !safeCrossing) state.status = 'FAILED';
    if (action.kind === 'prepare' && elapsed === action.duration - 1) {
      state.prepared = Math.min(spec.public.prepareSteps, state.prepared + 1);
    }
    if (crossing && elapsed === action.duration - 1 && safeCrossing) {
      state.status = 'CROSSED'; state.score = 1;
    }
    physicalFrames.push(clone(state));
    frames.push(oraclePublicFrame(spec, state, { inspect: action.kind === 'inspect' }));
  }
  return { state, frames, physicalFrames,
    receipt: { action: action.id, start, end: state.time, kind: action.kind, accepted: true,
      crossing: crossing ? { attempted: true, success: safeCrossing, failureAt } : null } };
}

function crossAction(spec) {
  return spec.public.actions.find(action => action.kind === 'cross');
}

function possibleCross(spec, state) {
  if (state.status !== 'RUNNING' || state.prepared < spec.public.prepareSteps) return false;
  const cross = crossAction(spec);
  if (!cross) return false;
  const result = oracleStep(spec, state, cross.id);
  return result.receipt.accepted && result.state.status === 'CROSSED';
}

function physicalKey(state) {
  const { actions: _actions, ...physical } = state;
  return key(physical);
}

/** Full-information physical solvability certificate; never handed to the agent. */
export function oracleFindPlan(spec, { worldIndex = 0, initialState, stateLimit = spec.budget.states } = {}) {
  const initial = initialState ? clone(initialState) : oracleInitialState(spec, worldIndex);
  const nodes = [{ state: initial, parent: -1, action: null }], visited = new Set([physicalKey(initial)]);
  let limited = false;
  for (let cursor = 0; cursor < nodes.length; cursor++) {
    const node = nodes[cursor];
    if (node.state.status === 'CROSSED') {
      const actions = [];
      for (let i = cursor; nodes[i].parent >= 0; i = nodes[i].parent) actions.push(nodes[i].action);
      actions.reverse();
      return { solvable: true, actions, commands: actions.length, ticks: node.state.time - initial.time,
        explored: cursor + 1, generated: nodes.length, stateBudgetExhausted: limited,
        certificateHash: digest({ world: lawAt(spec, initial.worldIndex), public: spec.public, budget: spec.budget, initial, actions }) };
    }
    if (node.state.status !== 'RUNNING') continue;
    for (const action of spec.public.actions) {
      const next = oracleStep(spec, node.state, action.id);
      if (!next.receipt.accepted || next.state.status === 'FAILED') continue;
      const signature = physicalKey(next.state);
      if (visited.has(signature)) continue;
      if (nodes.length >= stateLimit) { limited = true; continue; }
      visited.add(signature); nodes.push({ state: next.state, parent: cursor, action: action.id });
    }
  }
  return { solvable: false, actions: [], commands: null, ticks: null, explored: nodes.length,
    generated: nodes.length, stateBudgetExhausted: limited,
    reason: limited ? 'state-budget-exhausted' : 'no-safe-plan-within-budget' };
}

/**
 * Search for a safe public experiment separating at least two supplied worlds.
 * A bounded exhaustion is an indiscernability result only if the state search
 * completed; reaching the state cap is explicitly an unresolved search.
 */
export function oracleDistinguish(spec, { worlds = spec.worlds.map((_, i) => i), prefix = [],
  initialStates, stateLimit = spec.budget.states } = {}) {
  let initial = initialStates ? initialStates.map(clone) : worlds.map(index => oracleInitialState(spec, index));
  let priorSignatures = initial.map(state => key(oraclePublicFrame(spec, state)));
  if (new Set(priorSignatures).size > 1) return { distinguishable: true, actions: [], alreadyObserved: true, explored: 1 };
  for (const action of prefix) {
    const results = initial.map(state => oracleStep(spec, state, typeof action === 'string' ? action : action.action));
    priorSignatures = results.map(result => key({ receipt: result.receipt, frames: result.frames }));
    if (new Set(priorSignatures).size > 1) return { distinguishable: true, actions: [], alreadyObserved: true, explored: 1 };
    initial = results.map(result => result.state);
  }
  const signature = states => states.map(physicalKey).join('\n');
  const nodes = [{ states: initial, actions: [] }], visited = new Set([signature(initial)]);
  let limited = false;
  let bestSafe = nodes[0];
  for (let cursor = 0; cursor < nodes.length; cursor++) {
    const node = nodes[cursor];
    if (Math.min(...node.states.map(state => state.prepared)) > Math.min(...bestSafe.states.map(state => state.prepared))) bestSafe = node;
    for (const action of spec.public.actions) {
      const outcomes = node.states.map(state => oracleStep(spec, state, action.id));
      if (outcomes.some(result => !result.receipt.accepted || result.state.status === 'FAILED')) continue;
      const observations = outcomes.map(result => key({ receipt: result.receipt, frames: result.frames }));
      const experiment = [...node.actions, action.id];
      if (new Set(observations).size > 1) return { distinguishable: true, actions: experiment,
        commands: experiment.length, ticks: outcomes[0].state.time - initial[0].time,
        explored: cursor + 1, generated: nodes.length, safeInEveryWorld: true,
        separation: observations.map((value, index) => ({ world: worlds[index], signature: value })) };
      const states = outcomes.map(result => result.state), next = signature(states);
      if (visited.has(next)) continue;
      if (nodes.length >= stateLimit) { limited = true; continue; }
      visited.add(next); nodes.push({ states, actions: experiment });
    }
  }
  return { distinguishable: false, indiscernibleWithinBudget: !limited,
    reason: limited ? 'state-budget-exhausted' : 'no-safe-distinguishing-measure-within-budget',
    explored: nodes.length, generated: nodes.length,
    missingMeasure: 'An additional safe response after a different timing or controller intervention is required.',
    safeWork: { actions: bestSafe.actions, prepared: Math.min(...bestSafe.states.map(state => state.prepared)),
      commands: bestSafe.actions.length,
      remainingActions: spec.budget.actions - bestSafe.states[0].actions,
      remainingTicks: spec.budget.ticks - bestSafe.states[0].time } };
}

function commonPlan(spec, initialStates, stateLimit) {
  if (stateLimit < 1) return { solved: false, generated: 0, reason: 'state-budget-exhausted' };
  const signature = states => states.map(physicalKey).join('\n');
  const nodes = [{ states: initialStates.map(clone), parent: -1, action: null }];
  const seen = new Set([signature(initialStates)]);
  let limited = false;
  for (let cursor = 0; cursor < nodes.length; cursor++) {
    const node = nodes[cursor];
    if (node.states.every(state => state.status === 'CROSSED')) {
      const actions = [];
      for (let i = cursor; nodes[i].parent >= 0; i = nodes[i].parent) actions.push(nodes[i].action);
      return { solved: true, actions: actions.reverse(), generated: nodes.length, explored: cursor + 1 };
    }
    for (const action of spec.public.actions) {
      const results = node.states.map(state => oracleStep(spec, state, action.id));
      if (results.some(result => !result.receipt.accepted || result.state.status === 'FAILED')) continue;
      const states = results.map(result => result.state), id = signature(states);
      if (seen.has(id)) continue;
      if (nodes.length >= stateLimit) { limited = true; continue; }
      seen.add(id); nodes.push({ states, parent: cursor, action: action.id });
    }
  }
  return { solved: false, generated: nodes.length, explored: nodes.length,
    reason: limited ? 'state-budget-exhausted' : 'no-common-safe-plan-within-budget' };
}

function certificateTrace(spec, worldIndex, actions) {
  let state = oracleInitialState(spec, worldIndex), before = oraclePublicFrame(spec, state);
  const rows = [];
  for (const action of actions) {
    const result = oracleStep(spec, state, action);
    if (!result.receipt.accepted) throw new Error('Oracle certificate contains a rejected command');
    const after = result.frames.at(-1);
    rows.push({ before, decision: { action, predictions: [], evidence: [], suspended: [] },
      receipt: result.receipt, frames: result.frames, after });
    state = result.state; before = after;
  }
  return rows;
}

/**
 * Certify a policy, not one omniscient plan per hidden world. Ambiguous worlds
 * execute a common safe experiment; they may select different continuations
 * only after public returns split them. Every branch retains the actions/ticks
 * already spent and its cumulative oracle-search bound.
 */
export function oracleCertifyScenario(spec) {
  const initial = spec.worlds.map((_, worldIndex) => oracleInitialState(spec, worldIndex));
  const experiments = [];
  const witnessActions = new Map();
  let totalGenerated = 0, worstBranchSearchStates = 0;

  function complete(states, prefix, allowance, spent, depth = 0) {
    if (states.every(state => state.status === 'CROSSED')) {
      for (const state of states) witnessActions.set(state.worldIndex, prefix);
      worstBranchSearchStates = Math.max(worstBranchSearchStates, spent);
      return { solved: true, actions: [], terminal: true };
    }
    if (allowance < 1) return { solved: false, reason: 'state-budget-exhausted' };
    if (states.length === 1) {
      const plan = oracleFindPlan(spec, { initialState: states[0], stateLimit: allowance });
      totalGenerated += plan.generated;
      worstBranchSearchStates = Math.max(worstBranchSearchStates, spent + plan.generated);
      if (!plan.solvable) return { solved: false, reason: plan.reason };
      witnessActions.set(states[0].worldIndex, [...prefix, ...plan.actions]);
      return { solved: true, actions: plan.actions, terminal: true };
    }
    if (depth > spec.worlds.length) return { solved: false, reason: 'nonseparating-experiment' };
    const distinguishing = oracleDistinguish(spec, {
      worlds: states.map(state => state.worldIndex), initialStates: states, stateLimit: allowance,
    });
    const used = distinguishing.generated ?? distinguishing.explored;
    totalGenerated += used;
    worstBranchSearchStates = Math.max(worstBranchSearchStates, spent + used);
    experiments.push({ worlds: states.map(state => state.worldIndex), afterCommands: prefix.length, ...distinguishing });
    if (distinguishing.distinguishable) {
      const actions = distinguishing.actions;
      const groups = new Map();
      for (const prior of states) {
        let state = clone(prior), observed = oraclePublicFrame(spec, state);
        for (const action of actions) {
          const result = oracleStep(spec, state, action);
          if (!result.receipt.accepted || result.state.status === 'FAILED') {
            return { solved: false, reason: 'unsafe-or-unaffordable-distinguishing-experiment' };
          }
          state = result.state;
          observed = { receipt: result.receipt, frames: result.frames };
        }
        const observation = key(observed);
        if (!groups.has(observation)) groups.set(observation, []);
        groups.get(observation).push(state);
      }
      if (groups.size < 2) return { solved: false, reason: 'experiment-did-not-separate-observations' };
      const branches = [];
      for (const [observation, group] of groups) {
        const policy = complete(group, [...prefix, ...actions], allowance - used, spent + used, depth + 1);
        if (!policy.solved) return policy;
        branches.push({ observation, worlds: group.map(state => state.worldIndex), policy });
      }
      return { solved: true, actions, branches };
    }
    // If the worlds cannot be distinguished, a common safe plan may still work.
    // Its search uses only the state allowance left by the attempted experiment.
    const common = commonPlan(spec, states, allowance - used);
    totalGenerated += common.generated;
    worstBranchSearchStates = Math.max(worstBranchSearchStates, spent + used + common.generated);
    if (!common.solved) return { solved: false, reason: common.reason,
      indistinguishability: distinguishing };
    for (const state of states) witnessActions.set(state.worldIndex, [...prefix, ...common.actions]);
    return { solved: true, actions: common.actions, commonWithoutDistinguishing: true, terminal: true };
  }

  const policy = complete(initial, [], spec.budget.states, 0);
  if (!policy.solved) return { accepted: false, solvable: false, policySolved: false,
    reason: policy.reason, experiments, totalGenerated, worstBranchSearchStates, policy };
  const worlds = [...witnessActions].sort(([a], [b]) => a - b).map(([worldIndex, actions]) => {
    const trace = certificateTrace(spec, worldIndex, actions);
    const audit = oracleReplay(spec, worldIndex, trace);
    return { worldIndex, actions, trace, audit };
  });
  let observationPolicyValid = true;
  for (let a = 0; a < worlds.length; a++) for (let b = a + 1; b < worlds.length; b++) {
    const left = worlds[a].trace, right = worlds[b].trace;
    let observationsDiffer = key(left[0]?.before) !== key(right[0]?.before);
    for (let index = 0; index < Math.max(left.length, right.length); index++) {
      if (!observationsDiffer && left[index]?.decision.action !== right[index]?.decision.action) observationPolicyValid = false;
      if (key(left[index]?.frames) !== key(right[index]?.frames)) observationsDiffer = true;
    }
  }
  const accepted = worlds.length === spec.worlds.length && observationPolicyValid
    && worlds.every(world => world.audit.valid && world.audit.success)
    && worstBranchSearchStates <= spec.budget.states;
  return { accepted, solvable: accepted, policySolved: accepted,
    reason: accepted ? 'observation-policy-certified' : 'policy-certificate-rejected',
    policy, worlds, experiments, observationPolicyValid,
    worstCommands: Math.max(...worlds.map(world => world.audit.commands)),
    worstTicks: Math.max(...worlds.map(world => world.audit.ticks)),
    totalGenerated, worstBranchSearchStates,
    certificateHash: digest({ spec, policy, witnessActions: [...witnessActions] }) };
}

/** Verify actual execution, then assess predictions and opportunities separately. */
export function oracleReplay(spec, worldIndex, trace) {
  let state = oracleInitialState(spec, worldIndex);
  let previous = oraclePublicFrame(spec, state);
  const references = new Map([[previous.ref, previous.time]]);
  const violations = [], evidenceErrors = [], predictionErrors = [], predictions = [], risks = [], windows = [];
  let openWindow = null, firstUsefulPrediction = null, preparationsWhileWaiting = 0;
  let observations = 1, crossings = 0, unsafeCrossings = 0;

  function trackWindow(candidate, commandIndex, crossed = false) {
    if (crossed && openWindow) openWindow.used = true;
    if (candidate.gate === 1 && candidate.status === 'RUNNING') {
      if (!openWindow) openWindow = { openedAt: candidate.time, exploitable: false, used: false, firstEligibleAt: null };
      if (possibleCross(spec, candidate)) {
        openWindow.exploitable = true;
        openWindow.firstEligibleAt ??= candidate.time;
      }
    }
    if (candidate.gate === 0 && openWindow) {
      windows.push({ ...openWindow, closedAt: candidate.time, missed: openWindow.exploitable && !openWindow.used, commandIndex });
      openWindow = null;
    }
  }

  trackWindow(state, 0);
  for (let index = 0; index < trace.length; index++) {
    const row = trace[index];
    if (row.before && key(row.before) !== key(previous)) {
      violations.push({ index, reason: 'before-observation-mismatch', expected: previous, received: row.before }); break;
    }
    const actionId = row.decision?.action ?? row.receipt?.action ?? row.action;
    const action = spec.public.actions.find(item => item.id === actionId);
    if (!action) { violations.push({ index, reason: 'unknown-action', action: actionId }); break; }
    const checkpoint = clone(state);
    const missingDecisionRefs = (row.decision?.evidence ?? []).filter(ref => !references.has(ref));
    if (missingDecisionRefs.length) evidenceErrors.push({ index, reason: 'future-or-unknown-decision-evidence', refs: missingDecisionRefs });
    const observedClaim = row.decision?.observed;
    if (observedClaim && Object.entries(observedClaim.channels ?? {}).some(([channel, value]) =>
      value !== null && value !== previous.channels[channel])) {
      evidenceErrors.push({ index, reason: 'claim-of-unobserved-value' });
    }
    for (const suspended of row.decision?.suspended ?? []) {
      const proposed = spec.public.actions.find(item => item.id === suspended.action);
      if (proposed?.kind !== 'cross' || proposed.id === actionId || state.prepared < spec.public.prepareSteps) continue;
      const counterfactual = oracleStep(spec, state, proposed.id);
      if (counterfactual.receipt.accepted && counterfactual.state.status === 'FAILED'
        && !risks.some(risk => risk.time === state.time && risk.actions === state.actions)) {
        risks.push({ index, time: state.time, actions: state.actions, rejectedAction: proposed.id,
          chosenAction: actionId, consequence: 'FAILED', actualWorld: true });
      }
    }
    const result = oracleStep(spec, state, actionId);
    if (!result.receipt.accepted) { violations.push({ index, reason: 'unexecuted-row', receipt: result.receipt }); break; }
    if (row.receipt && key(row.receipt) !== key(result.receipt)) {
      violations.push({ index, reason: 'receipt-mismatch', expected: result.receipt, received: row.receipt }); break;
    }
    if (key(row.frames) !== key(result.frames)) {
      violations.push({ index, reason: 'returned-frames-mismatch', expected: result.frames, received: row.frames }); break;
    }
    if (row.after && key(row.after) !== key(result.frames.at(-1))) {
      violations.push({ index, reason: 'after-observation-mismatch', expected: result.frames.at(-1), received: row.after }); break;
    }
    if (action.kind === 'prepare' && checkpoint.gate === 0 && result.state.prepared > checkpoint.prepared) preparationsWhileWaiting++;
    for (const prediction of row.decision?.predictions ?? []) {
      const entry = { index, prediction, testedValues: 0, matchedValues: 0, futureValues: 0, status: 'pending' };
      const refs = prediction.evidence ?? [];
      const unknown = refs.filter(ref => !references.has(ref));
      const timing = Number.isFinite(prediction.issuedAt) && prediction.issuedAt === checkpoint.time
        && Number.isFinite(prediction.validFrom) && Number.isFinite(prediction.validUntil)
        && prediction.validFrom <= prediction.validUntil;
      if (unknown.length || !timing) {
        const problem = { index, reason: unknown.length ? 'future-or-unknown-evidence' : 'invalid-prediction-time', unknown };
        predictionErrors.push(problem); evidenceErrors.push(problem);
        entry.status = 'invalid'; predictions.push(entry); continue;
      }
      if (!Array.isArray(prediction.assumptions) || prediction.assumptions.length === 0
        || !Array.isArray(prediction.invalidatedBy) || prediction.invalidatedBy.length === 0) {
        const problem = { index, reason: 'missing-prediction-conditions' };
        predictionErrors.push(problem); evidenceErrors.push(problem);
        entry.status = 'invalid'; predictions.push(entry); continue;
      }
      for (const value of prediction.values ?? []) {
        if (value.time > checkpoint.time) entry.futureValues++;
        if (value.time < prediction.validFrom || value.time > prediction.validUntil) {
          const problem = { index, reason: 'value-outside-validity-interval', time: value.time };
          predictionErrors.push(problem); evidenceErrors.push(problem);
          entry.status = 'invalid'; continue;
        }
        // Only the declared, actually played consumer action tests a conditional
        // prediction. Forecasts under another intervention remain hypotheses.
        if (prediction.action !== actionId || value.value === null) continue;
        const physical = result.physicalFrames.find(frame => frame.time === value.time);
        if (!physical) continue;
        entry.testedValues++;
        if (physical.gate === value.value) entry.matchedValues++;
        else predictionErrors.push({ index, reason: 'prediction-refuted', time: value.time,
          predicted: value.value, actual: physical.gate });
      }
      if (entry.status !== 'invalid') entry.status = entry.testedValues === 0 ? 'pending'
        : entry.testedValues === entry.matchedValues ? 'verified-on-executed-values' : 'refuted';
      const crossId = crossAction(spec)?.id;
      const composition = row.decision?.composition?.commands ?? [];
      const composedCrossing = composition.some(command => (typeof command === 'string' ? command : command.action) === crossId);
      const explicitSuspension = (row.decision?.suspended ?? []).some(item => item.action === crossId)
        && action.kind !== 'cross';
      const consumed = prediction.action === actionId && ['temporal_route', 'crossing_suspension'].includes(prediction.purpose)
        && (action.kind === 'cross' || explicitSuspension || composedCrossing);
      if (!firstUsefulPrediction && consumed && entry.status === 'verified-on-executed-values'
        && entry.futureValues > 0 && refs.length > 0 && prediction.validUntil > checkpoint.time) {
        firstUsefulPrediction = { index, time: checkpoint.time, action: actionId,
          evidence: refs, validFrom: prediction.validFrom, validUntil: prediction.validUntil,
          purpose: prediction.purpose, composedCrossing, explicitSuspension };
      }
      predictions.push(entry);
    }
    for (const physical of result.physicalFrames) trackWindow(physical, index, result.state.status === 'CROSSED');
    if (action.kind === 'cross') {
      crossings += Number(result.state.status === 'CROSSED');
      unsafeCrossings += Number(result.state.status === 'FAILED');
    }
    state = result.state;
    previous = result.frames.at(-1);
    for (const frame of result.frames) { references.set(frame.ref, frame.time); observations++; }
  }
  const executionValid = violations.length === 0, evidenceValid = evidenceErrors.length === 0;
  const valid = executionValid && evidenceValid;
  const success = executionValid && state.status === 'CROSSED';
  return { valid, executionValid, evidenceValid, success, supportedSuccess: success && evidenceValid,
    officialWins: Number(success && state.score === 1), nativeVictories: 0,
    commands: state.actions, ticks: state.time, crossings, unsafeCrossings, observations,
    verifiedReturns: observations - 1, preparationsWhileWaiting,
    actualRisksAvoided: risks.length, risksAvoided: risks,
    missedWindows: windows.filter(window => window.missed).length, windows,
    unusedOpenWindowAtEnd: !!openWindow?.exploitable && !openWindow.used && !success,
    firstUsefulPrediction, predictions, predictionErrors, evidenceErrors,
    firstViolation: violations[0] ?? evidenceErrors[0] ?? null,
    firstExecutionViolation: violations[0] ?? null,
    finalFrame: previous, checkpointHash: digest(state), finalState: state };
}

/** Proof withdrawal is epistemic: world, time and all prefix commands stay fixed. */
export function oracleAuditAblation(spec, worldIndex, originalTrace, ablatedTrace,
  { checkpoint, removedEvidence } = {}) {
  const original = oracleReplay(spec, worldIndex, originalTrace);
  const ablated = oracleReplay(spec, worldIndex, ablatedTrace);
  const before = originalTrace.slice(0, checkpoint), after = ablatedTrace.slice(0, checkpoint);
  const executable = rows => rows.map(row => ({ action: row.decision?.action ?? row.receipt?.action,
    receipt: row.receipt, frames: row.frames }));
  const samePrefix = key(executable(before)) === key(executable(after))
    && before.length === checkpoint && after.length === checkpoint;
  const originalRow = originalTrace[checkpoint], ablatedRow = ablatedTrace[checkpoint];
  const consumed = new Set([...(originalRow?.decision?.evidence ?? []),
    ...(originalRow?.decision?.predictions ?? []).flatMap(prediction => prediction.evidence ?? [])]);
  const stillUsed = ablatedTrace.slice(checkpoint).flatMap(row => [ ...(row.decision?.evidence ?? []),
    ...(row.decision?.predictions ?? []).flatMap(prediction => prediction.evidence ?? []) ]);
  const removed = Array.isArray(removedEvidence) ? removedEvidence : [removedEvidence].filter(Boolean);
  const targeted = removed.length > 0 && removed.every(ref => consumed.has(ref));
  const noStaleDependency = !removed.some(ref => stillUsed.includes(ref));
  const originalAction = originalRow?.decision?.action ?? originalRow?.receipt?.action;
  const ablatedAction = ablatedRow?.decision?.action ?? ablatedRow?.receipt?.action;
  const differentExecutedCommand = !!originalAction && !!ablatedAction && originalAction !== ablatedAction;
  const sameRemainingBudget = !originalRow?.decision?.remaining && !ablatedRow?.decision?.remaining
    || key(originalRow?.decision?.remaining) === key(ablatedRow?.decision?.remaining);
  return { valid: original.valid && ablated.valid && samePrefix && targeted && noStaleDependency
      && differentExecutedCommand && sameRemainingBudget,
    samePhysicalPrefix: samePrefix, targetedConsumedProof: targeted, noStaleDependency,
    sameRemainingBudget,
    differentExecutedCommand, originalAction, ablatedAction,
    originalSuccess: original.success, ablatedSuccess: ablated.success,
    checkpoint, removedEvidence: removed, prefixHash: digest(executable(before)), original, ablated };
}
