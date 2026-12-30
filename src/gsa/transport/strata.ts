import { roomSignature } from './hub-pool.ts';
import { compare } from './ordering.ts';
import { endpoint, fess, type FessTrial } from './fess.ts';
import type { World } from './world.ts';
import type { TransportPolicy } from './policy.ts';
import type { SearchTree } from './tree.ts';
import type { SearchNode } from './features.ts';
import type { Resolved } from './options.ts';
import type { Session } from './run.ts';

export function revivalSeed(phase = 0) {
  return BigInt.asUintN(64, 0x2545f4914f6cdd1dn + BigInt(phase) * 0x9e3779b97f4a7c15n);
}
export function inverseStyle(cfg: Resolved, variant = cfg.festx) {
  return {
    spread: variant === 'D' || variant === 'E',
    bicon: variant === 'E' || variant === 'F',
    bare: cfg['festx-root-bare'],
    types: cfg['pf-types'],
  };
}
export type Layer = { signature: string; node: SearchNode; failed: boolean };
export const better = (a: SearchNode, b: SearchNode) => compare(a.history.rank, b.history.rank) < 0;

export function ancestry(tree: SearchTree, node: SearchNode) {
  const chain = [node];
  while (node.parent >= 0) {
    node = tree.nodes[node.parent]!;
    chain.push(node);
  }
  return chain;
}
/** Represent diversity by room occupancy or by the common midpoint of
 * the derivation. Ranking uses the best point reached along each path. */
export class Strata {
  readonly byAncestor: boolean;
  readonly entries: Layer[] = [];
  added = 0;
  constructor(byAncestor: boolean) {
    this.byAncestor = byAncestor;
  }
  signature(tree: SearchTree, node: SearchNode, policy: TransportPolicy) {
    if (this.byAncestor) {
      const chain = ancestry(tree, node);
      return 'at/' + chain[chain.length >> 1]!.id;
    }
    return roomSignature(tree.run.w, policy.rooms, node.state.boxes);
  }
  offer(tree: SearchTree, node: SearchNode, policy: TransportPolicy) {
    if (node.dead) return;
    const signature = this.signature(tree, node, policy);
    const entries = this.entries;
    let i = entries.findIndex((v) => v.signature === signature);
    if (i >= 0) {
      const prev = entries[i]!.node;
      if (!prev.dead && !better(node, prev)) return;
    } else if (entries.length >= 64) {
      let worst = 0,
        failed = -1;
      for (const [k, v] of entries.entries()) {
        const old = entries[worst]!.node;
        if (v.node.dead || (!old.dead && better(old, v.node))) worst = k;
        if (v.failed && (failed < 0 || better(entries[failed]!.node, v.node))) failed = k;
      }
      if (failed < 0 && !entries[worst]!.node.dead && !better(node, entries[worst]!.node)) return;
      i = failed < 0 ? worst : failed;
    }
    if (tree.run.cfg['pull-best-feasible'] && !policy.feasible(node.state)) return;
    if (i < 0) i = entries.length;
    if (entries[i]?.signature !== signature) this.added++;
    entries[i] = { signature, node, failed: false };
  }
}
export interface StrataTrial extends FessTrial {
  report?: (tree: SearchTree, sets: Strata[]) => void;
}
export function stratify(sets: Strata[], opts: FessTrial = {}): FessTrial {
  let policy: TransportPolicy;
  return {
    ...opts,
    onTree(tree, p) {
      policy = p;
      opts.onTree?.(tree, p);
    },
    onStore(tree, node) {
      if (node.parent >= 0) for (const layer of sets) layer.offer(tree, node, policy);
      return opts.onStore?.(tree, node);
    },
  };
}

export function* hubStrata(w: World, cfg: Resolved, trial: StrataTrial = {}): Session {
  const sets = [new Strata(false), new Strata(true)];
  let captured: SearchTree | undefined;
  const result = yield* fess(
    w,
    cfg,
    stratify(sets, {
      ...trial,
      engine: 'hub-strata',
      pull: true,
      pf: inverseStyle(cfg),
      sampleSeed: revivalSeed(trial.phase),
      onTree(tree, p) {
        captured = tree;
        trial.onTree?.(tree, p);
      },
    }),
  );
  for (const [i, set] of sets.entries()) {
    result.stats.extra['v' + i] = set.entries.length;
    result.stats.extra['v' + i + '_added'] = set.added;
  }
  if (captured) trial.report?.(captured, sets);
  return result;
}
export function strataSnapshot(tree: SearchTree, sets: Strata[]) {
  const rows: ReturnType<typeof record>[] = [];
  function record(group: string, i: number, node: SearchNode, signature: string) {
    const [reg, rooms, hot, bic, dist] = node.history.rank;
    const t = endpoint(tree, node)!;
    return {
      group,
      i,
      id: node.id,
      signature,
      depth: ancestry(tree, node).length - 1,
      on: node.state.boxes.filter((x) => tree.run.w.goal[x]).length,
      regions: reg!,
      rooms: rooms!,
      hot: hot!,
      bic: bic!,
      distance: -dist!,
      target: t,
    };
  }
  if (tree.best) rows.push(record('base', 0, tree.best, '0'));
  for (const [j, set] of sets.entries())
    for (const [i, x] of set.entries.entries()) rows.push(record('v' + j, i, x.node, x.signature));
  return rows;
}
