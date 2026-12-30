import { anchored, type KnownPath } from './known-path.ts';
import type { Choice, Flavor, SearchNode } from './features.ts';
import type { Audit, TransportPolicy } from './policy.ts';
import type { SearchTree } from './tree.ts';
import type { World } from './world.ts';

const advice = ['pack', 'conn', 'room', 'hot', 'explorer', 'opener', 'oop', 'displace'];
const terms = ['oop', 'packed', 'conn', 'room', 'hot', 'mobility'] as const;
const boundary = ['regions', 'packed', 'conn', 'hotrel', 'matchdist', 'mobility'];
const inverse: Record<string, string> = { oop: 'regions', room: 'rooms', mobility: 'bicon/dist' };
const reasons: Record<string, string> = { square: '2x2', side: 'side-dead', diagonal: 'diag' };

export interface RankedStep {
  k: number;
  from: number;
  to: number;
  pushes: number;
  gen: boolean;
  rules?: string[];
  bypass?: boolean;
  rank: number;
  nmoves: number;
  nzero: number;
  window: number;
  wd: number;
  wrank: number;
  adv?: string;
  decider?: string;
  keydec?: string;
  apply?: string;
  node_w: number;
}

export function describeMove(row: RankedStep, moves: Choice[], rank: number, f: Flavor, window: number) {
  const m = moves[rank]!,
    best = moves[0]!;
  row.gen = true;
  row.rank = rank;
  row.nmoves = moves.length;
  row.nzero = moves.filter((x) => !x.weight).length;
  row.window = Math.floor(rank / Math.max(1, window));
  row.wd = m.weight;
  row.wrank = moves.slice(0, rank).filter((x) => x.weight === m.weight).length;
  if (m.advisors) row.adv = advice.filter((_, i) => m.advisors & (1 << i)).join('+');
  if (rank) {
    const field = terms.findIndex((k) => m[k] !== best[k]);
    const decision = (f.hf ? boundary : terms)[field] ?? 'tiebreak';
    row.keydec = f.pf ? (inverse[decision] ?? decision) : decision;
    row.decider = m.weight !== best.weight ? 'weight' : decision;
  }
}
export function chosenIndex(choices: Choice[], from: number, to: number, anchor: number) {
  const eligible = (c: Choice) => c.from === from && c.to === to;
  const position = choices.findIndex((c) => eligible(c) && c.anchor === anchor);
  return position < 0 ? choices.findIndex(eligible) : position;
}

/** A diagnostic copy of the frontier follows the provided route even
 * when the ordinary scheduler would choose a different ticket. If a
 * zone mask blocks that route we can inspect the remaining rules with
 * the mask suspended. No bypass is installed on the solving frontier. */
export class ReplayChoices implements Audit {
  readonly path: KnownPath;
  readonly w: World;
  readonly rows: RankedStep[] = [];
  readonly open = new Map<number, Choice[]>();
  readonly blocked = new Map<number, Map<string, string[]>>();
  bypass = false;
  barrier?: string;
  current = 0;
  root = 0;
  constructor(w: World, path: KnownPath) {
    this.w = w;
    this.path = path;
  }
  reject(rule: string, from = -1, to = -1) {
    const why = this.blocked.get(this.current) ?? new Map<string, string[]>();
    this.blocked.set(this.current, why);
    const key = from + '/' + to;
    const labels = why.get(key) ?? [];
    const code = reasons[rule] ?? rule;
    if (!labels.includes(code)) labels.push(code);
    why.set(key, labels);
  }
  note = (node: SearchNode, moves: Choice[]) => {
    if (!this.open.has(node.id)) this.open.set(node.id, moves);
  };
  private reason(p: TransportPolicy, node: SearchNode, from: number, to: number) {
    const why = this.blocked.get(node.id);
    return (
      why?.get('-1/-1') ??
      why?.get(from + '/-1') ??
      why?.get(from + '/' + to) ?? [
        !this.w.live[to]
          ? 'target-wall'
          : p.dist[to]! < 0
            ? 'dead-square'
            : node.state.boxes.includes(to)
              ? 'target-occupied'
              : 'box-unreachable',
      ]
    );
  }
  follow(tree: SearchTree, policy: TransportPolicy) {
    const { w, path, rows } = this;
    const start = anchored(w, path.states[0]!);
    let current = tree.nodes.find((n) => n.parent === -1 && n.state.player === start.player);
    this.root = current?.id ?? 0;
    for (const [i, op] of path.moves.entries()) {
      const { from, to } = op;
      const st: RankedStep = {
        k: i + 1,
        from: w.labels[from]!,
        to: w.labels[to]!,
        pushes: current ? op.steps.length : 0,
        gen: false,
        rank: 0,
        nmoves: 0,
        nzero: 0,
        window: 0,
        wd: 0,
        wrank: 0,
        node_w: current?.weight ?? 0,
      };
      rows.push(st);
      if (!current) {
        st.rules = ['root-missing'];
        break;
      }
      const node: SearchNode = current;
      this.current = node.id;
      if (!this.open.has(node.id)) tree.open(node);
      const anchor = anchored(w, path.states[i + 1]!).player;
      let moves = this.open.get(node.id) ?? [],
        rank = chosenIndex(moves, from, to, anchor);
      if (rank < 0) {
        st.rules = this.reason(policy, node, from, to);
        if (!this.bypass && st.rules[0]?.startsWith('corral')) {
          this.bypass = true;
          this.open.delete(node.id);
          this.blocked.delete(node.id);
          node.offset = 0;
          tree.open(node);
          moves = this.open.get(node.id) ?? [];
          rank = chosenIndex(moves, from, to, anchor);
          if (rank < 0) st.rules = this.reason(policy, node, from, to);
        }
      }
      if (this.bypass) st.bypass = true;
      if (rank < 0) break;
      describeMove(st, moves, rank, policy.flavor, tree.run.cfg['move-window']);
      const choice = moves[rank]!;
      const e = tree.run.stats.extra,
        cluster = e.cluster,
        zone = e.zone;
      const added = tree.apply(node, choice);
      st.apply = added
        ? 'new'
        : tree.lastAdded
          ? 'dup'
          : e.cluster !== cluster
            ? 'apply-cluster-dead'
            : e.zone !== zone
              ? 'apply-corral-dead'
              : 'apply-no-box-path';
      current = added ?? tree.lastAdded;
      if (!current) break;
    }
  }
}
