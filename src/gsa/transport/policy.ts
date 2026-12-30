import { branchRegions } from './articulation.ts';
import type { State } from '../push-step.ts';
import { World, type Endpoint } from './world.ts';
import { assignment, forwardAssignment } from './distances.ts';
import { Geometry } from './geometry.ts';
import { Checks, reasons } from './checks.ts';
import { Routes, replaced } from './routes.ts';
import { selectBarrier } from './corrals.ts';
import { Rooms, Hotspots, regions } from './rooms.ts';
import { Run } from './run.ts';
import { zero, progress, priority, type Score } from './frontier.ts';
import {
  access,
  type SearchNode,
  type Analysis,
  type Choice,
  type Flavor,
  type Evaluation,
} from './features.ts';
import type { Policy } from './tree.ts';
import {
  mirror,
  spreadFrom,
  targetObstacles,
  targetPockets,
  hfHistory,
  pfHistory,
  PullScores,
  type PullStyle,
} from './rank.ts';

export interface PlacementGuide {
  required?: Uint8Array;
  children?: (
    occ: Uint8Array,
    nearOnly: boolean,
  ) => (from: number, to: number, used: Uint8Array) => { phase: number; packed: number };
  status: (occ: Uint8Array) => { phase: number; packed: number };
  placed: (site: number, phase: number) => boolean;
  inPlan?: (site: number, phase: number) => boolean;
  prepare?: (s: State, occ: Uint8Array, a: Analysis) => void;
}
export type Proposal = Pick<Choice, 'from' | 'to' | 'dir' | 'via' | 'anchor' | 'index'>;
export interface Audit {
  current?: number;
  bypass?: boolean;
  barrier?: string;
  reject: (rule: string, from?: number, to?: number) => void;
}
export interface Settings {
  audit?: Audit;
  pull?: boolean;
  connectivityFirst?: boolean;
  pf?: PullStyle;
  target?: Endpoint;
  hf?: boolean;
  regRel?: boolean;
  plan?: PlacementGuide;
  pins?: (s: State) => { single: Set<number>; all: Set<number> };
  types?: number;
  novelty?: number;
  root?: number;
  traceNode?: Policy['onNode'];
  traceCandidate?: (node: SearchNode, step: Proposal) => void;
  traceOpen?: Policy['onOpen'];
  perimeter?: (n: SearchNode, m: Proposal) => void;
}
const infeasible = 1 << 20;
export class TransportPolicy implements Policy {
  readonly run: Run;
  readonly w: World;
  readonly g: Geometry;
  readonly flavor: Flavor;
  readonly reachPrices?: ReturnType<typeof forwardAssignment>;
  readonly prices: ReturnType<typeof forwardAssignment>;
  readonly checks: Checks;
  readonly dist: Int32Array;
  readonly rooms: Rooms;
  readonly hot: Hotspots;
  readonly basin: ReturnType<Rooms['basin']>;
  readonly targets: number[];
  readonly target: Uint8Array;
  readonly ignore?: Uint8Array;
  readonly matching: ReturnType<typeof forwardAssignment>;
  readonly spread?: Int32Array;
  readonly pf?: PullScores;
  readonly routes: Routes;
  readonly options: Settings;
  readonly onOpen?: Policy['onOpen'];
  readonly onNode?: Policy['onNode'];
  constructor(run: Run, options: Settings) {
    const { cfg } = run,
      { pf, hf = false, pull = false, target } = options;
    const w = pull ? mirror(run.w, options.root) : run.w;
    this.options = options;
    this.run = run;
    this.w = w;
    this.onOpen = options.traceOpen;
    this.onNode = options.traceNode;
    this.flavor = {
      pull,
      pf: !!pf,
      hf,
      types: options.types ?? pf?.types ?? (pf ? cfg['pf-types'] : 0),
      novelty: pull ? 0 : (options.novelty ?? cfg.novelty),
    };
    this.g = new Geometry(w);
    this.prices = pull ? assignment(w, w.goals, false) : forwardAssignment(w, w.goals, cfg['exact-reach']);
    if (pf && cfg['pf-reach']) {
      this.reachPrices = assignment(w, w.goals, false, true, run.w.start.player);
      run.stats.extra.pf_reach = 1;
    }
    this.dist = this.prices.nearest;
    this.checks = new Checks(
      this.g,
      this.dist,
      cfg,
      run.lease.proofs,
      pull,
      'share',
      pull ? undefined : run.trial.local,
    );
    this.rooms = new Rooms(w);
    this.routes = new Routes(w);
    this.hot = new Hotspots(w, pull, false, false, this.prices.maps);
    if (!pull && (!hf || !cfg['hf-one-advisor']))
      this.basin = this.rooms.basin(cfg.nodes ? Infinity : Math.min(run.deadline, performance.now() + 100));
    if (pull) this.spread = spreadFrom(w);
    if (pf) this.pf = new PullScores(w, this.rooms, cfg, pf);
    this.targets = target?.state.boxes ?? w.goals;
    this.target = w.mask(this.targets);
    if (target && (options.regRel || cfg['hf-reg-rel'])) {
      this.ignore = targetPockets(w, target);
      run.count('regrel_targets');
    }
    this.matching =
      this.pf?.prices ?? (target ? forwardAssignment(w, this.targets, cfg['exact-reach']) : this.prices);
  }
  feasible(state: State) {
    return (this.reachPrices ?? this.prices).feasible(state.boxes);
  }
  scoreH(boxes: number[]) {
    return boxes.reduce((n, p) => n + this.dist[p]!, 0);
  }
  private packing(boxes: number[], occ: Uint8Array) {
    if (this.spread)
      return { phase: -1, packed: Math.trunc(boxes.reduce((sum, p) => sum + this.spread![p]!, 0) / 4) };
    if (this.options.plan && !this.options.target) return this.options.plan.status(occ);
    return { phase: -1, packed: boxes.reduce((sum, p) => sum + this.target[p]!, 0) };
  }
  private misplaced(site: number, phase: number) {
    const plan = this.options.plan;
    return Number(
      !this.basin!.inside[site] &&
        !this.w.goal[site] &&
        !(plan?.inPlan?.(site, phase) ?? plan?.placed(site, phase)),
    );
  }
  private oop(boxes: number[], phase: number) {
    if (!this.basin || this.run.cfg['fx-nooop']) return 0;
    return boxes.reduce((sum, p) => sum + this.misplaced(p, phase), 0);
  }
  private frozen(boxes: number[], occ: Uint8Array) {
    return boxes.some(
      (p) => !this.target[p] && this.g.squares[p]!.some((group) => group.every((q) => q < 0 || occ[q])),
    );
  }
  private matchCost(boxes: number[]) {
    return this.matching.family(boxes)?.total ?? infeasible;
  }
  evaluate(state: State, via?: Choice): Evaluation {
    const {
        w,
        run: { cfg },
        flavor: f,
      } = this,
      { boxes } = state;
    const occ = w.mask(boxes);
    const reg = via?.conn ?? regions(w, occ, this.ignore);
    const { packed, phase } = this.packing(boxes, occ);
    const room = cfg['fx-cell3'] ? 0 : this.rooms.score(occ);
    if (f.hf) {
      const hot = targetObstacles(w, boxes, occ, this.targets, this.target);
      const d = this.matchCost(boxes);
      const invalid = d >= infeasible || (cfg['hf-frozen-match'] && this.frozen(boxes, occ));
      const oop = reg + (cfg['hf-match-first'] && invalid ? 1000 : 0);
      const actual = { ...zero(), packed, conn: hot, oop };
      if (cfg['hf-fest-sched']) {
        return { actual, own: hfHistory({ ...actual, conn: reg, room: hot, hot: via?.hot ?? d }) };
      }
      return this.evaluation(actual);
    }
    const actual = { ...zero(), packed, conn: reg, room, oop: this.oop(boxes, phase) };
    if (this.pf)
      return {
        actual,
        own: pfHistory(via ?? this.pf.score(boxes, occ, reg, room, this.matching.family(boxes)?.total ?? -1)),
      };
    return this.evaluation(actual);
  }
  private evaluation(actual: Score): Evaluation {
    const { cfg } = this.run;
    const rank = priority(actual, cfg['fx-festorder']).slice(0, 4);
    const bestRank =
      this.flavor.hf && cfg['hf-best-fest'] ? [actual.oop, -actual.packed, actual.conn] : progress(actual);
    return { actual, own: { rank, cell: [actual.oop, actual.packed, actual.conn, actual.room] }, bestRank };
  }
  lazy(node: SearchNode) {
    const { actual, own } = node;
    if (this.flavor.hf && this.run.cfg['hf-fest-sched']) {
      const [invalid, reg, , room, d] = own.rank;
      return {
        ...actual,
        oop: reg! + (invalid && this.run.cfg['hf-match-first'] ? 1000 : 0),
        conn: reg!,
        room: room!,
        hot: d!,
      };
    }
    return {
      ...actual,
      conn: node.via?.conn ?? regions(this.w, this.w.mask(node.state.boxes), this.ignore),
      room: actual.conn,
    };
  }
  analyze(node: SearchNode): Analysis {
    const { run, w, dist, flavor: f, checks, options } = this,
      { cfg } = run;
    const { state } = node,
      { boxes } = state;
    if (options.audit) options.audit.current = node.id;
    if (!this.feasible(state)) {
      run.count('assignment');
      options.audit?.reject('assignment');
      return { parent: zero(), phase: -1, moves: [] };
    }
    const occ = w.mask(boxes),
      area = w.walk(state);
    const audit = options.audit;
    const barrier =
      f.pull || audit?.bypass
        ? undefined
        : selectBarrier(this.g, occ, area, dist, cfg, f.hf, (kind) => {
            if (kind === 'corral-frontier') run.count('frontier_corrals');
            if (audit) audit.barrier = kind;
          });
    if (barrier) run.count('corrals');
    // The multi-advisor variant still votes on opening blocked routes
    // and approaching the original goal basin when scoring a temporary target.
    const counts = (f.hf && cfg['hf-one-advisor']) || f.pf ? [] : this.hot.counts(boxes);
    const { packed, phase } = this.packing(boxes, occ);
    const incremental = cfg['lazy-child'];
    const fragments = incremental ? this.rooms.changing(occ) : undefined;
    const childRegions = branchRegions(w);
    const relevant = this.ignore && branchRegions(w, this.ignore);
    const packing = !this.spread && !options.target ? options.plan?.children?.(occ, incremental) : undefined;
    const outside = new Map<number, number>();
    const misplaced = (child: number[], from: number, to: number, next: number) => {
      if (!this.basin || cfg['fx-nooop']) return 0;
      if (!incremental) return this.oop(child, next);
      let base = outside.get(next);
      if (base === undefined) {
        base = this.oop(boxes, next);
        outside.set(next, base);
      }
      return base - this.misplaced(from, next) + this.misplaced(to, next);
    };
    const reg = node.via?.conn ?? regions(w, occ, this.ignore),
      room = fragments?.parent ?? this.rooms.score(occ);
    const match = f.hf || f.pf ? this.matching.family(boxes) : undefined;
    const previousFrozen = f.hf && cfg['hf-frozen-match'] && this.frozen(boxes, occ);
    let parent: Score = {
      packed,
      oop: this.oop(boxes, phase),
      conn: reg,
      room,
      hot: counts.filter((x) => x > 0).length,
      mobility: 0,
    };
    if (options.connectivityFirst) parent.oop = reg;
    if (f.hf) {
      parent.room = targetObstacles(w, boxes, occ, this.targets, this.target);
      parent.hot = previousFrozen ? infeasible : (match?.total ?? infeasible);
      parent.oop = reg + Number(cfg['hf-match-first'] && parent.hot >= infeasible) * 1000;
    }
    if (this.pf) {
      parent = this.pf.score(boxes, occ, reg, room, match?.total ?? -1);
      if (!cfg['pf-adv-fix']) parent.conn = 0;
    }
    const a: Analysis = { parent, phase, moves: [], distance: (x, y) => this.rooms.distance(x, y) };
    const high = Math.max(0, ...counts);
    if (high > 0) a.hottest = boxes[counts.indexOf(high)];
    if (this.basin) {
      const basin = this.basin;
      a.inside = (p) => !!basin.inside[p];
      for (const b of boxes) {
        if (basin.inside[b] || (options.plan ? options.plan.placed(b, phase) : w.goal[b])) continue;
        if (a.outside === undefined || basin.distance[b]! < basin.distance[a.outside]!) a.outside = b;
      }
    }
    const pins = options.pins?.(state);
    const record = cfg['access-novelty'] && f.novelty > 0;
    const unpacked = !f.hf && !f.pf && packed < (node.history.cell[1] ?? 0);
    for (const [index, from] of boxes.entries()) {
      if (barrier && !barrier.includes(from)) {
        audit?.reject(audit.barrier!, from);
        continue;
      }
      if (!cfg['transactional-open'] && run.stop(true)) {
        a.interrupted = true;
        break;
      }
      for (const route of this.routes.enumerate(state, from, f.pull, dist, area, occ)) {
        const { to, dir, walk, occ: used, anchor, side, player, via } = route;
        options.traceCandidate?.(node, { index, from, to, dir, via, anchor });
        if (!cfg['clean-perimeter'] && options.perimeter)
          options.perimeter(node, { index, from, to, dir, via, anchor });
        if (to === from && f.hf && cfg['hf-no-return']) {
          audit?.reject('no-return', from, to);
          continue;
        }
        const child = replaced(boxes, index, to);
        const reason = f.pull
          ? checks.inverse(route, f.pf && cfg['pf-ineff'])
          : checks.forward(child, route, f.hf, this.target, options.plan?.required);
        if (reason) {
          run.count(reasons[reason]!);
          audit?.reject(reasons[reason]!, from, to);
          continue;
        }
        run.count('generated');
        const all = childRegions(used, from, to, walk);
        const conn = relevant && all > 1 ? relevant(used, from, to) : all;
        if (conn !== all) this.run.count('regrel_adjusted');
        const room = fragments?.child(used, from, to) ?? this.rooms.score(used);
        const { phase: advance, packed: nextPacked } =
          packing?.(from, to, used) ??
          (incremental && !this.spread && (!options.plan || options.target)
            ? { phase: -1, packed: packed - this.target[from]! + this.target[to]! }
            : this.packing(child, used));
        const { explorer, mobility, facts } = access(
          w,
          state,
          index,
          to,
          dist,
          area,
          walk,
          used,
          f.pull,
          record,
          unpacked,
          !!pins?.all.size,
        );
        const displaces = !!pins?.all.has(from) && !pins.all.has(to);
        let score: Score = {
          packed: nextPacked,
          conn,
          room,
          hot: f.hf || f.pf ? 0 : this.hot.after(boxes, counts, index, to),
          mobility,
          oop: misplaced(child, from, to, advance),
        };
        if (options.connectivityFirst) score.oop = conn;
        if (f.hf || this.pf) {
          let d = match && cfg['hf-incremental-match'] ? match.replace(index, to) : this.matchCost(child);
          if (!Number.isFinite(d) || d >= infeasible) d = infeasible;
          if (f.hf) {
            if (previousFrozen || (cfg['hf-frozen-match'] && this.frozen([to], used))) d = infeasible;
            score.hot = d;
            score.room = targetObstacles(w, child, used, this.targets, this.target);
            score.oop = conn + Number(cfg['hf-match-first'] && d >= infeasible) * 1000;
          }
          if (this.pf)
            score = this.pf.score(
              child,
              used,
              conn,
              room,
              d >= infeasible ? -1 : d,
              node.parent < 0 && cfg['root-bare-score'],
            );
        }
        if (pins?.single.has(from) && !pins.single.has(to) && conn <= parent.conn) {
          score.packed = Math.max(parent.packed, score.packed);
          if (!options.connectivityFirst) score.oop = Math.min(parent.oop, score.oop);
        }
        const move: Choice = {
          ...score,
          index,
          from,
          to,
          dir,
          via,
          anchor,
          side,
          player,
          phase: advance,
          explorer,
          facts,
          displaces,
          weight: 1,
          tier: 0,
          advisors: 0,
        };
        a.moves.push(move);
        if (cfg['clean-perimeter'] && !node.offset) options.perimeter?.(node, move);
      }
    }
    if (cfg['packing-obligations']) options.plan?.prepare?.(state, occ, a);
    return a;
  }
  reject(state: State, move: Choice) {
    if (this.flavor.pull) return false;
    const code = this.checks.deferred(state, move);
    if (code) this.run.count(code);
    return !!code;
  }
  duplicate(state: State) {
    const side = this.checks.side;
    return !!side && state.boxes.some((x) => !this.w.goal[x] && side.dead(x, state.player));
  }
}
