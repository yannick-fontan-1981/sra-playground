import { GoalRevision, vetoed } from './goal-revision.mjs';
import { bonuses } from './causal-revision.mjs';
import { scene } from './effect-laws.mjs';
import { relations, achieved } from './objective-relations.mjs';
import { hypothesize, candidates } from './win-hypotheses.mjs';

export class ObjectiveRevision extends GoalRevision {
  constructor(commands, blocks, models, calibration, { arm, fit }) {
    super(commands, blocks, models, calibration, 'protected');
    this.test = arm;
    this.fit = fit;
    this.origin = scene(calibration[0].origin.frame);
    this.episode = 0;
    this.blocked = new Set();
  }
  begin(plan, state) {
    super.begin(plan, state);
    this.episode++;
    this.probe = null;
  }
  planStep(frame, legal, state, remaining) {
    const base = super.planStep(frame, legal, state, remaining);
    if (
      !base ||
      this.test === 'witness' ||
      this.episode < 3 ||
      !this.history.length ||
      this.facts.some((r) => r.pass)
    )
      return base;
    const options = this.commands.map((c, i) =>
      legal.includes(c.id) ? this.rivals.predict(base.s, i, state, this.history) : null,
    );
    const ideas = hypothesize(base.s, options, this.origin, this.history, this.commands, this.fit);
    const ok = (i) => !vetoed(base.pair, i) && !this.facts.some((r) => r.before === state && r.i === i);
    const eligible = ideas.ranking.filter((r) => ok(r.i));
    const last = this.probe;
    this.probe = null;
    let stage = 'imagine',
      path,
      goals;
    const follow =
      last?.path.length === 2 &&
      eligible.find((r) => r.i === last.path[1] && last.goals.every((k) => r.goals.includes(k)));
    if (follow) {
      stage = 'finish';
      path = [follow.i];
      goals = last.goals;
    } else if (last?.hit && this.test !== 'visual' && eligible.length) {
      stage = 'validate';
      path = [eligible[0].i];
      goals = last.goals;
    } else {
      const choice =
        this.test !== 'rank' && candidates(ideas, remaining, this.blocked).find((p) => ok(p.path[0]));
      if (choice) ({ path, goals } = choice);
      else if (this.test !== 'visual' && eligible.length) {
        stage = 'rank';
        path = [eligible[0].i];
        goals = eligible[0].goals;
      } else return base;
    }
    const target = path[0];
    const want =
      this.test === 'rotate'
        ? eligible
            .map((r) => r.i)
            .sort(
              (a, b) =>
                ((a - target + options.length - 1) % options.length) -
                ((b - target + options.length - 1) % options.length),
            )[0]
        : target;
    const weights = bonuses(options, this.arm, remaining);
    weights.set(want, (weights.get(want) ?? 0) + 10);
    const f = this.decide(frame, legal, state, remaining, true, 'recall', weights);
    if (f.i !== want) return base;
    const r = eligible.find((r) => r.i === target);
    const objective = {
      stage,
      path,
      goals,
      score: r.score,
      need: r.need,
      alert: r.alert,
      control: base.f.i,
      aborted: !!last && last.path.length === 2 && !follow,
    };
    if (f.i === base.f.i) return { ...base, objective };
    const q = options[f.i];
    return {
      f,
      s: base.s,
      q,
      neutral: base.f.i,
      without: base.f.i,
      novel: q?.novel,
      uncertainty: q?.uncertainty,
      objective,
    };
  }
  feedback(d, frame, next, after, pass, valid) {
    const e = super.feedback(d, frame, next, after, pass, valid);
    if (!d.objective) return e;
    const { goals, path, stage } = d.objective;
    const image = valid && !pass && goals.length && stage !== 'validate' ? relations(scene(next)) : null;
    const hit = image ? goals.every((k) => achieved(k, image)) : null;
    e.objective = { ...d.objective, hit };
    if (hit) for (const k of goals) this.blocked.add(k);
    if (valid && !pass && e.i === path[0] && stage !== 'validate' && (hit || path.length === 2))
      this.probe = { goals, path: hit ? [e.i] : path, hit };
    return e;
  }
}
