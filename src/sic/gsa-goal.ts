import memory from './gsa-goal-memory.json' with { type: 'json' };
import type { NativeCommand } from '../logos-engine/v6-native-types.ts';
import { observedCommandKey as key } from './observed-command-frontier.ts';
import type { Evidence } from './gsa-native-router.ts';

type History = { last: Evidence; visits: number };
type Fold = { policy: Record<string, (string | number)[] | undefined>; rates: number[][] };
const tables: readonly Fold[] = memory.tables;
const weights = (t: Fold, cell: number) => {
  const [hits, n, groups] = t.rates[cell]!;
  return groups! >= 2 && n! > 0 ? hits! / n! : undefined;
};
// Only the evaluation host can restrict the sources. No game or family name enters the policy.
export function goalMemory(fold?: number, useAnalogy = true) {
  const sources = fold === undefined ? tables : [tables[fold]!];
  if (!sources.length || !sources.every(Boolean)) throw RangeError('Missing exclusion fold');
  const pairs = new Map<string, Evidence>();
  let previous: string | undefined;
  function reset() {
    pairs.clear();
    previous = undefined;
  }
  function observe(command: string, value: Evidence) {
    if (previous !== undefined) pairs.set(previous + '/' + command, value);
    previous = command;
  }
  function estimate(
    command: string,
    local: ReadonlyMap<string, History>,
    recent: ReadonlyMap<string, Evidence>,
  ) {
    const base = recent.get(command),
      prior = local.get(command),
      pair = previous && pairs.get(previous + '/' + command);
    if (!base) return;
    const role = (x: Evidence | undefined) =>
      !x ? 'absent' : x.effect === base.effect ? 'support' : 'challenge';
    const context = role(prior?.last),
      sequence = role(pair || undefined);
    const conflict = context === 'challenge' || sequence === 'challenge';
    const question = [base.effect, context, sequence].join('/');
    const prediction = conflict && useAnalogy ? sources[0]!.policy[question]?.[0] : base.effect;
    if (prediction !== 'change' && prediction !== 'still') return;
    if (conflict && useAnalogy && !sources.every((t) => t.policy[question]?.[0] === prediction)) return;
    const cell = (prior ? 2 : 0) + Number(prediction === 'change');
    return {
      command,
      question,
      conflict,
      prediction,
      cell,
      evidence: [base.after, prior?.last.after, pair && pair.after].filter(Boolean),
      visits: prior?.visits ?? 0,
    };
  }
  // Target: observed credit by the eighth gesture, including the proposed one.
  // Compare like opportunities at previously seen states. No counterfactual claim.
  function vote(
    inputs: readonly NativeCommand[],
    action: string,
    local: ReadonlyMap<string, History>,
    recent: ReadonlyMap<string, Evidence>,
    experiment = false,
  ) {
    const prior = local.get(action);
    if (
      !prior ||
      action.includes(':') ||
      prior.last.matched === true ||
      !inputs.some((c) => key(c) === action)
    )
      return;
    const original = estimate(action, local, recent);
    // A difference in average credit between fresh and repeated gestures
    // does not distinguish two predicted movements. Preserve SIC's plan.
    if (original?.prediction !== 'still') return;
    const candidates = [];
    for (const cmd of inputs) {
      const id = key(cmd);
      if (id.includes(':') || local.has(id)) continue;
      const proposal = estimate(id, local, recent);
      if (!proposal || proposal.prediction !== 'change') continue;
      candidates.push(proposal);
    }
    // A witnessed sequence can discriminate, but input order cannot resolve a tie.
    const paired = candidates.filter((c) => c.question.split('/')[2] !== 'absent');
    // An ongoing experiment has a local purpose even when its current
    // ticket is only one action. Require a witnessed command pair to displace it.
    if (experiment && !paired.length) return;
    const options = paired.length ? paired : candidates;
    if (options.length !== 1) return;
    const proposed = options[0]!;
    let margin = Infinity;
    for (const table of sources) {
      const p = weights(table, proposed.cell),
        q = weights(table, original.cell);
      if (p === undefined || q === undefined || p <= q) return;
      margin = Math.min(margin, p - q);
    }
    return {
      original,
      proposed,
      margin,
      horizon: memory.horizon,
      experiment,
      alternatives: candidates.length,
    };
  }
  return { observe, reset, vote, estimate };
}
export type GoalVote = NonNullable<ReturnType<ReturnType<typeof goalMemory>['vote']>>;
