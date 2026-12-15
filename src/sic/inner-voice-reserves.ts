export type Flow = Readonly<Record<string, number>>;
export type Stock = Readonly<Record<string, number | null>>;
export type Obligation = {
  name: string;
  take?: Flow;
  give?: Flow;
  keep?: Flow;
};
type Gap = {
  index: number;
  name: string;
  resource: string;
  needed: number;
  available: number;
  when: 'before' | 'after';
};
const valid = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
const get = (flow: Flow | undefined, key: string) => (flow && Object.hasOwn(flow, key) ? flow[key]! : 0);

// P13. The stock spent on a step must exist before any of its refunds.
// A reserve belongs to one complete suffix. Never take componentwise
// minima from incompatible suffixes.
export function reserveFor(source: string, initial: Stock, steps: readonly Obligation[]) {
  if (!source || !steps.length) return;
  const keys = new Set<string>();
  for (const step of steps) {
    if (!step.name) return;
    for (const part of [step.take, step.give, step.keep])
      if (part)
        for (const [k, n] of Object.entries(part)) {
          if (!k || !valid(n)) return;
          keys.add(k);
        }
  }
  if (!keys.size) return;

  const needs = new Map<string, number>(),
    suffix: Record<string, number>[] = [];
  for (let i = steps.length - 1; i >= 0; i--) {
    const { take, give, keep } = steps[i]!;
    for (const k of keys) {
      const after = Math.max(get(keep, k), needs.get(k) ?? 0);
      const before = get(take, k) + Math.max(0, after - get(give, k));
      if (!valid(before)) return;
      needs.set(k, before);
    }
    suffix[i] = Object.fromEntries(needs);
  }
  const stock = new Map<string, number>(),
    unknown: string[] = [];
  for (const k of keys) {
    const n = Object.hasOwn(initial, k) ? initial[k] : null;
    if (n == null) unknown.push(k);
    else if (valid(n)) stock.set(k, n);
    else return;
  }
  let gap: Gap | undefined;
  for (const [index, { name, take, give, keep }] of steps.entries()) {
    for (const [resource, available] of stock) {
      const needed = get(take, resource);
      if (available < needed) {
        gap = { index, name, resource, needed, available, when: 'before' };
        break;
      }
    }
    if (gap) break;
    for (const [resource, n] of stock) {
      const available = n - get(take, resource) + get(give, resource),
        needed = get(keep, resource);
      if (!valid(available)) return;
      if (available < needed) {
        gap = { index, name, resource, needed, available, when: 'after' };
        break;
      }
      stock.set(resource, available);
    }
    if (gap) break;
  }
  const status = gap ? ('short' as const) : unknown.length ? ('unknown' as const) : ('covered' as const);
  return {
    source,
    status,
    unknown,
    ...(gap ? { gap } : {}),
    suffix,
    final: status === 'covered' ? Object.fromEntries(stock) : null,
  };
}
export type Reserve = NonNullable<ReturnType<typeof reserveFor>>;

// The same resource names and public budget apply to every alternative.
// Keep all equally supported winners for the caller's action agreement.
export function compareReserves<T>(
  routes: readonly { route: T; reserve: Reserve }[],
  prefer: readonly string[],
) {
  if (!routes.length || !prefer.length) return;
  const source = routes[0]!.reserve.source;
  if (routes.some((r) => r.reserve.source !== source || r.reserve.status === 'unknown')) return;
  const supported = routes.filter((t) => t.reserve.status === 'covered');
  if (!supported.length || supported.some((t) => prefer.some((k) => !Object.hasOwn(t.reserve.final!, k))))
    return;
  const compare = (a: Reserve, b: Reserve) => {
    for (const k of prefer) {
      const diff = b.final![k]! - a.final![k]!;
      if (diff) return diff;
    }
    return 0;
  };
  supported.sort((a, b) => compare(a.reserve, b.reserve));
  const best = supported[0]!;
  const ties = supported.filter((t) => compare(t.reserve, best.reserve) === 0);
  return { source, best, ties, supported };
}
