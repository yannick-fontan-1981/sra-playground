import { composePlan } from '../src/sic/effect-composer.ts';
import { predictActive } from './sic-active-lab.mjs';

const clone = value => structuredClone(value);
const fields = ['p0', 'p1', 'remote', 'selected', 'support', 'reserve'];
const factorsOf = value => value?.factors ?? value?.after?.factors ?? value;
const complete = factors => factors && fields.every(field => Number.isInteger(factors[field]));
const stateKey = state => JSON.stringify([state.stage, state.usedEffect, ...fields.map(field => state.factors[field])]);

/** This target is determined by public geometry before any candidate offer is examined. */
export function buildActiveCompositionScene(publicSpec, initial) {
  const factors = factorsOf(initial), destination = publicSpec.destinations.find(site => site.site !== factors?.p0);
  return { schema: 'sic-active-relay-scene-v1', support: { subject: 0, site: destination?.site ?? null },
    initial: clone(initial), rule: 'hold-support-while-arming-charging-loading-and-delivering' };
}

function proofFor(learned, command, availableRefs) {
  const candidate = learned.evidenceByCommand?.[command];
  const refs = Array.isArray(candidate) ? candidate : candidate?.returnIds;
  const available = new Set(availableRefs);
  return Array.isArray(refs) && refs.length && refs.every(ref => typeof ref === 'string' && available.has(ref)) ? refs : null;
}

function unanimousPrediction(publicSpec, factors, command, models) {
  if (!Array.isArray(models) || !models.length) return null;
  let agreed = null;
  for (const model of models) {
    const predicted = predictActive(publicSpec, factors, { kind: 'command', command }, model);
    if (!complete(predicted)) return null;
    if (agreed && fields.some(field => predicted[field] !== agreed[field])) return null;
    agreed = predicted;
  }
  return agreed;
}

/** Public-only P09 problem. Its interface deliberately cannot receive an executor or a hidden law. */
export function buildActiveCompositionProblem({ publicSpec, initial, scene = buildActiveCompositionScene(publicSpec, initial),
  learned, availableRefs = [], budget = { commands: 24, states: 4096 } }) {
  const factors = factorsOf(initial);
  if (!complete(factors) || !Number.isInteger(scene.support.site) || scene.support.subject !== 0) return null;
  if (factors.p0 === scene.support.site) return null;
  const holds = state => state.factors.p0 === scene.support.site;
  const holdCondition = { relation: 'the acquired receiver holds the relay support', holds };
  const initialState = { factors: clone(factors), stage: 'idle', usedEffect: false };
  return {
    initial: initialState,
    key: stateKey,
    goal: { relation: 'a new physical effect enabled the completed relay delivery',
      holds: state => state.stage === 'delivered' && state.usedEffect && holds(state) },
    budget,
    *choices(state) {
      if (state.stage === 'delivered') return;
      if (holds(state)) {
        const kind = { idle: 'arm-relay', armed: 'charge-relay', charged: 'load-cargo', loaded: 'deliver-cargo' }[state.stage];
        const stage = { idle: 'armed', armed: 'charged', charged: 'loaded', loaded: 'delivered' }[state.stage];
        if (kind) yield { action: { kind }, after: { ...state, stage }, maintains: [holdCondition],
          evidence: ['public:relay-rule'] };
        return;
      }
      if (state.stage !== 'idle') return;
      for (const command of publicSpec.commands) {
        const evidence = proofFor(learned, command, availableRefs);
        if (!evidence) continue;
        const after = unanimousPrediction(publicSpec, state.factors, command, learned.modelsByCommand?.[command]);
        if (!after || fields.every(field => after[field] === state.factors[field])) continue;
        yield { action: { kind: 'command', command }, after: { factors: after, stage: state.stage, usedEffect: true },
          requires: [{ relation: 'every compatible acquired law predicts the same current transition', holds: before =>
            unanimousPrediction(publicSpec, before.factors, command, learned.modelsByCommand[command]) !== null }],
          ensures: [{ relation: 'reserve remains nonnegative', holds: next => next.factors.reserve >= 0 }], evidence: [...evidence] };
      }
      for (const action of [{ kind: 'select', subject: 1 - state.factors.selected }, { kind: 'support' },
        ...(state.factors.reserve < 3 ? [{ kind: 'recharge' }] : [])]) {
        const after = predictActive(publicSpec, state.factors, action);
        yield { action, after: { ...state, factors: after }, evidence: ['public:' + action.kind + '-rule'] };
      }
    },
  };
}

/**
 * Evaluation-side relay interpreter, separate from the planning state. Unknown
 * commands execute in the supplied physical world. Relay gestures each spend one
 * real INSPECT tick, then the public relay law checks the returned physical support.
 * The callback receives only a public action, never a forecast, inferred receiver,
 * law, evidence list, or proposed terminal state.
 */
export function createActiveRelayExecutor({ initial, scene, executePhysical }) {
  if (typeof executePhysical !== 'function') throw new TypeError('Physical executor required');
  let observed = clone(initial), stage = 'idle', usedCommand = false, gestures = 0;
  return {
    step(action) {
      const before = clone(observed), physicalAction = ['arm-relay', 'charge-relay', 'load-cargo', 'deliver-cargo'].includes(action.kind)
        ? { kind: 'inspect' } : clone(action);
      const physicalReturn = executePhysical(physicalAction);
      observed = clone(physicalReturn?.after ?? physicalReturn);
      gestures++;
      const current = factorsOf(observed), previous = factorsOf(before);
      let invalid = null;
      if (!current || typeof current !== 'object') invalid = 'physical return is invalid';
      if (action.kind === 'command') usedCommand = true;
      if (physicalAction.kind === 'inspect' && action.kind !== 'inspect') {
        if (previous?.p0 !== scene.support.site || current?.p0 !== scene.support.site) invalid = 'support absent during relay gesture';
        let nextStage = stage;
        if (action.kind === 'arm-relay') { if (stage !== 'idle') invalid = 'relay already armed'; else nextStage = 'armed'; }
        else if (action.kind === 'charge-relay') { if (stage !== 'armed') invalid = 'relay not armed'; else nextStage = 'charged'; }
        else if (action.kind === 'load-cargo') { if (stage !== 'charged') invalid = 'relay not charged'; else nextStage = 'loaded'; }
        else if (action.kind === 'deliver-cargo') { if (stage !== 'loaded') invalid = 'cargo not loaded'; else nextStage = 'delivered'; }
        if (!invalid) stage = nextStage;
      }
      return { action: clone(action), physicalAction, physicalReturn: clone(physicalReturn), before, after: clone(observed), cost: 1,
        stage, usedCommand, gestures, invalid,
        officialVerdict: invalid ? 'rejected' : stage === 'delivered' && usedCommand ? 'accepted' : null };
    },
  };
}

export function verifyActiveComposition({ publicSpec, initial, learned, availableRefs = [], execute,
  scene = buildActiveCompositionScene(publicSpec, initial), budget = { commands: 24, states: 4096 } }) {
  const problem = buildActiveCompositionProblem({ publicSpec, initial, learned, availableRefs, scene, budget });
  const result = { planned: false, pass: false, success: false, usedEffect: false, gestures: 0,
    explored: null, usedEvidenceIds: [], scene: clone(scene), plan: [], executed: [], firstMismatch: null,
    native: { tested: 0, wins: 0 } };
  if (!problem) { result.firstMismatch = { reason: 'incomplete-public-initial-state-or-no-new-support' }; return result; }
  const plan = composePlan(problem);
  if (!plan) return result;
  result.planned = true;
  result.explored = plan.explored;
  result.plan = plan.effects.map(effect => ({ action: clone(effect.action), evidence: [...(effect.evidence ?? [])],
    requires: (effect.requires ?? []).map(condition => condition.relation), maintains: (effect.maintains ?? []).map(condition => condition.relation) }));
  // Planning is complete before the private physical callback is admitted.
  const replay = createActiveRelayExecutor({ initial, scene, executePhysical: execute });
  for (const [index, effect] of plan.effects.entries()) {
    const receipt = replay.step(effect.action);
    result.executed.push(receipt); result.gestures++;
    const observed = factorsOf(receipt.after);
    if (receipt.invalid || !observed || fields.some(field => observed[field] !== undefined && observed[field] !== effect.after.factors[field])) {
      result.firstMismatch = { index, action: clone(effect.action), reason: receipt.invalid ?? 'physical return contradicts acquired prediction',
        predicted: clone(effect.after.factors), observed: clone(observed) };
      return result;
    }
    if (receipt.stage !== effect.after.stage) {
      result.firstMismatch = { index, reason: 'physical relay stage contradicts planned order' }; return result;
    }
    if (effect.action.kind === 'command') {
      result.usedEffect = true;
      result.usedEvidenceIds.push(...(effect.evidence ?? []));
    }
  }
  result.usedEvidenceIds = [...new Set(result.usedEvidenceIds)];
  result.pass = result.success = result.usedEffect && result.executed.at(-1)?.officialVerdict === 'accepted'
    && complete(factorsOf(result.executed.at(-1)?.after));
  return result;
}
