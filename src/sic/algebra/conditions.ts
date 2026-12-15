import { canonical, compareUnicode, immutableJson } from '../../logos-engine/canonical.ts';
import { accessConditions } from '../inner-voice-access-conditions.ts';
import { compareHistories } from '../inner-voice-histories.ts';
import { contrasts } from './contrasts.ts';
import type { episodes, Recall } from './episodes.ts';
import { checkBudget, groupBy, row } from './relations.ts';
import { fields, type Fields, type Scalar } from './terms.ts';

type Question = Required<Pick<Recall, 'scope' | 'asOf' | 'role' | 'command'>>;
type Limits = { maxColumns: number; maxFeatures: number; nodes: number; pairs: number };
type Entry = { when: Fields; outcome: Scalar; sources: readonly string[] };
export type Condition = {
  readonly keys: readonly string[];
  readonly entries: readonly Entry[];
  readonly necessary: readonly { key: string; witnesses: readonly (readonly string[])[] }[];
};

// Fit nonempty determinants on one visible prefix. Never filter the examples
// by the desired outcome, or a contradiction could disappear before fitting.
export function induce(recall: ReturnType<typeof episodes>, question: Question, limits: Limits) {
  const { scope, asOf, command, role } = question;
  const { maxColumns, maxFeatures, nodes, pairs } = limits;
  for (const n of [maxColumns, maxFeatures, nodes, pairs]) checkBudget(n);
  if (!command || !role || !maxFeatures || !maxColumns) throw new TypeError('Missing induction domain');
  const { trials } = recall({ scope, asOf, command, role });
  const contrast = contrasts(trials, scope, asOf, pairs);
  if (contrast.status === 'incomplete') return contrast;
  const known = trials.filter(t => t.outcome !== undefined);
  const names = [...new Set(known.flatMap(t => Object.keys(t.before)))].sort(compareUnicode);
  if (names.length > maxColumns) return {status:'incomplete', reason:'columns'} as const;
  if (known.length < 2 || !names.length || known.some(t => Object.keys(t.before).length !== names.length))
    return {status:'incomplete', reason:'measurements'} as const;

  // Each conflicting pair is a destination. A feature reaches it exactly
  // when its two measured values differ. With no conflict retain all singles.
  const needs = contrast.pairs.map(p => p.changes.map(c => names.indexOf(c.key)));
  if (!needs.length) needs.push(names.map((_, i) => i));
  const search = accessConditions(needs.map((_,i) => i), active => {
    const reached = new Set<number>();
    let frontier: number[] | undefined;
    needs.forEach((options,i) => {
      if (options.some(id => active.has(id))) reached.add(i);
      else frontier ??= options;
    });
    return { reached, frontier: new Set(frontier) };
  }, { effects:maxFeatures, nodes });
  if (search.status !== 'examined') return {status:'incomplete', reason:'budget', visited:search.visited} as const;

  const observations = known.map(t => row(t.before, t.source));
  const outcomes = new Map(known.map(t => [t.source, t.outcome!]));
  const models = search.plans.map(({effects, without}) => {
    const keys = effects.map(i => names[i]!);
    const entries = [...groupBy(observations, keys).groups.values()].map(group => {
      const first = group[0]!;
      const when = fields(Object.fromEntries(keys.map(k => [k, first.values[k]!])));
      const sources = group.flatMap(r => r.sources);
      return {when, sources, outcome:outcomes.get(sources[0]!)!};
    });
    const necessary = without.map(w => ({
      key: names[w.effect]!,
      witnesses: w.missing.flatMap(i => contrast.pairs[i] ? [contrast.pairs[i]!.sources] : []),
    }));
    return {keys, entries, necessary};
  });
  return {
    status:'complete', models: immutableJson(models), examined: contrast.compared,
    visited:search.visited, unreadable:contrast.unreadable,
    conflicts:contrast.pairs.map(p => p.sources),
  } as const;
}

// A missing observation or an unseen tuple prevents a unanimous forecast.
// Encode typed values for P24, including the empty string.
export function predict(models: readonly Condition[], before: Fields) {
  const values = fields(before);
  type Answer = { keys: readonly string[]; outcome?: Scalar; sources?: readonly string[] };
  const answers = models.map<Answer>(({keys, entries}) => {
    const entry = entries.find(e => keys.every(k => Object.hasOwn(values,k) && values[k] === e.when[k]));
    return entry ? { keys, outcome:entry.outcome, sources:entry.sources } : {keys};
  });
  const vote = compareHistories(answers, a => a.outcome === undefined ? null : canonical(a.outcome));
  const status = models.length ? vote.status : 'no-model';
  return status === 'common'
    ? immutableJson({status, answers, outcome:answers[0]!.outcome!})
    : immutableJson({status, answers});
}
