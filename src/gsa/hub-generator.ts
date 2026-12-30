import { Queue } from './portfolio.ts';
import type { InverseEdge } from './supply-search.ts';
import type { Lease, Search, Witness } from './search-coordinator.ts';
import type { TrialResult } from './relay-portfolio.ts';

export type HubRank = { cost: number; group: string; admit: boolean };
export type HubSource<S, A> = {
  key(s: S): string;
  roots(): Iterable<S>;
  rank(s: S): HubRank;
  moves(s: S): Iterable<InverseEdge<S, A> & { estimate: number }>;
};
export type GeneratorOptions = {
  topK?: number;
  cells?: boolean;
  period?: number;
  bytesPerNode?: number;
  bestPast?: boolean;
  advisors?: boolean;
  typesEvery?: number;
};

// Reverse beam. A narrow beam is allowed to miss a path but can never
// produce a negative verdict. A suffix is complete all the way to a root.
export function* generateHubs<S, A>(
  model: HubSource<S, A>,
  start: S,
  limit: number,
  lease: Lease<A>,
  options: GeneratorOptions = {},
): Search<A, TrialResult<A>> {
  const { topK = 16, cells = true, period = 256, bytesPerNode = 1024 } = options;
  const typesEvery = options.typesEvery ?? 2;
  if (![topK, period, bytesPerNode, typesEvery].every((v) => Number.isSafeInteger(v) && v > 0))
    throw RangeError('Invalid hub generator bounds');
  type Node = {
    s: S;
    key: string;
    parent?: Node;
    actions: A[];
    rank: HubRank;
    live: boolean;
    best: HubRank;
    weight: number;
  };
  type Group = { queue: Queue<Node>; visits: number; live: number };
  const all = new Queue<Node>(),
    groups = new Map<string, Group>(),
    seen = new Set<string>();
  const goal = model.key(start);
  let expanded = 0,
    stored = 0;
  function add(s: S, key: string, actions: A[], parent?: Node, score?: HubRank, advised = false) {
    const charge = bytesPerNode + 2 * key.length + 64 * actions.length;
    if (stored + charge > lease.bytes) return false;
    stored += charge;
    const rank = score ?? model.rank(s),
      best = options.bestPast && parent && parent.best.cost <= rank.cost ? parent.best : rank,
      weight = parent ? parent.weight + Number(!advised) : 0,
      node = { s, key, actions, parent, rank, live: true, best, weight };
    seen.add(key);
    all.push(node, rank.cost);
    if (cells) {
      const group = groups.get(best.group) ?? { queue: new Queue<Node>(), visits: 0, live: 0 };
      group.queue.push(node, options.advisors ? weight : rank.cost);
      group.live++;
      groups.set(best.group, group);
    }
    return true;
  }
  function take() {
    let q = all;
    if (cells && (expanded + 1) % typesEvery === 0) {
      let fewest = Infinity;
      for (const cell of groups.values())
        if (cell.live && cell.visits < fewest) {
          q = cell.queue;
          fewest = cell.visits;
        }
    }
    for (let n = q.pop(); n; n = q.pop()) {
      if (!n.live) continue;
      n.live = false;
      const group = groups.get(n.best.group);
      if (group) {
        group.visits++;
        group.live--;
      }
      return n;
    }
  }
  function path(node: Node) {
    const result: A[] = [];
    for (let n: Node | undefined = node; n; n = n.parent) result.push(...n.actions);
    return result;
  }
  for (const root of model.roots()) {
    const key = model.key(root);
    if (!seen.has(key) && !add(root, key, [])) break;
  }
  let tips: Node[] = [];
  function batch() {
    const witnesses: Witness<A>[] = [];
    for (const n of tips) {
      const actions = path(n);
      if (actions.length <= 512) witnesses.push({ key: n.key, actions, reverse: true });
    }
    tips = [];
    return { expanded, stored, request: stored + bytesPerNode * topK, witnesses };
  }
  scan: while (expanded < limit) {
    const n = take();
    if (!n) break;
    if (n.key === goal) return { status: 'solved', expanded, actions: path(n) };
    if (n.parent && n.rank.admit) {
      tips.push(n);
      tips.sort((a, b) => a.rank.cost - b.rank.cost);
      if (tips.length > 8) tips.pop();
    }
    expanded++;
    const candidates: Array<InverseEdge<S, A> & { estimate: number; key: string }> = [];
    for (const e of model.moves(n.s)) {
      if (!e.actions.length || !Number.isFinite(e.estimate)) continue;
      if (candidates.length === topK && e.estimate >= candidates.at(-1)!.estimate) continue;
      const key = model.key(e.state);
      if (seen.has(key) || candidates.some((x) => x.key === key)) continue;
      candidates.push({ ...e, key });
      candidates.sort((a, b) => a.estimate - b.estimate);
      if (candidates.length > topK) candidates.pop();
    }
    const scores = options.advisors ? candidates.map((e) => model.rank(e.state)) : [];
    const best = Math.min(n.rank.cost, ...scores.map((s) => s.cost));
    const advisor = best < n.rank.cost ? scores.findIndex((s) => s.cost === best) : -1;
    for (const [i, e] of candidates.entries())
      if (!add(e.state, e.key, e.actions, n, scores[i], i === advisor)) {
        yield batch();
        if (!add(e.state, e.key, e.actions, n, scores[i], i === advisor)) break scan;
      }
    if (expanded % period === 0) yield batch();
  }
  if (tips.length) yield batch();
  return { status: 'budget', expanded };
}
