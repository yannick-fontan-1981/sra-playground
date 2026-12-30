import type { State } from '../push-step.ts';
import type { Search } from '../search-coordinator.ts';
import type { SearchTree } from './tree.ts';
import type { SearchNode } from './features.ts';
import type { Resolved } from './options.ts';
import type { Shift, World } from './world.ts';
import { macroLane } from './macro.ts';
import type { Trial } from './run.ts';
import { diagram, drawResidual, hasSuppliers, immobilized, residual, shortage } from './residual.ts';
import { encodeRoute } from './collection.ts';

export interface Refutation {
  packed: number;
  verdict: '' | 'frozen' | 'parse' | 'hall' | 'exh';
  frozen: number;
  def: number;
  nodes: number;
  reason: string;
  board: string;
  starved?: number[];
}

/** Diagnostics do not enter the shared proof table. In particular, exhausting
 * a heuristic subsolver is not evidence of impossibility for a different root. */
export function* refuteOne(
  w: World,
  cfg: Resolved,
  state = w.start,
  trial: Trial = {},
  exhaust = true,
): Search<Shift, Refutation> {
  const { fixed, misplaced } = immobilized(w, state, cfg);
  const row: Refutation = {
    packed: 0,
    verdict: '',
    frozen: fixed.length,
    def: 0,
    nodes: 0,
    reason: '',
    board: diagram(w, state),
  };
  if (misplaced) {
    row.verdict = 'frozen';
    return row;
  }
  const { sub } = residual(w, state, fixed);
  if (!sub) {
    row.verdict = 'parse';
    return row;
  }
  Object.assign(row, shortage(sub, sub.start));
  if (row.def) {
    row.verdict = 'hall';
    return row;
  }
  if (!exhaust || sub.solved(sub.start.boxes)) return row;
  const session = macroLane(
    sub,
    {
      ...cfg,
      nodes: Math.max(0, cfg['refute-cap']),
      'refute-best': 0,
      'macro-alt-plan': false,
      'best-dump': '',
      'plan-file': '',
    },
    {
      lease: trial.lease ? { bytes: trial.lease.bytes, mail: [] } : undefined,
      stopped: trial.stopped,
      deadline: Math.min(performance.now() + 60000, trial.deadline ?? Infinity),
    },
  );
  for (;;) {
    const next = session.next();
    if (!next.done) {
      yield { ...next.value, witnesses: [] };
      continue;
    }
    const { end, stats } = next.value;
    row.nodes = stats.nodes;
    row.reason = end === 'solved' ? '' : end === 'unreachable' ? 'box on dead square' : end;
    if (end === 'exhausted') row.verdict = 'exh';
    return row;
  }
}

export function* refuteBest(tree: SearchTree, trial: Trial = {}) {
  const { w, cfg } = tree.run,
    rows: Refutation[] = [];
  const best = tree.nodes.filter((n) => !n.dead).sort((a, b) => b.actual.packed - a.actual.packed);
  const max = best[0]?.actual.packed ?? -1;
  let count = 0,
    refuted = 0;
  for (const n of best.slice(0, Math.max(0, cfg['refute-best']))) {
    if (trial.stopped?.() || performance.now() >= (trial.deadline ?? Infinity)) break;
    const row = yield* refuteOne(w, cfg, n.state, trial);
    row.packed = n.actual.packed;
    if (row.packed === max) {
      count++;
      if (row.verdict) refuted++;
    }
    rows.push(row);
  }
  return { max_packed: max, at_max: count, refuted_at_max: refuted, rows: rows.length ? rows : null };
}
export interface Snapshot {
  state: State;
  actions: Shift[];
  fixed: number[];
  template: ReturnType<typeof residual>['task'];
  live: boolean;
  commands: number[];
  sub?: World;
}
export function snapshot(w: World, cfg: Resolved, actions: Shift[]): Snapshot | undefined {
  const commands: number[] = [];
  const state = w.follow(w.start, actions, commands);
  if (!state) return;
  const fixed = immobilized(w, state, cfg).fixed.filter((p) => w.goal[p]);
  const { task, sub } = residual(w, state, fixed);
  const live = hasSuppliers(w, task.boxes, task.goals, fixed);
  return { state, actions, commands, fixed, live, template: task, sub };
}

export type Writer = (path: string, content: string) => void;
export class BestDump {
  private previous?: SearchTree;
  private best?: SearchNode;
  private at = 0;
  private h = 0;
  private filled = 0;
  count = 0;
  private write: Writer;
  constructor(write: Writer) {
    this.write = write;
  }
  note(tree: SearchTree, n: SearchNode, h: number) {
    const { w, cfg, stats } = tree.run;
    if (!cfg['best-dump']) return;
    const on = n.state.boxes.reduce((v, p) => v + w.goal[p]!, 0);
    if (this.previous !== tree || !this.best || on > this.filled || (on === this.filled && h < this.h)) {
      this.previous = tree;
      this.at = this.count;
      this.best = n;
      this.h = h;
      this.filled = on;
    }
    if (![100000, 200000, 400000].includes(++this.count)) return;
    const best = snapshot(w, cfg, tree.path(this.best.id));
    if (!best) return;
    const prefix = cfg['best-dump'] + '/' + stats.engine + '-' + this.count;
    const path = w.stride ? encodeRoute(w.problem, best.commands) : best.commands.join(' ');
    const { template: t } = best;
    const grid = drawResidual(w, best.state, best.fixed);
    this.write(prefix + '.xsb', grid);
    this.write(prefix + '.path', (path ?? '') + '\n');
    this.write(
      prefix + '.info',
      `frozen ${best.fixed.length} left ${t.boxes.length} live ${best.live} prefix ${best.commands.length} best_at ${this.at} on ${this.filled} h ${this.h}\n`,
    );
  }
}
