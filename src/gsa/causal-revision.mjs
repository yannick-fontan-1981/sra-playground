import { WorldRevision } from './world-feedback.mjs';
import { scene, fit } from './effect-laws.mjs';
import { fromCalibration } from './rival-effects.mjs';

// How much of the predicted visible change could be altered by another command?
// Common drift receives no bonus. No progress signal comes from the game code.
export function bonuses(options, arm, remaining) {
  const transfers = options.filter((q) => q?.source === 'transfer');
  const weights = new Map();
  const effect = (q) =>
    arm === 'anchor' ? q.variants.relative : arm === 'fixed' || arm === 'local' ? q.variants[arm] : q.best;
  for (const q of transfers) {
    const out = effect(q);
    const leverage = out.size
      ? Math.max(0, ...transfers.filter((t) => t !== q).map((t) => 1 - fit(out, effect(t))))
      : 0;
    const confidence = Object.values(q.variants).filter((v) => fit(v, out) === 1).length / 4;
    const avoid = !out.size && confidence >= 0.75 && transfers.some((t) => effect(t).size);
    const exploit =
      (arm === 'avoidOnly' ? 0 : leverage * (2 + 2 * confidence)) - (avoid && arm !== 'contrastOnly' ? 5 : 0);
    const explore = arm === 'inquiry' && remaining >= 3 ? 8 * q.uncertainty : 0;
    weights.set(q.i, arm === 'recall' ? 0 : exploit + explore);
  }
  if (arm === 'rotate' && transfers.length > 1) {
    const actual = new Map(weights);
    transfers.forEach(({ i }, k) => weights.set(i, actual.get(transfers[(k + 1) % transfers.length].i)));
  }
  return weights;
}
export class CausalRevision extends WorldRevision {
  constructor(commands, blocks, models, calibration, arm) {
    super(commands, blocks, models);
    this.rivals = fromCalibration(calibration);
    this.arm = arm;
  }
  planStep(frame, legal, state, remaining) {
    // Same local recall baseline as AN527. Do not mix the two generalizers.
    this.knowledge.patches.clear();
    const s = scene(frame);
    const options = this.commands.map((c, i) =>
      legal.includes(c.id) ? this.rivals.predict(s, i, state, this.history) : null,
    );
    const weights = bonuses(options, this.arm, remaining);
    const choose = (w) => this.decide(frame, legal, state, remaining, true, 'recall', w);
    const f = choose(weights);
    if (!f) return null;
    const probe =
      this.arm === 'inquiry' &&
      remaining >= 3 &&
      this.history.length > 0 &&
      options.some((q) => q?.uncertainty > 0);
    const without = probe ? choose(bonuses(options, 'predict', remaining)).i : f.i;
    const neutral = this.arm === 'recall' || !this.history.length ? f.i : choose().i;
    const q = options[f.i];
    return { f, s, q, neutral, without, novel: q?.novel, uncertainty: q?.uncertainty };
  }
  feedback(decision, frame, next, after, pass, comparable) {
    const { f, s, q, neutral, without, novel, uncertainty } = decision;
    const event = { i: f.i, state: f.state, after, pass, neutral, without, novel, uncertainty };
    if (comparable) event.measure = this.rivals.train(s, f.i, scene(next), f.state, this.history, q);
    this.observe(f, frame, next, after, pass, true);
    return event;
  }
}

// Keep a successful strategy available. Only escalate after observed failure.
export function afterFailure(runs) {
  return runs.length && !runs[0].pass ? 'predict' : 'recall';
}
