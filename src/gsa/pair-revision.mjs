import { CausalRevision, bonuses } from './causal-revision.mjs';
import { basis, context } from './intervention-effects.mjs';
import { proposal } from './causal-pair.mjs';
import { satisfaction } from './joint-effects.mjs';

// Veto only with a concrete contradicting effect. Conflicting successors
// indicate an ambiguous public state, not a proof of impossibility.
export function disproved(rows, state, s, domains) {
  const known = (rows ?? []).filter((t) => t.state === state);
  if (!known.length || new Set(known.map((t) => t.effect)).size !== 1) return false;
  const writes = known[0].p.writes;
  return domains.some((domain) =>
    domain.some(([x, y, c]) => (writes.get(y * s.w + x) ?? s.pixels[y * s.w + x]) !== c),
  );
}
export class PairRevision extends CausalRevision {
  constructor(commands, blocks, models, calibration, mode) {
    super(commands, blocks, models, calibration, 'recall');
    this.mode = mode;
    this.bases = calibration.map(basis);
    this.tried = new Map();
  }
  begin(plan, origin) {
    super.begin(plan, origin);
    this.pending = null;
  }
  planStep(frame, legal, state, remaining) {
    const control = super.planStep(frame, legal, state, remaining);
    if (!control) return null;
    control.neutral = control.f.i;
    if (this.mode === 'baseline' || this.arm !== 'predict' || !this.history.length) return control;
    const allowed = this.commands.flatMap((c, i) => (legal.includes(c.id) ? [i] : []));
    const follow = this.pending;
    this.pending = null;
    let plan, stage;
    if (follow) {
      plan = follow.plan;
      stage = 'finish';
      if (
        this.mode === 'single' ||
        (this.mode !== 'blind' && !follow.hit) ||
        !allowed.includes(plan.seq[1])
      ) {
        return { ...control, pair: { stage: 'withheld', hit: follow.hit } };
      }
    } else {
      if (remaining < 2) return control;
      const block = context(this.bases, state, this.history);
      plan = proposal(block, frame, allowed, 'compose', this.tried.get(state));
      if (!plan) return control;
      stage = 'start';
    }
    const target = plan.seq[stage === 'start' ? 0 : 1];
    if (
      this.mode === 'guard' &&
      disproved(
        this.rivals.models.get(target),
        state,
        control.s,
        stage === 'start' ? [plan.domains[0]] : plan.domains,
      )
    ) {
      return { ...control, pair: { stage: 'veto', seq: plan.seq, at: stage } };
    }
    const options = this.commands.map((_, i) =>
      allowed.includes(i) ? this.rivals.predict(control.s, i, state, this.history) : null,
    );
    const weights = bonuses(options, this.arm, remaining);
    weights.set(target, (weights.get(target) ?? 0) + 8);
    const f = this.decide(frame, legal, state, remaining, true, 'recall', weights);
    const pair = { seq: plan.seq, stage, issued: f.i === target };
    if (!pair.issued) return { ...control, pair };
    const q = options[f.i];
    return { ...control, f, q, novel: q?.novel, uncertainty: q?.uncertainty, plan, pair };
  }
  feedback(d, frame, next, after, pass, valid) {
    const e = super.feedback(d, frame, next, after, pass, valid);
    if (!d.pair) return e;
    e.pair = d.pair;
    if (!d.plan) return e;
    const { seq, domains } = d.plan;
    if (valid) e.pair.effects = satisfaction(next, domains);
    if (d.pair.stage === 'start') {
      const considered = this.tried.get(e.state) ?? new Set();
      considered.add(seq.join('/'));
      this.tried.set(e.state, considered);
      if (valid) this.pending = { plan: d.plan, hit: e.pair.effects[0] };
    }
    return e;
  }
}
