// Only this adapter carries local track handles. Select laws from observations,
// freeze all arms, and update once the whole tick has been judged.
import { AdaptiveMotion } from './revisable-world.mjs';
import { identity } from './law-atlas.mjs';
import { contest, complexity, dynamic, project } from './vector-laws.mjs';
import { equal } from './learn-motion.mjs';

export class Forecaster {
  constructor(atlas, programs, excludedPrefixes) {
    this.atlas = atlas;
    this.programs = programs;
    this.excluded = excludedPrefixes;
    this.local = new AdaptiveMotion([], null, true);
    this.contexts = new Map();
    this.scored = new Set();
    this.trust = new Map();
  }
  before(x) {
    if ('actual' in x) throw Error('Future outcome');
    const { motion, inertia, edge } = x.relation;
    const context = JSON.stringify([x.start, x.id, motion, inertia, edge]);
    const memory = this.contexts.get(context) ?? {
      events: [],
      blocked: new Set(),
      given: new Set(),
      permuted: new Set(),
    };
    const a = {
      start: x.start,
      id: x.id,
      key: x.ref,
      fields: motion !== 'still' && !edge ? { 'base:still': inertia === 'still' } : null,
      step: x.vectors.response,
      outside: edge,
    };
    const baseline = this.local.forecast(a);
    const A = baseline.prediction;
    let own,
      best = 0;
    if (dynamic(x) && memory.events.length >= 2) {
      const counts = new Map();
      for (const e of memory.events) {
        for (const k of e.hits) counts.set(k, (counts.get(k) ?? 0) + 1);
        for (const k of e.misses) counts.set(k, (counts.get(k) ?? 0) - 1);
      }
      for (const [i, n] of counts) {
        if (n < 2) continue;
        const law = this.programs[i],
          score = n * 10 - complexity(law);
        if (score <= best) continue;
        const v = project(law, x);
        if (v) {
          best = score;
          own = { v, law };
        }
      }
    }
    const allowed = !this.excluded.has(x.prefix) && dynamic(x);
    const read = (z, opts) =>
      allowed ? this.atlas.recall(z, { blocked: memory.blocked, ...opts }) : { checks: 0 };
    const rich = read(x),
      flat = read(x, { flat: true }),
      fixed = read(x, { allow: false, blocked: memory.given });
    const scrambled = read(
      {
        ...x,
        vectors: { ...x.vectors, companion: x.vectors.drift, drift: x.vectors.companion },
        relation: {
          ...x.relation,
          role:
            x.relation.role === 'different'
              ? 'together'
              : x.relation.role === 'together'
                ? 'different'
                : 'unbound',
        },
      },
      { blocked: memory.permuted },
    );
    const B = own?.v ?? A,
      D = own?.v ?? rich.v ?? A,
      E = own?.v ?? flat.v ?? A;
    if (!equal(D, E) || JSON.stringify(rich.rule) !== JSON.stringify(flat.rule))
      throw Error('Lookup changed meaning');
    const importKey = rich.rule && x.start + '/' + identity(rich.rule.meaning);
    const F = importKey && this.trust.get(importKey) === true ? D : B;
    return {
      a,
      baseline,
      importKey,
      context,
      memory,
      rich,
      own,
      fixed,
      flat,
      scrambled,
      allowed,
      chosen: own?.law ?? rich.rule?.meaning.law,
      answers: { A, B, F, C: fixed.v ?? A, D, E, P: own?.v ?? scrambled.v ?? A },
    };
  }
  after(x, p, actual) {
    if (this.scored.has(x.ref)) return;
    this.scored.add(x.ref);
    this.local.observe({ ...p.a, actual, i: x.i }, p.baseline);
    if (!dynamic(x)) return;
    // Exploratory arm F. Require at least one discriminating correct
    // prediction in the target. A counterexample vetoes the import in this episode.
    if (p.importKey && !equal(p.answers.B, p.rich.v) && this.trust.get(p.importKey) !== false)
      this.trust.set(p.importKey, equal(actual, p.rich.v));
    const m = p.memory;
    const evidence = contest({ ...x, actual }, this.programs);
    m.events.push(evidence);
    if (m.events.length > 3) m.events.shift();
    for (const [recall, blocked] of [
      [p.rich, m.blocked],
      [p.fixed, m.given],
      [p.scrambled, m.permuted],
    ]) {
      if (recall.rule && !equal(recall.v, actual)) blocked.add(identity(recall.rule.meaning));
    }
    this.contexts.set(p.context, m);
  }
}
