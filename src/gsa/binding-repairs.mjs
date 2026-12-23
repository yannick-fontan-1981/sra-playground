// Propose executable bindings for a witnessed terminal relation. The later
// stages are weaker model classes. An exhausted bound is never a proof.
export function* repairs(events, probes, terms, mode = 'revise') {
  const terminal = events.at(-1);
  if (terminal?.effect !== 'credit') return;
  const prefix = events.slice(0, -1);
  const lags = new Set(terms.filter((t) => t.startsWith('effect/')).map((t) => Number(t.split('/')[1])));
  function* bind(i, stage, path, bindings) {
    if (i === prefix.length) {
      yield { stage, actions: [...path, terminal.role] };
      return;
    }
    for (const probe of probes) {
      const symbol = prefix[i].effect;
      if (lags.has(prefix.length - i)) {
        if (stage === 'exact' && probe.effect !== symbol) continue;
        if (stage === 'rename') {
          if (
            bindings.has(symbol)
              ? bindings.get(symbol) !== probe.effect
              : [...bindings.values()].includes(probe.effect)
          )
            continue;
        }
      }
      const next = new Map(bindings);
      if (lags.has(prefix.length - i)) next.set(symbol, probe.effect);
      yield* bind(i + 1, stage, [...path, probe.role], next);
    }
  }
  const seen = new Set();
  const stages = mode === 'free' ? ['free'] : mode === 'strict' ? ['exact'] : ['exact', 'rename', 'free'];
  for (const stage of stages)
    for (const proposal of bind(0, stage, [], new Map())) {
      const id = JSON.stringify(proposal.actions);
      if (seen.has(id)) continue;
      seen.add(id);
      const verdict = yield proposal;
      if (verdict?.pass || verdict?.interrupted) return;
    }
}
