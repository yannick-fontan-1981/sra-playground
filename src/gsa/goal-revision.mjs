import { PairRevision } from './pair-revision.mjs';
import { context } from './intervention-effects.mjs';
import { contactGoal, coverageGoal, reached } from './regressed-goals.mjs';
import { toPass } from './goal-distances.mjs';
import { bonuses } from './causal-revision.mjs';

export class GoalRevision extends PairRevision {
  constructor(commands, blocks, models, calibration, strategy) {
    super(commands, blocks, models, calibration, 'guard');
    this.strategy = strategy;
    this.facts = calibration.flatMap((b) =>
      b.results.map((r, i) => ({
        before: b.origin.digest,
        i,
        after: r.digest,
        valid: r.comparable,
        pass: r.pass,
      })),
    );
    this.avoid = new Set();
  }
  begin(plan, state) {
    super.begin(plan, state);
    this.selected = null;
  }
  planStep(frame, legal, state, remaining) {
    const base = super.planStep(frame, legal, state, remaining);
    if (!base) return base;
    base.neutral = base.f.i;
    if (!this.history.length || this.arm !== 'predict' || this.strategy === 'reference') return base;
    const known = this.facts.some((e) => e.pass) ? toPass(this.facts, state, remaining).path : null;
    const block = context(this.bases, state, this.history);
    const rows = this.blocks.slots[this.bases.indexOf(block)].rows;
    const allowed = this.commands.flatMap((c, i) => (legal.includes(c.id) ? [i] : []));
    const options = this.commands.map((_, i) =>
      allowed.includes(i) ? this.rivals.predict(base.s, i, state, this.history) : null,
    );
    let goal;
    if (known?.length && allowed.includes(known[0])) {
      goal = { id: 'pass', kind: 'pass', route: known, costs: { [known[0]]: known.length } };
    } else {
      const hypotheses = [
        contactGoal(frame, rows, allowed, remaining, this.avoid),
        coverageGoal(block, base.s, allowed, remaining, this.avoid),
      ].filter(Boolean);
      goal =
        hypotheses.find((h) => h.id === this.selected) ?? hypotheses.sort((a, b) => b.score - a.score)[0];
    }
    if (!goal || (this.strategy === 'observed' && goal.kind !== 'pass')) return base;
    this.selected = goal.id;
    const best = goal.route[0],
      volume = (i) => options[i]?.best.size ?? 0;
    const cost = (i) => Math.min(remaining + 1, goal.costs[i] ?? remaining + 1);
    const margin = allowed.map((i) => [
      i,
      volume(i),
      goal.costs[i] ?? null,
      Math.min(remaining + 1, ...allowed.filter((j) => j !== i).map(cost)) - cost(i),
    ]);
    const alternatives = allowed.filter((i) => i !== best && volume(i) === volume(best));
    // A speculative subgoal cannot claim progress if the independent
    // image model predicts no visible effect. A witnessed pass takes priority.
    const hypothesis = goal.kind !== 'pass';
    if (hypothesis && ['cautious', 'challenge', 'protected'].includes(this.strategy) && !volume(best))
      return base;
    let target = best;
    if (hypothesis && ['challenge', 'protected'].includes(this.strategy) && alternatives.length)
      target = alternatives[0];
    if (this.strategy === 'amplitude') target = allowed.reduce((i, j) => (volume(j) > volume(i) ? j : i));
    if (this.strategy === 'matched' && alternatives.length) target = alternatives[0];
    // An imagined goal must not reinstate a bonus that the observed
    // transition in this very scene has just contradicted.
    if (hypothesis && this.strategy === 'protected' && vetoed(base.pair, target)) return base;
    const weights = bonuses(options, this.arm, remaining);
    weights.set(target, (weights.get(target) ?? 0) + 9);
    const f = this.decide(frame, legal, state, remaining, true, 'recall', weights);
    const audit = {
      kind: goal.kind,
      route: goal.route,
      margin,
      target,
      matched: alternatives.length > 0,
      truncated: !!goal.truncated,
    };
    if (f.i === base.f.i) return { ...base, goal, audit };
    return { f, s: base.s, q: options[f.i], neutral: base.f.i, without: base.f.i, goal, audit };
  }
  feedback(d, frame, next, after, pass, valid) {
    const e = super.feedback(d, frame, next, after, pass, valid);
    this.facts.push({ before: e.state, i: e.i, after, valid, pass });
    if (d.goal) {
      const g = d.goal;
      const hit = g.kind === 'pass' ? pass : valid ? reached(g, next) : null;
      e.goal = { ...d.audit, hit };
      if (hit || (!hit && g.route.length === 1 && e.i === g.route[0])) this.avoid.add(g.id);
    }
    return e;
  }
}

export function vetoed(pair, target) {
  return pair?.stage === 'veto' && pair.seq[pair.at === 'start' ? 0 : 1] === target;
}
