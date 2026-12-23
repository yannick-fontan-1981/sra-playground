import { programs, complete } from './finish-programs.mjs';
import { toPass } from './goal-distances.mjs';
export function experiences(trials, root) {
  const rows = root.results.map((r, i) => ({
    state: root.origin.digest,
    path: [],
    i,
    pass: r.pass,
    after: r.digest,
    valid: r.comparable,
  }));
  for (const { events } of trials) {
    const path = [];
    for (const e of events) {
      rows.push({
        state: e.state,
        path: path.slice(),
        i: e.i,
        pass: e.pass,
        after: e.after,
        valid: e.status[2] === 'NOT_FINISHED' && !e.pass,
      });
      path.push(e.i);
    }
  }
  return rows;
}
const key = (p) => p.join('/');
const solution = (r) => [...r.path, r.i];
export class LocalPlanner {
  constructor(examples, arm) {
    this.rows = examples.slice();
    this.arm = arm;
    this.known = this.rows.filter((e) => e.pass).map(solution);
    this.rules = programs(this.rows);
    this.trials = [];
    this.misses = 0;
  }
  decide(path, state, legal, budget, fallback) {
    const prior = this.rows.filter((r) => r.state === state);
    const failed = (p) => prior.some((r) => r.i === p[0] && !r.pass) && p.length === 1;
    const viable = (p) => p?.length && p.length <= budget && legal.includes(p[0]) && !failed(p);
    const newRoute = (p) => !this.known.some((k) => key(k) === key(path.concat(p)));
    const pick = (kind, p, need) => ({ i: p[0], kind, plan: p, need, novel: newRoute(p) });
    if (this.arm === 'replay') {
      const suffixes = this.known
        .map((p) => {
          let n = Math.min(path.length, p.length - 1);
          while (n && key(path.slice(-n)) !== key(p.slice(0, n))) n--;
          return p.slice(n);
        })
        .filter(viable)
        .sort((a, b) => a.length - b.length);
      if (suffixes.length) return pick('replay', suffixes[0]);
    } else {
      const route = toPass(
        this.rows.filter((r) => r.after).map((r) => ({ ...r, before: r.state })),
        state,
        budget,
      ).path;
      if (viable(route) && (this.arm === 'guarded' || this.arm === 'graph' || newRoute(route)))
        return pick('graph', route);
      if (this.arm !== 'graph' && this.arm !== 'novelGraph') {
        const candidates = this.rules
          .flatMap((rule) => complete(rule, path, budget, { avoid: this.known.map(key) }))
          .filter((c) => c.need && viable(c.path))
          .sort((a, b) => a.path.length + a.cost * 0.45 - b.path.length - b.cost * 0.45);
        const best =
          candidates.find((c) => !this.trials.some((t) => t.state === state && t.i === c.path[0])) ??
          candidates[0];
        if (best) return pick('program', best.path, best.need);
      }
    }
    return pick('fallback', [fallback]);
  }
  observe(e) {
    this.trials.push(e);
    this.rows.push(e);
    if (e.decision.kind === 'program' && e.decision.plan.length === 1 && !e.pass) this.misses++;
    if ((this.arm === 'guarded' || this.arm === 'revise') && !e.pass && this.rules.some((r) => r.i === e.i))
      this.rules = programs(this.rows);
  }
}
