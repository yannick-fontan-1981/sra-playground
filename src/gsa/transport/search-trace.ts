import type { State } from '../push-step.ts';
import type { Engine, Resolved } from './options.ts';
import type { SearchTree } from './tree.ts';
import type { World } from './world.ts';
import type { Choice, SearchNode } from './features.ts';
import type { TransportPolicy } from './policy.ts';
import type { Outcome, Metrics } from './run.ts';
import type { Records } from './records.ts';
import { knownPath, positionIndex } from './known-path.ts';
import { drawBoard } from './hub-io.ts';
import { bounded, type Score } from './frontier.ts';

export interface TraceInput {
  path?: number[];
  moves?: [number, number][];
  watch?: string[];
  oracle?: number[];
  witness?: boolean;
  plannerSteps?: boolean;
  plannerDebug?: boolean;
}
export interface ProbeStats {
  lane: string;
  Min: number;
  Max: number;
  Hits: number;
  first_hit_s: number;
  stored_probed: number;
}
function tuple(...fields: number[]) {
  return '{' + fields.join(' ') + '}';
}
function actual(s?: Score) {
  return s ? tuple(s.packed, s.conn, s.room, s.oop) : tuple(-1, -1, -1, -1);
}
function bucket(tree: SearchTree, n: SearchNode) {
  const [a = 0, b = 0, c = 0, d = 0] = n.history.cell;
  return tree.policy.flavor.pf
    ? tuple(0, b, 0, a)
    : tree.policy.flavor.hf && tree.run.cfg['hf-fest-sched']
      ? tuple(a, 0, 0, b)
      : tuple(b, c, d, a);
}
function score(cfg: Resolved, m: Choice) {
  const v = bounded(m, cfg);
  return tuple(v.oop, v.packed, v.conn, v.hot, v.room, v.mobility);
}
function summary(weights: number[]) {
  weights.sort((a, b) => a - b);
  return [0, 50, 90, 100].map((p) => weights[Math.floor(((weights.length - 1) * p) / 100)] ?? 0);
}
function suffix(seen: Set<number>, end: number) {
  let i = end;
  while (i >= 0 && seen.has(i)) i--;
  return end - i;
}
const prefix = (k: Engine, pull: boolean) => {
  const id =
    k === 'hub-gen'
      ? 4
      : k === 'hub-pull'
        ? 5
        : pull || k === 'novelty'
          ? 3
          : k === 'toward' || k === 'hf'
            ? 2
            : k === 'dive'
              ? 6
              : 1;
  return (pull ? 'B' : 'F') + id;
};
type Emit = (type: string, value: unknown) => void;

/** Observer scoped to a single worker and root. Only the diagnostic
 * replay endpoint requests moves. References used for statistics are
 * never forwarded to the frontier or another worker. */
export class SearchTrace {
  readonly w: World;
  readonly cfg: Resolved;
  readonly engine: Engine;
  readonly input: TraceInput;
  readonly emit: Emit;
  private readonly watched: Set<string>;
  private readonly oracle?: Map<string, number>;
  private probes = new Map<string, ProbeStats>();
  private readonly started = performance.now();
  private expanded: number[] = [];
  private first = new Map<number, number>();
  private bins = new Map<string, number>();
  private tree?: SearchTree;
  private policy?: TransportPolicy;
  private seq = 0;
  private lines: string[] = [];
  private replayed = false;
  constructor(w: World, cfg: Resolved, engine: Engine, input: TraceInput, emit: Emit) {
    this.w = w;
    this.cfg = cfg;
    this.engine = engine;
    this.input = input;
    this.emit = emit;
    this.watched = new Set(input.watch);
    if (input.oracle)
      this.oracle = new Map(knownPath(w, input.oracle, true).states.map((s, i) => [w.key(s), i]));
  }
  stored(lane: string, state: State) {
    if (!this.oracle) return;
    const d = this.probes.get(lane) ?? {
      lane,
      Min: 1 << 30,
      Max: -1,
      Hits: 0,
      first_hit_s: 0,
      stored_probed: 0,
    };
    this.probes.set(lane, d);
    d.stored_probed++;
    const i = this.oracle.get(this.w.key(state));
    if (i === undefined) return;
    if (!d.Hits++) d.first_hit_s = (performance.now() - this.started) / 1000;
    d.Min = Math.min(i, d.Min);
    d.Max = Math.max(i, d.Max);
  }
  watch(tree: SearchTree, policy: TransportPolicy) {
    if (tree.run.w !== this.w) return;
    if (this.oracle) {
      const prior = policy.onNode;
      const lane = prefix(this.engine, policy.flavor.pull);
      tree.policy.onNode = (node) => {
        prior?.(node);
        this.stored(lane, node.state);
      };
    }
    if (!(tree.run.trial as { alternative?: boolean }).alternative) {
      this.tree = tree;
      this.policy = policy;
    }
  }
  private boxes(n: SearchNode) {
    return n.state.boxes
      .map((p) => this.w.labels[p]!)
      .sort((a, b) => a - b)
      .join(' ');
  }
  private write(s: string) {
    this.lines.push(s);
    if (this.lines.length >= 512) this.flush();
  }
  private flush() {
    if (this.lines.length) this.emit('fx-trace', this.lines.splice(0).join('\n') + '\n');
  }
  applied(
    tree: SearchTree,
    selected: { node: SearchNode; move: Choice; weight: number },
    child?: SearchNode,
  ) {
    const { cfg, w } = this;
    if (tree.run.w !== w || (!cfg['fx-trace'] && !this.input.path)) return;
    const { node: n, move: m, weight } = selected;
    if (!this.first.has(n.id)) this.first.set(n.id, this.seq + 1);
    this.seq++;
    const cell = actual(n.actual);
    if (this.input.path) {
      this.expanded.push(n.id);
      this.bins.set(cell, (this.bins.get(cell) ?? 0) + 1);
    }
    if (cfg['fx-trace'])
      this.write(
        `X ${this.seq} ${tree.frontier.lastTurn} ${n.id} ${n.parent} ${n.weight} ${weight} ${m.weight} ${w.labels[m.from]} ${w.labels[m.to]} ${child?.id ?? -1} | ${this.boxes(n)} | ${w.labels[n.state.player]} | ${bucket(tree, n)} | ${cell} | ${actual(child?.actual)} | ${score(cfg, m)}`,
      );
  }
  replay(tree: SearchTree, _policy: TransportPolicy) {
    if (!this.input.moves || this.replayed || tree.run.w !== this.w) return false;
    this.replayed = true;
    const lines: string[] = [];
    let node = tree.nodes[0]!;
    const { cfg, w } = this;
    for (const [k, [from, to]] of this.input.moves.entries()) {
      const prefix = 'R ' + (k + 1) + ' ' + from + ' ' + to + ' ';
      let window = 0,
        rank = -1,
        free = 0;
      if (!node.open) tree.open(node);
      for (; window < 40; window++) {
        const list = node.open ?? [];
        free = list.filter((m) => !m.weight).length;
        rank = list.findIndex((m) => w.labels[m.from] === from && w.labels[m.to] === to);
        if (rank >= 0 || !node.left || !list.length) break;
        node.offset += list.length;
        tree.open(node);
      }
      if (rank < 0) {
        lines.push(prefix + `NOTGEN node=${node.id} cell=${actual(node.actual)} windows=${window}`);
        break;
      }
      const m = node.open![rank]!;
      const next = tree.apply(node, m);
      const end = next ?? tree.lastAdded;
      if (!end) {
        lines.push(prefix + 'DEADATAPPLY node=' + node.id);
        break;
      }
      lines.push(
        prefix +
          `wd=${m.weight} win=${window} rank=${rank} zeros=${free} score=${score(cfg, m)} nodecell=${actual(node.actual)} childcell=${actual(end.actual)} ${next ? 'new' : 'dup'}`,
      );
      node = end;
    }
    this.emit('fx-replay', lines);
    return true;
  }
  private diagram(w: World, state: State) {
    return w.stride ? drawBoard(w, state, true).trimEnd() : w.key(state);
  }
  inverse(db: Records, best: number, bestH: number, s: Metrics) {
    const { w, input } = this;
    if (!input.path) return;
    const path = knownPath(w, input.path);
    const locate = positionIndex(path.states),
      hits = new Set<number>();
    for (let i = 0; i < db.count; i++) {
      const k = locate(db.state(i));
      if (k >= 0) hits.add(k);
    }
    const list = [...hits].sort((a, b) => a - b);
    const lines = [
      `lane reverse0 expanded=${s.nodes} stored=${db.count} macros_in_solution=${path.moves.length}`,
      `distinct=${hits.size} min=${list[0] ?? -1} suffix=${suffix(hits, path.moves.length)} positions=${list.join(' ')}`,
    ];
    if (best >= 0) {
      const state = db.state(best);
      lines.push(
        `BEST node=${best} h=${bestH} boxes_off_start=${this.off(state)} boxes_on_goals=${this.on(state)}`,
        this.diagram(w, { ...state, player: -1 }),
      );
    }
    this.emit('fx-out', { lane: 'reverse0', body: lines.join('\n') + '\n' });
  }
  private on(s: State) {
    return s.boxes.filter((b) => this.w.goal[b]).length;
  }
  private off(s: State) {
    return s.boxes.filter((b) => !this.w.start.boxes.includes(b)).length;
  }
  private report(out: Outcome, tree: SearchTree, policy: TransportPolicy) {
    const { engine, w } = this;
    const s = out.stats,
      e = s.extra;
    const path = knownPath(w, this.input.path!);
    const locate = positionIndex(path.states),
      matches = new Map<number, { node: SearchNode; total: number }>();
    const expanded = (n: SearchNode) => this.first.has(n.id);
    let closest: SearchNode | undefined;
    for (const n of tree.nodes) {
      if (n.dead) continue;
      if (policy.flavor.pull && (!closest || this.off(n.state) < this.off(closest.state))) closest = n;
      const k = locate(n.state);
      if (k < 0) continue;
      const r = matches.get(k) ?? { node: n, total: 0 };
      r.total++;
      if ((expanded(n) && !expanded(r.node)) || n.weight < r.node.weight) r.node = n;
      matches.set(k, r);
    }
    const indices = [...matches.keys()].sort((a, b) => a - b);
    const first = indices.find((i) => !expanded(matches.get(i)!.node));
    const last = indices.filter((i) => expanded(matches.get(i)!.node)).at(-1);
    const lines = [
      `lane ${engine} solved=${!!out.route} reason=${out.route ? '' : out.end} expanded=${tree.run.stats.nodes} stored=${tree.nodes.length} macros_in_solution=${path.moves.length}`,
      `trace end=${out.end} nodes=${s.nodes} best_h=${s.best_h} best_packed=${s.best_packed} h0=${s.h0} last_improve_ms=${s.improvements.at(-1)?.[0] ?? 0} extra=${JSON.stringify(e)}`,
    ];
    if (e.plan_phases)
      lines.push(
        `plan phases=${e.plan_phases} complete=${!!e.plan_complete} parkings=${e.plan_parkings} remaining=${e.plan_remaining}`,
      );
    const basin = policy.basin;
    if (basin) lines.push(`basin sink_room=${basin.sink} goal=${w.labels[basin.goal]}`);
    lines.push(
      `matched=${indices.length} first=${indices[0] ?? -1} last=${indices.at(-1) ?? -1} last_expanded=${last ?? -1} first_unexpanded=${first ?? -1} suffix=${suffix(new Set(indices), path.moves.length)}`,
    );
    if (first !== undefined) {
      const n = matches.get(first)!.node;
      lines.push(
        `unexpanded k=${first} node=${n.id} w=${n.weight} g=${n.depth} cell=${actual(n.actual)} bucket=${bucket(tree, n)} best=${actual(tree.best?.actual)}`,
      );
    }
    const weights = this.expanded.map((i) => tree.nodes[i]?.weight ?? 0);
    lines.push(
      'weights p0 p50 p90 max',
      'expanded ' + summary(weights.slice()).join(' '),
      'recent ' + summary(weights.slice(-5000)).join(' '),
      'stored ' + summary(tree.nodes.map((n) => n.weight)).join(' '),
      'cells ' + this.bins.size,
    );
    for (const [cell, n] of [...this.bins].sort((a, b) => b[1] - a[1]).slice(0, 12))
      lines.push(cell + ' x' + n);
    lines.push('k\tstored\tnodes\tnode\texpanded\tw\tg\tcell\tgoals');
    for (const k of indices) {
      const { node: n, total } = matches.get(k)!;
      lines.push(
        [k, 1, total, n.id, expanded(n), n.weight, n.depth, actual(n.actual), this.on(n.state)].join('\t'),
      );
    }
    if (tree.best) {
      const n = tree.best;
      lines.push(
        `BEST node=${n.id} cell=${actual(n.actual)} h=${policy.scoreH(n.state.boxes)} boxes_on_goals=${this.on(n.state)}/${w.goals.length} off_start=${this.off(n.state)} w=${n.weight} g=${n.depth} expanded=${expanded(n)}`,
        this.diagram(policy.w, n.state),
      );
    }
    if (closest)
      lines.push(
        `PULL node=${closest.id} off_start=${this.off(closest.state)} cell=${actual(closest.actual)}`,
        this.diagram(policy.w, closest.state),
      );
    if (engine === 'macro') {
      const { groups, labels, adjacent } = policy.rooms;
      lines.push('ROOMS');
      for (const [id, group] of groups.entries())
        lines.push(
          `room ${id} cells=${group.length} goals=${group.filter((p) => w.goal[p]).length} doors_to=[${[...adjacent[id]!].sort((a, b) => a - b).join(' ')}]`,
        );
      if (w.stride && w.problem.height) {
        const map = Array.from({ length: w.problem.height - 2 }, () =>
          Array<string>(w.stride! - 2).fill('#'),
        );
        for (const p of w.cells) {
          const label = w.labels[p]!,
            room = labels[p]!;
          map[Math.floor(label / w.stride) - 1]![(label % w.stride) - 1] =
            room < 0 ? '+' : '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'[room % 62]!;
        }
        lines.push(...map.map((row) => row.join('')));
      }
    }
    this.emit('fx-out', { lane: engine, body: lines.join('\n') + '\n' });
  }
  finish(out: Outcome) {
    const { tree, policy, cfg, w } = this;
    if (this.oracle) this.emit('oracle', [...this.probes.values()]);
    if (tree && policy && !this.replayed) {
      if (cfg['fx-trace'])
        for (const n of tree.nodes) {
          const boxes = this.boxes(n);
          this.write(
            `N ${n.id} ${n.parent} ${n.weight} ${n.depth} ${n.dead} ${this.first.get(n.id) ?? 0} ${bucket(tree, n)} ${actual(n.actual)} | ${boxes} | ${w.labels[n.state.player]}`,
          );
          if (this.watched.has(boxes))
            for (const m of n.open ?? [])
              this.write(
                `M ${n.id} ${w.labels[m.from]} ${w.labels[m.to]} ${m.weight} ${!!m.skip} ${score(cfg, m)} off=${n.offset}`,
              );
        }
      if (this.input.path) this.report(out, tree, policy);
    }
    this.flush();
  }
}
