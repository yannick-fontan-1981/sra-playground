import type { State } from '../push-step.ts';
import type { Resolved } from './options.ts';
import { Run, type Session, type Trial } from './run.ts';
import { ordered, Walk, type Shift, type World } from './world.ts';
import { Jobs, lanes, quotas, type Audit, type Lane } from './factor-jobs.ts';
import type { Task } from './subproblem.ts';
import {
  boxComponents,
  component,
  curBoxes,
  groupDone,
  schedule,
  script,
  type Component,
  type Script,
} from './factor-schedule.ts';

export interface FactorTrial extends Trial {
  solo?: boolean;
  onJob?: Audit;
}
const sizeOrder = (a: Component, b: Component) => a.boxes.length - b.boxes.length;
function differs(old: Script | undefined, next: Script) {
  return (
    !old ||
    old.moves.length !== next.moves.length ||
    old.moves.some(({ from, dir }, i) => from !== next.moves[i]!.from || dir !== next.moves[i]!.dir)
  );
}
class FactorSearch {
  readonly run: Run;
  readonly jobs: Jobs;
  readonly w: World;
  readonly cache = new Map<string, Script>();
  readonly engineUsed = new Set<string>();
  readonly variants = new Map<string, number>();
  readonly live = new Map<string, Script>();
  groups: Component[] = [];
  trivial: Component[] = [];
  state: State;
  moves: Shift[] = [];
  constructor(run: Run, log?: Audit) {
    this.run = run;
    this.w = run.w;
    this.jobs = new Jobs(run, log);
    this.state = run.w.start;
  }
  apply(moves: Shift[]) {
    const next = this.w.follow(this.state, moves);
    if (!next) return false;
    this.state = next;
    for (const m of moves) this.moves.push(m);
    return true;
  }
  *relax(g: Component, stage: number, only?: Lane) {
    const { jobs, w } = this;
    for (const walls of [this.trivial.flatMap((t) => t.boxes), []]) {
      const task: Task = { boxes: g.boxes, goals: g.goals, walls, player: w.start.player };
      let timed = false;
      for (const { lane, cap } of quotas(stage, jobs.scale, only)) {
        const { moves, reason } = yield* jobs.solve(task, lane, cap);
        if (moves) {
          this.engineUsed.add(g.key + '/' + lane);
          return script(w, g.boxes, moves);
        }
        if (reason === 'pool') return;
        if (reason === 'infeasible') {
          timed = false;
          break;
        }
        if (reason === 'timeout') timed = true;
      }
      if (timed) break;
    }
  }
  *repair(tried: Set<string>) {
    const { w, state, jobs } = this,
      occ = w.mask(state.boxes);
    const off = (g: Component) => curBoxes(g, occ).filter((p) => !w.goal[p]).length;
    const pending = this.groups.filter((g) => !g.free && !groupDone(g, occ)).sort((a, b) => off(a) - off(b));
    for (const g of pending) {
      const key = [g.key, ordered(state.boxes), state.player].join('/');
      if (tried.has(key)) continue;
      tried.add(key);
      const boxes = curBoxes(g, occ);
      const task = {
        boxes,
        goals: g.goals,
        walls: state.boxes.filter((p) => !boxes.includes(p)),
        player: state.player,
      };
      for (const { lane, cap } of quotas(-1, jobs.scale)) {
        const { moves, reason } = yield* jobs.solve(task, lane, cap);
        if (moves && this.apply(moves)) {
          this.live.delete(g.key);
          this.run.count('repairs');
          return true;
        }
        if (reason === 'pool' || reason === 'infeasible' || reason === 'parse') break;
      }
    }
    return false;
  }
  *alternate() {
    const { w, state, jobs } = this,
      occ = w.mask(state.boxes);
    const pending = this.groups.filter((g) => !g.free && !groupDone(g, occ));
    for (const g of pending)
      for (const lane of lanes) {
        const key = g.key + '/' + lane;
        if (this.engineUsed.has(key) || jobs.expired() || jobs.free < jobs.reserve / 2) continue;
        this.engineUsed.add(key);
        for (let step = 0; step < 3; step++) {
          const plan = yield* this.relax(g, step, lane);
          if (!plan) continue;
          if (differs(this.cache.get(g.key), plan)) {
            this.cache.set(g.key, plan);
            this.run.count('alternates');
            return true;
          }
          break;
        }
      }
    if (!this.run.cfg['factor-alt']) return false;
    for (const g of pending) {
      for (let v = this.variants.get(g.key) ?? 0; v < 4; v++) {
        this.variants.set(g.key, v + 1);
        const walls = this.trivial.flatMap((t) => t.boxes);
        if (v < 2) for (const h of this.groups) if (h !== g) walls.push(...(v ? h.boxes : h.goals));
        const choices: Lane[] = v === 2 ? ['novelty'] : v === 3 ? ['fa2'] : ['macro', 'fa2'];
        const task = { boxes: g.boxes, goals: g.goals, player: w.start.player, walls };
        for (const lane of choices) {
          const { moves, reason } = yield* jobs.solve(task, lane, 30000 * jobs.scale);
          if (moves) {
            const next = script(w, g.boxes, moves);
            if (differs(this.cache.get(g.key), next)) {
              this.cache.set(g.key, next);
              this.run.count('variant_repairs');
              if (this.run.trial.diagnostics?.factors)
                this.run.trial.diagnose?.(
                  `factor: ${lane} re-planned a ${g.boxes.length}-box group (${moves.length} pushes)`,
                );
              return true;
            }
          }
          if (reason === 'pool') return false;
          if (reason === 'parse') break;
        }
      }
    }
    return false;
  }
  /** Removing a potential blocker is only a test of operator access.
   * The merged problem is solved again with every load present. */
  merge() {
    const { w, state } = this,
      occ = w.mask(state.boxes),
      walk = new Walk(w);
    for (const g of this.groups) {
      if (groupDone(g, occ)) continue;
      const first = this.live.get(g.key)?.moves[0];
      const needed = first
        ? [w.back(first.from, first.dir)]
        : curBoxes(g, occ).flatMap((p) => w.opposite.map((_, d) => w.next(p, d)));
      const others = [...this.groups.filter((h) => h !== g), ...this.trivial].sort(sizeOrder);
      for (const h of others) {
        const test = occ.slice();
        for (const p of h.cells) test[p] = 0;
        walk.visit(state.player, test);
        if (!needed.some((p) => walk.has(p))) continue;
        if (this.groups.length === 2 && !this.trivial.length) return false;
        const both = (a: number[], b: number[]) => ordered(a.concat(b));
        const combined = component(
          both(g.cells, h.cells),
          both(g.boxes, h.boxes),
          both(g.goals, h.goals),
          this.run.cfg['factor-free'],
        );
        if (this.run.trial.diagnostics?.factors)
          this.run.trial.diagnose?.(
            `factor: merge ${g.boxes.length} + ${h.boxes.length} boxes (trivial ${this.trivial.includes(h)})`,
          );
        this.trivial = this.trivial.filter((x) => x !== h);
        this.groups = this.groups.filter((x) => x !== g && x !== h);
        this.groups.push(combined);
        this.run.count('merges');
        return true;
      }
    }
    return false;
  }
  *attempt(active: Component[], trivial: Component[]) {
    const { w, jobs, live } = this;
    this.groups = active.slice();
    this.trivial = trivial.slice();
    for (;;) {
      this.state = w.start;
      this.moves = [];
      live.clear();
      const order = this.groups.slice().sort(sizeOrder);
      for (let step = 0; step < 3; step++)
        for (const g of order) {
          if (g.free || this.cache.has(g.key) || jobs.free < jobs.reserve + 1000 || jobs.expired()) continue;
          const plan = yield* this.relax(g, step);
          if (plan) this.cache.set(g.key, plan);
        }
      for (const g of this.groups)
        if (!g.free) {
          const p = this.cache.get(g.key);
          if (!p) {
            if (this.run.trial.diagnostics?.factors)
              this.run.trial.diagnose?.(`factor: no plan for a ${g.boxes.length}-box group`);
            return false;
          }
          live.set(g.key, p);
        }
      const tried = new Set<string>();
      for (let round = 0; round < 12 && jobs.free >= 1000 && !jobs.expired(); round++) {
        if (w.solved(this.state.boxes)) return true;
        this.run.count('rounds');
        const path = yield* schedule(this.run, this.state, this.groups, this.trivial, live, jobs.bytes);
        if (this.run.trial.diagnostics?.factors)
          this.run.trial.diagnose?.(
            `factor: schedule round ${round} ok=${path.complete} pushes=${path.moves.length} groups=${this.groups.length}`,
          );
        if (path.stop) {
          jobs.halted = path.stop;
          return false;
        }
        if (!this.apply(path.moves)) throw Error('Invalid component schedule');
        if (!path.complete && !(yield* this.repair(tried)) && !path.moves.length) break;
      }
      if (w.solved(this.state.boxes)) return true;
      if (jobs.free < jobs.reserve / 2 || jobs.expired()) return false;
      if (!(yield* this.alternate()) && !this.merge()) return false;
    }
  }
}

export function* factor(w: World, cfg: Resolved, t: FactorTrial = {}): Session {
  const run = new Run(w, cfg, 'factor', t);
  const { active, trivial } = boxComponents(w, cfg['factor-free']);
  run.stats.extra.groups = active.length;
  run.stats.extra.trivial = trivial.length;
  if (active.length < 2) return run.inapplicable('factor: fewer than 2 box components');
  const search = new FactorSearch(run, t.onJob),
    { jobs } = search;
  const pool = Number.isFinite(run.limit) ? run.limit : 200000;
  for (let scale = 1; ; scale *= 2) {
    jobs.pool = pool * scale;
    jobs.scale = scale;
    jobs.used = 0;
    run.count('attempts');
    if (yield* search.attempt(active, trivial)) return run.win(search.moves);
    if ((t.solo ?? true) && jobs.free >= 1000 && !jobs.expired()) {
      const { moves } = yield* jobs.solve({ ...search.state, goals: w.goals, walls: [] }, 'macro', jobs.free);
      if (moves && search.apply(moves) && w.solved(search.state.boxes)) {
        run.count('solo_finish');
        return run.win(search.moves);
      }
    }
    if (jobs.expired() || Number.isFinite(run.limit) || !Number.isFinite(run.deadline))
      return run.end(jobs.halted ?? 'stalled');
  }
}
