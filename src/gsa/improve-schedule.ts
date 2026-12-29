// Try moving a later task earlier. Every intermediate transition must
// still be executable and the splice must restore all observable resources.
// The final task in each window is an unchanged synchronization point.
export function improveSchedule<S, A>(
  start: S,
  input: readonly A[],
  apply: (state: S, action: A) => { state: S; cost: number } | undefined,
  key: (state: S) => string,
  window = 8,
) {
  const actions = input.slice();
  function run(s: S, steps: A[]) {
    let cost = 0;
    for (const a of steps) {
      const next = apply(s, a);
      if (!next) return;
      s = next.state;
      cost += next.cost;
    }
    return { state: s, cost };
  }
  for (let pass = 0; pass < 3; pass++) {
    let current = start,
      changed = false;
    for (let i = 0; i + 2 < actions.length; i++) {
      const segment = actions.slice(i, i + window);
      const original = run(current, segment);
      if (!original) throw Error('Invalid schedule');
      let best = original.cost;
      for (let j = 1; j + 1 < segment.length; j++) {
        const order = [segment[j]!, ...segment.slice(0, j), ...segment.slice(j + 1)];
        const candidate = run(current, order);
        if (candidate && candidate.cost < best && key(candidate.state) === key(original.state)) {
          best = candidate.cost;
          actions.splice(i, order.length, ...order);
          changed = true;
        }
      }
      current = apply(current, actions[i]!)!.state;
    }
    if (!changed) break;
  }
  return actions;
}
