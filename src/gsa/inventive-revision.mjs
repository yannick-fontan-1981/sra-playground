import { CausalRevision, bonuses } from './causal-revision.mjs';
import { Invention } from './invention.mjs';
import { scene, fit } from './effect-laws.mjs';

export function extend(options, offers, key) {
  return options.map((q, i) => {
    const c = offers[i]?.[key];
    return c ? { ...q, best: c.out } : q;
  });
}
export class InventiveRevision extends CausalRevision {
  constructor(commands, blocks, models, calibration, mode) {
    super(commands, blocks, models, calibration, 'recall');
    this.mode = mode === 'closure' ? 'attempt' : mode;
    this.discovery = new Invention(calibration, mode === 'closure' ? 'closure' : 'standard');
  }
  begin(plan, origin) {
    super.begin(plan, origin);
    this.discovery.begin();
  }
  planStep(frame, legal, state, remaining) {
    this.knowledge.patches.clear();
    const s = scene(frame);
    const options = this.commands.map((c, i) =>
      legal.includes(c.id) ? this.rivals.predict(s, i, state, this.history) : null,
    );
    const offers = options.map((q) => this.discovery.propose(this.rivals, s, q));
    const decide = (w) => this.decide(frame, legal, state, remaining, true, 'recall', w);
    const before = bonuses(options, this.arm, remaining);
    const control = decide(before);
    if (!control) return null;
    let f = control,
      without = control.i;
    if (this.history.length && this.arm === 'predict' && this.mode !== 'baseline') {
      const proposed = extend(options, offers, this.mode === 'attempt' ? 'attempt' : 'strict');
      const weights = bonuses(proposed, this.arm, remaining);
      const keys = [...weights.keys()];
      if (this.mode === 'shift' && keys.length > 1) {
        const diff = keys.map((i) => weights.get(i) - before.get(i));
        keys.forEach((i, j) => weights.set(i, before.get(i) + diff[(j + 1) % keys.length]));
      }
      if (this.mode === 'question' && remaining >= 3) {
        without = decide(weights).i;
        for (const i of keys) {
          const c = offers[i]?.attempt;
          if (c && !c.confirmed && options[i].novel)
            weights.set(i, weights.get(i) + 6 * (1 - fit(c.out, proposed[i].best)));
        }
      }
      f = decide(weights);
      if (this.mode !== 'question' || remaining < 3) without = f.i;
    }
    const q = options[f.i];
    return { f, s, q, neutral: control.i, without, novel: q?.novel, offer: offers[f.i] };
  }
  feedback(decision, frame, next, after, pass, comparable) {
    const e = super.feedback(decision, frame, next, after, pass, comparable);
    if (comparable) {
      const p = this.rivals.models.get(e.i).at(-1).p;
      const evidence = this.discovery.observe(decision.s, decision.q, decision.offer, p, e.measure);
      if (evidence) e.discovery = evidence;
    }
    return e;
  }
}
