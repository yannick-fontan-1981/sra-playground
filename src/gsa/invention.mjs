import { scene, edits, fit } from './effect-laws.mjs';
import { commonEffects, environment, execute, form, synthesize } from './effect-synthesis.mjs';

export class Invention {
  constructor(blocks, mode = 'standard') {
    this.mode = mode;
    const block = blocks[0],
      s = scene(block.origin.frame);
    this.common = commonEffects(block.results.map((t) => (t?.comparable ? edits(s, scene(t.frame)) : null)));
    this.programs = new Map();
    this.births = [];
    this.history = [];
  }
  begin() {
    this.history = [];
  }
  // Read-only. The same predictions can be used to choose, score and ablate.
  propose(model, s, q) {
    if (!q || q.source !== 'transfer') return null;
    const ctx = environment(s, q, model.models.get(q.i), this.history, this.common);
    const candidates = [];
    for (const p of this.programs.values()) {
      if (p.source === q.state || p.denied.has(q.i)) continue;
      const out = execute(p.node, ctx);
      if (!out?.size) continue;
      const own = p.i === q.i,
        confirmed = p.support.size > 0;
      const score = (own ? 4 : 0) + Math.min(5, p.support.size * 2) - p.complexity * 0.2 + fit(out, q.best);
      candidates.push({ p, out, own, confirmed, score });
    }
    candidates.sort((a, b) => b.score - a.score || b.p.id - a.p.id);
    const attempt = candidates.find((t) => t.own || t.confirmed);
    const strict = candidates.find((t) => t.confirmed);
    return { ctx, candidates, attempt, strict };
  }
  observe(s, q, offer, example, measure) {
    this.history.push(example);
    if (!offer) return null;
    const actual = example.writes,
      { candidates, attempt, strict, ctx } = offer;
    const matches = candidates.filter((c) => fit(c.out, actual) === 1);
    const hard = !measure.any;
    const result = {
      hard,
      old: measure.correct,
      changed: !!actual.size,
      tested: candidates.length,
      covered: !!matches.length,
      other: matches.some((c) => !c.own),
      validated: matches.some((c) => c.confirmed),
      witness: matches[0]?.p.id,
    };
    for (const [k, c] of Object.entries({ attempt, strict })) {
      if (c)
        result[k] = {
          id: c.p.id,
          selected: fit(c.out, q.best) !== 1,
          correct: matches.includes(c),
          other: !c.own,
        };
    }
    for (const c of candidates) {
      if (matches.includes(c)) c.p.support.add(q.state);
      else c.p.denied.add(q.i);
    }
    if (hard && !matches.length && actual.size) {
      const { solutions, searched } = synthesize(ctx, actual, this.mode, candidates);
      result.search = searched;
      result.born = [];
      for (const { node, complexity } of solutions) {
        const key = JSON.stringify(node);
        // A contradicted program cannot license its own resurrection.
        if (this.programs.has(key)) continue;
        const id = this.births.length,
          meta = { id, i: q.i, source: q.state, node, form: form(node), complexity };
        this.programs.set(key, { ...meta, support: new Set(), denied: new Set() });
        this.births.push(meta);
        result.born.push(id);
      }
    }
    return result;
  }
}
