import { canonical, compareUnicode, immutableJson } from '../../logos-engine/canonical.ts';
import { equal } from '../../logos-engine/kernel.ts';
import { bind, fields } from './terms.ts';
import type { Fields, Pattern } from './terms.ts';

// A row is one derivation. Equal values with independent proofs stay separate.
export type Row = { readonly values: Fields; readonly sources: readonly string[] };
export type Relation = readonly Row[];

export function row(values: Fields, ...sources: string[]): Row {
  if (!sources.length || sources.some(s => typeof s !== 'string' || !s)) throw new TypeError('Missing evidence');
  return Object.freeze({ values: fields(values), sources: immutableJson([...new Set(sources)].sort(compareUnicode)) });
}

function distinct(rows: Relation): Relation {
  return [...new Map(rows.map(r => [canonical(r), r])).values()];
}

// Match named columns, keeping the input row. A repeated variable must agree.
export function select(rows: Relation, pattern: Pattern): Relation {
  return distinct(rows.filter(r => bind(pattern, r.values) !== undefined));
}

function columns(values: Fields, keys: readonly string[]): Fields | undefined {
  if (keys.some(k => !Object.hasOwn(values, k))) return;
  return fields(Object.fromEntries(keys.map(k => [k, values[k]!])));
}

export function project(rows: Relation, keys: readonly string[]): Relation {
  return distinct(rows.flatMap(r => {
    const values = columns(r.values, keys);
    return values ? [row(values, ...r.sources)] : [];
  }));
}

export function groupBy(rows: Relation, keys: readonly string[]) {
  const groups = new Map<string, Row[]>(), missing: Row[] = [];
  for (const r of distinct(rows)) {
    const values = columns(r.values, keys);
    if (!values) { missing.push(r); continue; }
    const id = canonical(values);
    const group = groups.get(id);
    if (group) group.push(r);
    else groups.set(id, [r]);
  }
  return { groups, missing };
}

export function checkBudget(limit: number) {
  if (!Number.isSafeInteger(limit) || limit < 0) throw new RangeError('Invalid comparison budget');
}

// Explicit keys must be bound on both sides. Additional shared columns
// must also agree. A partial search never returns a purported solution set.
export function join(left: Relation, right: Relation, keys: readonly string[], limit: number) {
  checkBudget(limit);
  const a = groupBy(left, keys), b = groupBy(right, keys);
  const missing = [...a.missing, ...b.missing], answers: Row[] = [];
  let compared = 0;
  for (const [key, group] of a.groups) {
    const matches = b.groups.get(key);
    if (!matches) continue;
    for (const x of group) for (const y of matches) {
      if (compared === limit) return { status: 'incomplete', reason: 'budget', compared } as const;
      compared++;
      if (Object.keys(x.values).some(k => Object.hasOwn(y.values, k) && !equal(x.values[k], y.values[k]))) continue;
      answers.push(row({ ...x.values, ...y.values }, ...x.sources, ...y.sources));
    }
  }
  return { status: 'complete', rows: distinct(answers), missing, compared } as const;
}
