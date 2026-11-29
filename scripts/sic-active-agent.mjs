/** The agent receives ONLY a public contract and a one-action executor.
 * No case id, family, seed, private law, private goal, or oracle enters here. */
import { ActiveEffectLedger, chooseActiveExperiment, compatiblePublicFactors, experimentIdentity, publicFactorKey } from '../src/sic/active-experiment.ts';
import { GoalHypothesisLedger } from '../src/sic/goal-hypothesis-ledger.ts';
import { activeActions, activeFacts, enumerateCommandHypotheses, goalHypotheses, predictActive } from './sic-active-lab.mjs';

export const ACTIVE_FACTOR_FIELDS = Object.freeze(['p0', 'p1', 'remote', 'selected', 'support', 'reserve']);
const copy = value => structuredClone(value);
const compact = factors => Object.fromEntries(Object.entries(factors).filter(([, value]) => value !== undefined));
const complete = factors => ACTIVE_FACTOR_FIELDS.every(field => Object.hasOwn(factors, field));
const same = (left, right) => publicFactorKey(left) === publicFactorKey(right);
const snapshot = observation => ({ ...copy(observation), factors: compact(observation.factors) });
const goalCandidates = pub => goalHypotheses(pub).map(hypothesis => ({ id: hypothesis.id,
  clauses: hypothesis.clauses.map(clause => ({ key: clause.field, equals: clause.equals })) }));

/** A finite public model grammar is a declared prior, never a true-law hint.
 * A planned route uses a command only after an actual observed witness and
 * unanimous predictions of the remaining explanations in that context. */
export function createActiveAgent(publicConfig, { policy = 'active', stateBudget = 30000 } = {}) {
  const pub = copy(publicConfig), grammar = enumerateCommandHypotheses(pub);
  const effects = new ActiveEffectLedger({ commands: pub.commands, hypotheses: grammar, fields: ACTIVE_FACTOR_FIELDS,
    predict: (model, before) => compact(predictActive(pub, before, { kind: 'command', command: '' }, model) ?? {}) });
  const goals = new GoalHypothesisLedger(goalCandidates(pub));
  const completed = new Set(), completedDecisions = new Set(), decisions = [], receipts = [], claims = [], goalTrials = [], contradictions = [];
  let observation = snapshot(pub.initial), full = complete(observation.factors) ? observation : null;
  let statesExamined = 0, usefulFirst = null, acceptedAt = null, pending = null;
  let serial = 0, stopped = null, expectedReturns = null;
  const hidden = pub.visibility.hiddenFactors.length > 0;

  function inspectOffer() {
    return { id: 'inspect-missing-public-factors', action: { kind: 'inspect' }, actions: [{ kind: 'inspect' }],
      context: publicFactorKey(observation.factors), cost: 1, predictions: [{ hypothesis: 'missing-observation', factors: {} }],
      evidenceRefs: [observation.ref], unlock: { need: 'observe missing factors before attributing a command effect',
        plan: [{ kind: 'inspect' }], evidenceRefs: [observation.ref] } };
  }

  function next(remainingBudget) {
    if (stopped || remainingBudget < 1) return null;
    if (!complete(observation.factors)) {
      const offer = inspectOffer();
      const choice = chooseActiveExperiment({ offers: [offer], remainingBudget });
      const immutable = copy({ ...choice, decision: ++serial, atGesture: receipts.length,
        beforeRef: observation.ref, actions: offer.actions, plannedActions: offer.actions, statesExamined });
      decisions.push(immutable);
      return copy(immutable);
    }
    full = observation;
    const start = full.factors, queue = [{ factors: start, route: [], refs: [] }], seen = new Map([[publicFactorKey(start), 0]]);
    const offers = [], acceptedOffers = [], searchLimit = Math.min(stateBudget, statesExamined + 4096);
    let cursor = 0;
    while (cursor < queue.length && statesExamined < searchLimit) {
      const entry = queue[cursor++]; statesExamined++;
      const routeCost = entry.route.length;
      if (routeCost + 1 > remainingBudget) continue;
      const context = publicFactorKey(entry.factors);
      for (const command of pub.commands) {
        const predictions = effects.forecasts(command, entry.factors);
        if (!predictions.length) continue;
        const actions = [...entry.route, { kind: 'command', command }, ...(hidden ? [{ kind: 'inspect' }] : [])];
        const offer = { id: 'measure:' + command, action: actions[0], actions, cost: actions.length,
          context, predictions, evidenceRefs: [...entry.refs],
          ...(entry.route.length ? { unlock: { need: 'reach a discriminating command context', plan: actions, evidenceRefs: entry.refs } } : {}) };
        offers.push(offer);
      }
      const forecast = goals.predict(compact(activeFacts(pub, entry.factors)));
      if (!forecast.modelRefuted) {
        const actions = [...entry.route, { kind: 'check' }];
        const offer = { id: 'test-official-goal', action: actions[0], actions, cost: actions.length, context,
          predictions: forecast.predictions.map(prediction => ({ hypothesis: prediction.hypothesisId,
            factors: prediction.verdict === 'unknown' ? {} : { officialVerdict: prediction.verdict } })),
          evidenceRefs: [...new Set([...entry.refs, ...forecast.evidenceRefs])],
        };
        // A known positive goal is a plan objective, not another information test.
        if (forecast.verdict === 'accepted' && offer.evidenceRefs.length) acceptedOffers.push({ ...offer,
          unlock: { need: 'obtain the predicted official acceptance', plan: actions, evidenceRefs: offer.evidenceRefs } });
        offers.push(offer);
      }
      if (routeCost >= remainingBudget - 1) continue;
      for (const action of activeActions(pub, entry.factors).filter(action => !['check', 'inspect'].includes(action.kind))) {
        let after, refs = [...entry.refs];
        if (action.kind === 'command') {
          const use = effects.predictUse(action.command, entry.factors, ACTIVE_FACTOR_FIELDS);
          if (use.status !== 'predicted') continue;
          after = use.factors; refs.push(...use.evidenceRefs);
        } else {
          after = predictActive(pub, entry.factors, action);
          refs.push(full.ref); // The public interface contract plus this observed setup.
        }
        if (!after || !complete(after) || same(after, entry.factors)) continue;
        const route = [...entry.route, action, ...(hidden ? [{ kind: 'inspect' }] : [])];
        const key = publicFactorKey(after);
        if (route.length >= remainingBudget || (seen.get(key) ?? Infinity) <= route.length) continue;
        seen.set(key, route.length);
        queue.push({ factors: after, route, refs: [...new Set(refs)] });
      }
    }
    let choice;
    if (policy === 'fixed-order') {
      // Comparator policy uses the same public grammar, observations, costs and
      // P05/goal updates. It does not use the outcome separation score.
      const eligible = offers.filter(offer => offer.cost <= remainingBudget && !completed.has(experimentIdentity(offer)))
        .sort((a, b) => a.cost - b.cost);
      const first = eligible.find(offer => new Set(offer.predictions.map(prediction => publicFactorKey(prediction.factors))).size > 1);
      if (first) choice = { offer: copy(first), reason: 'fixed_order_probe', experimentKey: experimentIdentity(first),
        hypothesisCount: first.predictions.length, worstRemaining: null, guaranteedEliminated: null };
    } else {
      // A physically complete candidate placement has a pending official test.
      // Resolve that goal hypothesis before disturbing the placement. This is
      // a public plan-unblocking priority, independent of the true goal/family.
      if (activeFacts(pub, start).occupied === true) {
        choice = chooseActiveExperiment({ offers: offers.filter(offer =>
          offer.id === 'test-official-goal' && offer.cost === 1), remainingBudget, completed });
      }
      choice ??= chooseActiveExperiment({ offers, remainingBudget, completed });
    }
    // Preparation prefixes must not masquerade as information gains when the
    // final probe is already observationally identical under every explanation.
    if (choice && choice.reason === 'unlock_witnessed_plan') {
      choice = chooseActiveExperiment({ offers: offers.map(({ unlock: _unlock, ...offer }) => offer), remainingBudget, completed });
    }
    if (!choice) {
      const shortest = acceptedOffers.filter(offer => offer.cost <= remainingBudget)
        .sort((a, b) => a.cost - b.cost)[0];
      if (shortest) choice = { offer: copy(shortest), reason: 'complete_predicted_goal',
        hypothesisCount: shortest.predictions.length, worstRemaining: shortest.predictions.length,
        guaranteedEliminated: 0, experimentKey: experimentIdentity(shortest) };
    }
    if (!choice) { stopped = statesExamined >= stateBudget ? 'state-budget' : 'no-justified-experiment'; return null; }
    const immutable = copy({ ...choice, decision: ++serial, atGesture: receipts.length,
      beforeRef: observation.ref, actions: choice.offer.actions.slice(0, 16),
      plannedActions: choice.offer.actions, statesExamined });
    decisions.push(immutable);
    return copy(immutable);
  }

  function receive(receipt, decision, { last = true } = {}) {
    const actual = copy(receipt);
    if (actual.before.ref !== observation.ref) throw new Error('A public receipt must follow the actual current observation.');
    receipts.push(actual);
    const unexpected = expectedReturns?.length && !expectedReturns.some(expected =>
      compatiblePublicFactors(expected, actual.after.factors));
    if (actual.action.kind === 'command') {
      if (!complete(actual.before.factors)) throw new Error('Inspect before assigning an incompletely observed command effect.');
      pending = { id: actual.id, command: actual.action.command, beforeRef: actual.before.ref,
        before: copy(actual.before.factors), commandReturnRef: actual.after.ref };
    }
    observation = snapshot(actual.after);
    if (complete(observation.factors)) {
      full = observation;
      if (pending) {
        const acquired = effects.observe({ id: pending.id, command: pending.command,
          beforeRef: pending.beforeRef, afterRef: observation.ref, before: pending.before, after: observation.factors });
        claims.push({ ...acquired, commandReturnRef: pending.commandReturnRef,
          observationSupport: [pending.beforeRef, pending.commandReturnRef, observation.ref] });
        if (acquired.eliminated.length && usefulFirst === null) usefulFirst = receipts.length;
        if (acquired.status === 'model_refuted') contradictions.push({ command: pending.command, returnRef: observation.ref });
        pending = null;
      }
    }
    if (unexpected || contradictions.length) {
      if (unexpected) contradictions.push({ action: actual.action, returnRef: actual.after.ref, kind: 'unexpected-prefix-return' });
      stopped = 'public-model-contradiction';
      return false;
    }
    if (actual.action.kind === 'check') {
      const trial = goalTrials.at(-1);
      if (!trial || trial.beforeRef !== actual.before.ref) throw new Error('Official goal verdict lacked a frozen trial.');
      // CHECK is publicly nonmutating. Its prior complete measurement remains
      // valid even if the check return masks one of those factors.
      const result = goals.record({ trialId: trial.id, returnRef: actual.after.ref,
        observedFacts: compact(activeFacts(pub, actual.before.factors)), officialVerdict: actual.after.officialVerdict ?? 'unknown',
        materialPlacement: actual.after.materialPlacement ?? 'unknown' });
      if (result.eliminated.length && usefulFirst === null) usefulFirst = receipts.length;
      if (actual.after.officialVerdict === 'accepted' && acceptedAt === null) acceptedAt = receipts.length;
      if (decision.reason === 'complete_predicted_goal' && actual.after.officialVerdict === 'accepted') stopped = 'goal-predicted-and-accepted';
    }
    if (last && decision.experimentKey) {
      completed.add(decision.experimentKey);
      completedDecisions.add(decision.decision);
    }
    return true;
  }

  function beforeAction(action) {
    if (complete(observation.factors)) {
      expectedReturns = action.kind === 'command'
        ? effects.forecasts(action.command, observation.factors).map(item => item.factors)
        : [predictActive(pub, observation.factors, action)];
    } else if (action.kind !== 'inspect') throw new Error('A physical prefix must inspect its unresolved return before continuing.');
    if (action.kind !== 'check') return;
    if (!complete(observation.factors)) throw new Error('Inspect before freezing a goal placement.');
    const trial = goals.freezeTrial({ id: 'goal-trial-' + (goalTrials.length + 1), beforeRef: observation.ref,
      expectedFacts: compact(activeFacts(pub, observation.factors)) });
    goalTrials.push(copy(trial));
  }

  function report() {
    const finished = decisions.filter(item => completedDecisions.has(item.decision));
    const physicalProbes = finished.filter(item => item.offer.id.startsWith('measure:'));
    const physicalKeys = physicalProbes.map(item => JSON.stringify([item.offer.context, item.offer.id]));
    return { policy, observation: copy(observation), receipts: copy(receipts), decisions: copy(decisions), claims: copy(claims),
      goalTrials: copy(goalTrials), goalRevisions: goals.history(), goalHypotheses: goals.remaining(),
      learned: { modelsByCommand: Object.fromEntries(pub.commands.map(command => [command, effects.hypotheses(command)])),
        evidenceByCommand: Object.fromEntries(pub.commands.map(command => [command,
          effects.history().filter(item => item.command === command && item.status === 'observed').map(item => item.afterRef)])) },
      gestures: receipts.length, statesExamined, firstUsefulGesture: usefulFirst, firstAcceptedGesture: acceptedAt,
      accepted: acceptedAt !== null, success: stopped === 'goal-predicted-and-accepted', stopped: stopped ?? 'gesture-budget',
      contradictions: copy(contradictions), completedDecisions: [...completedDecisions],
      repeatedExperiments: finished.length - new Set(finished.map(item => item.experimentKey)).size,
      repeatedPhysicalProbes: physicalKeys.length - new Set(physicalKeys).size,
      inspections: receipts.filter(item => item.action.kind === 'inspect').length };
  }
  return { next, receive, beforeAction, report };
}

export function runActiveEpisode(publicConfig, execute, options = {}) {
  const agent = createActiveAgent(publicConfig, options), budget = publicConfig.budget;
  let gestures = 0;
  while (gestures < budget) {
    const decision = agent.next(budget - gestures);
    if (!decision) break;
    if (decision.actions.length > budget - gestures) throw new Error('An experiment exceeds its remaining budget');
    for (const [index, action] of decision.actions.entries()) {
      agent.beforeAction(action);
      const receipt = execute(copy(action));
      const continued = agent.receive(receipt, decision, { last: index === decision.plannedActions.length - 1 });
      gestures++;
      if (!continued) break;
    }
    if (agent.report().stopped === 'goal-predicted-and-accepted') break;
  }
  return agent.report();
}
