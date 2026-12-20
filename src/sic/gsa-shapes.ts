// Structural recall is only a proposal. Store method names and field
// schemas without argument values. Distinct operations with the same shape must tie.
type Entry = { method: string; id: string };
export type Pattern = { shape: string; method: string; support: number };
export function shapeOf(args: readonly unknown[]) {
  const visited = new Set<object>();
  function shape(value: unknown, depth: number): string {
    if (value === null) return 'null';
    if (typeof value !== 'object') return typeof value;
    if (depth > 2 || visited.has(value)) return Array.isArray(value) ? 'array' : 'object';
    visited.add(value);
    let result: string;
    if (Array.isArray(value)) {
      // Ignore the size, the order and the values in a population.
      const cells = [...new Set(value.map((item) => shape(item, depth + 1)))].sort();
      result = JSON.stringify(['list', cells]);
    } else if (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null) {
      const entries = Object.entries(Object.getOwnPropertyDescriptors(value));
      if (entries.some(([, v]) => v.get || v.set)) throw TypeError('An input schema cannot read accessors');
      // Nested dictionary keys can be instance names. Only retain field names at the surface.
      result =
        depth === 0
          ? JSON.stringify([
              'fields',
              entries
                .map(([k, v]) => [k, shape(v.value, depth + 1)])
                .sort((a, b) => (a[0]! < b[0]! ? -1 : 1)),
            ])
          : 'object';
    } else result = 'opaque';
    visited.delete(value);
    return result;
  }
  return JSON.stringify(args.map((v) => shape(v, 0)));
}
export function shapeIndex(entries: readonly Entry[], patterns: readonly Pattern[]) {
  const methods = new Map<string, string[]>(),
    mapping = new Map<string, Map<string, number>>();
  for (const { id, method } of entries) {
    const group = methods.get(method) ?? [];
    group.push(id);
    methods.set(method, group);
  }
  for (const { shape, method, support } of patterns) {
    const bucket = mapping.get(shape) ?? new Map<string, number>();
    if (!methods.has(method) || bucket.has(method) || !Number.isSafeInteger(support) || support < 1)
      throw TypeError('Invalid memory');
    bucket.set(method, support);
    mapping.set(shape, bucket);
  }
  const lookup = (shape: string) => {
    const bucket = mapping.get(shape);
    if (!bucket) return { status: 'missing' as const };
    if (bucket.size !== 1) return { status: 'ambiguous' as const, choices: [...bucket.keys()] };
    const [method, support] = [...bucket.entries()][0]!;
    if (support < 2) return { status: 'weak' as const };
    const choices = methods.get(method)!.slice();
    return { status: 'proposal' as const, method, support, choices };
  };
  return Object.assign((args: readonly unknown[]) => lookup(shapeOf(args)), { lookup });
}

// A proposal may be executed only with a second, lexical witness. Require
// an observed record key exclusive to this implementation across all
// training schemas and declared ports. Never break ties between aliases.
export function learnedDispatch(
  entries: readonly (Entry & { ports?: readonly { fields?: readonly string[] }[] })[],
  patterns: readonly Pattern[],
  library: Pick<ReturnType<typeof import('./gsa-library.ts').library>, 'call'>,
) {
  const index = shapeIndex(entries, patterns);
  const owners = new Map<string, Set<string>>();
  function add(key: string, method: string) {
    const refs = owners.get(key) ?? new Set<string>();
    refs.add(method);
    owners.set(key, refs);
  }
  function fields(shape: string): string[] {
    return JSON.parse(shape).flatMap((item: string) =>
      item.startsWith('["fields",') ? JSON.parse(item)[1].map(([k]: [string]) => k) : [],
    );
  }
  for (const entry of entries)
    for (const p of entry.ports ?? []) for (const key of p.fields ?? []) add(key, entry.method);
  for (const pattern of patterns) for (const k of fields(pattern.shape)) add(k, pattern.method);
  return (args: readonly unknown[]) => {
    const shape = shapeOf(args);
    const vote = index.lookup(shape);
    if (vote.status !== 'proposal') return vote;
    const witness = fields(shape).find((k) => owners.get(k)?.size === 1 && owners.get(k)?.has(vote.method));
    if (!witness) return { status: 'uncorroborated' as const };
    const { method, choices, support } = vote;
    return {
      status: 'invoked' as const,
      method,
      choices,
      witness,
      support,
      outcome: library.call(choices[0]!, ...args),
    };
  };
}
