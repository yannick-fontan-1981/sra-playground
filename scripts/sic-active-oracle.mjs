/**
 * Independent evaluator for the generated active P04/P05 laboratory.
 *
 * This module imports neither the generator/simulator nor a SIC learner. Hidden
 * laws and goal predicates are used only here, after public decisions have been
 * made. Its BFS certifies PHYSICAL reachability in the actual world; it does not
 * certify an optimal public-information experiment policy.
 */
const clone = value => structuredClone(value);
const fields = ['p0', 'p1', 'selected', 'remote', 'support', 'reserve'];
const modelKinds = new Set(['move', 'joint', 'swap', 'remote', 'coupled', 'supported', 'resource']);
const goalKinds = new Set(['matching', 'crossed', 'either', 'occupied']);
const normalize = value => Array.isArray(value) ? value.map(normalize)
  : value && typeof value === 'object'
    ? Object.fromEntries(Object.keys(value).sort().map(key => [key, normalize(value[key])])) : value;
const equal = (a, b) => JSON.stringify(normalize(a)) === JSON.stringify(normalize(b));
const mod = (value, size) => ((value % size) + size) % size;

export function validateActiveOracleContract(spec) {
  const errors = [], pub = spec?.publicSpec, hidden = spec?.privateSpec;
  if (spec?.schema !== 'sic-active-case-v1' || pub?.schema !== 'sic-active-public-v1') errors.push('unsupported-schema');
  if (!Number.isSafeInteger(pub?.size) || pub.size < 3) errors.push('invalid-ring-size');
  if (!Array.isArray(pub?.commands) || !pub.commands.length || new Set(pub.commands).size !== pub.commands.length
    || pub.commands.some(command => typeof command !== 'string' || !command)) errors.push('invalid-command-catalogue');
  if (!Array.isArray(pub?.destinations) || pub.destinations.length !== 2
    || pub.destinations.some(destination => !Number.isSafeInteger(destination.site)
      || destination.site < 0 || destination.site >= pub.size)
    || pub.destinations[0].site === pub.destinations[1].site) errors.push('invalid-destinations');
  if (!Number.isSafeInteger(pub?.budget) || pub.budget < 1) errors.push('invalid-command-budget');
  if (!Array.isArray(pub?.visibility?.hiddenFactors)
    || pub.visibility.hiddenFactors.some(field => !fields.includes(field))) errors.push('invalid-observation-mask');
  if (!hidden?.initial || fields.some(field => !Number.isSafeInteger(hidden.initial[field]))) errors.push('incomplete-private-initial-state');
  if (hidden?.initial) {
    const s = hidden.initial;
    if (![s.p0, s.p1].every(position => position >= 0 && position < pub?.size)
      || ![s.selected, s.remote, s.support].every(bit => bit === 0 || bit === 1)
      || s.reserve < 0 || s.reserve > 3) errors.push('invalid-private-initial-state');
  }
  if (!goalKinds.has(hidden?.goal?.kind) || ![null, 0, 1].includes(hidden?.goal?.remote)) errors.push('invalid-private-goal');
  if (!hidden?.laws || !pub?.commands?.every(command => {
    const law = hidden.laws[command];
    return law && modelKinds.has(law.kind)
      && (['swap', 'remote'].includes(law.kind) || Number.isSafeInteger(law.delta) && law.delta !== 0)
      && (['swap', 'remote', 'joint'].includes(law.kind) || ['selected', 0, 1].includes(law.receiver));
  })) errors.push('incomplete-private-laws');
  return errors;
}

/** One independent physical transition. No observation, learner or goal input. */
export function oracleActiveTransition(publicSpec, before, action, laws) {
  const state = clone(before);
  if (action?.kind === 'select') {
    if (action.subject !== 0 && action.subject !== 1) throw new Error('Unavailable selected subject');
    state.selected = action.subject;
  } else if (action?.kind === 'support') state.support = state.support ? 0 : 1;
  else if (action?.kind === 'recharge') state.reserve = 3;
  else if (action?.kind === 'inspect' || action?.kind === 'check') { /* measurement only */ }
  else if (action?.kind === 'command') {
    if (!publicSpec.commands.includes(action.command)) throw new Error('Unavailable opaque command');
    const law = laws[action.command];
    if (!law) throw new Error('Missing evaluator law');
    const receiver = law.receiver === 'selected' ? state.selected : law.receiver;
    const position = receiver === 0 ? 'p0' : 'p1';
    if (law.kind === 'swap') [state.p0, state.p1] = [state.p1, state.p0];
    else if (law.kind === 'remote') state.remote = state.remote ? 0 : 1;
    else if (law.kind === 'joint') {
      state.p0 = mod(state.p0 + law.delta, publicSpec.size);
      state.p1 = mod(state.p1 + (law.opposed ? -law.delta : law.delta), publicSpec.size);
    } else {
      const canMove = law.kind !== 'supported' || state.support === 1;
      const hasResource = law.kind !== 'resource' || state.reserve > 0;
      if (canMove && hasResource) {
        state[position] = mod(state[position] + law.delta, publicSpec.size);
        if (law.kind === 'resource') state.reserve--;
        if (law.kind === 'coupled') state.remote = state.remote ? 0 : 1;
      }
    }
  } else throw new Error('Unavailable action kind');
  return state;
}

export function oracleActiveFacts(publicSpec, state) {
  const [first, second] = publicSpec.destinations.map(destination => destination.site);
  const positionsKnown = typeof state.p0 === 'number' && typeof state.p1 === 'number';
  return {
    matching: positionsKnown ? state.p0 === first && state.p1 === second : null,
    crossed: positionsKnown ? state.p0 === second && state.p1 === first : null,
    either: positionsKnown ? state.p0 === first || state.p1 === first : null,
    occupied: positionsKnown ? state.p0 !== state.p1 && [first, second].every(site => state.p0 === site || state.p1 === site) : null,
    remote: typeof state.remote === 'number' ? state.remote : null,
  };
}

export function oracleActiveGoal(publicSpec, state, goal) {
  const facts = oracleActiveFacts(publicSpec, state);
  const placement = facts[goal.kind];
  if (placement === false) return false;
  if (goal.remote !== null && facts.remote !== null && goal.remote !== facts.remote) return false;
  if (placement === null || goal.remote !== null && facts.remote === null) return null;
  return placement === true;
}

/** Independent observation interpreter, including the one-return INSPECT mask. */
export function createActiveOracleWorld(spec, { prefix = 'episode' } = {}) {
  const errors = validateActiveOracleContract(spec);
  if (errors.length) throw new Error(errors.join(', '));
  const source = clone(spec), pub = source.publicSpec;
  let state = clone(source.privateSpec.initial), tick = 0, lastKind = null, verdict = null;
  const observation = () => {
    const factors = Object.fromEntries(fields.filter(field => lastKind === 'inspect'
      || !pub.visibility.hiddenFactors.includes(field)).map(field => [field, state[field]]));
    return { ref: `${prefix}:o${tick}`, tick, factors,
      officialVerdict: verdict, materialPlacement: oracleActiveFacts(pub, factors).occupied };
  };
  return {
    observation,
    step(action) {
      if (tick >= pub.budget) throw new Error('Active episode command budget exhausted');
      const before = observation();
      state = oracleActiveTransition(pub, state, clone(action), source.privateSpec.laws);
      tick++;
      lastKind = action.kind;
      verdict = action.kind === 'check' ? oracleActiveGoal(pub, state, source.privateSpec.goal) ? 'accepted' : 'rejected' : null;
      return { id: `${prefix}:r${tick}`, action: clone(action), before, after: observation(), cost: 1 };
    },
  };
}

/** Only deltas whose two endpoints were actually visible can become evidence. */
export function oracleVisibleActiveChanges(before, after) {
  const changes = [], unknown = [];
  for (const field of fields) {
    if (!Object.hasOwn(before.factors, field) || !Object.hasOwn(after.factors, field)) { unknown.push(field); continue; }
    if (before.factors[field] !== after.factors[field]) changes.push({ field, before: before.factors[field], after: after.factors[field] });
  }
  return { changes, unknown };
}

/** Replay supplied receipts; discrepancies are never repaired from hidden data. */
export function verifyActiveReplay(spec, history, { prefix = 'episode', budget = spec.publicSpec.budget } = {}) {
  const errors = [], world = createActiveOracleWorld(spec, { prefix });
  if (history.length > budget) errors.push({ kind: 'command-budget-exceeded', actual: history.length, budget });
  let accepted = 0;
  for (let index = 0; index < history.length; index++) {
    const receipt = history[index];
    let expected;
    try { expected = world.step(receipt.action); }
    catch (error) { errors.push({ kind: 'illegal-action', index, detail: error.message }); break; }
    for (const field of ['id', 'action', 'before', 'after', 'cost']) if (!equal(expected[field], receipt[field])) {
      errors.push({ kind: 'receipt-mismatch', index, field, expected: expected[field], actual: receipt[field] });
    }
    if (expected.after.officialVerdict === 'accepted') accepted++;
  }
  return { valid: errors.length === 0, errors, gestures: history.length, accepted, finalObservation: world.observation() };
}

/** Validate the actual observational support for every P05 contextual receipt.
 * A paid INSPECT can expose the unchanged post-command state. It cannot bridge
 * another physical gesture, or replace the original command's identity. */
export function verifyActiveEffectClaims(history, claims) {
  const errors = [], observations = new Map(), commands = new Map();
  const addObservation = (observation, position) => {
    const old = observations.get(observation.ref);
    if (old && !equal(old.observation, observation)) errors.push({ kind: 'conflicting-observation-alias', ref: observation.ref });
    else observations.set(observation.ref, { observation, position });
  };
  history.forEach((receipt, index) => {
    addObservation(receipt.before, index); addObservation(receipt.after, index + 1);
    if (receipt.action.kind === 'command') commands.set(receipt.id, { receipt, index });
  });
  let multiObject = 0, localAndRemote = 0, stationary = 0, justified = 0;
  const claimed = new Set();
  for (const claim of claims) {
    const startErrorCount = errors.length, original = commands.get(claim.id);
    if (claimed.has(claim.id)) errors.push({ kind: 'duplicate-effect-claim', id: claim.id });
    claimed.add(claim.id);
    const before = observations.get(claim.beforeRef), after = observations.get(claim.afterRef);
    if (!original || original.receipt.action.command !== claim.command) errors.push({ kind: 'unexecuted-effect-command', id: claim.id });
    if (!before || !after) errors.push({ kind: 'missing-effect-observation', id: claim.id });
    if (original && before && after) {
      if (before.position > original.index || after.position <= original.index) errors.push({ kind: 'effect-observations-out-of-order', id: claim.id });
      const beforeBridge = history.slice(before.position, original.index);
      const afterBridge = history.slice(original.index + 1, after.position);
      if ([...beforeBridge, ...afterBridge].some(receipt => !['inspect', 'check'].includes(receipt.action.kind))) {
        errors.push({ kind: 'intervening-physical-action', id: claim.id });
      }
      if (!equal(claim.before, before.observation.factors) || !equal(claim.after, after.observation.factors)) {
        errors.push({ kind: 'unobserved-effect-endpoint', id: claim.id });
      }
      const visible = oracleVisibleActiveChanges(before.observation, after.observation);
      const expectedChanges = visible.changes.map(item => ({ field: item.field, from: item.before, to: item.after }))
        .sort((a, b) => a.field.localeCompare(b.field));
      const actualChanges = [...claim.changes].sort((a, b) => a.field.localeCompare(b.field));
      if (!equal(expectedChanges, actualChanges)) errors.push({ kind: 'incorrect-visible-effect', id: claim.id,
        expected: expectedChanges, actual: actualChanges });
      if (!equal([...visible.unknown].sort(), [...claim.unobserved].sort())) errors.push({ kind: 'incorrect-unknown-fields', id: claim.id });
      if (expectedChanges.some(item => item.field === 'p0') && expectedChanges.some(item => item.field === 'p1')) multiObject++;
      if (expectedChanges.some(item => ['p0', 'p1'].includes(item.field)) && expectedChanges.some(item => item.field === 'remote')) localAndRemote++;
      if (!expectedChanges.length) stationary++;
    }
    if (claim.status !== (claim.compatible.length ? 'observed' : 'model_refuted')) errors.push({ kind: 'unsupported-model-status', id: claim.id });
    if (errors.length === startErrorCount) justified++;
  }
  return { valid: errors.length === 0, errors, claims: claims.length, justified, multiObject, localAndRemote, stationary,
    commandReturns: commands.size, unclaimedCommandReturns: [...commands.keys()].filter(id => !claimed.has(id)).length };
}

function* completePublicState(publicSpec, visible) {
  const domains = { p0: Array.from({ length: publicSpec.size }, (_, i) => i),
    p1: Array.from({ length: publicSpec.size }, (_, i) => i), selected: [0, 1], remote: [0, 1], support: [0, 1], reserve: [0, 1, 2, 3] };
  const state = {};
  function* expand(index) {
    if (index === fields.length) { yield clone(state); return; }
    const field = fields[index];
    for (const value of Object.hasOwn(visible, field) ? [visible[field]] : domains[field]) {
      state[field] = value;
      yield* expand(index + 1);
    }
  }
  yield* expand(0);
}

/** Refutation audit uses independently enumerated completions of missing
 * observations. No hidden actual state is used to reject a public hypothesis. */
export function verifyActiveModelEliminations(publicSpec, history, claims, publicModels) {
  const errors = [], byId = new Map(publicModels.map(model => [model.id, model]));
  const current = new Map(publicSpec.commands.map(command => [command, new Set(byId.keys())]));
  const positions = new Map(history.map((receipt, index) => [receipt.id, index + 1]));
  const observationPositions = new Map(history.map((receipt, index) => [receipt.after.ref, index + 1]));
  let justifiedEliminations = 0, usefulReturns = 0, firstUsefulGesture = null, firstCommandGesture = null;
  for (const claim of claims) {
    const prior = current.get(claim.command);
    if (!prior) { errors.push({ kind: 'unknown-claim-command', id: claim.id }); continue; }
    const survivors = new Set(claim.compatible), eliminated = [...prior].filter(id => !survivors.has(id));
    if ([...survivors].some(id => !prior.has(id))) errors.push({ kind: 'unjustified-hypothesis-reintroduction', id: claim.id });
    if (!equal([...claim.eliminated].sort(), [...eliminated].sort())) errors.push({ kind: 'incorrect-elimination-list', id: claim.id });
    let justifiedHere = 0;
    for (const id of eliminated) {
      const model = byId.get(id);
      if (!model) { errors.push({ kind: 'unknown-eliminated-model', id: claim.id, model: id }); continue; }
      let compatible = false;
      for (const before of completePublicState(publicSpec, claim.before)) {
        const after = oracleActiveTransition(publicSpec, before, { kind: 'command', command: claim.command }, { [claim.command]: model });
        if (Object.entries(claim.after).every(([field, value]) => after[field] === value)) { compatible = true; break; }
      }
      if (compatible) errors.push({ kind: 'unsupported-model-elimination', id: claim.id, model: id });
      else justifiedHere++;
    }
    if (justifiedHere) {
      usefulReturns++;
      firstUsefulGesture ??= observationPositions.get(claim.afterRef) ?? null;
      firstCommandGesture ??= positions.get(claim.id) ?? null;
    }
    justifiedEliminations += justifiedHere;
    current.set(claim.command, survivors);
  }
  return { valid: errors.length === 0, errors, justifiedEliminations, usefulReturns, firstUsefulGesture,
    firstEvidenceGesture: firstUsefulGesture, firstCommandGesture };
}

function independentGoalForecast(candidate, observed) {
  let missing = false;
  for (const clause of candidate.clauses) {
    const key = clause.key ?? clause.field;
    if (!Object.hasOwn(observed, key)) missing = true;
    else if (observed[key] !== clause.equals) return 'rejected';
  }
  return missing ? 'unknown' : 'accepted';
}

/** P13/goal revision audit uses public predicates and official CHECK returns.
 * A negative material placement refutes only alternatives that predicted it
 * accepted. No evaluator-only true-goal id is needed to check that inference. */
export function verifyActiveGoalRevisions(publicSpec, trace, publicCandidates = null) {
  const candidates = publicCandidates ?? ['matching', 'crossed', 'either', 'occupied'].flatMap(kind => [null, 0, 1].map(remote => ({
    id: `goal-${kind}-${remote ?? 'any'}`,
    clauses: [{ key: kind, equals: true }, ...(remote === null ? [] : [{ key: 'remote', equals: remote }])],
  })));
  const errors = [], remaining = new Set(candidates.map(candidate => candidate.id));
  const trials = trace.goalTrials ?? [], revisions = trace.goalRevisions ?? [];
  const checks = trace.receipts.map((receipt, index) => ({ receipt, gesture: index + 1 })).filter(({ receipt }) => receipt.action.kind === 'check');
  if (trials.length !== checks.length || revisions.length !== checks.length) errors.push({ kind: 'unpaired-goal-trial-or-return' });
  const seenTrials = new Set(), evidenceRefs = [];
  let firstEvidenceGesture = null, justifiedEliminations = 0, rejectedMaterialPlacements = 0;
  for (let index = 0; index < checks.length; index++) {
    const { receipt, gesture } = checks[index], trial = trials[index], revision = revisions[index];
    if (!trial || !revision) continue;
    if (seenTrials.has(trial.id)) errors.push({ kind: 'reused-goal-trial-id', id: trial.id });
    seenTrials.add(trial.id);
    if (trial.beforeRef !== receipt.before.ref || revision.beforeRef !== receipt.before.ref
      || revision.returnRef !== receipt.after.ref || revision.trialId !== trial.id) errors.push({ kind: 'wrong-goal-observation-reference', id: trial.id });
    if (trial.revision !== index || revision.forecastRevision !== index || revision.revision !== index + 1) {
      errors.push({ kind: 'incorrect-goal-revision-order', id: trial.id });
    }
    const beforeFacts = Object.fromEntries(Object.entries(oracleActiveFacts(publicSpec, receipt.before.factors)).filter(([, value]) => value !== null));
    if (!equal(trial.expectedFacts, beforeFacts)) errors.push({ kind: 'unobserved-pre-action-goal-fact', id: trial.id });
    const predicted = candidates.filter(candidate => remaining.has(candidate.id)).map(candidate => ({ hypothesisId: candidate.id,
      verdict: independentGoalForecast(candidate, trial.expectedFacts) }));
    const first = predicted[0]?.verdict;
    const forecast = first && predicted.every(item => item.verdict === first) ? first : 'unknown';
    if (!equal(predicted, trial.predictions) || trial.verdict !== forecast || trial.modelRefuted !== (remaining.size === 0)) {
      errors.push({ kind: 'incorrect-frozen-goal-forecast', id: trial.id });
    }
    if (!equal(trial.evidenceRefs, evidenceRefs)) errors.push({ kind: 'future-or-missing-goal-evidence', id: trial.id });
    // CHECK is a known measurement-only command. Its pre-action observation is
    // still a valid measured endpoint when the verdict return masks a factor.
    const observedFacts = Object.fromEntries(Object.entries(oracleActiveFacts(publicSpec,
      { ...receipt.before.factors, ...receipt.after.factors })).filter(([, value]) => value !== null));
    const officialVerdict = receipt.after.officialVerdict ?? 'unknown';
    const materialPlacement = receipt.after.materialPlacement ?? 'unknown';
    const realized = Object.entries(trial.expectedFacts).every(([key, value]) => Object.hasOwn(observedFacts, key) && observedFacts[key] === value);
    if (!equal(revision.observedFacts, observedFacts) || revision.officialVerdict !== officialVerdict
      || revision.materialPlacement !== materialPlacement || revision.forecastRealized !== realized) {
      errors.push({ kind: 'incorrect-observed-goal-return', id: trial.id });
    }
    const eliminated = realized && officialVerdict !== 'unknown'
      ? predicted.filter(item => item.verdict !== 'unknown' && item.verdict !== officialVerdict).map(item => item.hypothesisId) : [];
    for (const id of eliminated) remaining.delete(id);
    if (!equal([...revision.eliminated].sort(), [...eliminated].sort())
      || !equal([...revision.remaining].sort(), [...remaining].sort())) errors.push({ kind: 'unsupported-goal-elimination', id: trial.id });
    if (eliminated.length) { firstEvidenceGesture ??= gesture; justifiedEliminations += eliminated.length; }
    if (realized && officialVerdict !== 'unknown') evidenceRefs.push(receipt.after.ref);
    if (materialPlacement === true && officialVerdict === 'rejected') rejectedMaterialPlacements++;
  }
  if (trace.goalHypotheses && !equal(trace.goalHypotheses.map(candidate => candidate.id).sort(), [...remaining].sort())) {
    errors.push({ kind: 'incorrect-final-goal-alternatives' });
  }
  return { valid: errors.length === 0, errors, trials: checks.length, justifiedEliminations, firstEvidenceGesture,
    rejectedMaterialPlacements, remaining: [...remaining], evidenceRefs };
}

/** Exhaustive compatible-observation search, not the production partition code. */
export function oracleActivePredictionSurvivors(predictions) {
  if (!Array.isArray(predictions) || !predictions.length
    || new Set(predictions.map(item => item.hypothesis)).size !== predictions.length) throw new Error('Invalid public forecast alternatives');
  const keys = [...new Set(predictions.flatMap(item => Object.keys(item.factors)))];
  const memo = new Map();
  const visit = (remaining, index) => {
    if (index === keys.length || remaining.length < 2) return remaining.length;
    const signature = index + ':' + remaining.join(',');
    if (memo.has(signature)) return memo.get(signature);
    const key = keys[index], values = [...new Set(remaining.filter(i => Object.hasOwn(predictions[i].factors, key))
      .map(i => predictions[i].factors[key]))];
    if (!values.length) return visit(remaining, index + 1);
    let largest = 0;
    for (const value of values) {
      const compatible = remaining.filter(i => !Object.hasOwn(predictions[i].factors, key) || predictions[i].factors[key] === value);
      largest = Math.max(largest, visit(compatible, index + 1));
    }
    memo.set(signature, largest);
    return largest;
  };
  return visit(predictions.map((_, index) => index), 0);
}

/** Audit a frozen P04 offer against its stated public forecasts and past refs.
 * Forecast truth is separately checked by world replay; a self-reported label
 * alone never certifies usefulness. Conservative information bounds are legal. */
export function verifyActiveDecision(decision, { availableRefs = [], remainingBudget = Infinity } = {}) {
  if (!decision) return { valid: false, errors: ['missing-decision'] };
  const errors = [], offer = decision.offer;
  if (!offer || !Number.isSafeInteger(offer.cost) || offer.cost < 1 || offer.cost > remainingBudget) errors.push('invalid-or-unaffordable-offer');
  if (!offer) return { valid: false, errors };
  const available = new Set(availableRefs);
  if (offer.evidenceRefs.some(ref => !available.has(ref))) errors.push('future-or-missing-decision-evidence');
  let worstRemaining;
  try { worstRemaining = oracleActivePredictionSurvivors(offer.predictions); }
  catch (error) { return { valid: false, errors: [...errors, error.message] }; }
  const count = offer.predictions.length;
  if (decision.hypothesisCount !== count || decision.worstRemaining < worstRemaining || decision.worstRemaining > count
    || decision.guaranteedEliminated !== count - decision.worstRemaining) errors.push('overstated-discrimination');
  if (decision.reason === 'separate_hypotheses') {
    if (decision.guaranteedEliminated < 1) errors.push('uninformative-separation');
  } else if (decision.reason === 'unlock_witnessed_plan') {
    if (!offer.unlock?.need || !offer.unlock.plan?.length || !offer.unlock.evidenceRefs?.length
      || offer.unlock.evidenceRefs.some(ref => !available.has(ref))) errors.push('unsupported-plan-unlock');
  } else errors.push('unknown-decision-reason');
  return { valid: errors.length === 0, errors, exactWorstRemaining: worstRemaining,
    guaranteedEliminated: count - worstRemaining, declaredGuaranteedEliminated: decision.guaranteedEliminated };
}

/** Audit every selected offer against the finite PUBLIC model grammar and the
 * proofs available before it was chosen. The actual private law is not an input.
 * Preparation commands must be unanimously predicted by acquired alternatives;
 * the final experiment is allowed to have several possible outcomes. */
export function verifyActiveDecisionTrace(publicSpec, trace, publicModels, publicGoalCandidates = null) {
  const candidates = publicGoalCandidates ?? ['matching', 'crossed', 'either', 'occupied'].flatMap(kind => [null, 0, 1].map(remote => ({
    id: `goal-${kind}-${remote ?? 'any'}`, clauses: [{ key: kind, equals: true },
      ...(remote === null ? [] : [{ key: 'remote', equals: remote }])],
  })));
  const errors = [], rows = [], byId = new Map(publicModels.map(model => [model.id, model]));
  const observationPositions = new Map(trace.receipts.map((receipt, index) => [receipt.after.ref, index + 1]));
  const initial = trace.receipts[0]?.before ?? publicSpec.initial;
  observationPositions.set(initial.ref, 0);
  const repeated = new Set();
  let repeatedExperiments = 0, completedExperiments = 0;
  for (const decision of trace.decisions) {
    const local = [], at = decision.atGesture, offer = decision.offer;
    const before = at === 0 ? initial : trace.receipts[at - 1]?.after;
    if (!Number.isSafeInteger(at) || at < 0 || at > trace.receipts.length || !before || decision.beforeRef !== before.ref) {
      errors.push({ kind: 'decision-outside-public-prefix', decision: decision.decision }); continue;
    }
    const availableRefs = [initial.ref, ...trace.receipts.slice(0, at).map(receipt => receipt.after.ref)];
    if (['separate_hypotheses', 'unlock_witnessed_plan'].includes(decision.reason)) {
      const partition = verifyActiveDecision(decision, { availableRefs, remainingBudget: publicSpec.budget - at });
      local.push(...partition.errors);
    } else if (!['fixed_order_probe', 'complete_predicted_goal'].includes(decision.reason)) local.push('unsupported-decision-reason');
    if (!offer?.actions?.length || offer.cost !== offer.actions.length || offer.cost > publicSpec.budget - at
      || !equal(offer.actions, decision.plannedActions)) local.push('incorrect-experiment-gesture-cost');
    const executedPrefixMatches = equal(trace.receipts.slice(at, at + decision.actions.length).map(receipt => receipt.action), decision.actions)
      && equal(decision.actions, offer.actions.slice(0, decision.actions.length));
    if (!executedPrefixMatches) local.push('executed-prefix-differs-from-decision');
    // A committed prefix of at most sixteen gestures may end before the probe.
    // Replanning that unfinished experiment is not a repeated experiment. Derive
    // completion from the real receipts, never the learner's completion counter.
    const completedExperiment = decision.actions.length === decision.plannedActions.length
      && equal(offer.actions, decision.plannedActions) && executedPrefixMatches;
    if (offer.evidenceRefs.some(ref => !availableRefs.includes(ref))) local.push('future-offer-evidence');
    const observedClaims = trace.claims.filter(claim => (observationPositions.get(claim.afterRef) ?? Infinity) <= at);
    const models = new Map(publicSpec.commands.map(command => [command, new Set(byId.keys())]));
    for (const claim of observedClaims) models.set(claim.command, new Set(claim.compatible));
    let goalIds = new Set(candidates.map(candidate => candidate.id));
    for (const revision of trace.goalRevisions ?? []) if ((observationPositions.get(revision.returnRef) ?? Infinity) <= at) {
      goalIds = new Set(revision.remaining);
    }
    if (offer.id === 'inspect-missing-public-factors') {
      if (fields.every(field => Object.hasOwn(before.factors, field)) || !equal(offer.actions, [{ kind: 'inspect' }])) local.push('unnecessary-or-false-inspection');
      rows.push({ decision: decision.decision, valid: local.length === 0, reason: 'paid-observation', completedExperiment, errors: local });
      errors.push(...local.map(kind => ({ kind, decision: decision.decision })));
      continue;
    }
    let context;
    try { context = Object.fromEntries(JSON.parse(offer.context)); }
    catch { local.push('invalid-public-experiment-context'); }
    if (!context || fields.some(field => !Number.isInteger(context[field]))) {
      local.push('incomplete-public-experiment-context');
      errors.push(...local.map(kind => ({ kind, decision: decision.decision })));
      continue;
    }
    const finalIndex = offer.actions.findLastIndex(action => action.kind !== 'inspect');
    const probe = offer.actions[finalIndex];
    let prepared = clone(before.factors);
    for (const action of offer.actions.slice(0, finalIndex)) {
      if (action.kind === 'command') {
        const alternatives = [...(models.get(action.command) ?? [])].map(id => byId.get(id));
        const measured = observedClaims.some(claim => claim.command === action.command && claim.status === 'observed');
        if (!measured || !alternatives.length) { local.push('unacquired-preparation-command'); break; }
        const outcomes = alternatives.map(model => oracleActiveTransition(publicSpec, prepared, action, { [action.command]: model }));
        if (outcomes.some(outcome => !equal(outcome, outcomes[0]))) { local.push('ambiguous-preparation-command'); break; }
        prepared = outcomes[0];
      } else prepared = oracleActiveTransition(publicSpec, prepared, action, {});
    }
    if (!equal(prepared, context)) local.push('forecast-context-not-reached-by-witnessed-prefix');
    if (offer.id.startsWith('measure:')) {
      const command = offer.id.slice('measure:'.length);
      if (probe?.kind !== 'command' || probe.command !== command) local.push('forecast-for-different-command');
      const compatible = models.get(command) ?? new Set();
      if (!equal(offer.predictions.map(prediction => prediction.hypothesis).sort(), [...compatible].sort())) local.push('forecast-omits-compatible-command-model');
      for (const prediction of offer.predictions) {
        const model = byId.get(prediction.hypothesis);
        if (!model) { local.push('forecast-uses-unknown-command-model'); continue; }
        const expected = oracleActiveTransition(publicSpec, context, { kind: 'command', command }, { [command]: model });
        if (!equal(expected, prediction.factors)) local.push('incorrect-public-command-forecast');
      }
      // A masked post-command return only reveals these complete forecasts after
      // the explicitly charged INSPECT at the end of this experiment.
      if (publicSpec.visibility.hiddenFactors.length && offer.actions.at(-1)?.kind !== 'inspect') local.push('forecast-uses-unobserved-post-command-factor');
    } else if (offer.id === 'test-official-goal') {
      if (probe?.kind !== 'check') local.push('goal-experiment-without-official-check');
      const goalFacts = Object.fromEntries(Object.entries(oracleActiveFacts(publicSpec, context)).filter(([, value]) => value !== null));
      const expected = candidates.filter(candidate => goalIds.has(candidate.id)).map(candidate => ({ hypothesis: candidate.id,
        factors: { officialVerdict: independentGoalForecast(candidate, goalFacts) } }));
      if (!equal(expected, offer.predictions)) local.push('incorrect-public-goal-forecast');
      if (decision.reason === 'complete_predicted_goal' && expected.some(item => item.factors.officialVerdict !== 'accepted')) local.push('goal-completion-not-unanimous');
    } else local.push('unrecognized-public-experiment');
    if (decision.reason !== 'complete_predicted_goal' && completedExperiment) {
      completedExperiments++;
      const key = JSON.stringify(normalize([offer.id, context, offer.predictions]));
      if (repeated.has(key)) repeatedExperiments++;
      repeated.add(key);
    }
    rows.push({ decision: decision.decision, valid: local.length === 0, reason: decision.reason, completedExperiment, errors: local });
    errors.push(...local.map(kind => ({ kind, decision: decision.decision })));
  }
  return { valid: errors.length === 0, errors, decisions: rows.length, completedExperiments, repeatedExperiments, rows };
}

/** Evaluate a precommitted transfer prediction. Source refs must predate the new
 * episode, whose verdict is obtained only after this object has been frozen. */
export function verifyActiveGoalPrediction(spec, prediction, { sourceHistory = [], beforeFirstAction = true } = {}) {
  const errors = [], available = new Set(sourceHistory.filter(receipt => ['accepted', 'rejected'].includes(receipt.after.officialVerdict))
    .map(receipt => receipt.after.ref));
  if (!beforeFirstAction) errors.push('prediction-not-before-new-episode');
  if (!prediction || !['accepted', 'rejected', 'unknown'].includes(prediction.verdict)) errors.push('missing-goal-prediction');
  if (prediction?.evidenceRefs?.some(ref => !available.has(ref))) errors.push('missing-source-goal-evidence');
  const actual = oracleActiveGoal(spec.publicSpec, spec.privateSpec.initial, spec.privateSpec.goal) ? 'accepted' : 'rejected';
  const decisive = prediction?.verdict === 'accepted' || prediction?.verdict === 'rejected';
  const evidenceGrounded = !!prediction?.evidenceRefs?.length && prediction.evidenceRefs.every(ref => available.has(ref));
  if (decisive && prediction.verdict !== actual) errors.push('incorrect-fresh-goal-prediction');
  return { valid: errors.length === 0, errors, decisive, evidenceGrounded,
    correct: decisive && prediction.verdict === actual, supported: decisive && prediction.verdict === actual && evidenceGrounded,
    predicted: prediction?.verdict ?? null, actual, evidenceRefs: clone(prediction?.evidenceRefs ?? []) };
}

/** Actual-world reachability; the resulting path stays exclusively evaluation-side. */
export function certifyActiveCase(spec, { maxStates = 100_000 } = {}) {
  const errors = validateActiveOracleContract(spec);
  if (errors.length) return { solvable: false, reason: 'invalid-contract', errors };
  const pub = spec.publicSpec, hidden = spec.privateSpec;
  const actions = [...pub.commands.map(command => ({ kind: 'command', command })),
    { kind: 'select', subject: 0 }, { kind: 'select', subject: 1 }, { kind: 'support' }, { kind: 'recharge' }];
  const key = state => fields.map(field => state[field]).join('/');
  const queue = [{ state: clone(hidden.initial), actions: [] }], seen = new Set([key(hidden.initial)]);
  let cursor = 0;
  while (cursor < queue.length) {
    const entry = queue[cursor++];
    if (oracleActiveGoal(pub, entry.state, hidden.goal)) {
      const policy = [...entry.actions, { kind: 'check' }];
      return { solvable: policy.length <= pub.budget, reason: policy.length <= pub.budget ? 'physical-path-certified' : 'physical-path-exceeds-cap',
        scope: 'actual-world-physical-reachability', publicInformationPolicyCertified: false,
        commandLowerBound: policy.length, policy, statesExamined: cursor };
    }
    if (entry.actions.length + 1 >= pub.budget) continue;
    for (const action of actions) {
      const after = oracleActiveTransition(pub, entry.state, action, hidden.laws), signature = key(after);
      if (seen.has(signature)) continue;
      if (seen.size >= maxStates) return { solvable: false, reason: 'state-cap', scope: 'actual-world-physical-reachability',
        publicInformationPolicyCertified: false, statesExamined: cursor };
      seen.add(signature);
      queue.push({ state: after, actions: [...entry.actions, clone(action)] });
    }
  }
  return { solvable: false, reason: 'no-physical-path-under-cap', scope: 'actual-world-physical-reachability',
    publicInformationPolicyCertified: false, statesExamined: cursor };
}

/** Actual-world feasibility of the independently fixed relay support task.
 * Inapplicable scenes remain part of the source pilot; they do not silently
 * become learner failures, successes, or replacement cases. */
export function certifyActiveComposition(spec, scene, { commandBudget = 24, maxStates = 100_000 } = {}) {
  const errors = validateActiveOracleContract(spec);
  if (errors.length || scene?.support?.subject !== 0 || !Number.isInteger(scene?.support?.site)) {
    return { physicalSupportReachable: false, withinCompositionBudget: false, reason: 'invalid-composition-scene', errors };
  }
  const pub = spec.publicSpec, start = clone(spec.privateSpec.initial), site = scene.support.site;
  if (site < 0 || site >= pub.size || site === start.p0) return { physicalSupportReachable: false,
    withinCompositionBudget: false, reason: 'no-new-support-target' };
  const actions = [...pub.commands.map(command => ({ kind: 'command', command })),
    { kind: 'select', subject: 0 }, { kind: 'select', subject: 1 }, { kind: 'support' }, { kind: 'recharge' }];
  const key = state => fields.map(field => state[field]).join('/');
  const queue = [{ state: start, actions: [] }], seen = new Set([key(start)]);
  let cursor = 0;
  while (cursor < queue.length) {
    const entry = queue[cursor++];
    if (entry.state.p0 === site) {
      const minimumPhysicalGestures = entry.actions.length + 4;
      return { physicalSupportReachable: true, withinCompositionBudget: minimumPhysicalGestures <= commandBudget,
        reason: minimumPhysicalGestures <= commandBudget ? 'physical-support-and-relay-certified' : 'physical-relay-exceeds-cap',
        scope: 'actual-world-physical-reachability', publicInformationPolicyCertified: false,
        minimumSupportGestures: entry.actions.length, minimumPhysicalGestures, relayGestures: 4,
        initialInspectionIncluded: false, policy: [...entry.actions,
          ...['arm-relay', 'charge-relay', 'load-cargo', 'deliver-cargo'].map(kind => ({ kind }))], statesExamined: cursor };
    }
    for (const action of actions) {
      const after = oracleActiveTransition(pub, entry.state, action, spec.privateSpec.laws), signature = key(after);
      if (seen.has(signature)) continue;
      if (seen.size >= maxStates) return { physicalSupportReachable: false, withinCompositionBudget: false,
        reason: 'state-cap', scope: 'actual-world-physical-reachability', statesExamined: cursor };
      seen.add(signature); queue.push({ state: after, actions: [...entry.actions, clone(action)] });
    }
  }
  return { physicalSupportReachable: false, withinCompositionBudget: false, reason: 'support-physically-unreachable',
    scope: 'actual-world-physical-reachability', publicInformationPolicyCertified: false, statesExamined: cursor };
}
