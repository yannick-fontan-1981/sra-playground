import { canonical, compareUnicode } from '../../logos-engine/canonical.ts';
import { checkBudget } from './relations.ts';
import { truth, witnesses, type Atom, type Evidence, type Witness } from './inference.ts';
import { bind, instantiate, type Pattern, type Scalar, type Term, type Fields } from './terms.ts';

export type Episode = {
  readonly receipt: string;
  readonly group: string;
  readonly premises: readonly Evidence[];
  readonly result: Evidence;
  readonly basis: 'observed' | 'forecast';
};
type Template = {
  receipt: string;
  group: string;
  body: Atom[];
  outcome: Atom;
  distinct: string[];
  role: (e: Evidence) => Atom;
};
export type Analogy = {
  predicate: string;
  values: Fields;
  status: 'hypothesis' | 'counterexample' | 'conflict' | 'confirmed' | 'refuted';
  supporting: readonly string[];
  opposing: readonly string[];
  matches: readonly { receipt: string; bindings: Fields; sources: readonly string[] }[];
};

// Predicate names and argument names are the common vocabulary. All role
// values are local to an episode. No source identifier is a target value.
// An outcome without a witness in the premises cannot be projected.
export function abstractEpisode(entry: Episode): Template {
  const names = new Map<Scalar, string>();
  const encode = (e: Evidence, learn: boolean): Atom => {
    const pattern: Record<string, Term> = Object.create(null);
    for (const [key, value] of Object.entries(e.values)) {
      if (learn && !names.has(value)) names.set(value, 'r' + names.size);
      const variable = names.get(value);
      if (variable === undefined) throw new TypeError('Unbound role in observed result');
      pattern[key] = { variable };
    }
    return { predicate: e.predicate, pattern, negative: e.negative };
  };
  const body = entry.premises.map((t) => encode(t, true));
  if (!body.length || !names.size) throw new TypeError('A structural case needs bound roles');
  return {
    receipt: entry.receipt,
    group: entry.group,
    body,
    outcome: encode(entry.result, false),
    distinct: [...names.values()],
    role: (e) => encode(e, false),
  };
}
type Vote = { template: Template; witness: Witness };
function combine(current: readonly Evidence[], predicate: string, values: Fields, votes: Vote[]): Analogy {
  const groups = (negative: boolean) =>
    [
      ...new Set(
        votes.filter((t) => !!t.template.outcome.negative === negative).map((t) => t.template.group),
      ),
    ].sort(compareUnicode);
  const supporting = groups(false),
    opposing = groups(true);
  // Local confirmation requires an observation independent of the retrieved episode.
  const actual = truth(
    current.filter((e) => !e.rules.length && !e.exclusions.length),
    predicate,
    values,
  );
  const status =
    actual === 'both'
      ? 'conflict'
      : actual === 'refuted'
        ? 'refuted'
        : actual === 'supported'
          ? 'confirmed'
          : supporting.length && opposing.length
            ? 'conflict'
            : supporting.length
              ? 'hypothesis'
              : 'counterexample';
  return {
    predicate,
    values,
    status,
    supporting,
    opposing,
    matches: votes.map(({ template, witness }) => ({
      receipt: template.receipt,
      bindings: witness.values,
      sources: witness.sources,
    })),
  };
}

// Fit on already isolated sources. A recall suggests a prediction, never
// an action or a fact. Different embeddings remain separate alternatives.
export function relationalMemory(episodes: readonly Episode[]) {
  const index = new Map<string, Template[]>(),
    seen = new Set<string>();
  for (const entry of episodes) {
    if (entry.basis !== 'observed') continue;
    if (
      entry.premises.some((p) => !p.sources.length || p.exclusions.length) ||
      !entry.receipt ||
      !entry.group ||
      seen.has(entry.receipt) ||
      !entry.result.sources.length ||
      entry.result.rules.length ||
      entry.result.exclusions.length
    )
      throw new TypeError('Expected distinct witnessed results');
    seen.add(entry.receipt);
    const template = abstractEpisode(entry),
      key = template.outcome.predicate;
    const bucket = index.get(key) ?? [];
    bucket.push(template);
    index.set(key, bucket);
  }
  return (current: readonly Evidence[], goal: string, limit: number) => {
    checkBudget(limit);
    const proposals = new Map<string, { values: Fields; votes: Vote[] }>();
    let compared = 0;
    for (const template of index.get(goal) ?? []) {
      const match = witnesses(current, template.body, limit - compared, { distinct: template.distinct });
      compared += match.compared;
      if (match.status === 'incomplete') return { status: 'incomplete', reason: 'budget', compared } as const;
      for (const witness of match.value) {
        const values = instantiate(template.outcome.pattern, witness.values),
          key = canonical(values);
        const group = proposals.get(key) ?? { values, votes: [] };
        group.votes.push({ template, witness });
        proposals.set(key, group);
      }
    }
    const predictions = [...proposals.values()].map(({ values, votes }) =>
      combine(current, goal, values, votes),
    );
    return { status: 'complete', predictions, compared } as const;
  };
}

// Select a locally available experiment, never the donor's command.
// A single binding must cover the requested arguments, including the
// unbound input role. An explicit local return overrides a projection.
export function probeByAnalogy(
  recall: ReturnType<typeof relationalMemory>,
  current: readonly Evidence[],
  goal: { predicate: string; pattern: Pattern; input: string },
  available: readonly Scalar[],
  limit: number,
) {
  const result = recall(current, goal.predicate, limit);
  if (result.status === 'incomplete') return result;
  const options = new Map<Scalar, Analogy[]>();
  for (const prediction of result.predictions) {
    const bindings = bind(goal.pattern, prediction.values);
    if (!bindings || !Object.hasOwn(bindings, goal.input)) continue;
    const input = bindings[goal.input]!;
    if (!available.includes(input)) continue;
    const bucket = options.get(input) ?? [];
    bucket.push(prediction);
    options.set(input, bucket);
  }
  const eligible = [...options].filter(([, ps]) => ps.every((p) => p.status === 'hypothesis'));
  const report = { predictions: result.predictions, compared: result.compared };
  if ([...options.values()].some((ps) => ps.some((p) => p.status === 'conflict')))
    return { status: 'abstain', reason: 'conflict', ...report } as const;
  if (eligible.length !== 1)
    return { status: 'abstain', reason: eligible.length ? 'ambiguous' : 'no-witness', ...report } as const;
  const [input, proofs] = eligible[0]!;
  return { status: 'probe', input, proofs, ...report } as const;
}
