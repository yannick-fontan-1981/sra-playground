import type { Scalar } from './terms.ts';
import { times, type Rational } from './exact.ts';

// A conversion requires a witnessed scale and a matching unit.
export function convert(
  quantity: { value: Rational; unit: string },
  scale: { from: string; to: string; factor: Rational; source: string },
) {
  if (!scale.source || !scale.to || !scale.from || scale.from !== quantity.unit || scale.factor[0] <= 0n)
    return;
  return { value: times(quantity.value, scale.factor), unit: scale.to, source: scale.source };
}

// Members are tracked atoms, not merely equal-looking pixels. Preserve
// partial ancestry at a split or merger without asserting a unique identity.
type Partition = ReadonlyMap<string, readonly Scalar[]>;
function owners(groups: Partition) {
  const map = new Map<Scalar, string>();
  for (const [name, items] of groups) {
    if (!name || !items.length) return;
    for (const i of items) {
      if (map.has(i)) return;
      map.set(i, name);
    }
  }
  return map;
}
export function ancestry(before: Partition, after: Partition) {
  const old = owners(before),
    next = owners(after);
  if (!old || !next) return;
  const edges = new Map<string, Map<string, Scalar[]>>(),
    parents = new Map<string, Set<string>>();
  const lost: Scalar[] = [],
    born: Scalar[] = [];
  for (const [item, from] of old) {
    const to = next.get(item);
    if (!to) {
      lost.push(item);
      continue;
    }
    const children = edges.get(from) ?? new Map<string, Scalar[]>();
    const shared = children.get(to) ?? [];
    shared.push(item);
    children.set(to, shared);
    edges.set(from, children);
    const prior = parents.get(to) ?? new Set<string>();
    prior.add(from);
    parents.set(to, prior);
  }
  for (const m of next.keys()) if (!old.has(m)) born.push(m);
  const continuation = new Map<string, string>();
  for (const [from, children] of edges)
    if (children.size === 1) {
      const to = [...children.keys()][0]!;
      if (parents.get(to)?.size === 1) continuation.set(from, to);
    }
  return { edges, parents, continuation, lost, born };
}
