import { assessHypothesisPartition, compareSeparation } from './discriminating-experiment.ts';

/** Public factors only. An absent key means unknown, never unchanged. */
export type PublicFactor = string | number | boolean;
export type PublicFactors = Readonly<Record<string, PublicFactor>>;
export type ExperimentPrediction = { readonly hypothesis: string; readonly factors: PublicFactors };
export type ActiveExperimentOffer<A> = {
  readonly id: string;
  readonly action: A;
  readonly cost: number;
  readonly predictions: readonly ExperimentPrediction[];
  readonly context: string;
  readonly evidenceRefs: readonly string[];
  /** A checked plan prefix; the caller must expose its premises and witnesses. */
  readonly unlock?: { readonly need: string; readonly plan: readonly A[]; readonly evidenceRefs: readonly string[] };
};
export type ActiveExperimentDecision<A> = {
  readonly offer: ActiveExperimentOffer<A>;
  readonly reason: 'separate_hypotheses' | 'unlock_witnessed_plan';
  readonly hypothesisCount: number;
  readonly worstRemaining: number;
  readonly guaranteedEliminated: number;
  readonly experimentKey: string;
};

export function publicFactorKey(factors: PublicFactors): string {
  return JSON.stringify(Object.entries(factors).sort(([a], [b]) => a.localeCompare(b)));
}

export function compatiblePublicFactors(first: PublicFactors, second: PublicFactors): boolean {
  return Object.entries(first).every(([key, value]) => !Object.hasOwn(second, key) || second[key] === value);
}

/** Unknown predictions overlap every outcome they do not contradict. This is
 * deliberately conservative: omission cannot manufacture information gain. */
export function assessPublicPredictions(predictions: readonly ExperimentPrediction[]) {
  if (!predictions.length || new Set(predictions.map(item => item.hypothesis)).size !== predictions.length) {
    throw new Error('An experiment needs one forecast per distinct compatible hypothesis.');
  }
  const groups = new Map<string, number>();
  for (const prediction of predictions) {
    const key = publicFactorKey(prediction.factors);
    groups.set(key, (groups.get(key) ?? 0) + 1);
  }
  const keys = predictions.map(item => Object.keys(item.factors).sort().join('\u0000'));
  if (keys.every(key => key === keys[0])) return assessHypothesisPartition(groups.values())!;
  // A compatible full observation can match overlapping partial predictions.
  // Pairwise compatibility gives an upper bound on its survivors. Overlap is
  // charged against information, never counted as a separate observed outcome.
  const remaining = Math.max(...predictions.map(first => predictions.filter(second =>
    compatiblePublicFactors(first.factors, second.factors)).length));
  return { outcomes: groups.size, remaining,
    eliminatedShare: { n: BigInt(predictions.length - remaining), d: BigInt(predictions.length) } };
}

export function experimentIdentity<A>(offer: ActiveExperimentOffer<A>): string {
  return JSON.stringify([offer.context, offer.id,
    offer.predictions.map(item => [item.hypothesis, publicFactorKey(item.factors)]).sort()]);
}

/** P04: rank actual, pre-action public forecasts, not action novelty. */
export function chooseActiveExperiment<A>(input: {
  readonly offers: readonly ActiveExperimentOffer<A>[];
  readonly remainingBudget: number;
  readonly completed?: ReadonlySet<string>;
}): ActiveExperimentDecision<A> | null {
  let best: { offer: ActiveExperimentOffer<A>; partition: ReturnType<typeof assessPublicPredictions>; key: string } | undefined;
  for (const offer of input.offers) {
    if (!Number.isSafeInteger(offer.cost) || offer.cost < 1) throw new RangeError('Every experiment has a positive gesture cost.');
    if (offer.cost > input.remainingBudget) continue;
    const key = experimentIdentity(offer);
    if (input.completed?.has(key)) continue;
    const partition = assessPublicPredictions(offer.predictions);
    const discriminates = partition.remaining < offer.predictions.length;
    const unlocks = !!offer.unlock?.need && !!offer.unlock.plan.length && !!offer.unlock.evidenceRefs.length;
    if (!discriminates && !unlocks) continue;
    if (!best) { best = { offer, partition, key }; continue; }
    // Worst-case elimination per charged gesture. Tie-breaks do not depend on
    // command spelling, game identity, colour, or a hidden answer.
    const separation = compareSeparation(
      { n: partition.eliminatedShare.n, d: partition.eliminatedShare.d * BigInt(offer.cost) },
      { n: best.partition.eliminatedShare.n, d: best.partition.eliminatedShare.d * BigInt(best.offer.cost) });
    if (separation > 0 || separation === 0 && (Number(unlocks) > Number(!!best.offer.unlock)
      || Number(unlocks) === Number(!!best.offer.unlock) && offer.cost < best.offer.cost)) {
      best = { offer, partition, key };
    }
  }
  if (!best) return null;
  return structuredClone({ offer: best.offer,
    reason: best.partition.remaining < best.offer.predictions.length ? 'separate_hypotheses' : 'unlock_witnessed_plan',
    hypothesisCount: best.offer.predictions.length, worstRemaining: best.partition.remaining,
    guaranteedEliminated: best.offer.predictions.length - best.partition.remaining, experimentKey: best.key });
}

export type ObservedEffectReturn = {
  readonly id: string;
  readonly command: string;
  readonly beforeRef: string;
  readonly afterRef: string;
  readonly before: PublicFactors;
  readonly after: PublicFactors;
};
export type ContextualEffect = ObservedEffectReturn & {
  readonly changes: readonly { readonly field: string; readonly from: PublicFactor; readonly to: PublicFactor }[];
  readonly unobserved: readonly string[];
  readonly eliminated: readonly string[];
  readonly compatible: readonly string[];
  readonly status: 'observed' | 'model_refuted';
};

/** P05: an observation can retain several effects and several explanations.
 * The predictor receives only a public hypothesis and public pre-action facts.
 * No official goal verdict enters this ledger. */
export class ActiveEffectLedger<H extends { readonly id: string }> {
  private readonly initial: readonly H[];
  private readonly compatible = new Map<string, readonly H[]>();
  private readonly returns = new Map<string, ContextualEffect>();
  private readonly predict: (hypothesis: H, before: PublicFactors) => PublicFactors;
  private readonly fields: readonly string[];

  constructor(input: { readonly commands: readonly string[]; readonly hypotheses: readonly H[];
    readonly fields: readonly string[]; readonly predict: (hypothesis: H, before: PublicFactors) => PublicFactors }) {
    if (!input.commands.length || !input.hypotheses.length
      || new Set(input.hypotheses.map(item => item.id)).size !== input.hypotheses.length) {
      throw new Error('Public command alternatives must be nonempty and distinct.');
    }
    this.initial = structuredClone(input.hypotheses);
    this.predict = input.predict;
    this.fields = [...input.fields];
    for (const command of input.commands) this.compatible.set(command, this.initial);
  }

  hypotheses(command: string): readonly H[] { return structuredClone(this.compatible.get(command) ?? []); }

  forecasts(command: string, before: PublicFactors): readonly ExperimentPrediction[] {
    return this.hypotheses(command).map(hypothesis => ({ hypothesis: hypothesis.id,
      factors: this.predict(hypothesis, structuredClone(before)) }));
  }

  observe(receipt: ObservedEffectReturn): ContextualEffect {
    if (!receipt.id || !receipt.beforeRef || !receipt.afterRef || receipt.beforeRef === receipt.afterRef
      || !this.compatible.has(receipt.command)) throw new Error('An effect requires an actual command and two public returns.');
    const old = this.returns.get(receipt.id);
    if (old) {
      const original = { id: old.id, command: old.command, beforeRef: old.beforeRef, afterRef: old.afterRef,
        before: old.before, after: old.after };
      if (JSON.stringify(original) !== JSON.stringify(receipt)) throw new Error('A public effect return is immutable.');
      return structuredClone(old);
    }
    const candidates = this.compatible.get(receipt.command)!;
    const surviving = candidates.filter(hypothesis =>
      compatiblePublicFactors(this.predict(hypothesis, receipt.before), receipt.after));
    const survivingIds = new Set(surviving.map(item => item.id));
    const changes = this.fields.flatMap(field => Object.hasOwn(receipt.before, field) && Object.hasOwn(receipt.after, field)
      && receipt.before[field] !== receipt.after[field]
      ? [{ field, from: receipt.before[field]!, to: receipt.after[field]! }] : []);
    const result: ContextualEffect = { ...structuredClone(receipt), changes,
      unobserved: this.fields.filter(field => !Object.hasOwn(receipt.before, field) || !Object.hasOwn(receipt.after, field)),
      eliminated: candidates.filter(item => !survivingIds.has(item.id)).map(item => item.id),
      compatible: [...survivingIds], status: surviving.length ? 'observed' : 'model_refuted' };
    this.compatible.set(receipt.command, surviving);
    this.returns.set(receipt.id, result);
    return structuredClone(result);
  }

  history(): readonly ContextualEffect[] { return structuredClone([...this.returns.values()]); }

  /** Reuse is a prediction within the stated finite grammar. It needs a real
   * witness and unanimous compatible predictions on every requested factor. */
  predictUse(command: string, before: PublicFactors, required: readonly string[]) {
    const predictions = this.forecasts(command, before);
    const evidence = [...this.returns.values()].filter(item => item.command === command && item.status === 'observed');
    const agreed: Record<string, PublicFactor> = {};
    for (const field of required) {
      const first = predictions[0]?.factors[field];
      if (first === undefined || predictions.some(item => !Object.hasOwn(item.factors, field) || item.factors[field] !== first)) {
        return { status: 'unknown' as const, factors: agreed, evidenceRefs: evidence.map(item => item.afterRef) };
      }
      agreed[field] = first;
    }
    return { status: evidence.length && predictions.length ? 'predicted' as const : 'unknown' as const,
      factors: agreed, evidenceRefs: evidence.map(item => item.afterRef),
      conditions: structuredClone(before), hypothesisIds: predictions.map(item => item.hypothesis) };
  }
}
