import { compareUnicode } from '../../logos-engine/canonical.ts';
import { difference, equal, intersection } from '../../logos-engine/kernel.ts';
import { checkBudget, groupBy, row } from './relations.ts';
import { fields } from './terms.ts';
import type { Fields, Scalar } from './terms.ts';

export type Trial = {
  readonly scope: string; // session and level epoch
  readonly revision: number; // when the outcome became available
  readonly source: string; // canonical transition id, not the name of a reader
  readonly command: string;
  readonly role: string;
  readonly before: Fields;
  readonly outcome?: Scalar;
};

function compare(left: Trial, right: Trial) {
  const a = left.before, b = right.before;
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].sort(compareUnicode);
  const common = keys.filter(k => Object.hasOwn(a, k) && Object.hasOwn(b, k));
  // Logos difference requires identical domains. Missing data stays separate.
  const restrict = (values: Fields) => Object.fromEntries(common.map(k => [k, values[k]!]));
  const changed = difference(restrict(a), restrict(b));
  return {
    sources: [left.source, right.source] as const,
    shared: intersection(a, b),
    changes: Object.keys(changed).sort(compareUnicode).map(key => ({key, from: a[key]!, to: b[key]!})),
    missing: keys.filter(k => !Object.hasOwn(a, k) || !Object.hasOwn(b, k)),
  };
}

// One measured claim per transition in a given view. A second reader of
// the same observation must not create an independent witness.
export function recordTrial(known: Map<string, Trial>, t: Trial) {
  if (!Number.isSafeInteger(t.revision) || t.revision < 0 || !t.source || !t.command || !t.role)
    throw new TypeError('Incomplete trial identity');
  const previous = known.get(t.source);
  if (previous && (previous.command !== t.command || previous.role !== t.role ||
      previous.revision !== t.revision || previous.outcome !== t.outcome || !equal(previous.before, t.before)))
    throw new TypeError('Conflicting source');
  known.set(t.source, t);
}

// Compare only observations available at the cutoff. No rule is learned here.
export function contrasts(trials: readonly Trial[], scope: string, asOf: number, limit: number) {
  checkBudget(limit);
  if (!scope || !Number.isSafeInteger(asOf) || asOf < 0) throw new TypeError('Invalid scope or revision');
  const known = new Map<string, Trial>();
  for (const t of trials) {
    if (t.scope !== scope || t.revision > asOf) continue;
    recordTrial(known, t);
  }
  const ordered = [...known.values()].sort((a,b) => a.revision - b.revision || compareUnicode(a.source,b.source));
  const unreadable: string[] = [];
  const rows = ordered.flatMap(t => {
    if (t.outcome === undefined) { unreadable.push(t.source); return []; }
    fields(t.before);
    return [row({command:t.command, role:t.role, outcome:t.outcome}, t.source)];
  });
  const pairs: ReturnType<typeof compare>[] = [];
  let compared = 0;
  for (const group of groupBy(rows, ['command','role']).groups.values()) {
    for (let j = 1; j < group.length; j++) for (let i = 0; i < j; i++) {
      if (compared === limit) return {status:'incomplete', reason:'budget', compared} as const;
      compared++;
      const a = group[i]!, b = group[j]!;
      if (!equal(a.values.outcome, b.values.outcome))
        pairs.push(compare(known.get(a.sources[0]!)!, known.get(b.sources[0]!)!));
    }
  }
  return {status:'complete', pairs, unreadable, compared} as const;
}
