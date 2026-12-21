// Learn a delayed event, not the identity of the universe. Read only the
// intervention and its immediate public feedback, before the target click.
export function eventFacts(command, before, after) {
  const a = before.flat(),
    b = after.flat();
  const changed = a.reduce((s, x, i) => s + Number(x !== b[i]), 0);
  const delta = a.reduce((s, x, i) => s + (b[i] - x), 0);
  return {
    pointer: command.data?.x != null,
    visible: changed > 0,
    balanced: delta === 0,
    small: changed <= 1,
  };
}
export function fitDelayed(pairs, lag) {
  if (!pairs.length || !Number.isSafeInteger(lag) || lag < 1) return [];
  const programs = [];
  for (const name of Object.keys(pairs[0].facts)) {
    const outputs = {};
    for (const row of pairs) {
      const k = row.facts[name];
      if (!outputs[k]) outputs[k] = new Set();
      outputs[k].add(row.outcome);
    }
    if (![true, false].every((k) => outputs[k]?.size === 1)) continue;
    const table = Object.fromEntries([true, false].map((k) => [k, [...outputs[k]][0]]));
    if (table.true !== table.false) programs.push({ lag, name, table });
  }
  return programs;
}
export function predictDelayed(programs, facts) {
  const replies = programs.map((p) => p.table[facts[p.name]] ?? null);
  return { replies, consensus: new Set(replies).size === 1 ? replies[0] : null };
}
