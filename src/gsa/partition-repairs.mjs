import { repairs } from './binding-repairs.mjs';
// Infer an equality partition from effects, not command names. No supplied
// number or position of repetitions. A/B/A and A/A/B are different shapes.
export function partition(effects) {
  const indices = new Map();
  return JSON.stringify(
    effects.map((x) => {
      if (!indices.has(x)) indices.set(x, indices.size);
      return indices.get(x);
    }),
  );
}
// Iterate a finite grammar of alternative bindings. A failed plan refutes
// only itself. Split the remaining population by equality on retained lags.
// Optional experience is a histogram of verified shapes in earlier tasks.
export function* question(events, probes, terms, memory = null, limit = 4096) {
  const lags = terms.filter((t) => t.startsWith('effect/')).map((t) => Number(t.slice(7)));
  const pattern = (h) => partition(lags.filter((l) => l <= h.length).map((l) => h.at(-l)));
  const shape = pattern(events.slice(0, -1).map((e) => e.effect));
  const lookup = new Map(probes.map((t) => [t.role, t.effect]));
  const groups = new Map();
  let n = 0;
  for (const t of repairs(events, probes, terms)) {
    if (n++ >= limit) break;
    const key = pattern(t.actions.slice(0, -1).map((r) => lookup.get(r)));
    if (!groups.has(key)) groups.set(key, { key, options: [], used: 0 });
    groups.get(key).options.push(t);
  }
  const signature = JSON.stringify([shape, terms, probes.length]);
  const prior = memory?.get(signature) ?? new Map();
  let count = 0;
  while (true) {
    let best,
      cost = Infinity;
    for (const g of groups.values()) {
      if (g.used === g.options.length) continue;
      const support = prior.get(g.key) ?? 0;
      const delay = g.used / (1 + Math.sqrt(support));
      if (delay < cost) {
        best = g;
        cost = delay;
      }
    }
    if (!best) return;
    const q = best.options[best.used++];
    const verdict = yield { ...q, key: best.key, ordinal: ++count };
    if (verdict?.interrupted || typeof verdict?.pass !== 'boolean') return;
    if (verdict.pass) {
      if (memory) {
        prior.set(best.key, (prior.get(best.key) ?? 0) + 1);
        memory.set(signature, prior);
      }
      return;
    }
  }
}
