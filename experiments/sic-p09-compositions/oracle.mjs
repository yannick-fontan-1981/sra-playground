/** Independent evaluator and public-information policy.
 *
 * This module deliberately imports neither environment.mjs nor SIC. Its private
 * transition implementation is checked against the actual executor one command
 * at a time. The separate public policy is given only decoded public returns;
 * no case, seed, family, private rule, or reference plan enters its decisions.
 */
import { decodePacket } from './codec.mjs';

const copy = value => structuredClone(value);
const command = action_ref => ({ action_ref, data: {} });
const sameCommand = (a, b) => a.action_ref === b.action_ref
  && JSON.stringify(Object.entries(a.data ?? {}).sort()) === JSON.stringify(Object.entries(b.data ?? {}).sort());
const satisfies = (values, terms = []) => terms.every(term => Object.hasOwn(values, term.fact)
  && values[term.fact] === term.value);
function rewritten(values, assignments = {}) {
  const next = { ...values };
  for (const name of Object.keys(assignments)) {
    if (assignments[name] === null) delete next[name];
    else next[name] = assignments[name];
  }
  return next;
}
const keyed = values => Object.entries(values).sort(([a], [b]) => a.localeCompare(b));

export function initialOracleState() {
  return { level: 1, roomTime: 0, gameTime: 0, commands: 0, values: { armed: false },
    waited: false, learned: false, tried: [], refused: false, won: false };
}

/** Pure private transition. The private model is evaluation-only. */
export function stepOracle(spec, prior, input) {
  if (prior.won || prior.commands >= spec.budget.commands || prior.gameTime >= spec.budget.ticks) {
    return { allowed: false, state: copy(prior), accepted: false, reason: 'terminal_boundary', frames: [] };
  }
  const action = typeof input === 'string' ? command(input) : input;
  const next = copy(prior), startValues = { ...prior.values };
  next.commands++;
  let accepted = true, reason = 'observed_stationary_return', duration = 1, intermediate = [];
  if (prior.level === 1) {
    if (action.action_ref === 'ACTION5') {
      if (prior.waited && prior.learned) {
        next.level = 2; next.roomTime = -1; next.values = copy(spec.initialFacts);
        reason = 'official_calibration_complete';
      } else if (!prior.learned && prior.values.armed === false) { next.waited = true; reason = 'counter_wait_stationary'; }
      else reason = 'stationary_wait_outside_counterfactual_state';
    } else if (['ACTION1', 'ACTION2'].includes(action.action_ref)) {
      if (!next.tried.includes(action.action_ref)) next.tried.push(action.action_ref);
      if (action.action_ref === spec.private.positiveCommand) {
        next.values.armed = true; next.learned = true; reason = 'opaque_control_changed_armed';
      } else reason = 'opaque_control_stationary';
    } else { accepted = false; reason = 'unavailable_calibration_control'; }
  } else if (action.action_ref === 'ACTION5') reason = 'waited_for_public_window';
  else if (['ACTION1', 'ACTION2'].includes(action.action_ref)) {
    if (action.action_ref === spec.private.positiveCommand) {
      next.values.armed = true; reason = 'acquired_control_reused';
    } else reason = 'opaque_control_stationary';
  } else {
    const controls = prior.refused
      ? [...spec.controls.filter(item => item.id !== spec.private.refusal?.commandId), ...(spec.private.refusal?.revealControls ?? [])]
      : spec.controls;
    const printed = controls.find(item => sameCommand(item.command, action));
    const law = printed && spec.private.rules.find(item => item.id === printed.id);
    if (!law) { accepted = false; reason = 'unavailable_public_control'; }
    else {
      duration = law.duration;
      if (!satisfies(startValues, law.requires)) { accepted = false; reason = 'precondition_refused'; }
      else if (law.at && (prior.roomTime < law.at.min || prior.roomTime + duration > law.at.max)) {
        accepted = false; reason = 'window_refused';
      } else if (!satisfies(startValues, law.maintains)) { accepted = false; reason = 'maintenance_refused_at_departure'; }
      else if (!prior.refused && spec.private.refusal?.commandId === law.id) {
        next.refused = true; next.values.refused = true; accepted = false; reason = 'official_goal_refused';
        intermediate = law.intermediate ?? [];
      } else {
        const result = rewritten(startValues, law.writes);
        intermediate = law.intermediate ?? [];
        if (!satisfies(result, law.maintains)
          || intermediate.some(writes => !satisfies(rewritten(startValues, writes), law.maintains))) {
          accepted = false; reason = 'maintenance_interrupted';
        } else {
          next.values = result;
          next.won = !!law.submit && satisfies(result, spec.private.finalGoal);
          reason = next.won ? 'official_completion' : 'local_effect_confirmed';
        }
      }
    }
  }
  const start = next.roomTime;
  const frames = Array.from({ length: duration }, (_, offset) => ({
    level: next.level, tick: start + offset + 1,
    facts: offset + 1 === duration ? copy(next.values)
      : rewritten(startValues, intermediate[offset] ?? {}),
  }));
  next.roomTime += duration; next.gameTime += duration;
  return { allowed: true, accepted, reason, duration, state: next, frames };
}

function visibleControls(spec, state) {
  return state.refused
    ? [...spec.controls.filter(item => item.id !== spec.private.refusal?.commandId), ...(spec.private.refusal?.revealControls ?? [])]
    : spec.controls;
}

/** Shortest private physical continuation after a public, fixed trial policy.
 * The ACTION1-first calibration is intentionally charged even when ACTION2 is
 * the positive command. The evaluator does not give the subject a lucky probe.
 */
export function solveOracle(spec, { maxStates = 250_000 } = {}) {
  const calibration = [command('ACTION5'), command('ACTION1'),
    ...(spec.private.positiveCommand === 'ACTION2' ? [command('ACTION2')] : []), command('ACTION5')];
  let initial = initialOracleState();
  for (const action of calibration) initial = stepOracle(spec, initial, action).state;
  const queue = [{ state: initial, parent: -1, action: null }], seen = new Set();
  // Even without windows, arrival time can change remaining tick feasibility.
  // A terminal receipt is also distinct from an identical unsubmitted endpoint.
  const key = state => JSON.stringify([state.roomTime, state.refused, state.won, keyed(state.values)]);
  seen.add(key(initial));
  let examined = 0;
  for (let cursor = 0; cursor < queue.length && examined < maxStates; cursor++) {
    const node = queue[cursor]; examined++;
    if (node.state.won) {
      const suffix = [];
      for (let index = cursor; queue[index].parent >= 0; index = queue[index].parent) suffix.push(queue[index].action);
      const actions = [...calibration, ...suffix.reverse()];
      return { solvable: true, examined, minimumAfterFixedCalibration: true, commands: actions.length,
        gameTicks: node.state.gameTime, taskTicks: node.state.roomTime, actions,
        finalFacts: copy(node.state.values), reachedOfficialSubmit: true };
    }
    const state = node.state;
    if (state.commands >= spec.budget.commands || state.gameTime >= spec.budget.ticks) continue;
    const controls = visibleControls(spec, state);
    const actions = controls.map(control => control.command);
    if (state.values.armed !== true) actions.push(command(spec.private.positiveCommand));
    if (controls.some(control => control.at && state.roomTime < control.at.min)) actions.push(command('ACTION5'));
    for (const action of actions) {
      const transition = stepOracle(spec, state, action);
      // Ordinary refusals cannot improve any state. An official refusal reveals
      // new public constraints and therefore is a genuine reachable successor.
      if (!transition.allowed || !transition.accepted && transition.reason !== 'official_goal_refused'
        || transition.state.gameTime > spec.budget.ticks) continue;
      const identity = key(transition.state);
      if (seen.has(identity)) continue;
      seen.add(identity); queue.push({ state: transition.state, parent: cursor, action: copy(action) });
    }
  }
  return { solvable: false, examined, exhausted: examined >= maxStates, actions: [],
    reason: examined >= maxStates ? 'oracle_state_ceiling' : 'no_official_submit_within_budget' };
}

function publicSearch(panel, learnedCommand, remaining, maxStates, invalidated) {
  const laws = panel.controls.filter(rule => !invalidated.some(item => item.scope === panel.scope
    && sameCommand(item.command, rule.command)));
  if (learnedCommand) laws.push({ command: command(learnedCommand), requires: [{ fact: 'armed', value: false }],
    maintains: [], writes: { armed: true }, duration: 1 });
  const first = { values: copy(panel.facts), tick: panel.tick };
  const queue = [{ ...first, depth: 0, first: null }], visited = new Set();
  const key = entry => JSON.stringify([entry.tick, keyed(entry.values)]);
  visited.add(key(first));
  let examined = 0;
  for (let cursor = 0; cursor < queue.length && examined < maxStates; cursor++) {
    const at = queue[cursor]; examined++;
    if (satisfies(at.values, panel.goal.conditions)) return { command: at.first, examined };
    if (at.depth >= remaining) continue;
    const options = [...laws];
    if (laws.some(rule => rule.at && at.tick < rule.at.min)) options.push({ command: command('ACTION5'), requires: [], maintains: [], writes: {}, duration: 1 });
    for (const rule of options) {
      const end = at.tick + rule.duration;
      if (!satisfies(at.values, rule.requires) || !satisfies(at.values, rule.maintains)
        || rule.at && (at.tick < rule.at.min || end > rule.at.max)) continue;
      const after = rewritten(at.values, rule.writes);
      if (!satisfies(after, rule.maintains)
        || (rule.intermediate ?? []).some(writes => !satisfies(rewritten(at.values, writes), rule.maintains))) continue;
      const next = { values: after, tick: end, depth: at.depth + 1, first: at.first ?? rule.command };
      const identity = key(next);
      if (visited.has(identity)) continue;
      visited.add(identity); queue.push(next);
    }
  }
  return { command: null, examined };
}

/** A separate observation-only witness policy, not the measured SIC subject. */
export function createPublicOraclePolicy({ maxStates = 250_000 } = {}) {
  let learnedCommand = null, examined = 0;
  const invalidated = [];
  return Object.freeze({
    choose(panel, remaining = 96) {
      const returned = panel.lastReturn;
      if (returned?.beforeLevel === 1 && returned.accepted && returned.before?.armed === false
        && returned.after?.armed === true && ['ACTION1', 'ACTION2'].includes(returned.command?.action_ref)
        && panel.calibration?.waited) learnedCommand = returned.command.action_ref;
      if (returned?.reason === 'maintenance_interrupted' && !invalidated.some(item => item.scope === panel.scope
        && sameCommand(item.command, returned.command))) invalidated.push({ scope: panel.scope, command: copy(returned.command) });
      if (panel.level === 1) {
        if (['wait', 'transfer'].includes(panel.calibration.stage)) return command('ACTION5');
        return command(['ACTION1', 'ACTION2'].find(id => !panel.calibration.tried.includes(id)) ?? 'ACTION5');
      }
      const result = publicSearch(panel, learnedCommand, remaining, Math.max(0, maxStates - examined), invalidated);
      examined += result.examined;
      return result.command ? copy(result.command) : null;
    },
    state: () => ({ learnedCommand, examined, invalidated: copy(invalidated) }),
  });
}

/** The caller provides its executor factory only for independent replay. The
 * decision function above receives no handle to it or to the case definition.
 */
export function certifyPublicPolicy(spec, { createWorld, decode = decodePacket, maxStates = spec.budget.states } = {}) {
  if (typeof createWorld !== 'function') throw new TypeError('The evaluator must supply the actual world factory.');
  const world = createWorld(spec), policy = createPublicOraclePolicy({ maxStates });
  const trace = []; let current = world.read(), reference = initialOracleState(), mismatch = null;
  while (current.state === 'NOT_FINISHED' && trace.length < spec.budget.commands) {
    const panel = decode(current), action = policy.choose(copy(panel), spec.budget.commands - trace.length);
    if (!action) break;
    const predicted = stepOracle(spec, reference, action);
    const actual = world.step(action), returned = decode(actual);
    const framesAgree = actual.frame_packet.length === predicted.frames.length && actual.frame_packet.every((rows, index) => {
      const frame = decode({ frame_rows: rows }), forecast = predicted.frames[index];
      return frame.level === forecast.level && frame.tick === forecast.tick
        && JSON.stringify(keyed(frame.facts)) === JSON.stringify(keyed(forecast.facts));
    });
    const equal = framesAgree && JSON.stringify(keyed(returned.facts)) === JSON.stringify(keyed(predicted.state.values))
      && returned.level === predicted.state.level && returned.tick === predicted.state.roomTime
      && returned.elapsedTicks === predicted.state.gameTime
      && returned.lastReturn.accepted === predicted.accepted && returned.lastReturn.reason === predicted.reason;
    if (!equal && !mismatch) mismatch = { index: trace.length, action, expected: predicted,
      actual: { facts: returned.facts, level: returned.level, tick: returned.tick,
        elapsedTicks: returned.elapsedTicks, return: returned.lastReturn } };
    trace.push({ action: copy(action), before: panel.ref, after: returned.ref,
      reason: returned.lastReturn.reason, accepted: returned.lastReturn.accepted,
      tick: returned.tick, independentTransitionAgrees: equal });
    reference = predicted.state; current = actual;
  }
  const result = world.evaluation();
  return { observationBased: true, publicPolicyVerified: result.done && !mismatch,
    commands: result.commands, gameTicks: result.elapsedTicks, taskTicks: result.ticks,
    solved: result.done, reachedOfficialSubmit: result.done && trace.at(-1)?.reason === 'official_completion',
    examined: policy.state().examined, firstMismatch: mismatch, trace };
}

/** Audit a measured episode after execution. The subject never receives this
 * verdict or the private transition used to produce it. Failed subjects are
 * legitimate results; a valid audit establishes what was actually played.
 */
export function auditNativeEpisode(spec, episode) {
  const violations = [], plans = new Map(episode.plans.map(plan => [plan.revision, plan]));
  const observedPlans = new Set();
  let state = initialOracleState(), plannedEffectsChecked = 0, playedActionsChecked = 0;
  const compare = (a, b) => JSON.stringify(keyed(a)) === JSON.stringify(keyed(b));
  const fail = (kind, index, details) => violations.push({ kind, index, ...details });
  for (const [index, row] of episode.trace.entries()) {
    const plan = plans.get(row.ticket.decisionRevision), previous = episode.trace[index - 1];
    if (!plan) fail('missing_native_plan', index + 1, { revision: row.ticket.decisionRevision });
    else if (!sameCommand(plan.actions[row.ticket.actionIndex] ?? {}, row.command)) {
      fail('played_command_differs_from_ticketed_plan', index + 1, { planned: plan.actions[row.ticket.actionIndex], played: row.command });
    }
    if (previous && (!previous.after.accepted || !compare(previous.before.goal, previous.after.goal)
      || previous.level !== row.level) && previous.ticket.decisionRevision === row.ticket.decisionRevision) {
      fail('prefix_continued_after_boundary_or_contradiction', index + 1, { revision: row.ticket.decisionRevision });
    }
    if (row.level !== state.level || row.gameTick !== state.roomTime || !compare(row.before.facts, state.values)) {
      fail('public_prefix_disagrees_with_independent_physics', index + 1, { expected: state, actual: row.before });
    }
    if (plan?.effects.length && !observedPlans.has(plan.revision)) {
      observedPlans.add(plan.revision);
      let projected = copy(row.before.facts), tick = row.gameTick;
      for (const [position, effect] of plan.effects.entries()) {
        plannedEffectsChecked++;
        if (effect.start !== tick || effect.end <= tick || !satisfies(projected, effect.requires)
          || !satisfies(projected, effect.maintains)) {
          fail('invalid_planned_precondition', index + 1, { revision: plan.revision, position, effect, projected, tick });
        }
        if (effect.window && (tick + 1 < effect.window.start || effect.end > effect.window.end)) {
          fail('planned_effect_outside_window', index + 1, { revision: plan.revision, position, effect, tick });
        }
        const assignments = Object.fromEntries(Object.entries(effect.writes).map(([name, value]) =>
          [name, value !== null && typeof value === 'object' ? tick + value.tickOffset : value]));
        projected = rewritten(projected, assignments); tick = effect.end;
        if (!satisfies(projected, effect.maintains) || !effect.inquiry && !satisfies(projected, effect.confirmation)) {
          fail('invalid_planned_postcondition', index + 1, { revision: plan.revision, position, effect, projected });
        }
        if (effect.inquiry && position + 1 !== plan.effects.length) {
          fail('plan_assumes_an_unknown_inquiry_return', index + 1, { revision: plan.revision, position });
        }
      }
    }
    const expected = stepOracle(spec, state, row.command);
    playedActionsChecked++;
    if (!expected.allowed || row.elapsed !== expected.duration || !compare(row.after.facts, expected.state.values)
      || row.after.accepted !== expected.accepted || row.after.reason !== expected.reason) {
      fail('executed_return_disagrees_with_independent_physics', index + 1, { expected, actual: row.after });
    }
    if (row.animationFacts.length !== expected.frames.length || row.animationFacts.some((values, i) => !compare(values, expected.frames[i]?.facts ?? {}))) {
      fail('intermediate_return_disagrees_with_independent_physics', index + 1,
        { expected: expected.frames.map(frame => frame.facts), actual: row.animationFacts });
    }
    state = expected.state;
  }
  if (episode.commands !== state.commands || episode.gameTicks !== state.gameTime
    || episode.nativeTickets !== state.commands || episode.ownerRecords !== state.commands) {
    fail('actual_command_accounting_mismatch', state.commands, { expected: { commands: state.commands, gameTicks: state.gameTime },
      actual: { commands: episode.commands, gameTicks: episode.gameTicks, nativeTickets: episode.nativeTickets, ownerRecords: episode.ownerRecords } });
  }
  if (episode.solved !== state.won) fail('official_victory_mismatch', state.commands, { expected: state.won, actual: episode.solved });
  return { valid: violations.length === 0, plannedEffectsChecked, playedActionsChecked,
    officialWin: state.won, firstMismatch: violations[0] ?? null, violations };
}
