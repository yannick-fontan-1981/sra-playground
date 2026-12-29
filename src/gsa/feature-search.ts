import { Queue } from './portfolio.ts';

// Domain facts, independent of geometry. A reverse transition carries its
// executable FORWARD sequence. An inverse must enumerate every terminal class.
export type Features = {
  distance: number;
  nearest: number;
  remaining: number;
  regions: number;
  rooms?: number;
  hotspots?: number;
  misplaced?: number;
  inaccessible: number;
  mobility: number;
  landmarks: number;
  spread: number;
  prefixes: readonly number[];
  atoms: readonly number[];
};
export type Transition<S, A> = { state: S; actions: A[]; subject?: number; destination?: number };
export type FeatureModel<S, A> = {
  key: (state: S) => string;
  solved: (state: S) => boolean;
  moves: (state: S, reverse: boolean) => Iterable<Transition<S, A>>;
  features: (state: S, reverse: boolean) => Features | null;
  roots?: () => Iterable<S>;
  distance?: (state: S, target: S) => number;
};
export const policies = [
  'macro',
  'novelty',
  'fa2',
  'full',
  'pull',
  'reverse',
  'toward',
  'hf',
  'hub-gen',
  'hub-pull',
  'dive',
] as const;
export type Policy = (typeof policies)[number];
type Node<S, A> = {
  key: string;
  state: S;
  f: Features;
  parent?: Node<S, A>;
  via: A[];
  end?: number;
  depth: number;
  weight: number;
  fresh: number;
  closed: boolean;
};
type Prioritized = { closed: boolean };
function take<T extends Prioritized>(queue: Queue<T>) {
  let n = queue.pop();
  while (n?.closed) n = queue.pop();
  return n;
}

// Round-robin feature cells interleaved with a global greedy queue. No
// heuristic rejection here: the model alone may prove a state impossible.
class Cells<T extends Prioritized> {
  private readonly compare: (a: T, b: T) => number;
  constructor(compare: (a: T, b: T) => number) {
    this.compare = compare;
  }
  groups = new Map<string, Queue<T>>();
  ring: string[] = [];
  cursor = 0;
  add(key: string, value: T, score: number) {
    let q = this.groups.get(key);
    if (!q) {
      q = new Queue(this.compare);
      this.groups.set(key, q);
      this.ring.push(key);
    }
    q.push(value, score);
  }
  pop() {
    while (this.ring.length) {
      this.cursor %= this.ring.length;
      const k = this.ring[this.cursor]!;
      const n = take(this.groups.get(k)!);
      if (n) {
        this.cursor++;
        return n;
      }
      this.groups.delete(k);
      this.ring.splice(this.cursor, 1);
    }
  }
}

const backwards = new Set<Policy>(['pull', 'reverse', 'hub-gen', 'hub-pull', 'dive']);
type Options = {
  limit: number;
  restarts?: number;
  maxStored?: number;
  policies?: readonly Policy[];
  window?: number;
};
export function featureSearch<S, A>(model: FeatureModel<S, A>, start: S, options: Options) {
  // Memory-limited phases exchange only executable prefixes and suffixes.
  // A relay is an extra seed, never a substitute for the actual initial
  // state or for the complete set of terminal classes.
  type Seed = { state: S; actions: A[] };
  let forward: Seed | undefined,
    inverse: (Seed & { root: string })[] = [];
  const maxRestarts = options.restarts ?? (options.policies ? 0 : 3);
  if (!Number.isSafeInteger(maxRestarts) || maxRestarts < 0) throw RangeError('Invalid restart count');
  let phase = 0;
  const stats: Partial<Record<Policy, number>> = {};
  let expanded = 0,
    generated = 0,
    duplicates = 0,
    pruned = 0,
    retargets = 0;
  const report = () => ({ expanded, generated, duplicates, pruned, retargets, stats, restarts: phase });
  for (;;) {
    const before = expanded;
    const result = run();
    if (
      result.status !== 'budget' ||
      expanded >= options.limit ||
      expanded === before ||
      phase >= maxRestarts
    )
      return result;
    phase++;
  }
  function run() {
    type N = Node<S, A>;
    const limit = options.limit,
      maxStored = options.maxStored ?? 200000;
    const requested = options.policies ?? policies;
    const active = [...new Set(requested)];
    if (active.includes('toward') && model.roots && !active.some((p) => backwards.has(p)))
      active.push('pull');
    if (active.some((p) => p === 'hub-gen' || p === 'hub-pull') && !active.includes('toward'))
      active.push('toward');
    if (
      !Number.isSafeInteger(maxStored) ||
      maxStored < 1 ||
      !active.length ||
      !Number.isSafeInteger(limit) ||
      limit < 0
    )
      throw RangeError('Invalid portfolio limits');
    const staged = requested.length === 1 && requested[0] === 'hf' && !!model.roots;
    if (staged) active.push('pull');
    let fixedTarget: N | undefined;
    function compare(a: N, b: N) {
      const x = a.f,
        y = b.f;
      return (
        (x.misplaced ?? x.remaining) - (y.misplaced ?? y.remaining) ||
        (y.prefixes[0] ?? 0) - (x.prefixes[0] ?? 0) ||
        x.regions - y.regions ||
        (x.rooms ?? 0) - (y.rooms ?? 0) ||
        (x.hotspots ?? x.inaccessible) - (y.hotspots ?? y.inaccessible) ||
        y.mobility - x.mobility ||
        b.fresh - a.fresh ||
        x.distance - y.distance
      );
    }
    const frontier = (reverse: boolean) => {
      const modes = active.filter((p) => backwards.has(p) === reverse);
      if (phase && modes.length) modes.push(...modes.splice(0, phase % modes.length));
      const queues = new Map(modes.map((p) => [p, new Queue<N>()]));
      const guides = modes.includes('fa2') ? [new Queue<N>(), new Queue<N>(), new Queue<N>()] : [];
      return {
        reverse,
        guides,
        guide: 0,
        seen: new Map<string, N>(),
        dead: new Set<string>(),
        modes,
        queues,
        cells: new Cells<N>(compare),
        novelty: new Map<string, Set<number>>(),
        turn: 0,
        pending: 0,
        hubs: [] as N[],
        target: undefined as N | undefined,
        window: options.window ?? 32,
        until: 0,
        visits: 0,
      };
    };
    const f = frontier(false),
      r = frontier(true);
    if (!model.roots && !f.modes.length) throw Error('Reverse search requires a complete inverse');
    const side = (reverse: boolean) => (reverse ? r : f);
    const targetCost = (n: N, target?: N) =>
      target && model.distance ? model.distance(n.state, target.state) : n.f.distance;
    function priority(mode: Policy, n: N) {
      const v = n.f;
      const access = v.inaccessible * 10 + v.regions * 3 - v.mobility / 10;
      switch (mode) {
        case 'macro':
          return n.weight * 4 + v.distance + access - (v.prefixes[0] ?? 0) * 3;
        case 'novelty':
          return (n.fresh ? 0 : 1000) + n.weight * 2 + v.remaining * 4 + access;
        case 'full':
          // Alternate independent nearest-target costs with exclusive
          // assignment. Later phases perturb ties deterministically.
          return (
            (phase % 2 ? v.distance * 100 + v.nearest : v.nearest * 100 + v.distance) +
            n.depth / 100 +
            (phase < 2 ? 0 : (((n.depth * 31 + n.fresh * 13 + v.mobility) * phase) % 17) / 17)
          );
        case 'fa2':
          return v.distance + access - 8 * Math.max(0, ...v.prefixes) + n.weight;
        case 'reverse':
          return v.distance * 4 + v.remaining + n.depth / 4;
        case 'pull':
          return v.remaining * 6 + access + n.weight - (v.prefixes[0] ?? 0) * 3;
        case 'hf':
          return (
            v.regions * 10000 +
            (v.rooms ?? 0) * 1000 +
            (v.hotspots ?? v.inaccessible) * 10 +
            targetCost(n, fixedTarget ?? f.target)
          );
        case 'toward':
          return targetCost(n, f.target) * 4 + n.weight + access;
        case 'hub-gen':
          return access * 10 - v.spread;
        case 'hub-pull':
          return access * 5 + v.distance - v.spread / 2 + n.weight;
        case 'dive':
          return v.landmarks
            ? 10000 + v.landmarks * 100 + v.inaccessible * 10 - v.spread
            : v.distance + v.remaining * 2 + access;
      }
    }
    function path(n: N, reverse: boolean) {
      const pieces: A[][] = [];
      for (let p: N | undefined = n; p?.parent; p = p.parent) pieces.push(p.via);
      return (reverse ? pieces : pieces.reverse()).flat() as A[];
    }
    function insert(state: S, reverse: boolean, parent?: N, edge?: Transition<S, A>): A[] | undefined {
      generated++;
      const here = side(reverse),
        opposite = side(!reverse),
        key = model.key(state);
      if (here.seen.has(key) || here.dead.has(key)) {
        duplicates++;
        return;
      }
      const v = model.features(state, reverse);
      if (!v) {
        here.dead.add(key);
        pruned++;
        return;
      }
      const cell = [v.prefixes[0] ?? 0, v.regions, v.rooms ?? 0, v.misplaced ?? v.remaining].join('/');
      let seen = here.novelty.get(cell);
      if (!seen) {
        seen = new Set<number>();
        here.novelty.set(cell, seen);
      }
      let fresh = 0;
      for (const atom of v.atoms)
        if (!seen.has(atom)) {
          seen.add(atom);
          fresh++;
        }
      const preferred =
        parent &&
        ((edge?.subject !== undefined && parent.end === edge.subject) ||
          v.remaining < parent.f.remaining ||
          v.regions < parent.f.regions ||
          v.distance < parent.f.distance ||
          v.prefixes.some((n, i) => n > (parent.f.prefixes[i] ?? 0)));
      const n: N = {
        key,
        state,
        f: v,
        parent,
        via: edge?.actions ?? [],
        end: edge?.destination,
        depth: (parent?.depth ?? 0) + (edge?.actions.length ?? 0),
        weight: (parent?.weight ?? 0) + (parent && !preferred ? 1 : 0),
        fresh,
        closed: false,
      };
      here.seen.set(key, n);
      const other = opposite.seen.get(key);
      if (other) return path(reverse ? other : n, false).concat(path(reverse ? n : other, true));
      if (!reverse && model.solved(state)) return path(n, false);
      if (!reverse && (!leader || compare(n, leader) < 0)) leader = n;
      here.pending++;
      for (const [policy, q] of here.queues) q.push(n, priority(policy, n));
      for (const [i, q] of here.guides.entries()) {
        const prefix = v.prefixes[i] ?? 0;
        q.push(n, priority('fa2', n) - prefix * 16 + v.remaining);
      }
      here.cells.add(cell, n, n.weight);
      if (reverse && n.depth) {
        const pool = here.hubs;
        const rank = (x: N) => priority('hub-gen', x) + x.f.distance;
        if (pool.length < 16 || rank(n) < rank(pool[pool.length - 1]!)) {
          pool.push(n);
          pool.sort((a, b) => rank(a) - rank(b));
          if (pool.length > 16) pool.pop();
        }
      }
    }
    let leader: N | undefined;
    if (model.solved(start)) return { status: 'solved' as const, actions: [] as A[], ...report() };
    let actions = insert(start, false);
    if (model.roots && r.modes.length)
      for (const root of model.roots()) {
        if (!model.solved(root)) throw Error('Nonterminal reverse root');
        actions = insert(root, true);
        if (actions) break;
      }
    // Attach each saved path to the same root as in its original phase.
    // A backward seed already carries a full, forward-executable suffix.
    if (!actions && phase) {
      const root = f.seen.get(model.key(start));
      if (root && forward) actions = insert(forward.state, false, root, forward);
      for (const seed of inverse) {
        if (actions) break;
        const end = r.seen.get(seed.root);
        if (end) actions = insert(seed.state, true, end, seed);
      }
    }
    function retarget() {
      if (!f.queues.has('toward') || !model.distance || !r.hubs.length || f.visits < f.until) return;
      const pool = r.hubs.filter((n) => n !== f.target);
      if (!pool.length) return;
      const best = pool.reduce((a, b) =>
        model.distance!(start, a.state) < model.distance!(start, b.state) ? a : b,
      );
      f.target = best;
      f.until = f.visits + f.window;
      f.window *= 2;
      const next = new Queue<N>();
      for (const n of f.seen.values()) if (!n.closed) next.push(n, priority('toward', n));
      f.queues.set('toward', next);
      retargets++;
    }
    while (
      !actions &&
      expanded < limit &&
      f.seen.size + r.seen.size + f.dead.size + r.dead.size < maxStored
    ) {
      if ((f.modes.length && !f.pending) || (r.modes.length && model.roots && !r.pending))
        return { status: 'exhausted' as const, ...report() };
      // In dedicated HF mode spend the first third building the inverse
      // perimeter. Freeze its best connected witness for the forward search.
      const reverse = staged
        ? expanded < Math.floor(limit / 3)
        : !f.modes.length || (!!model.roots && !!r.modes.length && expanded % 2 === 1);
      const here = side(reverse);
      if (!reverse && f.queues.has('hf') && !fixedTarget && r.hubs.length) {
        fixedTarget = r.hubs.reduce((a, b) => {
          const x = a.f,
            y = b.f;
          const order =
            x.regions - y.regions ||
            (x.rooms ?? 0) - (y.rooms ?? 0) ||
            (x.hotspots ?? x.inaccessible) - (y.hotspots ?? y.inaccessible) ||
            y.spread - x.spread;
          return order <= 0 ? a : b;
        });
        const next = new Queue<N>();
        for (const n of f.seen.values()) if (!n.closed) next.push(n, priority('hf', n));
        f.queues.set('hf', next);
      }
      if (!reverse) retarget();
      const p = here.modes[here.turn++ % here.modes.length]!;
      const byRegion = Math.floor(here.visits / here.modes.length) % 2;
      const guided = p === 'fa2' ? take(here.guides[here.guide++ % here.guides.length]!) : undefined;
      const node = guided ?? (byRegion ? here.cells.pop() : undefined) ?? take(here.queues.get(p)!);
      if (!node) throw Error('Unscheduled frontier');
      node.closed = true;
      here.pending--;
      here.visits++;
      expanded++;
      stats[p] = (stats[p] ?? 0) + 1;
      for (const edge of model.moves(node.state, reverse)) {
        actions = insert(edge.state, reverse, node, edge);
        if (actions) break;
      }
    }
    if (!actions && expanded < limit && phase < maxRestarts) {
      forward = leader?.depth ? { state: leader.state, actions: path(leader, false) } : undefined;
      inverse = r.hubs.slice(0, Math.min(8, Math.floor(maxStored / 8))).map((n) => {
        let root = n;
        while (root.parent) root = root.parent;
        return { state: n.state, actions: path(n, true), root: root.key };
      });
    }
    return actions
      ? { status: 'solved' as const, actions, ...report() }
      : { status: 'budget' as const, ...report() };
  }
}
