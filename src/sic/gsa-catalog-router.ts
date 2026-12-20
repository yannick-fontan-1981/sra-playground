import { router, type Recipe, type Route } from './gsa-routing.ts';
import type { library, Outcome } from './gsa-library.ts';

type Port = {
  role: string;
  optional?: boolean;
  many?: boolean;
  fields?: readonly string[];
  defaults?: readonly string[];
  arity?: number;
};
type Facts = Readonly<Record<string, unknown>>;
type Ticket = { facts: Facts; last?: Outcome };
type Query = {
  id: string;
  goal: string;
  method: string;
  ports: readonly Port[];
  required: readonly string[];
};
const input = (name: string) => 'in/' + name;
const output = (id: string) => 'out/' + id;
const own = (facts: Facts, name: string) => Object.hasOwn(facts, name) && facts[name] !== undefined;
const slot = 'request';

// Only bridges checked on the same representation. A shared spelling such as
// "spec" or "graph" is not evidence of interchangeability.
const bridges = [
  { from: 'D01', to: 'visibleEvents', field: '' },
  { from: 'B02', to: 'segmentationFrame', field: '' },
  { from: 'Y03', to: 'perspectiveGraph', field: 'p' },
];

export function catalogRouter(
  gsa: ReturnType<typeof library>,
  signatures: Record<string, Port[]>,
  relations: (id: string) => Record<string, number>,
) {
  const byGoal = new Map<string, Query>(),
    recipes: Recipe[] = [];
  for (const { id, name: goal, module, method, group } of gsa.catalog) {
    const key = module + '.' + method;
    const formula = group === 'GT01';
    const raw: Port[] = formula
      ? [{ role: 'domain' }, ...Object.entries(relations(id)).map(([role, arity]) => ({ role, arity }))]
      : signatures[key]!;
    const ports = Object.freeze(
      raw.map((p) =>
        Object.freeze({
          ...p,
          ...(p.defaults ? { defaults: Object.freeze([...p.defaults]) } : {}),
          ...(p.fields ? { fields: Object.freeze([...p.fields]) } : {}),
        }),
      ),
    );
    const required = Object.freeze(ports.filter((p) => !p.optional).map((p) => p.role));
    if (byGoal.has(goal) || new Set(ports.map((p) => p.role)).size !== ports.length)
      throw Error('Duplicate goal or role ' + goal);
    byGoal.set(goal, Object.freeze({ id, goal, method: key, ports, required }));
    recipes.push({
      id,
      needs: [slot, ...required.map(input)],
      gives: output(id),
      apply: (t, ...values) => {
        const ticket = t as Ticket;
        let args: unknown[];
        if (formula)
          args = [values[0], Object.fromEntries(required.slice(1).map((k, i) => [k, values[i + 1]]))];
        else {
          args = [];
          let i = 0;
          for (const p of ports) {
            const value = p.optional
              ? own(ticket.facts, p.role)
                ? ticket.facts[p.role]
                : undefined
              : values[i++];
            if (p.many) {
              if (value !== undefined && !Array.isArray(value)) throw TypeError('Expected list ' + p.role);
              if (value !== undefined) args.push(...(value as unknown[]));
            } else args.push(value);
          }
        }
        const result = gsa.call(id, ...args);
        ticket.last = result;
        return result.kind === 'answer' ? result.value : undefined;
      },
    });
  }
  for (const { from, to, field } of bridges) {
    recipes.push({
      id: 'project/' + to,
      needs: [output(from)],
      gives: input(to),
      apply: (value) => (field ? (value as Facts)[field] : value),
    });
  }
  const resolve = router(recipes);
  const queries = Object.freeze([...byGoal.values()]);
  const producers = new Map(bridges.map((b) => [b.to, queries.find((q) => q.id === b.from)!]));
  // Reconstruct a single destructured argument only when its whole vocabulary
  // is present. Never silently discard a rest property or conflate two records.
  function record(q: Query, facts: Facts) {
    const records = q.ports.filter((p) => p.fields);
    if (records.length !== 1) return;
    const p = records[0]!;
    if (
      own(facts, p.role) ||
      !p.fields?.length ||
      p.fields.some(
        (k) => (!own(facts, k) && !p.defaults?.includes(k)) || q.ports.some((arg) => arg.role === k),
      )
    )
      return;
    const fields = p.fields.filter((k) => own(facts, k));
    if (fields.length) return { role: p.role, fields };
  }
  function candidates(facts: Facts, goals?: readonly string[]) {
    const offered = Object.keys(facts).filter((k) => own(facts, k));
    const list = goals
      ? goals.map((k) => {
          const q = byGoal.get(k);
          if (!q) throw RangeError('Unknown goal ' + k);
          return q;
        })
      : queries;
    return list.filter((q) => {
      const used = new Set<string>();
      function bind(query: Query): boolean {
        const packed = record(query, facts);
        for (const { role, optional } of query.ports) {
          if (own(facts, role)) used.add(role);
          else if (packed?.role === role) for (const field of packed.fields) used.add(field);
          else if (!optional) {
            const prior = producers.get(role);
            if (!prior || !bind(prior)) return false;
          }
        }
        return true;
      }
      // With no intent, require a complete match, not an accidental subset.
      return bind(q) && (goals !== undefined || (q.required.length > 0 && used.size === offered.length));
    });
  }
  type Decision = Route & { goal: string; outcome?: Outcome };
  function solve(
    facts: Facts,
    goal?: string | readonly string[],
    limit = 64,
  ): Decision | { status: 'ambiguous' | 'missing'; choices: string[] } {
    let q: Query | undefined;
    if (typeof goal === 'string') {
      q = byGoal.get(goal);
      if (!q) throw RangeError('Unknown goal ' + goal);
    } else {
      const options = candidates(facts, goal);
      if (options.length !== 1)
        return { status: options.length ? 'ambiguous' : 'missing', choices: options.map((x) => x.goal) };
      q = options[0]!;
    }
    const packed = record(q, facts);
    if (packed)
      facts = { ...facts, [packed.role]: Object.fromEntries(packed.fields.map((k) => [k, facts[k]])) };
    const ticket: Ticket = { facts };
    const known = new Map<string, unknown>([[slot, ticket]]);
    for (const k of Object.keys(facts)) if (own(facts, k)) known.set(input(k), facts[k]);
    const route = resolve(known, output(q.id), limit);
    return { ...route, goal: q.goal, ...(ticket.last ? { outcome: ticket.last } : {}) };
  }
  // Distinct intents may use exactly the same operation. In this mode
  // report only the invoked method and the unresolved alternatives.
  function dispatch(facts: Facts, limit = 64) {
    const options = candidates(facts);
    const first = options[0];
    if (!first || options.some((q) => q.method !== first.method))
      return {
        status: first ? ('ambiguous' as const) : ('missing' as const),
        choices: options.map((q) => q.goal),
      };
    const result = solve(facts, first.goal, limit);
    if (!('steps' in result)) return result;
    const { goal, steps, refused, ...route } = result;
    const method = (id: string) => (id === first.id ? first.method : id);
    return {
      ...route,
      method: first.method,
      choices: options.map((q) => q.goal),
      steps: steps.map(method),
      refused: refused.map(method),
    };
  }
  return Object.freeze({ queries, candidates, solve, dispatch });
}
