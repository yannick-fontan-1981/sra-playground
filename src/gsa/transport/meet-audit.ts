import type { State } from '../push-step.ts';
import type { Search } from '../search-coordinator.ts';
import { ordered, type World, type Shift } from './world.ts';
import { encodeRoute } from './collection.ts';
import { PerimeterIndex, SiteCodes } from './contacts.ts';
import { macroLane } from './macro.ts';
import { pull, type FessTrial } from './fess.ts';
import { canonicalKey, validated, type Outcome } from './run.ts';
import { knownPath, anchored } from './known-path.ts';
import type { Proposal } from './policy.ts';
import type { SearchNode } from './features.ts';
import type { SearchTree } from './tree.ts';
import type { Resolved } from './options.ts';

export interface PriorPosition {
  key: bigint;
  boxes: number[];
  player: number;
}
type Hit = PriorPosition & {
  kind: string;
  forward_node: number;
  pull_node: number;
  forward_ref: bigint;
  pull_ref: bigint;
  pull_id: number;
  verified: boolean;
  origin: string;
  solution?: string;
};
interface Link {
  node: number;
  at: number;
  published: number;
  ref: bigint;
  via: Shift[];
}
interface Crossing {
  hit: Hit;
  tail: Link;
  state: State;
}
type Span = {
  target_key: bigint;
  distance: number;
  direction?: string;
  matched_boxes?: number[];
  matched_player?: number;
};
const cap = 12_000_000;
const mix = (hash: bigint, key: bigint) => BigInt.asUintN(64, hash * 0x9e3779b97f4a7c15n) ^ key;
const external = (w: World, boxes: number[]) => boxes.map((p) => w.labels[p]!);
const exactKey = (s: State) => canonicalKey(ordered(s.boxes), s.player);
function wireRef(w: World, n: SearchNode, m?: Proposal) {
  return !m
    ? 0n
    : BigInt.asUintN(
        64,
        BigInt(n.id) | (BigInt(m.index) << 32n) | (BigInt(w.labels[m.to]!) << 44n) | (BigInt(m.dir) << 60n),
      );
}

class Half {
  readonly w: World;
  readonly codes: SiteCodes;
  readonly index: PerimeterIndex;
  tree?: SearchTree;
  constructor(w: World, codes: SiteCodes, bytes: number) {
    this.w = w;
    this.codes = codes;
    this.index = new PerimeterIndex(12 * Math.max(1024, Math.floor(bytes / 256)));
  }
  key(s: State, m?: Proposal) {
    const { hi, lo } = this.codes.at(s.boxes, m?.anchor ?? s.player, m?.index, m?.to);
    return (BigInt(hi) << 32n) | BigInt(lo);
  }
  publish(key: bigint) {
    this.index.add(Number(key & 0xffffffffn), Number(key >> 32n), 1);
  }
  has(key: bigint) {
    return this.index.owner(Number(key & 0xffffffffn), Number(key >> 32n)) !== undefined;
  }
  link(n: SearchNode, m?: Proposal): Link {
    return {
      node: n.id,
      ref: wireRef(this.w, n, m),
      at: this.tree!.run.stats.nodes,
      published: -1,
      via: m?.via ?? [],
    };
  }
  hit(s: State) {
    return this.tree?.seen.get(exactKey(s));
  }
}
const counters = () => ({
  forward_fingerprint: 0n,
  pull_fingerprint: 0n,
  multi_push_visits: 0,
  raw_forward_visits: 0,
  shadow_keys: 0,
  saturated: false,
  backward_probes: 0,
  real_hits: 0,
  real_not_macro_visited: 0,
  shadow_only_hits: 0,
  never_published_hits: 0,
  evicted_hits: 0,
});
const cost = (c: Crossing) => Math.max(c.hit.forward_node, c.hit.pull_node);

/** Freeze the forward index and then observe a fresh inverse search.
 * Raw candidates, published edges and actually stored states are distinct.
 * Fingerprints are only an interchange aid. Every positive result must
 * replay against the original graph, including the walk at the join. */
class Census {
  readonly w: World;
  readonly f: Half;
  readonly b: Half;
  readonly stats = counters();
  readonly raw = new Map<bigint, Link>();
  readonly refs = new Map<bigint, Link>();
  private hits: Crossing[] = [];
  private balanced: Crossing[] = [];
  constructor(w: World, mem: number) {
    this.w = w;
    const codes = new SiteCodes(w);
    this.f = new Half(w, codes, mem);
    this.b = new Half(w, codes, mem);
  }
  observe(reverse: boolean): FessTrial {
    const side = reverse ? this.b : this.f;
    const { stats, refs, raw } = this;
    const publish = (n: SearchNode, m?: Proposal) => {
      const key = side.key(n.state, m);
      side.publish(key);
      if (reverse) {
        stats.backward_probes++;
        stats.pull_fingerprint = mix(stats.pull_fingerprint, key);
        this.probe(key, n, m);
      } else if (m) {
        if (!refs.has(key)) refs.set(key, side.link(n, m));
        const info = raw.get(key);
        if (info && info.published < 0) info.published = side.tree!.run.stats.nodes;
      }
    };
    return {
      onTree: (tree) => {
        side.tree = tree;
      },
      traceNode: publish,
      perimeter: publish,
      traceCandidate: reverse
        ? undefined
        : (n, m) => {
            const key = side.key(n.state, m);
            stats.raw_forward_visits++;
            if (m.via.length > 1) stats.multi_push_visits++;
            stats.forward_fingerprint = mix(stats.forward_fingerprint, key);
            if (raw.has(key)) return;
            if (raw.size >= cap) stats.saturated = true;
            else raw.set(key, side.link(n, m));
          },
    };
  }
  private probe(key: bigint, n: SearchNode, m?: Proposal) {
    const { w, f, b, stats, refs, raw, balanced, hits } = this;
    const info = raw.get(key);
    const published = f.has(key);
    if (!info && !published) return;
    let kind = 'real';
    if (published) {
      stats.real_hits++;
      if (!info) stats.real_not_macro_visited++;
    } else {
      stats.shadow_only_hits++;
      if (refs.has(key)) {
        stats.evicted_hits++;
        kind = 'evicted';
      } else {
        stats.never_published_hits++;
        kind = 'never-published';
      }
    }
    const state = { boxes: n.state.boxes.slice(), player: m?.anchor ?? n.state.player };
    if (m) state.boxes[m.index] = m.to;
    const tail = b.link(n, m);
    const hit: Hit = {
      key,
      kind,
      forward_node: info ? (published && info.published >= 0 ? info.published : info.at) : -1,
      pull_node: tail.at,
      boxes: external(w, state.boxes),
      player: w.labels[state.player]!,
      forward_ref: info?.ref ?? 0n,
      pull_ref: tail.ref,
      pull_id: m ? -1 : n.id,
      verified: false,
      origin: 'macro',
    };
    const item = { hit, state, tail };
    if (
      !balanced.some((x) => x.hit.key === key) &&
      (balanced.length < 16 || cost(item) < cost(balanced[15]!))
    ) {
      balanced.push(item);
      balanced.sort((x, y) => cost(x) - cost(y));
      if (balanced.length > 16) balanced.pop();
    }
    if (!hits.some((x) => x.hit.key === key) && hits.filter((x) => x.hit.kind === kind).length < 16)
      hits.push(item);
  }
  private check({ hit, state, tail }: Crossing) {
    const { w, f, b, refs, raw } = this;
    const at = f.hit(state);
    const edge = refs.get(hit.key) ?? raw.get(hit.key);
    const path = at ? f.tree!.path(at.id) : edge ? f.tree!.path(edge.node).concat(edge.via) : undefined;
    if (!path || !b.tree) return hit;
    const via = path.concat(tail.via, b.tree.path(tail.node));
    const solved = validated(w, via);
    if (solved) {
      hit.verified = true;
      if (w.stride) hit.solution = encodeRoute(w.problem, solved.commands);
    }
    return hit;
  }
  private valid(s: State, key: bigint) {
    if (!this.f.has(key)) return false;
    if (this.f.hit(s)) return true;
    const edge = this.refs.get(key);
    if (!edge) return false;
    const n = this.f.tree!.nodes[edge.node]!;
    const end = this.w.follow(n.state, edge.via);
    return end && this.w.key(end) === exactKey(s);
  }
  neighborhood(start: State, target_key = 0n) {
    const best: Span = { target_key, distance: -1 };
    for (const reverse of [false, true]) {
      const queue = [{ s: start, d: 0 }],
        seen = new Set<bigint>();
      for (const { s, d } of queue) {
        const key = this.f.key(s);
        if (seen.has(key)) continue;
        seen.add(key);
        if (this.valid(s, key)) {
          if (best.distance < 0 || d < best.distance) {
            best.distance = d;
            best.direction = reverse ? 'pull-from-witness' : 'push-from-witness';
            best.matched_boxes = external(this.w, s.boxes);
            best.matched_player = this.w.labels[s.player];
          }
          break;
        }
        if (d < 2)
          for (const { state } of this.w.steps(s, reverse))
            queue.push({ s: anchored(this.w, state), d: d + 1 });
      }
    }
    return best;
  }
  path(commands: number[]) {
    const { w, f, b } = this;
    let last_forward = -1,
      last_shadow = -1,
      first_pull_perim = -1,
      first_pull_node = -1,
      last_macro_node = -1;
    const near_forward: Record<number, number> = {};
    const flags = knownPath(w, commands, true).states.map((s, i) => {
      const state = anchored(w, s),
        k = f.key(state);
      let row = '';
      if (f.has(k)) {
        last_forward = i;
        row += 'F';
      }
      if (this.raw.has(k)) {
        last_shadow = i;
        row += 'S';
      }
      if (f.hit(state)) {
        last_macro_node = i;
        row += 'N';
      }
      if (b.has(k)) {
        if (first_pull_perim < 0) first_pull_perim = i;
        row += 'B';
      }
      if (b.hit(state)) {
        if (first_pull_node < 0) first_pull_node = i;
        row += 'P';
      }
      if (!f.has(k)) {
        const { distance: d } = this.neighborhood(state);
        if (d > 0) {
          row += d;
          near_forward[d] = (near_forward[d] ?? 0) + 1;
        }
      }
      return row || '.';
    });
    return {
      pushes: flags.length - 1,
      flags: flags.join(' '),
      last_forward,
      last_shadow,
      last_macro_node,
      first_pull_perim,
      first_pull_node,
      near_forward,
    };
  }
  finish(cfg: Resolved, macro: Outcome, inverse: Outcome, opts: AuditOptions) {
    const { w, b, stats, refs, raw, f } = this;
    let shadow_never_published = 0,
      shadow_evicted = 0;
    stats.shadow_keys = raw.size;
    for (const k of raw.keys())
      if (!f.has(k)) {
        if (refs.has(k)) shadow_evicted++;
        else shadow_never_published++;
      }
    const convert = (items: Crossing[]) => (items.length ? items.map((x) => this.check(x)) : null);
    const audit = { ...stats, balanced_hits: convert(this.balanced), hits: convert(this.hits) };
    const labels = new Map(w.cells.map((i) => [w.labels[i], i]));
    const geometry = opts.targets?.map((t) => {
      const boxes = t.boxes.map((x) => labels.get(x)!),
        player = labels.get(t.player);
      if (
        player === undefined ||
        boxes.some((b) => b === undefined) ||
        new Set(boxes).size !== w.goals.length ||
        boxes.includes(player)
      )
        throw Error('Invalid meeting target');
      return this.neighborhood({ boxes, player }, t.key);
    });
    const nodes = b.tree?.nodes ?? [];
    const pull_samples = [0, b.tree?.best?.id ?? -1, nodes.length >> 1, nodes.length - 1].flatMap((i) => {
      const v = nodes[i];
      return v ? [{ id: i, boxes: external(w, v.state.boxes), player: w.labels[v.state.player] }] : [];
    });
    const reason = (result: Outcome) => (result.route ? '' : result.end);
    return {
      audit,
      forward_refs: refs.size,
      shadow_never_published,
      shadow_evicted,
      geometry: geometry?.length ? geometry : null,
      path: opts.path ? this.path(opts.path) : null,
      rows: w.problem.rows,
      width: w.stride,
      height: w.problem.height,
      plan4: cfg['plan4-macro'],
      node_limit: cfg.nodes,
      macro_solution: macro.route && w.stride ? encodeRoute(w.problem, macro.route.commands) : '',
      macro_nodes: macro.stats.nodes,
      macro_solved: !!macro.route,
      macro_reason: reason(macro),
      macro_plan_expanded: macro.stats.extra.plan_expanded ?? 0,
      macro_plan_complete: !!macro.stats.extra.plan_complete,
      pull_samples,
      pull_nodes: inverse.stats.nodes,
      pull_solved: !!inverse.route,
      pull_reason: reason(inverse),
    };
  }
}

export type AuditOptions = { path?: number[]; targets?: PriorPosition[] };
export function* meetingAudit(
  w: World,
  cfg: Resolved,
  opts: AuditOptions = {},
): Search<Shift, ReturnType<Census['finish']>> {
  if (cfg.nodes <= 0) throw Error('Meeting audit requires -nodes');
  const audit = new Census(w, cfg.mem * 1048576);
  const direct = { ...cfg, t: 0, strategy: 'macro' as const };
  const macro = yield* macroLane(w, direct, audit.observe(false));
  const inverse = yield* pull(
    w,
    { ...direct, strategy: 'pull', nodes: cfg['meet-audit-pull-nodes'] || cfg.nodes },
    audit.observe(true),
  );
  return audit.finish(cfg, macro, inverse, opts);
}
