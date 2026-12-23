import { controller } from './goal-search.mjs';
import { flatten } from './goal-conditions.mjs';
import { measure } from './concept-measures.mjs';
import { testConcept, grammar, preference } from './concept-invention.mjs';
// Local hypotheses predict a public response, never terminal credit.
// A predicate must predict a subsequent outcome before it can steer search.
const rate = (rs) => (1 + rs.reduce((s, r) => s + r.changed, 0)) / (2 + rs.length);
export class Revision {
  rows = [];
  veto = new Set();
  active = null;
  predict(m) {
    const parent = rate(this.rows),
      t = this.active?.rule;
    if (!t) return { parent, child: parent, bonus: 0 };
    const side = testConcept(t, m);
    if (side === null) return { parent, child: parent, bonus: 0 };
    const child = rate(this.rows.filter((r) => testConcept(t, r.m) === side));
    return { parent, child, bonus: this.active.margin > 0 ? 3 * (child - parent) : 0 };
  }
  observe(m, changed) {
    const { parent, child, bonus } = this.predict(m);
    const candidate = this.active?.rule;
    let rejected = false,
      created;
    if (this.active) {
      this.active.margin += (changed - parent) ** 2 - (changed - child) ** 2;
      if (this.active.margin < 0) {
        this.veto.add(JSON.stringify(candidate));
        this.active = null;
        rejected = true;
      }
    }
    this.rows.push({ m, changed });
    if (!this.active && this.rows.some((t) => t.changed !== changed)) {
      let gain = 0;
      const current = rate(this.rows);
      for (const rule of grammar(this.rows.map((r) => r.m))) {
        if (this.veto.has(JSON.stringify(rule))) continue;
        const a = [],
          b = [];
        for (const r of this.rows) {
          const v = testConcept(rule, r.m);
          if (v !== null) (v ? a : b).push(r);
        }
        if (!a.length || !b.length) continue;
        const improvement = [a, b].reduce((s, g) => {
          const p = rate(g);
          return s + g.reduce((v, r) => v + (r.changed - current) ** 2 - (r.changed - p) ** 2, 0);
        }, 0);
        if (improvement > gain) {
          gain = improvement;
          created = rule;
        }
      }
      if (created) this.active = { rule: created, margin: 0 };
    }
    return { parent, child, bonus, candidate, changed, rejected, created };
  }
}
export function teacherFor(library, fold) {
  return library[String(fold)] ?? library.null;
}
export function learner(library, mode, log, scale = () => 1) {
  return (lessons, gates, fold, arm, drop) => {
    const base = controller(lessons, gates, fold, arm, drop);
    const rules = teacherFor(library, fold),
      groups = new Map();
    const adaptive = mode === 'revise' || mode === 'localRevision';
    const group = (p) => groups.get(p.modality);
    return {
      ...base,
      open(...args) {
        const n = base.open(...args),
          quantities = measure(n.grid, n.history);
        for (const p of n.offers) {
          const m = (p.m = quantities(p.cmd)),
            k = (p.modality = m.area !== undefined ? 'pointer' : m.heading !== undefined ? 'axis' : 'other');
          if (!groups.has(k)) groups.set(k, new Revision());
          const tests = mode === 'localRevision' ? [] : (rules[k] ?? []);
          p.prefer = preference(tests, m);
          p.recovered = [
            ...new Set(tests.filter((t) => testConcept(t, m) !== null).flatMap((t) => t.sources)),
          ];
        }
        // Pairwise comparisons are valid only within a modality.
        for (const k of groups.keys()) {
          const pool = n.offers.filter((p) => p.modality === k);
          if (!pool.length) continue;
          const avg = pool.reduce((v, p) => v + p.prefer, 0) / pool.length;
          for (const p of pool) {
            p.bias = p.prefer - avg;
            p.rank += p.bias;
          }
        }
        return n;
      },
      choose(nodes, remaining, live) {
        const saved = [];
        if (adaptive)
          for (const n of live ? [live] : nodes)
            for (const p of n.offers) {
              saved.push([p, p.rank]);
              const bonus = group(p).predict(p.m).bonus;
              p.rank += bonus * scale(group(p).active?.rule, n, p, bonus);
            }
        const picked = base.choose(nodes, remaining, live);
        for (const [p, rank] of saved) p.rank = rank;
        return picked;
      },
      feedback(n, p, frame, pass) {
        const changed = Number(flatten(frame) !== n.grid);
        const feedback = pass ? {} : group(p).observe(p.m, changed);
        log.push({ kind: p.modality, bias: p.bias, ...feedback });
      },
    };
  };
}
