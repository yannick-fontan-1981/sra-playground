import type { SearchTree } from './tree.ts';
import type { TransportPolicy, Proposal } from './policy.ts';
import type { SearchNode } from './features.ts';
import { canonicalKey, validated } from './run.ts';
import { replaced } from './routes.ts';
import type { Shift, World } from './world.ts';
import type { FessTrial } from './fess.ts';

type Ref = { id: number; via: Shift[] };
export function location(n: SearchNode, m?: Proposal) {
  const s = n.state;
  return m ? canonicalKey(replaced(s.boxes, m.index, m.to), m.anchor) : canonicalKey(s.boxes, s.player);
}

/** Index both committed states and the first candidate reaching a site
 * set from a specific side. Parent links are followed at meeting time. */
export class Perimeter {
  readonly reverse: boolean;
  readonly refs = new Map<string, Ref>();
  tree?: SearchTree;
  readonly limit: number;
  constructor(reverse: boolean, limit = Infinity) {
    this.reverse = reverse;
    this.limit = limit;
  }
  attach = (tree: SearchTree, _policy: TransportPolicy) => {
    this.tree = tree;
  };
  record = (n: SearchNode, m: Proposal) => {
    if ((n.offset > 0 && this.tree?.run.cfg['clean-perimeter']) || this.refs.size >= this.limit) return;
    const key = location(n, m);
    if (!this.refs.has(key)) this.refs.set(key, { id: n.id, via: m.via });
  };
  has(key: string) {
    return !!this.tree?.seen.has(key) || this.refs.has(key);
  }
  route(key: string, preferRef = false): Shift[] | undefined {
    if (!this.tree) return;
    const n = this.tree.seen.get(key),
      ref = this.refs.get(key);
    if (n && (!preferRef || !ref)) return this.tree.path(n.id);
    if (!ref) return;
    const path = this.tree.path(ref.id);
    return this.reverse ? [...ref.via, ...path] : [...path, ...ref.via];
  }
  get bytes() {
    return this.refs.size * 232 + (this.tree?.bytes() ?? 0);
  }
  clear() {
    this.refs.clear();
    this.tree = undefined;
  }
}

/** A candidate is only a proposal. Even an exact transposition needs
 * validation against the full world after joining the two witnesses. */
export function exchange(w: World, own: Perimeter, others: Perimeter[], trial: FessTrial = {}): FessTrial {
  const pending = new Set<string>();
  function join(key: string, candidate = false) {
    for (const peer of others) {
      if (peer.reverse === own.reverse || !peer.has(key)) continue;
      const a = own.route(key, candidate),
        b = peer.route(key);
      if (!a || !b) continue;
      const moves = own.reverse ? [...b, ...a] : [...a, ...b];
      if (validated(w, moves)) return moves;
    }
  }
  return {
    ...trial,
    onTree: (tree, policy) => {
      own.attach(tree, policy);
      trial.onTree?.(tree, policy);
    },
    perimeter: (n, m) => {
      own.record(n, m);
      trial.perimeter?.(n, m);
      const key = location(n, m);
      if (others.some((p) => p.has(key))) pending.add(key);
    },
    onStore: (t, n) => join(location(n)) ?? trial.onStore?.(t, n),
    afterApply: (t) => {
      for (const key of pending) {
        const moves = join(key, true);
        if (moves) {
          pending.clear();
          return moves;
        }
      }
      pending.clear();
      return trial.afterApply?.(t);
    },
  };
}
