import { RowReach } from './row-reach.ts';
import { Walk, ordered, type World } from './world.ts';
import type { State } from '../push-step.ts';
import type { ProofTable } from '../deadlock-proofs.ts';
import { Locks, type Geometry } from './geometry.ts';
import { match, relaxedDistances } from './distances.ts';
import type { Resolved } from './options.ts';
import { PackedRegion } from './packed-region.ts';
import { LocalVerdicts, type ZoneResult as Verdict, type CacheRow } from './local-verdicts.ts';
import { canonicalKey } from './run.ts';
import { components } from './corrals.ts';

export function immobile(g: Geometry, boxes: readonly number[], dist: Int32Array) {
  const w = g.w,
    fixed = w.mask(boxes);
  let changed = true;
  while (changed) {
    changed = false;
    for (const p of boxes)
      if (fixed[p]) {
        for (const d of g.axes) {
          const a = w.next(p, d),
            b = w.back(p, d);
          if (a < 0 || b < 0 || fixed[a] || fixed[b] || (dist[a]! < 0 && dist[b]! < 0)) continue;
          fixed[p] = 0;
          changed = true;
          break;
        }
      }
  }
  return fixed;
}

interface Zone {
  cells: number[];
  loads: number[];
  area: Uint8Array;
}

type Projected = State & { done: boolean };

/** Relaxation of an enclosed area. Unrelated loads disappear, immovable
 * supports remain, and a load that can leave the fence is removed. Only
 * exhaustion, with the same local walls and transition rules, proves a cut. */
export class DeadZones {
  private readonly locks: Locks;
  private readonly g: Geometry;
  private readonly w: World;
  private readonly cfg: Resolved;
  private readonly dist: Int32Array;
  private readonly certificates?: ProofTable;
  private readonly fixedMap = new Map<string, number[][]>();
  private readonly cache = new Map<number, CacheRow>();
  private readonly shared?: LocalVerdicts;
  private readonly readOnly: boolean;
  private readonly ownsShared: boolean;
  private readonly bits?: PackedRegion;
  private readonly rows?: RowReach;
  private readonly slot: LocalVerdicts['slot'];
  readonly stats = {
    attempts: 0,
    checks: 0,
    shared: 0,
    evictions: 0,
    unknown: 0,
    rechecks: 0,
    blocked: 0,
    matching: 0,
    frozen: 0,
    groups: 0,
    corrals: 0,
    dead: 0,
    hits: 0,
    opened: 0,
    states: 0,
  };
  constructor(
    g: Geometry,
    dist: Int32Array,
    cfg: Resolved,
    proofs?: ProofTable,
    memo?: LocalVerdicts,
    mode = 'share',
  ) {
    this.g = g;
    this.w = g.w;
    const local = memo?.w === g.w ? memo : new LocalVerdicts(g.w);
    this.slot = local.slot;
    this.shared = cfg['corral-shared'] && mode !== 'private' && local.accepts(dist) ? local : undefined;
    // A standalone search also has a second-level cache. An attached
    // worker already charges the shared table to its own reservation.
    this.ownsShared = !!this.shared && this.shared !== memo;
    if (cfg['dz-bits'] && cfg['corral-dead'] > 0) {
      if (g.w.cells.length <= 64) this.bits = new PackedRegion(g.w);
      else this.rows = RowReach.create(g.w);
    }
    this.readOnly = mode === 'read';
    this.cfg = cfg;
    this.dist = dist;
    this.locks = new Locks(g, dist);
    this.certificates = cfg['corral-shared'] ? proofs : undefined;
  }
  get bytes() {
    return (
      this.cache.size * 216 +
      this.fixedMap.size * this.w.size * 72 +
      (this.ownsShared ? this.shared!.bytes : 0) +
      (this.rows?.bytes ?? this.bits?.bytes ?? 0)
    );
  }
  private feasible(boxes: number[], fixed: Uint8Array, permanent: number[]) {
    if (!permanent.length) return true;
    const w = this.w,
      key = permanent.join(',');
    let options = this.fixedMap.get(key);
    if (!options) {
      options = Array.from({ length: w.size }, () => []);
      for (const [j, goal] of w.goals.entries()) {
        if (fixed[goal]) continue;
        const d = relaxedDistances(w, [goal], true, fixed);
        for (const p of w.cells) if (d[p]! >= 0) options[p]!.push(j);
      }
      if (this.fixedMap.size >= Math.min(4096, Math.ceil(65536 / w.size))) this.fixedMap.clear();
      this.fixedMap.set(key, options);
    }
    const rows = boxes.filter((p) => !fixed[p]).map((p) => options![p]!);
    return match(rows, w.goals.length).size === rows.length;
  }
  private build(cells: number[], occ: Uint8Array, fixed: Uint8Array): Zone {
    const w = this.w,
      area = new Uint8Array(w.size),
      items = new Set<number>();
    const movable = (p: number) => !!occ[p] && !fixed[p];
    const free = (x: number) => x >= 0 && !occ[x];
    const canTurn = (p: number, d: number) => {
      for (let e = 0; e < w.degree; e++) {
        if (e === d || e === w.opposite[d]) continue;
        const a = w.next(p, e);
        if (free(a) && free(w.next(a, e)) && free(w.back(p, e))) return true;
      }
      return false;
    };
    for (const x of cells) {
      area[x] = 1;
      for (const y of this.g.ring[x]!) {
        area[y] = 1;
        if (movable(y)) items.add(y);
      }
      for (let d = 0; d < w.degree; d++) {
        const p = w.next(x, d);
        if (!occ[p]) continue;
        const q = w.next(p, d);
        if (movable(q) && !canTurn(q, d)) {
          items.add(q);
          area[q] = 1;
        }
      }
    }
    return { cells, area, loads: ordered([...items]) };
  }
  dead(state: State) {
    const w = this.w,
      { boxes, player } = state,
      limit = this.cfg['corral-dead'];
    if (limit <= 0) return false;
    this.stats.attempts++;
    const fixed = immobile(this.g, boxes, this.dist);
    const permanent = boxes.filter((p) => fixed[p]);
    if (permanent.some((p) => !w.goal[p])) {
      this.stats.frozen++;
      return true;
    }
    if (this.cfg['corral-matching'] && !this.feasible(boxes, fixed, permanent)) {
      this.stats.matching++;
      return true;
    }
    const occ = w.mask(boxes),
      { labels, areas } = components(w, occ);
    const ids = new Set<number>(),
      pc = labels[player]!;
    for (const b of boxes)
      for (let d = 0; d < w.degree; d++) {
        const q = w.next(b, d);
        if (q >= 0 && labels[q]! >= 0 && labels[q] !== pc) ids.add(labels[q]!);
      }
    const anchor = areas[pc]![0]!;
    const zones: Zone[] = [];
    const test = (zone: Zone) => {
      const { loads, area } = zone;
      if (loads.length > 32000 || !loads.some((b) => !w.goal[b])) return false;
      // A fixed support can be two cells away across a wall. The wall
      // belongs to the geometric halo, even when it is absent from the
      // walk graph. Also keep the neighbours of any extended loads.
      const walls = permanent.filter(
        (p) =>
          area[p] ||
          this.g.ring[p]!.some((y) => area[y]) ||
          (w.stride && zone.cells.some((x) => this.g.near[x]!.includes(p))),
      );
      this.stats.corrals++;
      const dead = this.probe(zone, walls, anchor, limit);
      if (dead) this.stats.dead++;
      return dead;
    };
    for (const i of ids) {
      const zone = this.build(areas[i]!, occ, fixed);
      if (test(zone)) return true;
      zones.push(zone);
    }
    if (zones.length < 2) return false;
    const join = zones.map((_, i) => i);
    for (let i = 0; i < zones.length; i++) {
      const a = zones[i]!;
      for (let j = i + 1; j < zones.length; j++) {
        const b = zones[j]!;
        if (!a.loads.some((x) => b.loads.includes(x))) continue;
        if (test(this.build([...a.cells, ...b.cells], occ, fixed))) return true;
        if (this.cfg['corral-groups'] && join[i] !== join[j]) {
          const old = join[i];
          for (let x = 0; x < join.length; x++) if (join[x] === old) join[x] = join[j]!;
        }
      }
    }
    if (this.cfg['corral-groups'] && zones.length > 2)
      for (const parent of new Set(join)) {
        const group = zones.filter((_, i) => join[i] === parent);
        if (group.length < 3 || group.length > 64) continue;
        this.stats.groups++;
        if (
          test(
            this.build(
              group.flatMap((z) => z.cells),
              occ,
              fixed,
            ),
          )
        )
          return true;
      }
    return false;
  }
  private probe(zone: Zone, walls: number[], anchor: number, cap: number) {
    const w = this.w,
      { loads, area } = zone;
    const mask = w.mask(walls);
    const count = w.cells.length - walls.length;
    const flood = new Walk(w),
      reach = new Walk(w);
    const occ = mask.slice();
    for (const x of loads) occ[x] = 1;
    const fast = this.cfg['dz-fastkey'];
    if (!fast) {
      anchor = flood.visit(anchor, occ).anchor;
      if (flood.count === count - loads.length) {
        this.stats.opened++;
        return false;
      }
    }
    const name = canonicalKey(loads, anchor) + '|' + walls.join(',');
    const bucket = this.slot(loads, anchor, walls);
    const index = bucket & 65535;
    const previous = this.cache.get(index);
    const old = previous?.name === name ? previous : undefined;
    if (previous && !old) this.stats.evictions++;
    if (!old && this.shared) {
      const prior = this.shared.entries.get(bucket);
      if (prior?.name === name) {
        this.stats.shared++;
        this.stats.hits++;
        this.cache.set(index, prior);
        return prior.verdict === 'blocked';
      }
    }
    if (old) {
      this.stats.hits++;
      if (old.verdict !== 'unknown') return old.verdict === 'blocked';
      old.visits++;
      const k = old.visits === 8 ? 4 : old.visits === 64 ? 16 : old.visits === 512 ? 64 : 0;
      if (!k) return false;
      cap *= k;
      this.stats.rechecks++;
    }
    if (fast && flood.visit(anchor, occ).count === count - loads.length) {
      this.stats.opened++;
      this.cache.set(index, { name, verdict: 'open', visits: 0 });
      return false;
    }
    this.stats.checks++;
    const { bits, rows } = this;
    const free = (q: number) => q >= 0 && !occ[q];
    const reduce = (boxes: number[], player: number): Projected => {
      for (;;) {
        occ.set(mask);
        for (const x of boxes) occ[x] = 1;
        let first: number, size: number;
        if (bits) {
          let lo = 0,
            hi = 0;
          for (const p of walls) {
            lo |= bits.bitLo[p]!;
            hi |= bits.bitHi[p]!;
          }
          for (const p of boxes) {
            lo |= bits.bitLo[p]!;
            hi |= bits.bitHi[p]!;
          }
          first = bits.flood(player, lo, hi);
          size = 0;
          for (let a = bits.low; a; a &= a - 1) size++;
          for (let b = bits.high; b; b &= b - 1) size++;
        } else if (rows) {
          first = rows.normalize(player, boxes, walls);
          size = rows.count;
        } else {
          flood.visit(player, occ);
          first = flood.anchor;
          size = flood.count;
        }
        const accessible = bits ?? rows ?? flood;
        const keep: number[] = [];
        for (const y of boxes) {
          let remove = !area[y] || !this.g.ring[y]!.some((p) => free(p) && !accessible.has(p));
          for (let d = 0; !remove && d < w.degree; d++) {
            const t = w.next(y, d);
            if (free(t) && this.dist[t]! >= 0 && !area[t] && accessible.has(w.back(y, d))) remove = true;
          }
          if (remove) occ[y] = 0;
          else keep.push(y);
        }
        if (keep.length === boxes.length) {
          return {
            boxes: ordered(boxes),
            player: first,
            done: size === count - boxes.length || boxes.every((y) => w.goal[y]),
          };
        }
        boxes = keep;
      }
    };
    const edges = (s: Projected) => {
      const list: Projected[] = [],
        blocked = mask.slice();
      for (const b of s.boxes) blocked[b] = 1;
      reach.visit(s.player, blocked);
      for (const [i, p] of s.boxes.entries())
        for (let d = 0; d < w.degree; d++) {
          const q = w.next(p, d);
          if (q < 0 || blocked[q] || this.dist[q]! < 0 || !reach.has(w.back(p, d))) continue;
          const items = s.boxes.slice();
          if (!area[q]) items.splice(i, 1);
          else {
            items[i] = q;
            blocked[p] = 0;
            blocked[q] = 1;
            const frozen = this.locks.dead(blocked, q, mask);
            blocked[p] = 1;
            blocked[q] = 0;
            if (frozen) continue;
          }
          list.push(reduce(items, p));
        }
      return list;
    };
    const table = this.certificates;
    const rule = table ? 'zone/' + walls.join(',') + '/' + w.cells.filter((p) => area[p]).join(',') : '';
    const key = (s: Projected) => canonicalKey(s.boxes, s.player);
    const search = (): Verdict => {
      const root = reduce(loads, anchor);
      if (root.done) return 'open';
      if (table?.blocked(rule, root, key, (s) => s.done, edges)) return 'blocked';
      const states = new Set([key(root)]),
        todo = [root];
      this.stats.states++;
      for (const s of todo) {
        for (const next of edges(s)) {
          if (next.done) return 'open';
          const code = key(next);
          if (states.has(code)) continue;
          this.stats.states++;
          if (states.size >= cap) return 'unknown';
          states.add(code);
          todo.push(next);
        }
      }
      table?.publish(rule, states);
      return 'blocked';
    };
    const verdict = search();
    if (verdict !== 'open') this.stats[verdict]++;
    else this.stats.opened++;
    const row = { name, verdict, visits: old?.visits ?? 0 };
    this.cache.set(index, row);
    if (this.shared && !this.readOnly && verdict !== 'unknown') this.shared.entries.set(bucket, row);
    return verdict === 'blocked';
  }
}
