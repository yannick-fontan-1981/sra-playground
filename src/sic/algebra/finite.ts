import { indexedCombination } from '../../logos-engine/v5-finite-relation-domain.ts';
import { checkBudget } from './relations.ts';
import { fields, type Fields, type Scalar } from './terms.ts';

export type Domains = Readonly<Record<string, readonly Scalar[]>>;
export type Constraint = {
  id: string;
  scope: readonly string[];
  accepts: (local: Fields) => boolean;
};
const distinct = (names: readonly string[]) =>
  names.length > 0 && names.every(Boolean) && new Set(names).size === names.length;
const assign = (names: readonly string[], values: readonly Scalar[]) =>
  fields(Object.fromEntries(names.map((k, i) => [k, values[i]!])));
function check(domains: Domains, rules: readonly Constraint[]) {
  const names = Object.keys(domains);
  if (
    !distinct(names) ||
    names.length > 64 ||
    (rules.length && !distinct(rules.map((r) => r.id))) ||
    rules.some((r) => !distinct(r.scope) || r.scope.some((k) => !names.includes(k)))
  )
    throw new TypeError('Invalid scope');
  for (const k of names) {
    const domain = domains[k]!;
    if (new Set(domain).size !== domain.length) throw new TypeError('Repeated value');
    for (const value of domain) fields({ value });
  }
  return names;
}
const stop = Symbol('budget');
const product = (domains: readonly (readonly Scalar[])[]) => domains.reduce((n, d) => n * d.length, 1);

// Compile a finite relation once. Remove a value only after the last local
// supporting tuple disappears. Cycles still need a complete joint search.
export function modelsOf(initial: Domains, rules: readonly Constraint[], limit: number) {
  const names = check(initial, rules);
  checkBudget(limit);
  let work = 0,
    branches = 0;
  const spend = () => {
    if (work === limit) throw stop;
    work++;
  };
  const reductions: { by: string; variable: string; removed: Scalar[] }[] = [];
  const forbidden: { by: string; binding: Fields }[] = [];
  const models: Fields[] = [];
  try {
    const tables = rules.map((rule) => {
      const domains = rule.scope.map((k) => initial[k]!);
      const size = product(domains),
        table: Fields[] = [];
      for (let i = 0; i < size; i++) {
        spend();
        const tuple = assign(rule.scope, indexedCombination(domains, i));
        if (rule.accepts(tuple)) table.push(tuple);
        else forbidden.push({ by: rule.id, binding: tuple });
      }
      return { ...rule, table };
    });
    const search = (domains: Map<string, readonly Scalar[]>, root = false) => {
      spend();
      if (names.some((k) => !domains.get(k)!.length)) return;
      let changed: boolean;
      do {
        changed = false;
        for (const r of tables) {
          const supports = r.table.filter((t) => {
            spend();
            return r.scope.every((k) => domains.get(k)!.includes(t[k]!));
          });
          if (!supports.length) return;
          for (const k of r.scope) {
            const keys = new Set(supports.map((t) => t[k]!)),
              values = domains.get(k)!;
            if (keys.size === values.length) continue;
            if (root) reductions.push({ by: r.id, variable: k, removed: values.filter((v) => !keys.has(v)) });
            domains.set(
              k,
              values.filter((v) => keys.has(v)),
            );
            changed = true;
          }
        }
      } while (changed);
      const next = names
        .filter((k) => domains.get(k)!.length > 1)
        .sort((a, b) => domains.get(a)!.length - domains.get(b)!.length)[0];
      if (!next) {
        models.push(
          assign(
            names,
            names.map((k) => domains.get(k)![0]!),
          ),
        );
        return;
      }
      branches++;
      for (const value of domains.get(next)!) search(new Map(domains).set(next, [value]));
    };
    search(new Map(Object.entries(initial)), true);
    return { status: 'complete', work, models, reductions, forbidden, branches } as const;
  } catch (e) {
    if (e !== stop) throw e;
    return { status: 'incomplete', work } as const;
  }
}

// Keep a conflict certificate separate from a repair. An unsatisfiable
// core must hit every violation set. A cheapest repair makes *one* complete
// assignment feasible. All costs are positive integers.
export function diagnoseConstraints(
  initial: Domains,
  rules: readonly Constraint[],
  limit: number,
  cost: Readonly<Record<string, number>> = {},
) {
  const names = check(initial, rules),
    domains = names.map((k) => initial[k]!);
  checkBudget(limit);
  const size = product(domains);
  if (!size) return { status: 'empty-domain' } as const;
  const weight = (id: string) => (Object.hasOwn(cost, id) ? cost[id]! : 1);
  if (
    rules.some((r) => !Number.isSafeInteger(weight(r.id)) || weight(r.id) <= 0) ||
    !Number.isSafeInteger(rules.reduce((n, r) => n + weight(r.id), 0))
  )
    throw new TypeError('Invalid cost');
  let work = 0;
  const bad: string[][] = [];
  let best: { model: Fields; removed: string[]; cost: number } | undefined;
  for (let i = 0; i < size; i++) {
    if (work + rules.length + 1 > limit) return { status: 'incomplete', work } as const;
    const model = assign(names, indexedCombination(domains, i));
    const removed = rules
      .filter(
        (r) =>
          !r.accepts(
            assign(
              r.scope,
              r.scope.map((k) => model[k]!),
            ),
          ),
      )
      .map((r) => r.id);
    work += rules.length + 1;
    const total = removed.reduce((n, id) => n + weight(id), 0);
    if (!total) return { status: 'satisfied', model, work } as const;
    if (!best || total < best.cost) best = { model, removed, cost: total };
    bad.push(removed);
  }
  let core = rules.map((r) => r.id);
  for (const id of [...core]) {
    const trial = core.filter((k) => k !== id);
    if (work + bad.length > limit) return { status: 'incomplete', work } as const;
    work += bad.length;
    if (bad.every((row) => row.some((k) => trial.includes(k)))) core = trial;
  }
  return { status: 'conflict', core, repair: best!, work } as const;
}
