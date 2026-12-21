// A finite family of small transducers. Event names are assigned locally by
// first occurrence, never compared across worlds. No last action if unobserved.
export function clocks(symbols) {
  return symbols.flatMap((symbol) => ['last', 'seen', 'odd', 'latch'].map((mode) => ({ symbol, mode })));
}
export function update({ mode, symbol }, state, input) {
  if (input == null) return null;
  const hit = input === symbol;
  if (mode === 'last') return hit;
  if (mode === 'odd') return state === null ? null : state !== hit;
  if (mode === 'seen') return hit || state;
  if (mode === 'latch') return hit ? true : input === 'clear' ? false : state;
  throw Error('Unknown transition');
}
export const stateOf = (model, history, origin = false) =>
  history.reduce((s, a) => update(model, s, a), origin);
export function fitClock(trials, symbols) {
  const rivals = [];
  for (const p of clocks(symbols)) {
    const outputs = new Map();
    let score = 0;
    for (const t of trials) {
      const state = stateOf(p, t.history);
      if (state === null) continue;
      if (!outputs.has(state)) outputs.set(state, []);
      outputs.get(state).push(t.outcome);
    }
    if (outputs.size !== 2) continue;
    const table = {};
    for (const [k, ys] of outputs) {
      const counts = new Map();
      for (const y of ys) counts.set(y, (counts.get(y) ?? 0) + 1);
      const [best, runner] = [...counts].sort((a, b) => b[1] - a[1]);
      if (best[1] !== runner?.[1]) {
        table[k] = best[0];
        score += best[1];
      }
    }
    rivals.push({ ...p, table, score });
  }
  return rivals.sort((a, b) => b.score - a.score);
}
export function consensus(rivals, history, origin = false) {
  const plausible = rivals.filter((p) => p.score === rivals[0]?.score);
  const choices = new Set(plausible.map((p) => p.table[stateOf(p, history, origin)] ?? null));
  return choices.size === 1 ? [...choices][0] : null;
}
