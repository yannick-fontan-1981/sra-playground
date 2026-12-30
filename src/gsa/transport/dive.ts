import { renewable } from './renewal.ts';
import type { World } from './world.ts';
import type { State } from '../push-step.ts';
import type { Resolved } from './options.ts';
import { Run, type Session, type Trial, type Metrics, canonicalKey } from './run.ts';
import { compare, LexQueue } from './ordering.ts';
import { mirror } from './rank.ts';
import { assignment } from './distances.ts';
import { Geometry } from './geometry.ts';
import { Checks } from './checks.ts';
import { Routes, replaced } from './routes.ts';
import { liveRoots } from './inverse-zones.ts';
import { RouteStore } from './route-store.ts';
import { interleave } from './interleave.ts';

/** Remove all currently extractable items at once. A residue that can
 * never be extracted is ranked beyond the last finite layer. */
export function peel(w: World, items = w.goals) {
  const used = w.mask(items),
    result = new Int32Array(w.size).fill(-1);
  let left = items.slice(),
    layer = 0;
  while (left.length) {
    const next: number[] = [];
    for (const b of left) {
      let free = false;
      for (let d = 0; d < w.degree; d++) {
        const x = w.next(b, d),
          y = w.next(x, d);
        if (y >= 0 && !used[x] && !used[y]) {
          free = true;
          break;
        }
      }
      if (free) result[b] = layer;
      else next.push(b);
    }
    if (left.length === next.length) {
      for (const b of left) result[b] = layer + 5;
      break;
    }
    for (const b of left) if (result[b] === layer) used[b] = 0;
    left = next;
    layer++;
  }
  return result;
}
export function maxPeel(w: World) {
  const layers = peel(w),
    start = w.mask(w.start.boxes);
  return w.goals.reduce((n, p) => (start[p] ? n : Math.max(n, layers[p]!)), 0);
}

type Cell = { key: number[]; queue: LexQueue<number> };
class Axis {
  readonly order: Cell[] = [];
  private readonly index = new Map<string, Cell>();
  private turn = 0;
  private cursor = 0;
  size = 0;
  add(cell: number[], rank: number, id: number) {
    const k = cell.join(',');
    let c = this.index.get(k);
    if (!c) {
      c = { key: cell, queue: new LexQueue() };
      this.index.set(k, c);
      const at = this.order.findIndex((other) => compare(other.key, cell) > 0);
      this.order.splice(at < 0 ? this.order.length : at, 0, c);
    }
    c.queue.push(id, [rank, -id]);
    this.size++;
  }
  take() {
    if (!this.size) return;
    this.size--;
    if (++this.turn % 2) return this.order.find((c) => c.queue.size)!.queue.popEntry();
    const live = this.order.filter((c) => c.queue.size);
    return live[++this.cursor % live.length]!.queue.popEntry();
  }
}
const infinity = 1 << 20;
const expandedField = 3;

/** Follow a connected sequence from the first unmet site. Along with
 * the number of inaccessible items this defines the two return axes. */
function landmarks(w: World, g: Geometry) {
  const land = Uint8Array.from(w.mask(w.start.boxes), (v, p) => (w.goal[p] ? 0 : v));
  const sites = w.mask(w.start.boxes),
    chain = new Int32Array(w.size).fill(-1);
  const first = w.start.boxes.find((p) => land[p]);
  let length = 0;
  if (first !== undefined) {
    const todo = [first];
    chain[first] = 0;
    for (const p of todo)
      for (let d = 0; d < w.degree; d++) {
        const y = w.next(p, d);
        if (sites[y] && chain[y]! < 0) {
          chain[y] = chain[p]! + 1;
          length = Math.max(length, chain[y]! + 1);
          todo.push(y);
        }
      }
  }
  function crowd(boxes: number[], occ: Uint8Array) {
    let crowded = 0,
      gaps = 0;
    for (const b of boxes) {
      if (g.ring[b]!.reduce((n, p) => n + Number(!occ[p]), 0) <= 2) crowded++;
      for (const d of g.axes) {
        const x = w.next(b, d);
        if (!occ[x] && occ[w.next(x, d)]) gaps++;
      }
    }
    return crowded * 4096 - Math.min(gaps, 4095);
  }
  function evaluate(state: State, occ: Uint8Array) {
    const area = w.walk(state);
    let isolated = 0,
      prefix = length;
    for (const b of state.boxes) {
      let touched = false;
      for (let d = 0; d < w.degree; d++)
        if (area.has(w.next(b, d))) {
          touched = true;
          break;
        }
      if (!touched) isolated++;
    }
    for (const p of w.start.boxes) if (chain[p]! >= 1 && !occ[p]) prefix = Math.min(prefix, chain[p]!);
    return { isolated, prefix };
  }
  return { land, crowd, evaluate };
}

export interface DiveTrial extends Trial {
  onRecorded?: (stats: Metrics, end: string) => void;
  crowd?: boolean;
  shared?: boolean;
  onDive?: (state: State, key: number[], id: number) => void;
}
export function* diveLane(real: World, cfg: Resolved, t: DiveTrial = {}): Session {
  const run = new Run(real, cfg, 'dive', t),
    s = run.stats;
  const w = mirror(real, t.end),
    g = new Geometry(w);
  const back = assignment(w, w.goals, false);
  const reach = cfg['pf-reach'] ? assignment(w, w.goals, false, true, real.start.player) : back;
  if (reach !== back) s.extra.pf_reach = 1;
  const forward = assignment(w, w.start.boxes, true, cfg['pf-exact-dist']);
  const dist = back.nearest;
  if (w.start.boxes.some((x) => dist[x]! < 0)) return run.end('unreachable');
  if (real.solved(real.start.boxes)) return run.win([]);
  s.h0 = w.start.boxes.reduce((n, p) => n + dist[p]!, 0);
  const checks = new Checks(g, dist, cfg, run.lease.proofs, true);
  const table = new RouteStore(w, dist, true, 1),
    queue = new LexQueue<number>(),
    r1 = new Axis(),
    r2 = new Axis();
  const contacts = t.contacts?.open(real, true, (id) => table.transfers(id));
  const { evaluate, land, crowd } = landmarks(w, g);
  const rank1 = cfg['dive-ret'] !== 'r2',
    rank2 = cfg['dive-ret'] !== 'r1';
  const debug = t.diagnostics?.dive ? t.diagnose : undefined;
  const pressure = t.crowd || cfg['dive-a'];
  const roots =
    t.end === undefined ? real.regions(real.goals) : [real.walk({ boxes: real.goals, player: t.end }).anchor];
  const live = liveRoots(w, roots, dist, cfg['pf-zone-dead']);
  s.extra.zones_dead = roots.length - live.length;
  let best = Infinity,
    first = -1,
    turn = 0,
    returns = 0,
    dives = 0;
  const sum = (boxes: number[], mask: Uint8Array) => boxes.reduce((n, b) => n + mask[b]!, 0);
  function add(id: number, state: State, occ: Uint8Array, e: number, on: number, d: number, h: number) {
    const { isolated, prefix } = evaluate(state, occ);
    if (d >= infinity || !Number.isFinite(d)) d = -1;
    if (e) {
      const a = pressure ? crowd(state.boxes, table.depth(id) ? occ : new Uint8Array(w.size)) : 0;
      const key = [e, isolated, a, -d, -id];
      queue.push(id, key);
      t.onDive?.(state, key, id);
    } else {
      if (first < 0) {
        first = s.nodes;
        s.extra.dive_free_depth = table.depth(id);
        s.extra.dive_free_dist = d;
      }
      if (debug && returns < 400)
        debug(
          `free id=${id} u=${isolated} on=${on} revh=${Math.min(h, infinity)} pre=${prefix} dist=${d} depth=${table.depth(id)} exp=${s.nodes}`,
        );
      if (rank1) r1.add([isolated, -on], Math.min(h, infinity), id);
      if (rank2) r2.add([isolated, -prefix], -d, id);
      t.onDive?.(state, [isolated, -on, -prefix, d, h], id);
    }
  }
  for (const player of live) {
    const root = { boxes: w.start.boxes, player };
    const id = table.addRoot(root);
    contacts?.record(id, root);
    add(
      id,
      root,
      w.mask(root.boxes),
      sum(root.boxes, land),
      sum(root.boxes, w.goal),
      forward.family(root.boxes)?.total ?? -1,
      back.family(root.boxes)?.total ?? infinity,
    );
  }
  function take() {
    while (queue.size || r1.size || r2.size) {
      let id: number;
      if ((++turn % 4 === 0 && queue.size) || (!r1.size && !r2.size)) {
        dives++;
        id = queue.pop()!;
      } else {
        returns++;
        const axis = r2.size && (returns % 2 || !r1.size) ? r2 : r1;
        const entry = axis.take()!;
        id = entry.value;
        if (debug && returns < 400)
          debug(
            `ret ax=${Number(axis === r2)} key=[${entry.score[0]} 0 0 0] id=${id} depth=${table.depth(id)} cells=${axis.order.length}`,
          );
      }
      if (!table.get(id, expandedField)) {
        table.set(id, expandedField, 1);
        return id;
      }
    }
  }
  const bytes = () =>
    table.bytes +
    forward.transposeBytes +
    back.transposeBytes +
    (replay?.bytes ?? 0) +
    (queue.size + r1.size + r2.size) * 112 +
    (r1.order.length + r2.order.length) * 192 +
    w.size * (256 + w.goals.length * 12);
  const threshold = cfg['dive-share-mask'];
  const replay = cfg['dive-fast-apply'] ? undefined : new Routes(w);
  try {
    for (;;) {
      const stop = run.stop();
      if (stop) return run.end(stop);
      const id = take();
      if (id === undefined) return run.end('exhausted');
      const state = table.state(id),
        { boxes } = state,
        occ = w.mask(boxes);
      const e = sum(boxes, land),
        on = sum(boxes, w.goal);
      run.step(e, on, state);
      if (t.shared ? (s.work & threshold) === 0 : run.due(128)) {
        if (!cfg['no-meet']) run.offer(true, table.key(id), table.transfers(id), true);
        const stop = yield* run.checkpoint(bytes(), Math.max(1048576, w.goals.length * 65536), true);
        if (stop) return run.end(stop);
        const inbox = run.inbox(true);
        for (const key of inbox.keys()) {
          const [sites, anchor] = key.split('/');
          if (!sites || anchor === undefined) continue;
          const xs = sites.split(',').map(Number);
          if (xs.length !== boxes.length || xs.some((b) => !(dist[b]! >= 0))) continue;
          const found = table.find(xs, Number(anchor));
          if (found >= 0) {
            const hit = run.meet(true, key, () => table.transfers(found));
            if (hit) return hit;
          }
        }
      }
      if (!reach.feasible(boxes)) {
        run.count('infeasible');
        continue;
      }
      const area = w.walk(state),
        forwardCosts = forward.family(boxes);
      let backwardCosts: ReturnType<typeof back.family>;
      let solved = -1;
      for (const [i, from] of boxes.entries()) {
        for (const r of table.routes.enumerate(state, from, true, dist, area, occ)) {
          if (checks.inverse(r, cfg['dive-ineff'])) {
            run.count('freeze');
            continue;
          }
          run.count('generated');
          // Finish counting the batch, without storing children after the winning endpoint.
          if (solved >= 0) continue;
          const { to } = r,
            childBoxes = replaced(boxes, i, to);
          if (replay) {
            let verified = false;
            for (const trial of replay.enumerate(state, from, true, dist, area, occ)) {
              if (trial.to === to && trial.dir === r.dir && trial.anchor === r.anchor) {
                verified = true;
                break;
              }
            }
            if (!verified) continue;
          }
          const next = table.store(id, childBoxes, r);
          if (next < 0) {
            run.count('duplicates');
            continue;
          }
          const left = e - land[from]! + land[to]!,
            placed = on - w.goal[from]! + w.goal[to]!;
          const d = forwardCosts
            ? forwardCosts.replace(i, to)
            : (forward.family(childBoxes)?.total ?? infinity);
          let h = 0;
          if (rank1 && !left) {
            backwardCosts ??= back.family(boxes);
            h = backwardCosts ? backwardCosts.replace(i, to) : (back.family(childBoxes)?.total ?? infinity);
          }
          const child = { boxes: childBoxes, player: r.anchor };
          contacts?.record(next, child);
          add(next, child, r.occ, left, placed, d, h);
          if (left < best) {
            best = left;
            run.offer(true, table.key(next), table.transfers(next), true);
          }
          if (debug && placed === boxes.length)
            debug(
              `allstart id=${next} home=${r.walk.has(real.start.player)} player=${w.labels[r.anchor]} real=${w.labels[real.start.player]} exp=${s.nodes}`,
            );
          if (placed === boxes.length && r.walk.has(real.start.player)) {
            s.extra.dive_solved_depth = table.depth(next);
            solved = next;
            continue;
          }
          if (run.inbox(true).size) {
            const joined = run.meet(true, canonicalKey(childBoxes, r.anchor), () => table.transfers(next));
            if (joined) return joined;
          }
        }
      }
      if (solved >= 0) {
        // Dive has no advisory branching, even when it wins in a paired lane.
        run.pathVotes([]);
        return run.win(table.transfers(solved));
      }
    }
  } finally {
    contacts?.close();
    s.stored = table.count;
    s.bytes = bytes();
    Object.assign(s.extra, {
      dive_nodes: table.count,
      dive_best_e: best,
      dive_free_exp: first,
      dive_pops: dives,
      dive_returns: returns,
      dive_cells_r1: r1.order.length,
      dive_cells_r2: r2.order.length,
    });
    t.onRecorded?.(s, run.ending ?? 'stopped');
  }
}
export function* dive(w: World, cfg: Resolved, t: DiveTrial = {}): Session {
  if (!cfg['dive-pair'] || t.shared) return yield* diveLane(w, cfg, t);
  const run = new Run(w, cfg, 'dive', t),
    maxNodes = Math.max(1, Math.floor(run.limit / 2));
  // Both participants write to one trace recorder. The selected solution
  // and the final recorded search can come from different participants.
  let recorded: { stats: Metrics; end: string } | undefined;
  let alternate = 'stopped';
  const out = yield* interleave(
    run,
    [false, true].map((crowd) => ({
      start: (child) =>
        renewable(w, cfg, child, 'dive', true, (root, epoch) =>
          diveLane(root, cfg, {
            ...t,
            ...epoch,
            crowd,
            shared: true,
            onRecorded: (stats, end) => {
              recorded = { stats, end };
              if (crowd) alternate = end === 'solved' ? '' : end;
              t.onRecorded?.(stats, end);
            },
          }),
        ),
      maxNodes,
      label: crowd ? 'crowd' : 'base',
    })),
    { divide: 'fixed', preferPrimary: true, finishFirstTurn: true },
  );
  const details = (out.stats.details ??= {});
  details.dive_pair_a = alternate;
  if (recorded) {
    const { stats, end } = recorded;
    details.dive_trace = {
      end,
      nodes: stats.nodes,
      stored: stats.stored,
      h0: stats.h0,
      extra: { ...stats.extra },
    };
  }
  if (out.route && out.stats.extra.slot === 1) (out.stats.details ??= {}).dive_pair_solved = 'a';
  return out;
}
