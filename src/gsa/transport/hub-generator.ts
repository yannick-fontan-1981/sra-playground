import type { State } from '../push-step.ts';
import { World, Walk, ordered, type Endpoint, type Shift } from './world.ts';
import { mirror, outsideCycles } from './rank.ts';
import { Geometry } from './geometry.ts';
import { Bottlenecks } from './bottlenecks.ts';
import { RandomHeap } from './frontier.ts';
import { assignment } from './distances.ts';
import { SourceCoverage } from './hub-reach.ts';
import type { Resolved } from './options.ts';

interface Form {
  regions: number;
  blocked: number;
  mobility: number;
  bridges: number;
  distance: number;
}
interface Transfer {
  index: number;
  port: number;
  site: number;
}
export interface HubNode extends Form {
  state: State;
  depth: number;
  parent: number;
  transfer?: Transfer;
}
type Priority = { constraint: number; quality: number; owner: number; order: number };
type Ticket = Priority & { move?: Transfer };
type Bucket = { heap: RandomHeap<Ticket>; served: number };
type Step = { site: number; port: number; parent?: Step };

function before(a: Priority, b: Priority) {
  return (a.constraint - b.constraint || a.quality - b.quality || a.owner - b.owner || a.order - b.order) < 0;
}
function rank(f: Form, owner: number, order: number, byMobility: boolean): Priority {
  // Use two independently exact words to retain all 64 priority bits.
  const constraint =
    Math.min(15, f.regions) * 4194304 + Math.min(1023, f.blocked) * 4096 + Math.min(4095, f.bridges);
  const a = Math.min(524287, f.distance),
    b = Math.min(524287, f.mobility);
  return { constraint, quality: byMobility ? -b * 524288 - a : -a * 524288 - b, owner, order };
}
export function freedom(w: World, occ: Uint8Array, b: number) {
  let n = 0;
  for (let d = 0; d < w.degree; d++) {
    const p = w.next(b, d),
      q = w.next(p, d);
    if (q >= 0 && !occ[p] && (q === b || !occ[q])) n++;
  }
  return n;
}

/** Lazily open the most promising transfers from the solved end. A
 * ticket is cheap and speculative; the exact free components, duplicate
 * check and cycle test run only when that ticket wins a turn. */
export class HubGenerator {
  readonly w: World;
  readonly cfg: Resolved;
  readonly nodes: HubNode[] = [];
  readonly candidates: number[] = [];
  readonly seen = new Set<string>();
  readonly origins: ReturnType<typeof assignment>;
  readonly home: ReturnType<typeof assignment>;
  readonly reach?: SourceCoverage;
  private readonly narrow: Bottlenecks;
  private readonly distance: Int32Array;
  private readonly buckets = new Map<number, Bucket>();
  private readonly walk: Walk;
  private readonly component: Int32Array;
  private readonly visited: Uint32Array;
  private visit = 0;
  private tick = 0;
  private bestTicket?: Ticket;
  best = -1;
  pending = 0;
  expanded = 0;
  duplicates = 0;
  created = 0;
  full = false;
  constructor(w: World, cfg: Resolved, end?: number) {
    this.w = w;
    this.cfg = cfg;
    this.origins = assignment(w, w.start.boxes, false);
    this.home = assignment(w, w.goals, true, cfg['pf-exact-dist']);
    this.distance = Int32Array.from(this.home.nearest, (x) => Math.max(0, x));
    this.narrow = new Bottlenecks(new Geometry(mirror(w)));
    this.walk = new Walk(w);
    this.component = new Int32Array(w.size);
    this.visited = new Uint32Array(w.size * w.degree);
    if (cfg['hub-gen-reach']) {
      const coverage = new SourceCoverage(w);
      if (coverage.enabled) this.reach = coverage;
    }
    if (!w.goals.length) return;
    for (const player of w.regions(w.goals)) {
      if (end !== undefined && !w.walk({ player, boxes: w.goals }).has(end)) continue;
      this.store({ player, boxes: w.goals.slice() }, -1);
    }
  }
  private label(state: State, used: Uint8Array) {
    const l = this.component;
    l.fill(0);
    let regions = 0;
    const fill = (p: number) => {
      const walk = this.walk.visit(p, used);
      regions++;
      for (let j = 0; j < walk.count; j++) l[walk.queue[j]!] = regions;
      return walk.anchor;
    };
    const player = fill(state.player);
    for (const b of this.w.cells) if (!used[b] && !l[b]) fill(b);
    return { player, regions };
  }
  private store(state: State, parent: number, transfer?: Transfer) {
    const { w, cfg, nodes } = this,
      used = w.mask(state.boxes);
    const { player, regions } = this.label(state, used);
    state.player = player;
    const key = ordered(state.boxes).join(',') + '/' + player;
    if (this.seen.has(key)) {
      this.duplicates++;
      return;
    }
    this.seen.add(key);
    const id = nodes.length;
    const v: HubNode = {
      state,
      parent,
      transfer,
      depth: parent < 0 ? 0 : nodes[parent]!.depth + 1,
      regions,
      bridges: cfg['hub-gen-bic'] ? outsideCycles(w, used, w.goal) : 0,
      blocked: 0,
      mobility: 0,
      distance: 0,
    };
    for (const p of state.boxes) {
      const m = freedom(w, used, p);
      v.blocked += Number(m === 0);
      v.mobility += m;
      v.distance += this.distance[p]!;
    }
    nodes.push(v);
    if (parent !== -1) {
      this.created++;
      if (regions <= Math.max(1, cfg['hub-gen-pockets'])) this.candidates.push(id);
    }
    const t = rank(v, id, Infinity, cfg['hub-gen-key'] === 'mf');
    if (!this.bestTicket || before(t, this.bestTicket)) {
      this.bestTicket = t;
      this.best = id;
    }
    this.enqueue(t, v.regions, v.blocked);
  }
  private enqueue(t: Ticket, regions: number, blocked: number) {
    const id = Math.min(255, regions) * 256 + Math.min(255, blocked >>> 2);
    let b = this.buckets.get(id);
    if (!b) {
      b = { heap: new RandomHeap(before), served: 0 };
      this.buckets.set(id, b);
    }
    b.heap.push(t);
    this.pending++;
  }
  private dequeue() {
    const fair = this.cfg['hub-gen-cells'] && ++this.tick % 2 === 1;
    let selected: Bucket | undefined;
    for (const b of this.buckets.values()) {
      if (!b.heap.data.length) continue;
      if (
        !selected ||
        (fair && b.served !== selected.served
          ? b.served < selected.served
          : before(b.heap.data[0]!, selected.heap.data[0]!))
      )
        selected = b;
    }
    selected!.served++;
    this.pending--;
    return selected!.heap.pop();
  }
  // Straight pulls and supported turns. On non-lattice graphs require the
  // fourth corner to complete the square before admitting a turn.
  private traverse(from: number, occ: Uint8Array, limit: number) {
    const { w, component, visited } = this,
      open: Step[] = [];
    if (++this.visit === 4294967296) {
      visited.fill(0);
      this.visit = 1;
    }
    const add = (site: number, port: number, parent?: Step) => {
      const id = site * w.degree + port;
      if (visited[id] === this.visit) return;
      visited[id] = this.visit;
      open.push({ site, port, parent });
    };
    occ[from] = 0;
    for (let d = 0; d < w.degree; d++) {
      const a = w.next(from, d),
        b = w.next(a, d);
      if (b >= 0 && !occ[b] && component[a] === 1) add(a, d);
    }
    for (let i = 0; i < open.length && open.length < limit; i++) {
      const v = open[i]!,
        p = w.next(v.site, v.port),
        next = w.next(p, v.port);
      if (next >= 0 && !occ[next]) add(p, v.port, v);
      for (let d = 0; d < w.degree; d++) {
        if (d === v.port || d === w.opposite[v.port]) continue;
        const cross = w.next(p, d),
          a = w.next(v.site, d),
          b = w.next(a, d);
        if (cross >= 0 && b >= 0 && !occ[cross] && !occ[a] && !occ[b] && w.next(a, v.port) === cross)
          add(a, d, v);
      }
    }
    occ[from] = 1;
    return open;
  }
  private estimate(v: HubNode, used: Uint8Array, from: number, to: number): Form {
    const { w, component, distance } = this;
    const groups: number[] = [];
    for (let d = 0; d < w.degree; d++) {
      const p = w.next(from, d);
      if (p >= 0 && p !== to && !used[p] && !groups.includes(component[p]!)) groups.push(component[p]!);
    }
    const regions = Math.max(1, v.regions + 1 - groups.length);
    let mobility = v.mobility,
      blocked = v.blocked;
    // Only neighbours up to two ports away can have gained or lost a pull.
    const sites = [from];
    for (let d = 0; d < w.degree; d++)
      for (const p of [from, to]) {
        const a = w.next(p, d),
          b = w.next(a, d);
        if (used[a] && !sites.includes(a)) sites.push(a);
        if (used[b] && !sites.includes(b)) sites.push(b);
      }
    for (const p of sites) {
      const m = freedom(w, used, p);
      mobility -= m;
      blocked -= Number(m === 0);
    }
    used[from] = 0;
    used[to] = 1;
    sites[0] = to;
    for (const p of sites) {
      const m = freedom(w, used, p);
      mobility += m;
      blocked += Number(m === 0);
    }
    used[from] = 1;
    used[to] = 0;
    return {
      regions,
      mobility,
      blocked,
      bridges: v.bridges,
      distance: v.distance - distance[from]! + distance[to]!,
    };
  }
  private expand(id: number) {
    this.expanded++;
    const { w, cfg } = this;
    const v = this.nodes[id]!,
      boxes = v.state.boxes,
      occ = w.mask(boxes);
    this.label(v.state, occ);
    const counts = this.reach?.counts(boxes);
    const keep = Math.max(1, cfg['hub-gen-topk']),
      top: (Ticket & { regions: number; blocked: number })[] = [];
    for (const [index, from] of boxes.entries()) {
      for (const { site, port } of this.traverse(from, occ, cfg['hub-gen-macro'])) {
        if (
          from === site ||
          this.origins.nearest[site]! < 0 ||
          (this.reach && !this.reach.allows(counts!, from, site))
        )
          continue;
        if (cfg['pf-ineff'] && this.narrow.pull(occ, site, from)) continue;
        const f = this.estimate(v, occ, from, site);
        const q = rank(f, id, (index * w.degree + port) * w.size + site, cfg['hub-gen-key'] === 'mf');
        if (top.length === keep && !before(q, top[keep - 1]!)) continue;
        if (top.length === keep) top.pop();
        let k = top.length;
        while (k && before(q, top[k - 1]!)) k--;
        top.splice(k, 0, { ...q, regions: f.regions, blocked: f.blocked, move: { index, port, site } });
      }
    }
    for (const e of top) this.enqueue(e, e.regions, e.blocked);
  }
  step() {
    const { owner, move } = this.dequeue();
    if (move) {
      const boxes = this.nodes[owner]!.state.boxes.slice();
      boxes[move.index] = move.site;
      this.store({ player: this.w.next(move.site, move.port), boxes }, owner, move);
    } else this.expand(owner);
  }
  /** Reconstruct only for chosen targets. Keep identities during the walk
   * back to the root, then sort for interchange with the forward search. */
  endpoint(id: number): Endpoint {
    const { nodes, w } = this;
    const actions: Shift[] = [];
    let node = nodes[id]!;
    while (node.transfer) {
      const { index, site, port } = node.transfer;
      node = nodes[node.parent]!;
      const used = w.mask(node.state.boxes);
      this.label(node.state, used);
      let s = this.traverse(node.state.boxes[index]!, used, Infinity).find(
        (v) => v.site === site && v.port === port,
      );
      if (!s) throw Error('Cannot reconstruct intermediate target');
      while (s) {
        actions.push({ from: s.site, dir: w.opposite[s.port]! });
        s = s.parent;
      }
    }
    const { state } = nodes[id]!;
    return { state: { boxes: ordered(state.boxes), player: state.player }, actions };
  }
  similar(a: number, b: number, delta = Math.max(2, this.w.goals.length >> 3)) {
    const x = this.nodes[a]!.state.boxes,
      y = this.nodes[b]!.state.boxes;
    let changed = 0;
    for (const p of x) if (!y.includes(p) && ++changed >= delta) return false;
    return true;
  }
  bytes() {
    const n = this.w.goals.length;
    return (
      this.nodes.length * (368 + n * 16) +
      this.pending * 160 +
      this.origins.transposeBytes +
      this.home.transposeBytes +
      this.w.size * (64 + 16 * n) +
      this.buckets.size * 160
    );
  }
}
