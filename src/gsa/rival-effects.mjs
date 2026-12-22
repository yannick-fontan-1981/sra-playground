import { scene, induceEffect, explain, fit, signature } from './effect-laws.mjs';
const names = ['relative', 'fixed', 'local', 'still'];
const suffix = (h) => (h.length ? h.at(-1) : -1);
const prior = { relative: 0.7, fixed: 0.65, local: 0.6, still: 0.3 };
const same = (a, b) => a.w === b.w && a.h === b.h;
function rank(stats, i, k) {
  const global = stats.get('*' + k),
    local = stats.get(i + '/' + k);
  return (
    (prior[k] + (global?.sum ?? 0) * 0.3 + (local?.sum ?? 0)) / (1 + (global?.n ?? 0) * 0.3 + (local?.n ?? 0))
  );
}
export class RivalEffects {
  constructor() {
    this.models = new Map();
    this.stats = new Map();
    this.states = new Set();
  }
  train(s, i, b, state, history, issued) {
    if (!same(s, b)) return null;
    const p = induceEffect(s, b);
    const actual = p.writes;
    const measured = issued ? this.measure(issued, actual) : null;
    if (issued && issued.source === 'transfer') {
      for (const k of names)
        for (const key of ['*' + k, i + '/' + k]) {
          const score = this.stats.get(key) ?? { n: 0, sum: 0 };
          score.n++;
          score.sum += measured.scores[k];
          this.stats.set(key, score);
        }
    }
    const examples = this.models.get(i) ?? [];
    examples.push({ p, state, phase: suffix(history), effect: signature(actual) });
    this.states.add(state);
    this.models.set(i, examples);
    return measured;
  }
  measure(q, actual) {
    const scores = Object.fromEntries(names.map((k) => [k, fit(q.variants[k], actual)]));
    const selected = fit(q.best, actual);
    return {
      source: q.source,
      selected,
      scores,
      changed: actual.size > 0,
      choice: q.choice,
      split: q.uncertainty > 0,
      correct: selected === 1,
      any: Object.values(scores).includes(1),
    };
  }
  predict(s, i, state, history) {
    const rows = this.models.get(i) ?? [],
      known = rows.filter((t) => t.state === state);
    const conflicts = new Set(known.map((r) => r.effect)).size > 1;
    const phase = known.filter((t) => t.phase === suffix(history));
    const available = conflicts ? phase : known;
    const resolved = available.length && new Set(available.map((r) => r.effect)).size === 1;
    const example = resolved ? available.at(-1) : rows.at(-1);
    if (!example || !same(s, example.p.a)) return null;
    const variants = explain(example.p, s);
    const weights = Object.fromEntries(names.map((k) => [k, rank(this.stats, i, k)]));
    const choice = names.reduce((a, k) => (weights[k] > weights[a] ? k : a));
    const source = resolved ? (conflicts ? 'history' : 'seen') : conflicts ? 'ambiguous' : 'transfer';
    const best = resolved ? example.p.writes : variants[choice];
    const uncertainty =
      source !== 'transfer' ? 0 : Math.max(...names.map((k) => (1 - fit(best, variants[k])) * weights[k]));
    return {
      i,
      state,
      variants,
      best,
      source,
      choice: resolved ? source : choice,
      uncertainty,
      novel: !this.states.has(state),
    };
  }
}
export function fromCalibration(blocks) {
  const model = new RivalEffects();
  for (const { origin, results, lead } of blocks) {
    const s = scene(origin.frame),
      h = lead == null ? [] : [lead];
    const batch = results.map((r, i) => (r?.comparable ? model.predict(s, i, origin.digest, h) : null));
    for (const [i, r] of results.entries())
      if (r?.comparable) model.train(s, i, scene(r.frame), origin.digest, h, batch[i]);
  }
  return model;
}
// Expose a pre-action alternative that distinguishes rival explanations.
// Ignore no-change consensus as evidence for a controllable contrast.
export function rival(q, options) {
  return options
    .filter((u) => u.i !== q.i)
    .map((u) => ({ u, score: 1 - fit(q.best, u.best) + u.uncertainty }))
    .sort((a, b) => b.score - a.score || a.u.i - b.u.i)[0]?.u;
}
