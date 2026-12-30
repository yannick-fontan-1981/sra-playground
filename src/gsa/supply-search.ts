import { featureCells } from './feature-cells.ts';
import type { Lease, Search, Witness } from './search-coordinator.ts';
import type { TrialResult } from './relay-portfolio.ts';

// Number of providers that cannot be routed to distinct free destinations.
// An occupied destination can later be vacated. This deficit adjusts the
// order of expansion and is never by itself a proof of impossibility.
export function supplyDeficit<K>(choices: readonly (readonly K[])[]) {
  const owners = new Map<K, number>();
  function assign(i: number, tried: Set<K>): boolean {
    for (const k of choices[i]!) {
      if (tried.has(k)) continue;
      tried.add(k);
      const other = owners.get(k);
      if (other === undefined || assign(other, tried)) {
        owners.set(k, i);
        return true;
      }
    }
    return false;
  }
  for (let i = 0; i < choices.length; i++) assign(i, new Set());
  return choices.length - owners.size;
}
export type InverseEdge<S, A> = { state: S; actions: A[] };
export type SupplyModel<S, A> = {
  key(s: S): string;
  roots(): Iterable<S>;
  // A null score requires a separate, conclusive impossibility test.
  rank(s: S): { score: number; remaining: number } | null;
  deficit(s: S): number;
  moves(s: S): Iterable<InverseEdge<S, A>>;
  placements?(s: S): Iterable<InverseEdge<S, A>>;
};
export type SupplyOptions = { weight?: number; inherit?: boolean; macros?: boolean; bytesPerNode?: number };

export function* supplySearch<S, A>(
  model: SupplyModel<S, A>,
  start: S,
  limit: number,
  lease: Lease<A>,
  options: SupplyOptions = {},
): Search<A, TrialResult<A>> {
  const { weight = 4, inherit = false, macros = true, bytesPerNode = 1024 } = options;
  if (!Number.isFinite(weight) || weight < 0 || !Number.isSafeInteger(bytesPerNode) || bytesPerNode < 1)
    throw RangeError('Invalid supply parameters');
  type Node = {
    s: S;
    key: string;
    score: number;
    remaining: number;
    provisional: number;
    exact?: number;
    next?: Node;
    actions: A[];
  };
  const seen = new Map<string, Node>(),
    queue = featureCells<Node>();
  const goal = model.key(start);
  let expanded = 0,
    stored = 0,
    best: Node | undefined,
    sent: Node | undefined;
  function suffix(n: Node) {
    const path: A[] = [];
    for (let t: Node | undefined = n; t; t = t.next) path.push(...t.actions);
    return path;
  }
  function enqueue(n: Node, u: number) {
    const cost = n.score + 8 * weight * u;
    queue.push(n, cost, String(n.remaining + u), cost);
  }
  function add(s: S, actions: A[], next?: Node) {
    const key = model.key(s);
    if (seen.has(key)) return true;
    const rank = model.rank(s);
    if (!rank) return true;
    const bytes = bytesPerNode + 2 * key.length + 64 * actions.length;
    if (stored + bytes > lease.bytes) return false;
    stored += bytes;
    const provisional = inherit ? Math.max(0, (next?.exact ?? 0) - 1) : 0;
    const node = { s, key, ...rank, next, actions, provisional };
    seen.set(key, node);
    enqueue(node, provisional);
    return true;
  }
  for (const s of model.roots()) if (!add(s, [])) return { status: 'budget', expanded };
  let checkpoint = 256;
  while (expanded < limit) {
    const n = queue.pop();
    if (!n) return { status: 'exhausted', expanded };
    if (n.key === goal) return { status: 'solved', expanded, actions: suffix(n) };
    if (n.exact === undefined) {
      n.exact = weight ? model.deficit(n.s) : 0;
      if (n.exact > n.provisional) {
        enqueue(n, n.exact);
        continue;
      }
    }
    if (
      !best ||
      n.remaining + n.exact < best.remaining + best.exact! ||
      (n.remaining + n.exact === best.remaining + best.exact! && n.score < best.score)
    )
      best = n;
    expanded++;
    function* edges() {
      if (macros && weight && n!.exact === 0 && model.placements) yield* model.placements(n!.s);
      yield* model.moves(n!.s);
    }
    for (const edge of edges()) {
      const fit = add(edge.state, edge.actions, n);
      if (!fit || expanded >= checkpoint) {
        checkpoint = expanded + 256;
        const witnesses: Witness<A>[] = [];
        if (best !== sent && best.next) {
          const actions = suffix(best);
          if (actions.length <= 512) witnesses.push({ key: best.key, reverse: true, actions });
          sent = best;
        }
        yield {
          expanded,
          stored,
          request:
            stored +
            Math.max(
              256 * bytesPerNode,
              bytesPerNode + 64 * edge.actions.length + 2 * model.key(edge.state).length,
            ),
          witnesses,
        };
        for (const w of lease.mail.splice(0)) {
          const match = !w.reverse && seen.get(w.key);
          if (match) return { status: 'solved', expanded, actions: w.actions.concat(suffix(match)) };
        }
        if (!fit && !add(edge.state, edge.actions, n)) return { status: 'budget', expanded };
      }
    }
  }
  return { status: 'budget', expanded };
}
