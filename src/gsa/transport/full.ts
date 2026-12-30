import { RowReach } from './row-reach.ts';
import type { State } from '../push-step.ts';
import { forwardAssignment } from './distances.ts';
import { Geometry, Locks, sideAccess } from './geometry.ts';
import { LexQueue, randomSequence } from './ordering.ts';
import { inward, singleRoute, tiers } from './packing.ts';
import { Subsets } from './subsets.ts';
import { Walk, type Shift, type World } from './world.ts';
import { Run, canonicalKey, type Session, type Trial } from './run.ts';
import type { Resolved } from './options.ts';

interface Candidate {
  from: number;
  to: number;
  cost: number;
  delta: number;
  bias: number;
  regions?: number;
  steps: Shift[];
}
interface Entry {
  state: State;
  parent: number;
  via: Shift[];
  depth: number;
  weight: number;
  regions: number;
  open?: Candidate[];
}

export function* full(w: World, cfg: Resolved, trial: Trial = {}): Session {
  const run = new Run(w, cfg, 'full', trial),
    s = run.stats;
  const prices = forwardAssignment(w, w.goals, cfg['exact-reach']);
  const dist = prices.nearest,
    live = (p: number) => dist[p]! >= 0;
  if (w.start.boxes.some((p) => !live(p))) return run.end('unreachable');
  const g = new Geometry(w),
    locks = new Locks(g, dist, cfg['ga-memo']);
  const side = cfg['side-dead'] ? sideAccess(w) : undefined;
  const local = new Subsets(g, dist, run.lease.proofs);
  const packing = tiers(w);
  const useFree = cfg['full-free'];
  const jitter = new Int32Array(w.size);
  if (s.phase > 0) {
    const draw = randomSequence(BigInt(s.phase) * 0x9e3779b97f4a7c15n + 0x2545f4914f6cdd1dn);
    const byLabel = new Map(w.labels.map((x, i) => [x, i]));
    if (w.stride && w.labels.every((x) => x >= 0 && x < 10000000)) {
      const last = w.labels.reduce((a, b) => Math.max(a, b), 0);
      for (let c = 0; c <= last; c++) {
        const value = draw(4 * s.phase),
          i = byLabel.get(c);
        if (i !== undefined) jitter[i] = value;
      }
    } else for (const p of w.cells) jitter[p] = draw(4 * s.phase);
  }
  const walk = new Walk(w),
    normalize = new Walk(w),
    rows = RowReach.create(w),
    regionWalk = new Walk(w);
  const global = new LexQueue<number>();
  const bins = Array.from({ length: 16 * (w.goals.length + 1) }, () => new LexQueue<number>());
  const contacts = trial.contacts?.open(w, false, path);
  const nodes: Entry[] = [],
    seen = new Map<string, number>();
  let cursor = 0,
    turn = 0,
    lean = false,
    moves = 0,
    queued = 0;
  const bytes = () =>
    nodes.length * (384 + w.goals.length * 16) +
    moves * 176 +
    queued * 152 +
    local.bytes +
    (rows?.bytes ?? 0) +
    w.size * 128;
  function path(id: number) {
    const commands: Shift[] = [];
    for (let i = id; i >= 0; i = nodes[i]!.parent) {
      const steps = nodes[i]!.via;
      for (let j = steps.length - 1; j >= 0; j--) commands.push(steps[j]!);
    }
    return commands.reverse();
  }
  function regions(occ: Uint8Array) {
    const covered = occ.slice();
    let count = 0;
    for (const p of w.cells)
      if (!covered[p]) {
        count++;
        regionWalk.visit(p, covered);
        for (let i = 0; i < regionWalk.count; i++) covered[regionWalk.queue[i]!] = 1;
      }
    return count;
  }
  function enqueue(id: number, src: number, h: number, weight: number) {
    queued++;
    const a = Math.min(65535, h),
      b = Math.min(65535, weight);
    if (src < 0) global.push(id, [a, b, id]);
    else bins[src]!.push(id, [b, a, id]);
  }
  function take(heap: LexQueue<number>) {
    while (heap.size) {
      const id = heap.pop()!;
      queued--;
      if (nodes[id]!.open?.length !== 0) return id;
    }
  }
  function pop() {
    if (++turn % 2 === 0)
      for (let i = 0; i < bins.length; i++) {
        const src = cursor;
        cursor = (cursor + 1) % bins.length;
        const id = take(bins[src]!);
        if (id !== undefined) return { id, src };
      }
    const id = take(global);
    if (id !== undefined) return { id, src: -1 };
  }
  function add(
    boxes: number[],
    at: number,
    parent: number,
    via: Shift[],
    h: number,
    weight: number,
    r?: number,
  ) {
    const occ = w.mask(boxes);
    const player = rows ? rows.normalize(at, boxes) : normalize.visit(at, occ).anchor;
    const key = canonicalKey(boxes, player);
    const old = seen.get(key);
    const depth = (parent < 0 ? 0 : nodes[parent]!.depth) + via.length;
    if (old !== undefined) {
      run.count('duplicates');
      const n = nodes[old]!;
      if (n.depth > depth) {
        n.parent = parent;
        n.via = via;
        n.depth = depth;
      }
      return;
    }
    if (side && parent >= 0 && boxes.some((p) => !w.goal[p] && side.dead(p, player))) {
      run.count('side');
      return;
    }
    const id = nodes.length,
      parts = r ?? rows?.regions() ?? regions(occ);
    seen.set(key, id);
    contacts?.record(id, { boxes, player });
    trial.trace?.stored('F-full', { boxes, player });
    nodes.push({ state: { boxes, player }, parent, via, depth, weight, regions: Math.min(127, parts) });
    s.stored++;
    enqueue(id, -1, h, weight);
    enqueue(id, packing.packed(occ) * 16 + Math.min(15, parts), h, weight);
    return id;
  }
  function expand(node: Entry, occ: Uint8Array, h: number, cost: (p: number) => number) {
    const { boxes, player } = node.state,
      all: Candidate[] = [];
    if (!prices.feasible(boxes)) {
      run.count('assignment');
      return all;
    }
    walk.visit(player, occ);
    const lastMove = node.via.at(-1);
    const last = lastMove ? w.next(lastMove.from, lastMove.dir) : -1;
    const deepest = packing.layer(occ);
    if (last >= 0 && packing.door[last] && deepest >= 0) {
      const steps = singleRoute(w, occ, walk, last, live, (p) => packing.rank[p] === deepest);
      if (steps) {
        const end = steps.at(-1)!;
        all.push({
          from: last,
          to: w.next(end.from, end.dir),
          cost: h - cost(last),
          delta: 0,
          bias: 0,
          steps,
        });
        run.count('macros');
      }
    }
    const only = inward(w, occ, walk, live);
    if (only) run.count('corrals');
    let min = node.regions,
      choice: Candidate | undefined;
    for (const b of boxes) {
      if (only && !only.includes(b)) continue;
      const old = cost(b);
      for (let d = 0; d < w.degree; d++) {
        const q = w.next(b, d);
        if (q < 0 || occ[q] || !walk.has(w.back(b, d))) continue;
        if (!live(q)) {
          run.count('dead_square');
          continue;
        }
        const ch = h - old + cost(q);
        occ[b] = 0;
        occ[q] = 1;
        let bias = 0;
        const reject = g.block(occ, q)
          ? 'square'
          : locks.dead(occ, q)
            ? 'freeze'
            : locks.area(occ, q)
              ? 'goal_area'
              : local.pair(occ, q)
                ? 'pair'
                : cfg['diag-dead'] === 'true' && g.diagonal(occ, q, b)
                  ? 'diagonal'
                  : cfg['cluster-dead'] &&
                      (bias = local.cluster(occ, q, b, (x) => x === b || walk.has(x))) < 0
                    ? 'cluster'
                    : '';
        if (reject) run.count(reject);
        else {
          if (!cfg.penalties || s.phase) bias = 0;
          if (bias) run.count('penalized');
          const r = regions(occ);
          const move = {
            from: b,
            to: q,
            cost: ch,
            delta: Number(b !== last),
            bias,
            regions: r,
            steps: [{ from: b, dir: d }],
          };
          all.push(move);
          if (r < min) {
            min = r;
            choice = move;
          }
        }
        occ[b] = 1;
        occ[q] = 0;
      }
    }
    if (choice) choice.delta = 0;
    all.sort((a, b) => a.delta - b.delta || a.cost + a.bias - (b.cost + b.bias));
    return all;
  }
  function select(open: Candidate[], src: number) {
    let i = 0;
    if (src < 0) for (let j = 1; j < open.length; j++) if (open[j]!.cost < open[i]!.cost) i = j;
    return i;
  }
  s.h0 = w.start.boxes.reduce((n, b) => n + dist[b]!, 0);
  add(w.start.boxes, w.start.player, -1, [], s.h0, 0);
  if (s.h0 === 0) return run.win([]);
  run.count('lean_at', 0);
  run.count('penalized', 0);
  try {
    for (;;) {
      const job = pop();
      if (!job) return run.end('exhausted');
      const { id, src } = job,
        node = nodes[id]!,
        { boxes, player } = node.state;
      const occ = w.mask(boxes);
      const cost = (p: number) => {
        const n = useFree ? prices.freeCost(p, occ) : dist[p]!;
        return s.phase && !w.goal[p] ? 4 * n + jitter[p]! : n;
      };
      const h = boxes.reduce((a, b) => a + cost(b), 0),
        k = boxes.reduce((a, b) => a + w.goal[b]!, 0);
      const better = s.best_h === undefined || h < s.best_h;
      run.step(h, k, node.state);
      const stop = run.stop();
      if (stop) return run.end(stop);
      if (better && !cfg['no-meet']) run.offer(false, canonicalKey(boxes, player), path(id), true);
      if (run.due()) {
        const used = bytes();
        const end = yield* run.checkpoint(used, Math.max(1048576, w.goals.length * 262144));
        if (end) return run.end(end);
        if (!lean && used > run.lease.bytes * 0.6) {
          lean = true;
          run.count('lean_at', s.nodes);
        }
        for (const key of run.inbox(false).keys()) {
          const target = seen.get(key);
          if (target === undefined) continue;
          const met = run.meet(false, key, () => path(target));
          if (met) return met;
        }
      }
      if (!node.open) {
        node.open = expand(node, occ, h, cost);
        moves += node.open.length;
      }
      const open = node.open;
      while (open.length) {
        const move = open.splice(select(open, src), 1)[0]!;
        moves--;
        const next = boxes.slice();
        next[next.indexOf(move.from)] = move.to;
        next.sort((a, b) => a - b);
        const child = add(
          next,
          move.steps.at(-1)!.from,
          id,
          move.steps,
          move.cost,
          node.weight + move.delta,
          move.regions,
        );
        if (child !== undefined) {
          if (move.cost === 0 && w.solved(next)) return run.win(path(child));
          if (run.inbox(false).size) {
            const state = nodes[child]!.state;
            const joined = run.meet(false, canonicalKey(state.boxes, state.player), () => path(child));
            if (joined) return joined;
          }
          if (lean) break;
        }
      }
      if (open.length) {
        const m = open[select(open, src)]!;
        enqueue(id, src, m.cost, node.weight + m.delta);
      }
    }
  } finally {
    contacts?.close();
    s.bytes = bytes();
    if (trial.diagnostics?.memory) {
      trial.diagnose?.(
        'full mem: states=' +
          nodes.length +
          ' ' +
          JSON.stringify({
            states: nodes.length * (384 + w.goals.length * 16),
            moves: moves * 176,
            queues: queued * 152,
            proofs: local.bytes,
            scratch: w.size * 128,
            bytes: s.bytes,
          }),
      );
    }
    s.extra.cluster_probes = local.checked;
  }
}
