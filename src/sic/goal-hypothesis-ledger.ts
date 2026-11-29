/**
 * Public, revisable hypotheses about official completion.
 *
 * A visually/materially correct placement is recorded separately from the
 * official verdict. Hypotheses are alternatives supplied by the caller, never
 * hidden answers. Their predicates mention public relational facts only. This
 * finite conjunction language is an explicit modelling assumption, not a claim
 * to have discovered every possible goal.
 */
export type GoalScalar = string | number | boolean;
export type GoalFacts = Readonly<Record<string, GoalScalar>>;
export type GoalVerdict = 'accepted' | 'rejected' | 'unknown';
export type GoalClause = { readonly key: string; readonly equals: GoalScalar };
export type GoalHypothesis = { readonly id: string; readonly clauses: readonly GoalClause[] };
export type GoalForecast = {
  readonly revision: number;
  readonly verdict: GoalVerdict;
  readonly predictions: readonly { readonly hypothesisId: string; readonly verdict: GoalVerdict }[];
  readonly evidenceRefs: readonly string[];
  readonly modelRefuted: boolean;
};
export type GoalTrial = GoalForecast & {
  readonly id: string;
  readonly beforeRef: string;
  readonly expectedFacts: GoalFacts;
};
export type GoalReturn = {
  readonly trialId: string;
  readonly returnRef: string;
  readonly observedFacts: GoalFacts;
  readonly officialVerdict: GoalVerdict;
  readonly materialPlacement: boolean | 'unknown';
};
export type GoalRevision = GoalReturn & {
  readonly beforeRef: string;
  readonly forecastRevision: number;
  readonly forecastRealized: boolean;
  readonly eliminated: readonly string[];
  readonly remaining: readonly string[];
  readonly revision: number;
};

function scalar(value: unknown): value is GoalScalar {
  return typeof value === 'boolean' || typeof value === 'string'
    || typeof value === 'number' && Number.isFinite(value);
}

function facts(value: GoalFacts): GoalFacts {
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || Object.entries(value).some(([key, entry]) => !key || !scalar(entry))) {
    throw new TypeError('Goal facts must contain named public scalar observations.');
  }
  return Object.freeze(Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b))));
}

function hypothesis(value: GoalHypothesis): GoalHypothesis {
  if (!value.id || !Array.isArray(value.clauses) || !value.clauses.length
    || value.clauses.some(clause => !clause.key || !scalar(clause.equals))
    || new Set(value.clauses.map(clause => clause.key)).size !== value.clauses.length) {
    throw new TypeError('A goal hypothesis needs a unique id and nonempty distinct public clauses.');
  }
  return Object.freeze({ id: value.id, clauses: Object.freeze(value.clauses.map(clause =>
    Object.freeze({ key: clause.key, equals: clause.equals }))) });
}

export function predictGoalHypothesis(candidate: GoalHypothesis, observed: GoalFacts): GoalVerdict {
  let missing = false;
  for (const clause of candidate.clauses) {
    if (!Object.hasOwn(observed, clause.key)) missing = true;
    else if (observed[clause.key] !== clause.equals) return 'rejected';
  }
  return missing ? 'unknown' : 'accepted';
}

/** An observation-only ledger; it neither owns nor invalidates motor knowledge. */
export class GoalHypothesisLedger {
  private readonly hypotheses: readonly GoalHypothesis[];
  private readonly compatible: Set<string>;
  private readonly trials = new Map<string, GoalTrial>();
  private readonly returns = new Map<string, GoalRevision>();
  private readonly returnOwners = new Map<string, string>();
  private revision = 0;

  constructor(candidates: readonly GoalHypothesis[]) {
    if (!candidates.length || new Set(candidates.map(candidate => candidate.id)).size !== candidates.length) {
      throw new TypeError('Supply distinct, nonempty goal alternatives, without a true-answer flag.');
    }
    this.hypotheses = Object.freeze(candidates.map(hypothesis));
    this.compatible = new Set(this.hypotheses.map(candidate => candidate.id));
  }

  predict(observed: GoalFacts): GoalForecast {
    const view = facts(observed);
    const predictions = this.hypotheses.filter(candidate => this.compatible.has(candidate.id))
      .map(candidate => ({ hypothesisId: candidate.id, verdict: predictGoalHypothesis(candidate, view) }));
    const first = predictions[0]?.verdict;
    const verdict = first && predictions.every(prediction => prediction.verdict === first) ? first : 'unknown';
    return {
      revision: this.revision,
      verdict,
      predictions,
      evidenceRefs: [...this.returns.values()].filter(result => result.forecastRealized
        && result.officialVerdict !== 'unknown').map(result => result.returnRef),
      modelRefuted: this.compatible.size === 0,
    };
  }

  freezeTrial(input: { readonly id: string; readonly beforeRef: string; readonly expectedFacts: GoalFacts }): GoalTrial {
    if (!input.id || !input.beforeRef || this.trials.has(input.id)) {
      throw new Error('A goal trial needs a fresh id and the public pre-action observation reference.');
    }
    const expectedFacts = facts(input.expectedFacts);
    const prediction = this.predict(expectedFacts);
    const trial = Object.freeze({ ...prediction, id: input.id, beforeRef: input.beforeRef, expectedFacts,
      predictions: Object.freeze(prediction.predictions.map(item => Object.freeze(item))),
      evidenceRefs: Object.freeze([...prediction.evidenceRefs]),
    });
    this.trials.set(input.id, trial);
    return trial;
  }

  record(input: GoalReturn): GoalRevision {
    const trial = this.trials.get(input.trialId);
    if (!trial || !input.returnRef || input.returnRef === trial.beforeRef
      || !['accepted', 'rejected', 'unknown'].includes(input.officialVerdict)
      || ![true, false, 'unknown'].includes(input.materialPlacement)) {
      throw new Error('A goal return must identify a frozen trial and a later public verdict.');
    }
    const observedFacts = facts(input.observedFacts);
    const normalized = { trialId: input.trialId, returnRef: input.returnRef, observedFacts,
      officialVerdict: input.officialVerdict, materialPlacement: input.materialPlacement };
    const previous = this.returns.get(input.trialId);
    if (previous) {
      const previousReturn = { trialId: previous.trialId, returnRef: previous.returnRef, observedFacts: previous.observedFacts,
        officialVerdict: previous.officialVerdict, materialPlacement: previous.materialPlacement };
      if (JSON.stringify(normalized) !== JSON.stringify(previousReturn)) {
        throw new Error('An observed goal return cannot change its content.');
      }
      return structuredClone(previous);
    }
    if (this.returnOwners.has(input.returnRef)) throw new Error('The same public goal return cannot certify two trials.');
    const forecastRealized = Object.entries(trial.expectedFacts).every(([key, value]) =>
      Object.hasOwn(observedFacts, key) && observedFacts[key] === value);
    const eliminated: string[] = [];
    if (forecastRealized && input.officialVerdict !== 'unknown') {
      for (const prediction of trial.predictions) {
        if (prediction.verdict === 'unknown' || prediction.verdict === input.officialVerdict
          || !this.compatible.has(prediction.hypothesisId)) continue;
        this.compatible.delete(prediction.hypothesisId);
        eliminated.push(prediction.hypothesisId);
      }
    }
    const result: GoalRevision = { ...normalized, beforeRef: trial.beforeRef,
      forecastRevision: trial.revision, forecastRealized, eliminated,
      remaining: [...this.compatible], revision: ++this.revision };
    this.returns.set(input.trialId, result);
    this.returnOwners.set(input.returnRef, input.trialId);
    return structuredClone(result);
  }

  history(): readonly GoalRevision[] { return structuredClone([...this.returns.values()]); }
  remaining(): readonly GoalHypothesis[] {
    return structuredClone(this.hypotheses.filter(candidate => this.compatible.has(candidate.id)));
  }
}
