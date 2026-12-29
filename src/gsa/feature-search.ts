import { finish, type Lease, type Witness, type Checkpoint } from './search-coordinator.ts';
import { Queue } from './portfolio.ts';

// Domain facts, independent of geometry. A reverse transition carries its
// executable FORWARD sequence. An inverse must enumerate every terminal class.
export type Features = {
  returnPrefix?: number;
  displacements?: number;
  awkward?: number;
  distance: number;
  nearest: number;
  nearestFree?: number;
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
  capabilities?: readonly number[];
  crowded?: number;
  gaps?: number;
  stratum?: string;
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
  ancestor?: Features;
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
  add(key: string, value: T, score: number, jump = false) {
    let q = this.groups.get(key);
    if (!q) {
      q = new Queue(this.compare);
      this.groups.set(key, q);
      this.ring.push(key);
      if (jump) this.cursor = this.ring.length - 1;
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
// Independent switches. None of these orderings proves impossibility.
export type Experiments = {
  diveReturn?: boolean;
  pairNovelty?: boolean;
  jumpNewCell?: boolean;
  freeGoal?: boolean;
  freeStart?: boolean;
  reverseNovelty?: boolean;
  reverseTypesEvery?: number;
  reverseWalks?: { after: number; count: number; length: number; seed?: number };
  matchFirst?: boolean;
  accessNovelty?: boolean;
  diveA?: boolean;
  bestAncestor?: boolean;
  unweightedHF?: boolean;
  singleAdvisor?: boolean;
  hubRace?: 'rooms' | 'midpoint';
  planIndex?: number;
  festivalOrder?: boolean;
  fixedTarget?: boolean;
};
type Options = {
  experiments?: Experiments;
  limit: number;
  restarts?: number;
  maxStored?: number;
  policies?: readonly Policy[];
  window?: number;
};
export function featureSearch<S, A>(model: FeatureModel<S, A>, start: S, options: Options) {
  return finish(featureSteps(model, start, options));
}
export function* featureSteps<S, A>(model: FeatureModel<S, A>, start: S, options: Options, lease?: Lease<A>) {
  const variant = options.experiments ?? {};
  const prefix = (v: Features) => v.prefixes[variant.planIndex ?? 0] ?? 0;
  // Memory-limited phases exchange only executable prefixes and suffixes.
  // A relay is an extra seed, never a substitute for the actual initial
  // state or for the complete set of terminal classes.
  type Seed = { state: S; actions: A[] };
  let forward: Seed | undefined,
    inverse: (Seed & { root: string })[] = [];
  const maxRestarts = options.restarts ?? (options.policies ? 0 : 3);
  if (!Number.isSafeInteger(maxRestarts) || maxRestarts < 0) throw RangeError('Invalid restart count');
  let phase = 0;
  let joins = 0;
  const stats: Partial<Record<Policy, number>> = {};
  let expanded = 0,
    generated = 0,
    duplicates = 0,
    pruned = 0,
    retargets = 0;
  const report = () => ({
    expanded,
    generated,
    duplicates,
    pruned,
    retargets,
    stats,
    joins,
    restarts: phase,
  });
  for (;;) {
    const before = expanded;
    const result = yield* run();
    if (
      result.status !== 'budget' ||
      expanded >= options.limit ||
      expanded === before ||
      phase >= maxRestarts
    )
      return result;
    phase++;
  }
  function* run() {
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
    function hfOrder(x: Features, y: Features) {
      return (
        Number(!Number.isFinite(x.distance)) - Number(!Number.isFinite(y.distance)) ||
        x.regions - y.regions ||
        x.remaining - y.remaining ||
        (x.hotspots ?? 0) - (y.hotspots ?? 0) ||
        x.distance - y.distance
      );
    }
    function compare(a: N, b: N) {
      const x = a.f,
        y = b.f;
      if (variant.festivalOrder) {
        const rank = prefix(y) - prefix(x) || x.regions - y.regions || (x.rooms ?? 0) - (y.rooms ?? 0);
        if (rank) return rank;
      }
      return (
        (x.misplaced ?? x.remaining) - (y.misplaced ?? y.remaining) ||
        prefix(y) - prefix(x) ||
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
    const types = new Cells<N>(compare),
      freshQueue = new Queue<N>();
    const returns = [new Cells<N>(compare), new Cells<N>(compare)];
    const bestReturn = [new Queue<N>(), new Queue<N>()];
    const outbound = new Queue<N>();
    let diveTurns = 0,
      returnTurns = 0;
    function diveNode() {
      // Keep exploring the evacuation frontier on every fourth turn.
      const first = ++diveTurns % 4 === 0 ? take(outbound) : undefined;
      if (first) return first;
      const axis = returnTurns % 2;
      const ranked = returnTurns++ % 4 < 2;
      return (ranked ? take(bestReturn[axis]!) : returns[axis]!.pop()) ?? take(outbound);
    }
    const byRemaining = new Map<number, Set<number>>();
    const pairFacts = new Set<string>();
    const walk = variant.reverseWalks;
    let seed = walk?.seed ?? 1,
      lastProgress = 0,
      reverseLeader: N | undefined;
    let walksLeft = 0,
      stepsLeft = 0,
      tip: N | undefined;
    function random(n: number) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return Math.floor((seed / 4294967296) * n);
    }
    if (!model.roots && !f.modes.length) throw Error('Reverse search requires a complete inverse');
    const side = (reverse: boolean) => (reverse ? r : f);
    const targetCost = (n: N, target?: N) =>
      target && model.distance ? model.distance(n.state, target.state) : n.f.distance;
    function priority(mode: Policy, n: N) {
      const v = n.f;
      const access =
        v.inaccessible * 10 +
        v.regions * 3 -
        v.mobility / 10 +
        (v.awkward ?? 0) * 4 +
        (v.displacements ?? 0) * 2;
      switch (mode) {
        case 'macro':
          return n.weight * 4 + v.distance + access - prefix(v) * 3;
        case 'novelty':
          return (n.fresh ? 0 : 1000) + n.weight * 2 + v.remaining * 4 + access;
        case 'full':
          // Alternate independent nearest-target costs with exclusive
          // assignment. Later phases perturb ties deterministically.
          return (
            (phase % 2
              ? v.distance * 100 + v.nearest
              : (variant.freeGoal ? (v.nearestFree ?? v.nearest) : v.nearest) * 100 + v.distance) +
            n.depth / 100 +
            (phase < 2 ? 0 : (((n.depth * 31 + n.fresh * 13 + v.mobility) * phase) % 17) / 17)
          );
        case 'fa2':
          return v.distance + access - 8 * Math.max(0, ...v.prefixes) + n.weight;
        case 'reverse':
          return (
            (variant.freeStart ? (v.nearestFree ?? v.nearest) : v.distance) * 4 + v.remaining + n.depth / 4
          );
        case 'pull':
          return v.remaining * 6 + access + n.weight - prefix(v) * 3;
        case 'hf':
          if (variant.matchFirst)
            return targetCost(n, fixedTarget ?? f.target) * 10000 + v.regions * 100 + v.remaining + n.weight;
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
          if (variant.diveA)
            return (
              v.landmarks * 10000 +
              v.inaccessible * 100 +
              (v.crowded ?? 0) * 10 -
              (v.gaps ?? 0) * 3 -
              v.spread / 100
            );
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
      const past = parent?.ancestor;
      const ancestor = variant.bestAncestor && past && hfOrder(past, v) < 0 ? past : v;
      const cell = variant.bestAncestor
        ? [ancestor.regions, ancestor.remaining].join('/')
        : [prefix(v), v.regions, v.rooms ?? 0, v.misplaced ?? v.remaining].join('/');
      let seen = here.novelty.get(cell);
      if (!seen) {
        seen = new Set<number>();
        here.novelty.set(cell, seen);
      }
      let fresh = 0;
      for (const atom of variant.accessNovelty && v.capabilities ? [...v.atoms, ...v.capabilities] : v.atoms)
        if (!seen.has(atom)) {
          seen.add(atom);
          fresh++;
        }
      if (variant.pairNovelty && pairFacts.size < maxStored * 4) {
        for (let i = 1; i < v.atoms.length && pairFacts.size < maxStored * 4; i++) {
          const a = v.atoms[i]!;
          for (let j = 0; j < i && pairFacts.size < maxStored * 4; j++) {
            const b = v.atoms[j]!;
            const fact = Number(reverse) + '/' + cell + '/' + Math.min(a, b) + '/' + Math.max(a, b);
            if (!pairFacts.has(fact)) {
              pairFacts.add(fact);
              fresh++;
            }
          }
        }
      }
      const preferred = variant.singleAdvisor
        ? parent && hfOrder(v, parent.f) < 0
        : parent &&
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
        ancestor,
        weight:
          (parent?.weight ?? 0) +
          (parent && !preferred && !(variant.unweightedHF && !reverse && expanded < limit * 0.75) ? 1 : 0),
        fresh,
        closed: false,
      };
      here.seen.set(key, n);
      const foreign = remote[reverse ? 0 : 1]!.get(key);
      if (foreign) {
        joins++;
        return reverse ? foreign.concat(path(n, true)) : path(n, false).concat(foreign);
      }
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
      here.cells.add(cell, n, n.weight, variant.jumpNewCell);
      if (reverse) {
        if (variant.diveReturn && here.queues.has('dive')) {
          if (v.landmarks) outbound.push(n, v.landmarks * 1000000 + v.inaccessible * 10000 - v.spread);
          else {
            const prefix = v.returnPrefix ?? 0;
            returns[0]!.add(v.inaccessible + '/' + v.remaining, n, v.distance);
            returns[1]!.add(v.inaccessible + '/' + prefix, n, -v.spread);
            bestReturn[0]!.push(n, v.inaccessible * 1000000 + v.remaining * 10000 + v.distance);
            bestReturn[1]!.push(n, v.inaccessible * 1000000 - prefix * 10000 - v.spread);
          }
        }
        if (variant.reverseTypesEvery)
          types.add([v.remaining, v.regions, v.mobility].join('/'), n, v.distance);
        if (variant.reverseNovelty) {
          const seen = byRemaining.get(v.remaining) ?? new Set<number>();
          const prior = seen.size;
          for (const atom of v.atoms) seen.add(atom);
          if (seen.size > prior) freshQueue.push(n, v.distance);
          byRemaining.set(v.remaining, seen);
        }
        if (walk && (!reverseLeader || v.distance < reverseLeader.f.distance)) {
          reverseLeader = n;
          lastProgress = here.visits;
        }
      }
      if (reverse && n.depth) {
        const pool = here.hubs;
        if (variant.hubRace) {
          let tip = n;
          if (variant.hubRace === 'midpoint') while (tip.parent && tip.depth > n.depth / 2) tip = tip.parent;
          const signature =
            variant.hubRace === 'midpoint'
              ? tip.key
              : (v.stratum ?? [v.regions, v.rooms, v.remaining].join('/'));
          const previous = strata.get(signature);
          if (previous ? priority('hub-gen', n) < priority('hub-gen', previous) : strata.size < 32)
            strata.set(signature, n);
        }
        const rank = (x: N) => priority('hub-gen', x) + x.f.distance;
        if (pool.length < 16 || rank(n) < rank(pool[pool.length - 1]!)) {
          pool.push(n);
          pool.sort((a, b) => rank(a) - rank(b));
          if (pool.length > 16) pool.pop();
        }
      }
    }
    const strata = new Map<string, N>(),
      tried = new Set<string>();
    const remote = [new Map<string, A[]>(), new Map<string, A[]>()];
    let leader: N | undefined;
    // Estimate per retained record including queue references, feature
    // arrays, novelty and macro paths. Debit before every insertion.
    const bytesPerNode =
      1536 +
      128 * active.length +
      (variant.pairNovelty ? 512 : 0) +
      (variant.reverseTypesEvery || variant.reverseNovelty ? 128 : 0);
    const stored = () => (f.seen.size + r.seen.size + f.dead.size + r.dead.size) * bytesPerNode;
    let joined: A[] | undefined;
    const sent = new Set<string>();
    function* exchange(): Generator<Checkpoint<A>, boolean, void> {
      if (!lease) return true;
      const witnesses: Witness<A>[] = [];
      function publish(n: N | undefined, reverse: boolean) {
        if (!n || !n.depth || n.depth > 512 || sent.has(Number(reverse) + n.key)) return;
        if (sent.size >= 128) sent.delete(sent.values().next().value!);
        sent.add(Number(reverse) + n.key);
        witnesses.push({ key: n.key, reverse, actions: path(n, reverse) });
      }
      publish(leader, false);
      for (const n of r.hubs.slice(0, 4)) publish(n, true);
      const used = stored();
      yield { stored: used, request: used + bytesPerNode * 256, expanded, witnesses };
      for (const w of lease.mail.splice(0)) {
        const other = side(!w.reverse).seen.get(w.key);
        if (other) {
          joins++;
          joined = w.reverse ? path(other, false).concat(w.actions) : w.actions.concat(path(other, true));
          return false;
        }
        const cache = remote[Number(w.reverse)]!;
        if (cache.size >= 32) cache.delete(cache.keys().next().value!);
        cache.set(w.key, w.actions);
      }
      return used + bytesPerNode <= lease.bytes;
    }
    if (lease && lease.bytes < bytesPerNode && !(yield* exchange()))
      return { status: 'budget' as const, ...report() };
    if (model.solved(start)) return { status: 'solved' as const, actions: [] as A[], ...report() };
    let actions = insert(start, false);
    if (model.roots && r.modes.length)
      for (const root of model.roots()) {
        if (lease && stored() + bytesPerNode > lease.bytes && !(yield* exchange())) {
          if (joined) return { status: 'solved' as const, actions: joined, ...report() };
          return { status: 'budget' as const, ...report() };
        }
        if (!model.solved(root)) throw Error('Nonterminal reverse root');
        actions = insert(root, true);
        if (actions) break;
      }
    // Attach each saved path to the same root as in its original phase.
    // A backward seed already carries a full, forward-executable suffix.
    if (!actions && phase) {
      const root = f.seen.get(model.key(start));
      if (root && forward && (!lease || stored() + bytesPerNode <= lease.bytes))
        actions = insert(forward.state, false, root, forward);
      for (const seed of inverse) {
        if (actions) break;
        if (lease && stored() + bytesPerNode > lease.bytes) break;
        const end = r.seen.get(seed.root);
        if (end) actions = insert(seed.state, true, end, seed);
      }
    }
    function retarget() {
      if (!f.queues.has('toward') || !model.distance || !r.hubs.length || f.visits < f.until) return;
      if (variant.fixedTarget && f.target) return;
      const alternatives = [...strata.values()].filter((n) => !tried.has(n.key));
      const pool =
        alternatives.length && retargets % 2 === 1 ? alternatives : r.hubs.filter((n) => n !== f.target);
      if (!pool.length) return;
      const best = pool.reduce((a, b) =>
        model.distance!(start, a.state) < model.distance!(start, b.state) ? a : b,
      );
      if (tried.size < 256) tried.add(best.key);
      f.target = best;
      f.until = f.visits + f.window;
      f.window *= 2;
      const next = new Queue<N>();
      for (const n of f.seen.values()) if (!n.closed) next.push(n, priority('toward', n));
      f.queues.set('toward', next);
      retargets++;
    }
    scan: while (
      !actions &&
      expanded < limit &&
      f.seen.size + r.seen.size + f.dead.size + r.dead.size < maxStored
    ) {
      if ((f.modes.length && !f.pending) || (r.modes.length && model.roots && !r.pending))
        return { status: 'exhausted' as const, ...report() };
      if (lease && expanded > 0 && expanded % 256 === 0 && !(yield* exchange())) {
        actions = joined;
        break;
      }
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
      // A stalled inverse frontier takes bounded, seeded walks. Every
      // expansion is still charged, and all alternatives stay scheduled.
      if (reverse && walk && reverseLeader && !walksLeft && here.visits - lastProgress >= walk.after) {
        walksLeft = walk.count;
        lastProgress = here.visits;
      }
      if (reverse && walk && walksLeft > 0 && (!tip || tip.closed || !stepsLeft)) {
        const candidates = r.hubs.filter((n) => !n.closed);
        tip = candidates[random(candidates.length)] ?? take(here.queues.get(p)!);
        stepsLeft = walk.length;
        walksLeft--;
      }
      const walking = reverse && tip && !tip.closed && stepsLeft > 0 ? tip : undefined;
      const special =
        reverse && !walking
          ? ((variant.reverseNovelty && here.visits % 3 === 2 ? take(freshQueue) : undefined) ??
            (variant.reverseTypesEvery && (here.visits + 1) % variant.reverseTypesEvery === 0
              ? types.pop()
              : undefined))
          : undefined;
      const node =
        walking ??
        special ??
        (p === 'dive' && variant.diveReturn ? diveNode() : undefined) ??
        guided ??
        (byRegion ? here.cells.pop() : undefined) ??
        take(here.queues.get(p)!);
      if (!node) throw Error('Unscheduled frontier');
      node.closed = true;
      here.pending--;
      here.visits++;
      expanded++;
      stats[p] = (stats[p] ?? 0) + 1;
      let choices = 0;
      if (walking) {
        tip = undefined;
        stepsLeft--;
      }
      for (const edge of model.moves(node.state, reverse)) {
        if (lease && stored() + bytesPerNode > lease.bytes && !(yield* exchange())) {
          actions = joined;
          break scan;
        }
        actions = insert(edge.state, reverse, node, edge);
        if (actions) break;
        if (walking) {
          const child = r.seen.get(model.key(edge.state));
          if (child && !child.closed && random(++choices) === 0) tip = child;
        }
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
