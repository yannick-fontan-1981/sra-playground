import { createHash } from 'node:crypto';
import { encodePanel } from './codec.mjs';

const clone = value => structuredClone(value);
const conditionsHold = (facts, conditions = []) => conditions.every(({ fact, value }) => facts[fact] === value);
const writeFacts = (facts, writes) => {
  const result = { ...facts };
  for (const [fact, value] of Object.entries(writes)) { if (value === null) delete result[fact]; else result[fact] = value; }
  return result;
};
const actionKey = command => JSON.stringify([command.action_ref, Object.entries(command.data ?? {}).sort(([left], [right]) => left.localeCompare(right))]);

/** Private evaluator. Never pass this object or its case into the subject. */
export function createWorld(spec) {
  const model = clone(spec);
  let level = 1, tick = 0, elapsedTicks = 0, commands = 0, done = false;
  let facts = { armed: false }, controls = [], goal = { id: 'acquire_control_from_public_returns', conditions: [{ fact: 'armed', value: true }] };
  let waited = false, successfulTrial = false, transferred = false, refused = false;
  let lastReturn = null, official = { outcome: null, reason: 'not_yet_submitted' };
  const trials = [], records = [];
  const scope = () => `p09-panel:level:${level}`;
  const publicControls = () => controls.map(control => ({ ...clone(control), scope: scope(), proofKey: `inscription:${scope()}:${control.id}` }));
  const snapshot = () => ({ version: 1, scope: scope(), level, tick, elapsedTicks,
    ref: `public-return:${commands}`, facts: clone(facts), controls: publicControls(), goal: clone(goal),
    available: ['ACTION1', 'ACTION2', 'ACTION5', 'ACTION6'],
    calibration: { waited, successfulTrial, transferred, tried: [...trials],
      stage: !waited ? 'wait' : !successfulTrial ? 'probe' : !transferred ? 'transfer' : 'complete' },
    lastReturn: clone(lastReturn), official: clone(official) });
  const frame = () => encodePanel(snapshot());
  const packet = (frames = [frame()]) => ({ frame_rows: clone(frames.at(-1)), frame_packet: clone(frames),
    level, levels_completed: done ? 2 : level - 1, state: done ? 'WIN' : commands >= model.budget.commands || elapsedTicks >= model.budget.ticks ? 'GAME_OVER' : 'NOT_FINISHED',
    step_index: commands, available_action_refs: ['ACTION1', 'ACTION2', 'ACTION5', 'ACTION6'],
    frame_hash: createHash('sha256').update(JSON.stringify(frames.at(-1))).digest('hex').slice(0, 16) });
  function step(command) {
    if (done || commands >= model.budget.commands || elapsedTicks >= model.budget.ticks) throw new Error('No action after the public terminal boundary.');
    command = typeof command === 'string' ? { action_ref: command, data: {} } : clone(command);
    if (!command || typeof command.action_ref !== 'string' || !command.data || typeof command.data !== 'object') throw new TypeError('A native command is required.');
    const before = clone(facts), beforeTick = tick, beforeLevel = level;
    commands++;
    let duration = 1, accepted = true, reason = 'observed_stationary_return', applied;
    const frames = [];
    if (level === 1) {
      if (command.action_ref === 'ACTION5') {
        if (waited && successfulTrial) {
          level = 2; tick = -1; facts = clone(model.initialFacts); controls = clone(model.controls); goal = clone(model.initialGoal); transferred = true;
          reason = 'official_calibration_complete'; official = { outcome: 'level_complete', reason };
        } else if (!successfulTrial && facts.armed === false) { waited = true; reason = 'counter_wait_stationary'; }
        else reason = 'stationary_wait_outside_counterfactual_state';
      } else if (['ACTION1', 'ACTION2'].includes(command.action_ref)) {
        if (!trials.includes(command.action_ref)) trials.push(command.action_ref);
        if (command.action_ref === model.private.positiveCommand) {
          facts.armed = true; successfulTrial = true; reason = 'opaque_control_changed_armed';
        } else reason = 'opaque_control_stationary';
      } else { accepted = false; reason = 'unavailable_calibration_control'; }
    } else if (command.action_ref === 'ACTION5') {
      reason = 'waited_for_public_window'; official = { outcome: null, reason: 'not_yet_submitted' };
    } else if (['ACTION1', 'ACTION2'].includes(command.action_ref)) {
      if (command.action_ref === model.private.positiveCommand) { facts.armed = true; reason = 'acquired_control_reused'; }
      else reason = 'opaque_control_stationary';
    } else {
      const visible = controls.find(control => actionKey(control.command) === actionKey(command));
      const rule = visible && model.private.rules.find(candidate => candidate.id === visible.id);
      if (!rule) { accepted = false; reason = 'unavailable_public_control'; }
      else {
        duration = rule.duration;
        if (!conditionsHold(before, rule.requires)) { accepted = false; reason = 'precondition_refused'; }
        else if (rule.at && !(tick >= rule.at.min && tick + duration <= rule.at.max)) { accepted = false; reason = 'window_refused'; }
        else if (!conditionsHold(before, rule.maintains)) { accepted = false; reason = 'maintenance_refused_at_departure'; }
        else {
          applied = rule;
          const refusal = model.private.refusal;
          if (!refused && refusal?.commandId === rule.id) {
            refused = true; facts.refused = true;
            controls = controls.filter(control => control.id !== rule.id).concat(clone(refusal.revealControls));
            goal = clone(refusal.goal);
            reason = 'official_goal_refused'; accepted = false;
            official = { outcome: 'refused', reason, requestedGoal: clone(goal) };
          } else {
            const after = writeFacts(before, rule.writes);
            const intermediate = (rule.intermediate ?? []).map(writes => writeFacts(before, writes));
            if (!conditionsHold(after, rule.maintains) || intermediate.some(state => !conditionsHold(state, rule.maintains))) {
              accepted = false; reason = 'maintenance_interrupted';
            } else {
              facts = after; reason = 'local_effect_confirmed';
              if (rule.submit && conditionsHold(facts, model.private.finalGoal)) {
                done = true; reason = 'official_completion'; official = { outcome: 'accepted', reason };
              } else official = { outcome: null, reason: 'not_yet_submitted' };
            }
          }
        }
      }
    }
    const finalFacts = clone(facts);
    for (let i = 1; i <= duration; i++) {
      tick++; elapsedTicks++;
      const changes = Object.keys({ ...before, ...finalFacts }).filter(fact => before[fact] !== finalFacts[fact]);
      lastReturn = { ref: `public-return:${commands}`, command: clone(command), before, after: clone(finalFacts), elapsed: duration,
        beforeTick, beforeLevel, accepted, reason, changes, finalFrame: i === duration };
      if (i < duration) facts = applied?.intermediate?.[i - 1] ? writeFacts(before, applied.intermediate[i - 1]) : clone(before);
      else facts = clone(finalFacts);
      frames.push(frame());
    }
    const result = packet(frames);
    records.push({ command, before: { level: beforeLevel, tick: beforeTick, facts: before }, after: snapshot(), packet: clone(result) });
    return result;
  }
  return Object.freeze({ read: () => packet(), step,
    evaluation: () => ({ commands, elapsedTicks, ticks: tick, level, done, refused, records: clone(records) }) });
}

