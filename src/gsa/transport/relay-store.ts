import type { State } from '../push-step.ts';
import type { Resolved } from './options.ts';
import { encodeRoute } from './collection.ts';
import { reframe } from './rank.ts';
import { derivedGrid, immobilized, residual, hasSuppliers } from './residual.ts';
import type { Writer } from './refute.ts';
import { ordered, replay, World, type Shift } from './world.ts';
import { validated, type Route } from './run.ts';

/** Only plain data crosses worker boundaries. State and the direction of the
 * witness are checked at the receiving board before a route can be reused. */
export interface RelayPost {
  source: string;
  actions: Shift[];
  state: State;
  on: number;
  expanded: number;
  depth?: number;
  seed?: number[];
}
export interface Delivery {
  id: number;
  post: RelayPost;
  model: World;
  residual?: World;
  commands: number[];
  fixed: number[];
  at: number;
  attempts: number;
  dead: boolean;
}
export interface RelaySource {
  submit: (post: RelayPost) => boolean;
  full: () => boolean;
  backFull: () => boolean;
}
const same = (x: readonly number[], y: readonly number[]) =>
  x.length === y.length && x.every((p, i) => p === y[i]);
export function compatible(w: World, s: State, player: number) {
  return w.walk(s).has(player);
}

export class RelayBank implements RelaySource {
  readonly w: World;
  readonly cfg: Resolved;
  readonly boards: Delivery[] = [];
  readonly counters = { dups: 0, dead: 0, fixed: 0, bad: 0 };
  readonly picks = new Map<string, number[]>();
  private readonly seen = new Set<string>();
  readonly start: number;
  private readonly write?: Writer;
  private readonly backDump?: string;
  private back = 0;
  constructor(w: World, cfg: Resolved, write?: Writer, start = performance.now(), backDump?: string) {
    this.w = w;
    this.cfg = cfg;
    this.start = start;
    this.write = write;
    this.backDump = backDump;
  }
  full = () => this.boards.length >= 64;
  backFull = () => this.back >= 12 || this.full();
  seed(commands: number[]) {
    const s = replay(this.w.problem, commands);
    if (!s || s.solved) return false;
    return this.submit({
      state: { boxes: s.state.boxes.filter((x) => this.w.live[x]), player: s.state.player },
      actions: s.shifts,
      seed: commands,
      source: 'seed',
      expanded: 0,
      on: 0,
    });
  }
  private reject() {
    this.counters.bad++;
    return false;
  }
  submit = (message: RelayPost) => {
    const { w, cfg } = this;
    const { actions, state, depth, seed } = message;
    const backward = depth !== undefined;
    if (this.full() || (backward && this.backFull())) return false;
    if (
      !actions.length ||
      !state ||
      state.boxes.length !== w.goals.length ||
      !w.live[state.player] ||
      state.boxes.some((b) => !w.live[b]) ||
      new Set(state.boxes).size !== state.boxes.length ||
      state.boxes.includes(state.player)
    )
      return this.reject();
    const boxes = ordered(state.boxes),
      anchor = w.walk(state).anchor;
    const commands: number[] = [];
    if (backward) {
      const goal = w.follow(state, actions);
      if (!goal || !w.solved(goal.boxes)) return this.reject();
    } else {
      const end = w.follow(w.start, actions, commands);
      if (!end || !same(ordered(end.boxes), boxes) || !compatible(w, end, state.player)) return this.reject();
      if (seed) {
        const actual = replay(w.problem, seed);
        if (
          !actual ||
          actual.state.player !== state.player ||
          !same(ordered(actual.state.boxes.filter((p) => w.live[p])), boxes) ||
          actual.shifts.length !== actions.length ||
          actual.shifts.some((m, i) => m.from !== actions[i]!.from || m.dir !== actions[i]!.dir)
        )
          return this.reject();
        commands.length = 0;
        for (const c of seed) commands.push(c);
      } else if (end.player !== state.player) return this.reject();
      if (w.solved(boxes)) return false;
    }
    if (same(boxes, w.start.boxes) && (backward || compatible(w, state, w.start.player))) return false;
    const key = Number(backward) + '/' + boxes.join(',') + '/' + anchor;
    if (this.seen.has(key)) {
      this.counters.dups++;
      return false;
    }
    const fixed = backward ? [] : immobilized(w, state, cfg).fixed.filter((p) => w.goal[p]);
    let reduced: World | undefined;
    if (!backward) {
      const { task, sub } = residual(w, state, fixed);
      if (!seed && message.source !== 'back-end' && !hasSuppliers(w, task.boxes, task.goals, fixed)) {
        this.counters.dead++;
        return false;
      }
      if (fixed.length && sub) reduced = cfg['close-holes'] ? new World(sub.problem) : sub;
    }
    const model = backward
      ? reframe(w, w.start.boxes, w.start.player, boxes)
      : reframe(w, boxes, state.player, w.goals);
    const post = {
      ...message,
      actions: actions.map((m) => ({ ...m })),
      state: { boxes, player: state.player },
    };
    const entry: Delivery = {
      id: this.boards.length,
      post,
      model,
      residual: reduced,
      commands,
      fixed,
      at: (performance.now() - this.start) / 1000,
      dead: false,
      attempts: 0,
    };
    this.boards.push(entry);
    this.seen.add(key);
    if (backward) {
      this.back++;
      if (this.backDump && this.write) {
        const source = post.source.replace(/[^a-zA-Z0-9_-]/g, '_');
        const id = String(entry.id).padStart(2, '0');
        this.write(
          `${this.backDump}/back-${id}-${source}-d${depth}-end${w.labels[state.player]}.xsb`,
          derivedGrid(w, w.start, [], boxes),
        );
      }
    } else this.dump(entry);
    return true;
  };
  private dump(b: Delivery) {
    const { write, w, cfg } = this;
    if (!write || !cfg['relay-dump']) return;
    const { post, commands, fixed } = b;
    const prefix =
      cfg['relay-dump'] +
      '/' +
      String(b.id).padStart(2, '0') +
      '-' +
      post.source.replace(/[^a-zA-Z0-9_-]/g, '_');
    const path = w.stride ? encodeRoute(w.problem, commands) : commands.join(' ');
    write(prefix + '.xsb', derivedGrid(w, post.state, fixed));
    write(prefix + '.path', (path ?? '') + '\n');
    write(
      prefix + '.info',
      `from ${post.source} on ${post.on} frozen ${fixed.length} prefix ${commands.length} at_s ${b.at.toFixed(2)} exp ${post.expanded} prefix_ok true\n`,
    );
  }
  /** A ring keeps its own consumption history. All other rings may try this
   * root independently. A backward tip is never used as a forward prefix. */
  pick(lane: string, phase: number) {
    if (!this.cfg['revive-root'] || (!(phase % 2) && !this.cfg['revive-root-all'])) return;
    const used = this.picks.get(lane) ?? [];
    let pick: Delivery | undefined;
    for (let i = this.boards.length - 1; i >= 0; i--) {
      const b = this.boards[i]!;
      if (b.post.depth !== undefined || b.dead) continue;
      pick ??= b;
      if (!used.includes(i)) {
        pick = b;
        break;
      }
    }
    if (!pick) return;
    used.push(pick.id);
    this.picks.set(lane, used);
    return pick;
  }
  candidate() {
    const fresh = this.cfg['relay-fresh-first'];
    let pick: Delivery | undefined,
      score = Infinity;
    for (let i = this.boards.length - 1; i >= 0; i--) {
      const x = this.boards[i]!,
        back = x.post.depth !== undefined;
      if (x.dead || (fresh && back && x.attempts > 0)) continue;
      const rank = 2 * x.attempts + (back ? (fresh ? 1 : 3) : 0);
      if (rank < score) {
        pick = x;
        score = rank;
      }
    }
    return pick;
  }
  compose(b: Delivery, child: Shift[]): { route?: Route; error?: string } {
    const { w } = this;
    if (b.post.depth === undefined) {
      const route = validated(w, b.post.actions.concat(child));
      if (route) {
        this.counters.fixed++;
        return { route };
      }
      this.reject();
      return { error: 'verify-failed' };
    }
    const state = w.follow(w.start, child);
    if (!state) return { error: 'back-replay' };
    if (!same(ordered(state.boxes), b.post.state.boxes)) return { error: 'back-not-B' };
    const route = validated(w, child.concat(b.post.actions));
    if (!route) {
      this.submit({ state, actions: child, source: 'back-end', on: b.post.on, expanded: 0 });
      return { error: 'back-region' };
    }
    return { route };
  }
  recover(actions: Shift[]) {
    const direct = validated(this.w, actions);
    if (direct) return direct;
    for (let i = this.boards.length - 1; i >= 0; i--) {
      const b = this.boards[i]!;
      if (b.post.depth !== undefined) continue;
      const route = validated(this.w, b.post.actions.concat(actions));
      if (route) {
        this.counters.fixed++;
        return route;
      }
    }
    this.reject();
  }
  report() {
    return {
      posts: this.boards.length,
      ...this.counters,
      picks: Object.fromEntries(this.picks),
      from: this.boards.map((b) => b.post.source),
      on: this.boards.map((b) => b.post.on),
      prefix_len: this.boards.map((b) => b.commands.length),
    };
  }
}
