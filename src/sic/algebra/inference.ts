import { canonical, compareUnicode } from '../../logos-engine/canonical.ts';
import { bind, fields, instantiate, type Fields, type Pattern } from './terms.ts';
import { checkBudget, row, type Row } from './relations.ts';

export type Atom = { predicate: string; pattern: Pattern; negative?: boolean };
export type Premise = Atom & { absent?: boolean };
export type Rule = { id: string; when: readonly Premise[]; then: Atom; distinct?: readonly string[] };
export type Evidence = Row & {
  readonly predicate: string;
  readonly negative: boolean;
  readonly rules: readonly string[];
  readonly exclusions: readonly string[];
};
export type Truth = 'supported' | 'refuted' | 'both' | 'unknown';
export type Witness = Row & Pick<Evidence, 'rules' | 'exclusions'>;
type Context = { closed?: readonly string[]; distinct?: readonly string[] };
type Result<T> =
  | { status: 'complete'; compared: number; value: T }
  | { status: 'incomplete'; compared: number; reason: 'budget' };
const unique = (xs: readonly string[]) => Object.freeze([...new Set(xs)].sort(compareUnicode));

export function fact(predicate: string, values: Fields, source: string, negative = false): Evidence {
  if (!predicate) throw new TypeError('Missing predicate');
  return Object.freeze({
    ...row(values, source),
    predicate,
    negative,
    rules: unique([]),
    exclusions: unique([]),
  });
}
const signature = (a: { predicate: string; negative?: boolean }) => (a.negative ? '-' : '+') + a.predicate;
const variables = (p: Pattern) =>
  Object.values(p).flatMap((t) => (typeof t === 'object' ? [t.variable] : []));
const subset = (a: readonly string[], b: readonly string[]) => a.every((x) => b.includes(x));
const costLimit = Symbol('comparison bound');
function bounded<T>(limit: number, work: (spend: () => void) => T): Result<T> {
  checkBudget(limit);
  let compared = 0;
  try {
    const value = work(() => {
      if (compared === limit) throw costLimit;
      compared++;
    });
    return { status: 'complete', value, compared };
  } catch (e) {
    if (e !== costLimit) throw e;
    return { status: 'incomplete', reason: 'budget', compared };
  }
}

// An assertion can have several independent proofs. Retain minimal
// sets of original receipts. A proof through itself adds no evidence.
function database(input: readonly Evidence[]) {
  const tables = new Map<string, Map<string, Evidence[]>>();
  function add(e: Evidence) {
    if (!e.predicate || !e.sources.length) throw new TypeError('Missing assertion or provenance');
    const name = signature(e),
      value = canonical(e.values);
    const table = tables.get(name) ?? new Map<string, Evidence[]>();
    const alternatives = table.get(value) ?? [];
    const supports = (a: Evidence, b: Evidence) =>
      subset(a.sources, b.sources) && subset(a.exclusions, b.exclusions);
    if (alternatives.some((old) => supports(old, e))) return false;
    table.set(value, [...alternatives.filter((old) => !supports(e, old)), e]);
    tables.set(name, table);
    return true;
  }
  for (const e of input) add(e);
  const read = (p: Atom) => [...(tables.get(signature(p))?.values() ?? [])].flat();
  return { add, read, all: () => [...tables.values()].flatMap((t) => [...t.values()].flat()) };
}
type DB = ReturnType<typeof database>;
function validate(body: readonly Premise[], options: Context, head?: Atom) {
  const bound = new Set(body.flatMap((l) => (l.absent ? [] : variables(l.pattern))));
  if (!body.length || !body.some((l) => !l.absent))
    throw new TypeError('At least one witnessed premise is required');
  for (const literal of body) {
    if (!literal.predicate) throw new TypeError('Missing predicate');
    if (
      literal.absent &&
      (!options.closed?.includes(literal.predicate) ||
        literal.negative ||
        !subset(variables(literal.pattern), [...bound]))
    )
      throw new TypeError('Absence requires a closed predicate and bound variables');
  }
  if (head && (!head.predicate || !subset(variables(head.pattern), [...bound])))
    throw new TypeError('Unsafe conclusion');
  if (options.distinct && !subset(options.distinct, [...bound])) throw new TypeError('Unbound distinct role');
}

function matches(db: DB, body: readonly Premise[], options: Context, spend: () => void) {
  let pending: Witness[] = [{ values: {}, sources: [], rules: [], exclusions: [] }];
  const ordered = [...body.filter((l) => !l.absent), ...body.filter((l) => l.absent)];
  for (const literal of ordered) {
    const candidates = db.read(literal),
      output: Witness[] = [];
    for (const prior of pending) {
      if (!candidates.length) spend();
      let found = false;
      for (const e of candidates) {
        spend();
        const values = bind(literal.pattern, e.values);
        if (
          !values ||
          Object.keys(values).some((k) => Object.hasOwn(prior.values, k) && prior.values[k] !== values[k])
        )
          continue;
        found = true;
        if (literal.absent) break;
        const merged = { ...prior.values, ...values };
        const roles = (options.distinct ?? []).filter((k) => Object.hasOwn(merged, k)).map((k) => merged[k]);
        if (new Set(roles).size !== roles.length) continue;
        output.push({
          ...row(merged, ...prior.sources, ...e.sources),
          rules: unique([...prior.rules, ...e.rules]),
          exclusions: unique([...prior.exclusions, ...e.exclusions]),
        });
      }
      if (literal.absent && !found) {
        const absence = canonical([literal.predicate, instantiate(literal.pattern, prior.values)]);
        output.push({ ...prior, exclusions: unique([...prior.exclusions, absence]) });
      }
    }
    pending = output;
    if (!pending.length) break;
  }
  return pending;
}
export function witnesses(
  input: readonly Evidence[],
  body: readonly Premise[],
  limit: number,
  options: Context = {},
) {
  validate(body, options);
  return bounded(limit, (spend) => matches(database(input), body, options, spend));
}

// Positive recursion is allowed. A closed-world test can only inspect
// a lower, already saturated stratum. Negative cycles have no such order.
function strata(program: readonly Rule[], closed: readonly string[]) {
  const rank = new Map<string, number>();
  for (const rule of program) {
    validate(rule.when, { closed, ...(rule.distinct ? { distinct: rule.distinct } : {}) }, rule.then);
    rank.set(signature(rule.then), 0);
  }
  for (let round = 0; round <= rank.size; round++) {
    let changed = false;
    for (const rule of program)
      for (const literal of rule.when) {
        const name = signature(rule.then),
          minimum = (rank.get(signature(literal)) ?? 0) + Number(!!literal.absent);
        if (minimum > rank.get(name)!) {
          rank.set(name, minimum);
          changed = true;
        }
      }
    if (!changed)
      return [...new Set(rank.values())]
        .sort((a, b) => a - b)
        .map((n) => program.filter((rule) => rank.get(signature(rule.then)) === n));
  }
  throw new TypeError('Unstratified absence');
}

export function infer(
  input: readonly Evidence[],
  program: readonly Rule[],
  limit: number,
  closed: readonly string[] = [],
) {
  if (new Set(program.map((r) => r.id)).size !== program.length || program.some((r) => !r.id))
    throw new TypeError('Rules need distinct identifiers');
  const layers = strata(program, closed);
  return bounded(limit, (spend) => {
    const db = database(input);
    for (const layer of layers) {
      let changed = true;
      while (changed) {
        changed = false;
        for (const rule of layer) {
          const opts = rule.distinct ? { closed, distinct: rule.distinct } : { closed };
          for (const proof of matches(db, rule.when, opts, spend)) {
            const e = Object.freeze({
              ...proof,
              predicate: rule.then.predicate,
              negative: !!rule.then.negative,
              values: instantiate(rule.then.pattern, proof.values),
              rules: unique([...proof.rules, rule.id]),
            });
            if (db.add(e)) changed = true;
          }
        }
      }
    }
    return Object.freeze(db.all());
  });
}

export function truth(evidence: readonly Evidence[], predicate: string, values: Fields): Truth {
  const target = canonical(fields(values));
  const matches = evidence.filter((e) => e.predicate === predicate && canonical(e.values) === target);
  const positive = matches.some((e) => !e.negative),
    negative = matches.some((e) => e.negative);
  return positive ? (negative ? 'both' : 'supported') : negative ? 'refuted' : 'unknown';
}
export function quantify(domain: readonly Truth[], mode: 'all' | 'any'): Truth {
  const yes = (t: Truth) => t === 'supported' || t === 'both',
    no = (t: Truth) => t === 'refuted' || t === 'both';
  const positive = mode === 'all' ? domain.every(yes) : domain.some(yes);
  const negative = mode === 'all' ? domain.some(no) : domain.every(no);
  return positive ? (negative ? 'both' : 'supported') : negative ? 'refuted' : 'unknown';
}
