// Only pre-action literals enter the learner. Distinguish a sensitive prefix
// (one observed substitution broke it) from a prediction of immediate credit.
export const labels = ['win', 'sensitive', 'exchangeable', 'failed'];
const literals = (r, wide) => [
  ...new Set([
    'menu/' + r.menu,
    'role/' + r.role,
    ...r.facts.filter((x) => wide || /^(last|effect|changed|bind|modeShift)\//.test(x)),
  ]),
];
const counts = (rows) => labels.map((l) => rows.filter((r) => r.label === l).length);
const impurity = (n, c) => n - c.reduce((s, x) => s + x * x, 0) / n;
export function induce(rows, depth, wide = true) {
  function split(rs, d) {
    const c = counts(rs),
      groups = [...new Set(rs.map((r) => r.fold))],
      leaf = { c, groups };
    if (!d || groups.length < 3) return leaf;
    const stats = new Map();
    for (const r of rs)
      for (const x of r.keys) {
        if (!stats.has(x)) stats.set(x, [0, 0, 0, 0]);
        stats.get(x)[labels.indexOf(r.label)]++;
      }
    let best,
      gain = 0.5;
    for (const [x, a] of stats) {
      const n = a.reduce((s, v) => s + v);
      if (n < 5 || rs.length - n < 5) continue;
      const improvement =
        impurity(rs.length, c) -
        impurity(n, a) -
        impurity(
          rs.length - n,
          c.map((v, i) => v - a[i]),
        );
      if (improvement <= gain) continue;
      const both = [new Set(), new Set()];
      for (const r of rs) both[+r.keys.has(x)].add(r.fold);
      if (both.some((s) => s.size < 2)) continue;
      gain = improvement;
      best = x;
    }
    if (!best) return leaf;
    return {
      test: best,
      yes: split(
        rs.filter((r) => r.keys.has(best)),
        d - 1,
      ),
      no: split(
        rs.filter((r) => !r.keys.has(best)),
        d - 1,
      ),
    };
  }
  return split(
    rows.filter((r) => labels.includes(r.label)).map((r) => ({ ...r, keys: new Set(literals(r, wide)) })),
    depth,
  );
}
export function forecast(tree, r) {
  const keys = new Set(literals(r, true));
  while (tree.test) tree = keys.has(tree.test) ? tree.yes : tree.no;
  const n = tree.c.reduce((s, x) => s + x, 0);
  return { groups: tree.groups, prob: tree.c.map((x) => (1 + x) / (n + 4)) };
}
export function grade(tree, rs) {
  let loss = 0,
    tp = 0,
    fp = 0,
    fn = 0,
    n = 0;
  for (const r of rs) {
    const y = labels.indexOf(r.label);
    if (y < 0) continue;
    const { prob } = forecast(tree, r);
    loss += prob.reduce((s, p, i) => s + (p - Number(y === i)) ** 2, 0);
    n++;
    const claim = prob[0] > 0.5;
    if (y === 0) {
      if (claim) tp++;
      else fn++;
    } else if (claim) fp++;
  }
  return { loss: loss / n, n, tp, fp, fn };
}
