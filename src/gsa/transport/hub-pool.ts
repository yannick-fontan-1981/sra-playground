import { HubGenerator, freedom } from './hub-generator.ts';
import { SourceCoverage } from './hub-reach.ts';
import { Rooms } from './rooms.ts';
import { outsideCycles } from './rank.ts';
import type { World } from './world.ts';

export type Candidate = {
  id: number;
  tier: number;
  cut: number;
  trapped: number;
  pinned: number;
  distance: number;
  pocket: boolean;
  signature: string;
  cost?: number;
};
export function hubTier(regions: number, rooms: number, blocked: number, distance: number) {
  if (regions !== 1 || distance < 0 || rooms > 1) return 4;
  if (rooms === 0 && blocked === 0) return 0;
  if (blocked <= 1) return rooms === 0 ? 1 : 2;
  return 3;
}
/** Stable across the two independently exploring lanes on the same graph. */
export function roomSignature(w: World, rooms: Rooms, sites: readonly number[]) {
  const count = Array<number>(rooms.groups.length + 1).fill(0);
  let goals = 0;
  for (const p of sites) {
    goals += w.goal[p]!;
    const room = Math.max(0, rooms.labels[p]! + 1);
    count[room] = count[room]! + 1;
  }
  return goals + '/' + count.join(',');
}
export interface RaceLedger {
  get(signature: string): { tries: number; best: number } | undefined;
  mark(signature: string, fraction: number): void;
}
export function ledger(): RaceLedger {
  const memo = new Map<string, { tries: number; best: number }>();
  return {
    get: (key) => memo.get(key),
    mark(key, progress) {
      const previous = memo.get(key);
      if (!previous && memo.size >= 4096) memo.delete(memo.keys().next().value!);
      memo.set(key, { tries: (previous?.tries ?? 0) + 1, best: Math.max(previous?.best ?? 0, progress) });
    },
  };
}
function order(a: Candidate, b: Candidate, withCost = false) {
  return (
    a.tier - b.tier ||
    a.trapped - b.trapped ||
    Math.clz32(b.cut) - Math.clz32(a.cut) ||
    a.pinned - b.pinned ||
    (withCost ? a.cost! - b.cost! : 0) ||
    b.distance - a.distance ||
    a.id - b.id
  );
}
/** Keep both ordinary positions and positions with enclosed components.
 * An unreachable side pocket may become irrelevant once a target has
 * been reached. Re-evaluate mobility with the whole pocket closed. */
export class HubPool {
  readonly gen: HubGenerator;
  readonly rooms: Rooms;
  readonly ledger: RaceLedger;
  readonly pool: Candidate[] = [];
  readonly active = new Set<number>();
  readonly tried: number[] = [];
  readonly far = [0, 0, 0, 0];
  readonly seen = [0, 0, 0, 0, 0];
  readonly tiers = [0, 0, 0, 0, 0];
  private visited = new Set<number>();
  private cursor = 0;
  private rescanning = false;
  get revisiting() {
    return this.rescanning;
  }
  get examined() {
    return this.visited.size;
  }
  get position() {
    return this.cursor;
  }
  scanned = 0;
  minBlocked = Infinity;
  eligible = 0;
  nominated = 0;
  infeasible = 0;
  reachRejected = 0;
  fallbackRejected = 0;
  skipped = 0;
  rescans = 0;
  constructor(g: HubGenerator, shared = ledger()) {
    this.gen = g;
    this.rooms = new Rooms(g.w);
    this.ledger = shared;
  }
  private duplicate(id: number, liveOnly = false) {
    const g = this.gen;
    for (const p of this.active) if (g.similar(id, p)) return true;
    return !liveOnly && this.tried.some((p) => g.similar(id, p));
  }
  mark(id: number) {
    if (this.tried.length >= 64) this.tried.shift();
    this.tried.push(id);
  }
  drop(c: Candidate, fraction: number) {
    if (c.id < 0) return;
    this.active.delete(c.id);
    this.mark(c.id);
    if (this.gen.cfg['hub-race']) this.ledger.mark(c.signature, fraction);
  }
  private score(id: number) {
    const { w, nodes } = this.gen,
      { state } = nodes[id]!,
      walk = w.walk(state);
    const occupied = w.mask(state.boxes);
    let pockets = 0,
      trapped = 0,
      pinned = 0;
    for (const p of w.cells)
      if (!occupied[p] && !walk.has(p)) {
        occupied[p] = 1;
        pockets++;
      }
    for (const p of state.boxes)
      if (!freedom(w, occupied, p)) {
        pinned++;
        trapped += w.goal[p]!;
      }
    const cut = outsideCycles(w, occupied, w.goal);
    const signature = roomSignature(w, this.rooms, state.boxes);
    return { cut, pinned, trapped, pockets, signature };
  }
  private admit(c: Candidate) {
    const g = this.gen,
      pool = this.pool;
    if (this.duplicate(c.id)) return;
    const race = g.cfg['hub-race'],
      cap = race ? 64 : 32;
    const same = pool.findIndex((x) => (race ? x.signature === c.signature : g.similar(x.id, c.id)));
    if (same >= 0) {
      if (order(c, pool[same]!) < 0) pool[same] = c;
      return;
    }
    if (pool.length < cap) {
      pool.push(c);
      return;
    }
    const pockets = pool.filter((x) => x.pocket).length;
    const replace = pockets === cap / 2 ? c.pocket : pockets > cap / 2;
    let worst = -1;
    for (const [i, x] of pool.entries())
      if (x.pocket === replace && (worst < 0 || order(x, pool[worst]!) > 0)) worst = i;
    if (worst >= 0 && (replace !== c.pocket || order(c, pool[worst]!) < 0)) pool[worst] = c;
  }
  private consider(id: number) {
    const { regions, distance, blocked } = this.gen.nodes[id]!;
    this.scanned++;
    this.minBlocked = Math.min(this.minBlocked, blocked);
    let tier = hubTier(1, 0, blocked, distance);
    this.seen[tier] = this.seen[tier]! + 1;
    if (tier > 3) return;
    this.far[tier] = Math.max(this.far[tier]!, distance);
    if (distance < this.far[tier]! >> 1) return;
    this.eligible++;
    const { pockets, cut, pinned, trapped, signature } = this.score(id);
    if (regions > 1) {
      if (pockets > 60) return;
      tier = hubTier(1, 0, pinned, distance);
      if (tier > 3) return;
    }
    this.admit({ id, tier, cut, pinned, trapped, signature, distance, pocket: regions > 1 });
  }
  rescan() {
    if (!this.gen.cfg['hub-idle-ring'] || this.visited.size >= this.gen.candidates.length) return false;
    this.cursor = 0;
    this.rescanning = true;
    this.rescans++;
    return true;
  }
  get caughtUp() {
    return this.cursor >= this.gen.candidates.length;
  }
  harvest(budget = Infinity, deadline = Infinity) {
    const g = this.gen,
      ids = g.candidates,
      start = performance.now();
    let stride = 1,
      used = 0;
    while (this.cursor < ids.length) {
      const i = this.cursor;
      if (this.rescanning && this.visited.has(i)) {
        this.cursor++;
        continue;
      }
      if ((used & 63) === 63) {
        const now = performance.now(),
          elapsed = now - start;
        if (now >= deadline || elapsed > budget * (this.rescanning ? 1 : 3)) break;
        const fit = elapsed ? (budget * used) / elapsed : Infinity;
        if (!this.rescanning && fit > 0 && ids.length - i > fit)
          stride = Math.floor((ids.length - i) / fit) + 1;
      }
      if (g.cfg['hub-idle-ring']) this.visited.add(i);
      this.consider(ids[i]!);
      this.cursor = Math.min(ids.length, i + stride);
      this.skipped += this.cursor - i - 1;
      used++;
    }
    if (this.caughtUp) this.rescanning = false;
  }
  /** Cheap ordering first. Compute matching on at most four finalists
   * before choosing the least expensive target in a quality class. */
  nominate(): Candidate | undefined {
    const { pool, gen: g } = this,
      cfg = g.cfg;
    const want = cfg['hub-gen-pockets'] > 1 && this.nominated % 2 === 1;
    const side = pool.some((x) => x.pocket === want) ? want : !want;
    const reject = new Set<Candidate>();
    const attempted = (x: Candidate) => Number(!!this.ledger.get(x.signature)?.tries);
    const top = pool
      .filter((x) => {
        if (x.pocket !== side) return false;
        if (this.duplicate(x.id, true)) {
          reject.add(x);
          return false;
        }
        return true;
      })
      .sort((a, b) => (cfg['hub-race'] ? attempted(a) - attempted(b) : 0) || order(a, b))
      .slice(0, 4);
    let best: Candidate | undefined;
    for (const c of top) {
      if (c.cost === undefined) {
        const sites = g.nodes[c.id]!.state.boxes;
        if (g.reach && !g.reach.maps.feasible(sites)) {
          reject.add(c);
          this.reachRejected++;
          continue;
        }
        const family = g.origins.family(sites);
        if (!family) {
          reject.add(c);
          this.infeasible++;
          continue;
        }
        c.cost = family.total;
      }
      if (!best || order(c, best, true) < 0) best = c;
    }
    // Fill holes from the end. When a later candidate resembles two
    // retained states, the first matching slot controls replacement.
    const remove = (i: number) => {
      const last = pool.pop()!;
      if (i < pool.length) pool[i] = last;
    };
    for (let i = 0; i < pool.length;) {
      if (reject.has(pool[i]!)) remove(i);
      else i++;
    }
    if (best) remove(pool.indexOf(best));
    if (!best) {
      const id = g.best;
      if (id < 0 || this.duplicate(id)) return;
      const { state, distance } = g.nodes[id]!;
      const cost = g.origins.family(state.boxes)?.total ?? -1;
      if (cfg['hub-fallback-check'] && (cost < 0 || (g.reach && !g.reach.maps.feasible(state.boxes)))) {
        this.fallbackRejected++;
        this.mark(id);
        return;
      }
      const { cut, pinned, trapped, signature } = this.score(id);
      best = { id, distance, tier: 4, cut, pinned, trapped, signature, cost, pocket: false };
    }
    this.active.add(best.id);
    this.tiers[best.tier] = this.tiers[best.tier]! + 1;
    this.nominated++;
    return best;
  }
  inspect() {
    const { gen: g } = this,
      { w } = g;
    const r = g.reach ?? new SourceCoverage(w);
    const stats = (id: number) => {
      const { depth, state, regions, mobility, blocked, distance, bridges } = g.nodes[id]!;
      const { cut, pinned, trapped } = this.score(id);
      const occ = w.mask(state.boxes);
      let hot = 0;
      for (const p of state.boxes) {
        let can = false;
        for (let d = 0; d < w.degree; d++) {
          const q = w.next(w.next(p, d), d);
          if (q >= 0 && !occ[q]) {
            can = true;
            break;
          }
        }
        if (!can) hot++;
      }
      return {
        id,
        depth,
        regions,
        trap_strict: blocked,
        mob: mobility,
        bic: bridges,
        far: distance,
        on_goal: state.boxes.filter((p) => w.goal[p]).length,
        cut,
        pinned,
        trapped_goal: trapped,
        pf_hot: hot,
        match_dist: g.home.family(state.boxes)?.total ?? -1,
      };
    };
    const hubs = this.pool
      .slice()
      .sort((a, b) => order(a, b))
      .slice(0, 5)
      .map((c) => ({ ...stats(c.id), reach_feasible: r.maps.feasible(g.nodes[c.id]!.state.boxes) }));
    return {
      gen_expanded: g.expanded,
      gen_created: g.created,
      gen_dupes: g.duplicates,
      gen_nodes: g.nodes.length,
      gen_full: g.full,
      gen_best: g.best < 0 ? null : stats(g.best),
      n: w.goals.length,
      pool: this.pool.length,
      tier_seen: this.seen.slice(),
      scanned: this.scanned,
      eligible: this.eligible,
      reach_classes: r.classes.length,
      reach_need: r.demand,
      reach_on: !!g.reach,
      hubs: hubs.length ? hubs : null,
    };
  }
}
