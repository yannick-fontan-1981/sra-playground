// Learn executable inequalities over named observable quantities. Absent
// values give no vote. No conversion of missing evidence to zero.
export function testConcept({ left, right }, m) {
  const x = m[left],
    y = typeof right === 'string' ? m[right] : right;
  if (x === undefined || y === undefined) return null;
  return x <= y;
}
const units = [
  ['nearest', 'travel', 'dx', 'dy', 'gap'],
  ['area', 'same', 'affected', 'change', 'displaced', 'stream', 'opposed', 'room'],
  ['parts', 'copies', 'larger'],
  ['visits', 'depth'],
  ['link', 'previousLink'],
];
export function grammar(rows, typed = true, dimensions = units) {
  const fields = [...new Set(rows.flatMap((r) => Object.keys(r)))].sort();
  return fields.flatMap((left) => {
    const values = [...new Set(rows.map((m) => m[left]).filter(Number.isFinite))].sort((a, b) => a - b);
    if (values.length < 2) return [];
    return [
      ...values.slice(0, -1),
      ...fields.filter((r) => r !== left && (!typed || dimensions.some((g) => g.includes(left) && g.includes(r)))),
    ].map((right) => ({ left, right }));
  });
}
export function discriminate(rows, conflicts, limit = 8, typed = true) {
  const tests = grammar(rows, typed),
    rules = [];
  let open = conflicts;
  while (open.length && rules.length < limit) {
    let best,
      most = 0;
    for (const t of tests) {
      const solved = open.filter(([a, b]) => contrast(t, a, b) !== 0).length;
      if (solved > most) {
        best = t;
        most = solved;
      }
    }
    if (!best) break;
    rules.push({ ...best, separated: most });
    open = open.filter(([a, b]) => contrast(best, a, b) === 0);
  }
  return { rules, remaining: open.length };
}
function contrast(t, a, b) {
  const x = testConcept(t, a),
    y = testConcept(t, b);
  return x === null || y === null ? 0 : Number(x) - Number(y);
}
// Each positive and negative share the same public prefix. Each source
// family gets equal weight even when the menu contains dozens of clicks.
export function inducePreference(pairs, typed = true) {
  const rules = [],
    tests = grammar(
      pairs.flatMap((t) => [t.a, t.b]),
      typed,
    );
  let pending = pairs;
  for (let round = 0; round < 4; round++) {
    let best;
    for (const t of tests) {
      const votes = new Map();
      for (const { a, b, fold } of pending) {
        const group = votes.get(fold) ?? { sum: 0, n: 0 };
        group.sum += contrast(t, a, b);
        group.n++;
        votes.set(fold, group);
      }
      const contributions = [...votes].filter(([, v]) => v.sum !== 0);
      const gain = contributions.reduce((s, [, g]) => s + g.sum / g.n, 0);
      const support = contributions.filter(([, v]) => v.sum * gain > 0);
      if (support.length < 2 || Math.abs(gain) <= 0.25) continue;
      if (!best || best.weight < Math.abs(gain))
        best = {
          ...t,
          sign: Math.sign(gain),
          weight: Math.abs(gain),
          sources: contributions.map(([id]) => id),
        };
    }
    if (!best) break;
    rules.push(best);
    pending = pending.filter(({ a, b }) => !contrast(best, a, b));
  }
  return rules;
}
export function preference(rules, m) {
  let score = 0;
  for (const [i, t] of rules.entries()) {
    const v = testConcept(t, m);
    if (v !== null) score += ((v ? 1 : -1) * t.sign) / 2 ** i;
  }
  return score;
}
