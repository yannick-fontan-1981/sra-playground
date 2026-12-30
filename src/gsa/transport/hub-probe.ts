import type { State } from '../push-step.ts';
import { assignment, forwardAssignment } from './distances.ts';
import { fess, type FessTrial } from './fess.ts';
import { ancestry } from './strata.ts';
import { Hotspots, Rooms } from './rooms.ts';
import { outsideCycles, targetObstacles } from './rank.ts';
import { Run, type Session } from './run.ts';
import type { Resolved } from './options.ts';
import type { World, Endpoint } from './world.ts';
import type { SearchTree } from './tree.ts';
import type { SearchNode } from './features.ts';
import type { TargetBoard } from './hub-io.ts';

/** Iterative low links. Each articulation separates child subtrees
 * and a remainder. The largest part is kept when computing the cut. */
export function cuts(w: World, state: State) {
  const used = w.mask(state.boxes),
    disc = new Int32Array(w.size),
    low = new Int32Array(w.size);
  const parent = new Int32Array(w.size).fill(-1),
    size = new Int32Array(w.size),
    parts = new Int32Array(w.size),
    largest = new Int32Array(w.size),
    children = new Int32Array(w.size);
  const root = state.player;
  const stack = [{ site: root, d: 0 }];
  let now = 1;
  disc[root] = low[root] = size[root] = 1;
  while (stack.length) {
    const f = stack.at(-1)!,
      p = f.site,
      a = parent[p]!;
    if (f.d < w.degree) {
      const q = w.next(p, f.d++);
      if (q < 0 || used[q] || q === a) continue;
      if (disc[q]) low[p] = Math.min(low[p]!, disc[q]!);
      else {
        parent[q] = p;
        disc[q] = low[q] = ++now;
        size[q] = 1;
        stack.push({ site: q, d: 0 });
      }
      continue;
    }
    stack.pop();
    if (a < 0) continue;
    size[a] = size[a]! + size[p]!;
    low[a] = Math.min(low[a]!, low[p]!);
    if (low[p]! >= disc[a]!) {
      children[a] = children[a]! + 1;
      parts[a] = parts[a]! + size[p]!;
      largest[a] = Math.max(largest[a]!, size[p]!);
    }
  }
  let count = 0,
    cut = 0,
    ends = 0,
    passages = 0;
  for (const p of w.cells)
    if (disc[p]) {
      if (children[p]! > Number(p === root)) {
        count++;
        if (!w.goal[p]) cut += now - 1 - Math.max(now - 1 - parts[p]!, largest[p]!);
      }
      let degree = 0;
      for (let j = 0; j < w.degree; j++) {
        const q = w.next(p, j);
        if (q >= 0 && !used[q]) degree++;
      }
      if (degree === 1) ends++;
      if (degree === 2) passages++;
    }
  return {
    cut_score: cut,
    articulation_cells: count,
    dead_end_cells: ends,
    degree2_cells: passages,
    player_region_cells: now,
    free_cells_outside_player_region: w.cells.length - state.boxes.length - now,
  };
}
export function characterise(w: World, cfg: Resolved, entry: TargetBoard) {
  const {
    target: { state },
    header,
  } = entry;
  const boxes = state.boxes,
    occ = w.mask(boxes),
    n = boxes.length;
  const rooms = new Rooms(w),
    areas = w.regions(boxes);
  const home = assignment(w, w.goals, true, cfg['pf-exact-dist']);
  const origin = forwardAssignment(w, boxes, cfg['exact-reach']);
  const counts = new Hotspots(
    w,
    false,
    false,
    false,
    forwardAssignment(w, w.goals, cfg['exact-reach']).maps,
  ).counts(boxes);
  let hot = 0;
  for (const p of boxes) {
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
  const goalCount = boxes.filter((x) => w.goal[x]).length;
  const common = w.start.boxes.filter((x) => occ[x]).length;
  return {
    header,
    boxes: n,
    regions_total: areas.length,
    rooms_festRooms: rooms.score(occ, true, cfg['pf-rooms-occ']),
    rooms_connectivity: rooms.score(occ),
    pf_dist_from_goals: home.family(boxes)?.total ?? -1,
    pf_spread_sum: boxes.reduce((v, x) => v + home.maps.reduce((r, d) => r + Math.max(0, d[x]!), 0), 0),
    hot_pfHot_unpullable_boxes: hot,
    hot_hotspotsgo_blocker_boxes: counts.filter((c) => c > 0).length,
    hot_hotspotsgo_pairs: counts.reduce((r, x) => r + x, 0),
    hot_hotRel_toward: targetObstacles(w, boxes, occ, w.goals, w.goal),
    bicon_cells_off_cycle: outsideCycles(w, occ, w.goal),
    boxes_on_goals: goalCount,
    boxes_off_goals: n - goalCount,
    boxes_on_start_squares: common,
    free_regions: areas.length,
    ...cuts(w, state),
    match_dist_start_to_hub: origin.family(w.start.boxes)?.total ?? 1 << 20,
    start_boxes_on_hub_squares: common,
  };
}
export interface TargetTrial extends FessTrial {
  targets?: TargetBoard[];
  report?: (data: Record<string, unknown>, chain?: { id: number; state: State }[]) => void;
}

/** A target without a verified suffix is only a probe. Reaching even
 * the exact component does not entitle the agent to report a win. */
export function* tfwd(w: World, cfg: Resolved, t: TargetTrial = {}): Session {
  const run = new Run(w, cfg, 'tfwd', t);
  const entry =
    t.targets?.at(cfg['target-index']) ??
    (t.target ? { header: 'HUB', target: t.target, wallChanges: 0 } : undefined);
  if (!entry) return run.inapplicable('tfwd: bad -target-index');
  if (cfg['hub-char']) {
    t.report?.(characterise(w, cfg, entry));
    (run.stats.details ??= {}).endReason = 'char only';
    return run.end('observed');
  }
  const target: Endpoint = entry.target;
  const positions = w.mask(target.state.boxes);
  const on = (s: State) => s.boxes.filter((p) => positions[p]).length;
  const prices = forwardAssignment(w, target.state.boxes, cfg['exact-reach']);
  const cost = (s: State) => prices.family(s.boxes)?.total ?? 1 << 20;
  const times: Record<number, number> = {},
    trajectory: number[][] = [];
  const report = {
    header: entry.header,
    boxes: w.goals.length,
    corral: cfg['hub-nocorral'] ? 'none' : cfg['hf-fest-corral'] ? 'fest' : 'ours',
    node_limit: cfg.nodes,
    start_boxes_on_target: on(w.start),
    start_match_dist: cost(w.start),
    best_boxes_on_target: 0,
    best_at_exp: -1,
    reached_boxset_exp: -1,
    reached_exact_exp: -1,
    best_match_dist: 1 << 30,
    best_match_at_exp: -1,
    first_exp_match_le: times,
  };
  let best: SearchNode | undefined, tree: SearchTree | undefined;
  const out = yield* fess(w, cfg, {
    ...t,
    hf: true,
    engine: 'tfwd',
    target,
    onApplied(search, n) {
      const at = search.run.stats.nodes,
        s = n.state,
        k = on(s),
        d = cost(s);
      if (k > report.best_boxes_on_target) {
        report.best_boxes_on_target = k;
        report.best_at_exp = at;
        best = n;
        tree = search;
        trajectory.push([at, k]);
      }
      if (d < 1 << 20) {
        if (d < report.best_match_dist) {
          report.best_match_dist = d;
          report.best_match_at_exp = at;
        }
        for (const threshold of [2, 5, 10, 20]) if (d <= threshold) times[threshold] ??= at;
      }
      if (k === w.goals.length) {
        if (report.reached_boxset_exp < 0) report.reached_boxset_exp = at;
        if (s.player === target.state.player && report.reached_exact_exp < 0) {
          report.reached_exact_exp = at;
          return 'observed';
        }
      }
      return t.onApplied?.(search, n);
    },
  });
  const s = out.stats,
    e = s.extra;
  const chain =
    best && tree
      ? ancestry(tree, best)
          .reverse()
          .map(({ id, state }) => ({ id, state }))
      : [];
  t.report?.(
    {
      ...report,
      expanded: s.nodes,
      stored: s.stored,
      reason: out.end === 'observed' ? 'timeout' : out.end === 'solved' ? '' : out.end,
      seconds: s.ms / 1000,
      ...(trajectory.length ? { best_traj: trajectory } : {}),
      apply_corral_dead: e.zone ?? 0,
      gen_diag_dead: e.diagonal ?? 0,
      gen_generated: e.generated ?? 0,
      apply_duplicates: e.duplicates ?? 0,
    },
    chain,
  );
  return { end: out.end === 'canceled' || out.end === 'memory' ? out.end : 'observed', stats: s };
}
