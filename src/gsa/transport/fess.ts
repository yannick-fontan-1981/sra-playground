import { liveRoots } from './inverse-zones.ts';
import type { World, Endpoint, Shift } from './world.ts';
import { Run, canonicalKey, validated, type Session, type Trial, type End } from './run.ts';
import type { Engine, Resolved } from './options.ts';
import { SearchTree } from './tree.ts';
import { TransportPolicy, type Settings } from './policy.ts';
import type { Choice, SearchNode } from './features.ts';

export interface FessTrial extends Trial, Settings {
  engine?: Engine;
  sampleSeed?: bigint;
  reuse?: SearchTree;
  pauseAt?: () => number;
  beforeStep?: (tree: SearchTree) => End | undefined;
  reserved?: () => number;
  sliceMask?: number;
  roots?: number[];
  onTree?: (tree: SearchTree, policy: TransportPolicy) => void;
  onApplied?: (tree: SearchTree, child: SearchNode) => End | undefined;
  onStep?: (tree: SearchTree, node: SearchNode, move: Choice) => void;
  allowGoal?: (tree: SearchTree, n: SearchNode) => boolean;
  onBest?: (best: Endpoint) => void;
  onStore?: (tree: SearchTree, n: SearchNode) => Shift[] | undefined;
  afterApply?: (tree: SearchTree) => Shift[] | undefined;
  onTick?: (tree: SearchTree) => End | undefined;
}
export function endpoint(tree: SearchTree, node = tree.best): Endpoint | undefined {
  return node ? { state: node.state, actions: tree.path(node.id) } : undefined;
}

export function* fess(w: World, cfg: Resolved, t: FessTrial = {}): Session {
  const run = new Run(w, cfg, t.engine ?? cfg.strategy, t),
    s = run.stats;
  const contacts = t.contacts?.open(w, !!t.pull, (id) => tree.path(id));
  const policy = new TransportPolicy(
    run,
    contacts
      ? {
          ...t,
          perimeter: (n, m) => {
            contacts.record(n.id, n.state, m.via, m.index, m.to, m.anchor);
            t.perimeter?.(n, m);
          },
        }
      : t,
  );
  const tree: SearchTree = t.reuse ?? new SearchTree(run, policy, t.sampleSeed);
  t.onTree?.(tree, policy);
  t.trace?.watch(tree, policy);
  const observe = t.observer?.attach(tree, policy);
  const pull = policy.flavor.pull,
    initial = policy.w.start;
  const measure = () =>
    tree.bytes() +
    policy.hot.bytes +
    policy.matching.transposeBytes +
    policy.routes.bytes +
    policy.checks.local.bytes +
    policy.checks.zones.bytes +
    w.size * 256 +
    (t.reserved?.() ?? 0);
  if (initial.boxes.some((x) => policy.dist[x]! < 0)) return run.end('unreachable');
  s.h0 = policy.scoreH(initial.boxes);
  if (w.solved(w.start.boxes) && !t.allowGoal) return run.win([]);
  let roots = t.roots ?? (pull ? w.regions(w.goals) : [w.walk(w.start).anchor]);
  if (t.pf && pull) {
    const available = liveRoots(policy.w, roots, policy.dist, cfg['pf-zone-dead']);
    run.count('zones_dead', roots.length - available.length);
    roots = available;
  }
  const target = t.target;
  const complete = (n: SearchNode) => {
    contacts?.record(n.id, n.state);
    if (pull) {
      if (policy.w.solved(n.state.boxes) && w.walk(n.state).has(w.start.player)) {
        run.pathVotes([]);
        return run.win(tree.path(n.id));
      }
    } else {
      if (w.solved(n.state.boxes) && (!t.allowGoal || t.allowGoal(tree, n)))
        return run.win(tree.path(n.id, true));
      if (target && n.state.boxes.every((p) => policy.target[p])) {
        const route = validated(w, [...tree.path(n.id, true), ...target.actions]);
        if (route) return run.end('solved', route);
      }
    }
    const joined = t.onStore?.(tree, n);
    if (joined) {
      const route = validated(w, joined);
      if (route) {
        run.count('perimeter');
        return run.end('solved', route);
      }
    }
    if (run.inbox(pull).size)
      return run.meet(pull, canonicalKey(n.state.boxes, n.state.player), () => tree.path(n.id));
  };
  if (t.reuse) {
    if (!target || pull) throw Error('Retargeting requires a forward endpoint');
    tree.retarget(policy, run);
    s.stored = tree.nodes.length;
    run.count('reused', s.stored);
    for (const n of tree.nodes) {
      if (!n.state.boxes.every((p) => policy.target[p])) continue;
      const solution = complete(n);
      if (solution) return solution;
    }
  } else
    for (const player of roots) {
      if (pull && t.end !== undefined && !w.walk({ boxes: w.goals, player }).has(t.end)) continue;
      const root = tree.root({ boxes: initial.boxes, player });
      if (root) {
        const solved = complete(root);
        if (solved) return solved;
      }
    }
  let published = -1;
  function offer() {
    const n = tree.best;
    if (n && n.id !== published) {
      const route = tree.path(n.id);
      run.offer(pull, canonicalKey(n.state.boxes, n.state.player), route, true);
      t.onBest?.({ state: n.state, actions: route });
      published = n.id;
    }
  }
  function* pulse() {
    const requested = t.onTick?.(tree);
    if (requested) {
      offer();
      return run.end(requested);
    }
    if (!cfg['no-meet'] || (pull && cfg.toward)) offer();
    const end = yield* run.checkpoint(
      measure(),
      Math.max(1048576, w.goals.length * 262144),
      t.sliceMask !== undefined,
    );
    if (end) {
      offer();
      return run.end(end);
    }
    for (const key of run.inbox(pull).keys()) {
      const match = tree.seen.get(key);
      if (match) {
        const result = run.meet(pull, key, () => tree.path(match.id));
        if (result) return result;
      }
    }
  }
  if (cfg.trace) {
    s.stored = tree.nodes.length;
    run.sample(measure());
  }
  try {
    for (;;) {
      const stop = run.stop();
      if (stop) {
        offer();
        return run.end(stop);
      }
      if (t.sliceMask === undefined && (run.due(128) || (t.pauseAt && s.work >= t.pauseAt()))) {
        const result = yield* pulse();
        if (result) return result;
      }
      const choice = tree.select();
      if (!choice) {
        offer();
        return run.end('exhausted');
      }
      const swap = t.beforeStep?.(tree);
      if (swap) return run.end(swap);
      if (t.trace?.replay(tree, policy)) return run.end('observed');
      const { node, move } = choice;
      t.onStep?.(tree, node, move);
      const h = policy.scoreH(node.state.boxes);
      run.step(h, node.actual.packed, node.state);
      observe?.note(node, h);
      if (t.sliceMask !== undefined && (s.work & t.sliceMask) === 0) {
        const result = yield* pulse();
        if (result) return result;
      }
      const added = tree.apply(node, move);
      t.trace?.applied(tree, choice, added);
      // The selected successor has priority over candidates generated
      // during the preceding open. Duplicates still drain the mailbox.
      if (added) {
        const verdict = t.onApplied?.(tree, added);
        if (verdict) {
          if (verdict === 'observed') tree.schedule(added);
          return run.end(verdict);
        }
        const solved = complete(added);
        if (solved) return solved;
      }
      const path = t.afterApply?.(tree);
      if (path) {
        const joined = validated(w, path);
        if (joined) {
          run.count('perimeter_candidate');
          return run.end('solved', joined);
        }
      }
      if (added) tree.schedule(added);
    }
  } finally {
    contacts?.close();
    observe?.end();
    s.bytes = measure();
    s.extra.cells = tree.frontier.cells.length;
    s.extra.open_cells = tree.frontier.cells.filter((c) => c.data.length > 0).length;
    s.extra.max_cell_queue = tree.frontier.cells.reduce((n, c) => Math.max(n, c.data.length), 0);
    s.extra.pair_table_tried = policy.checks.local.pairsTried;
    s.extra.pair_table_dead = policy.checks.local.pairsDead;
    s.extra.novel = tree.novel.count;
    s.extra.best = tree.best?.id ?? -1;
    const z = policy.checks.zones.stats;
    for (const [k, v] of Object.entries(z)) s.extra['dz_' + k] = v;
    const details = (s.details ??= {});
    details.best_cell = tree.frontier.bestCell;
    if (!pull && cfg['corral-dead'] > 0)
      details.dz = {
        Calls: z.attempts,
        Matching: z.matching,
        Corrals: z.corrals,
        Searches: z.checks,
        CacheHits: z.hits,
        Rechecks: z.rechecks,
        Dead: z.dead,
        Frozen: z.frozen,
        Unknown: z.unknown,
        Opened: z.opened,
        States: z.states,
      };
  }
}

export function pull(w: World, cfg: Resolved, t: FessTrial = {}) {
  return fess(w, cfg, { ...t, engine: 'pull', pull: true });
}
