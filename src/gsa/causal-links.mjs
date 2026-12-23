import { mediation } from './functional-effects.mjs';
// A,B,C consecutive. The same suffix follows each replacement. Truncation
// before C is not a counterfactual failure of C.
export function factorial(main, x, y, xy, noA, noB, j) {
  const n = main.length,
    k = j + 2;
  if (j < 0 || k >= n || !main.at(-1).pass) return null;
  for (const [trace, skip] of [
    [x, -1],
    [y, -1],
    [xy, -1],
    [noA, j],
    [noB, j + 1],
  ]) {
    if (trace.length !== n - Number(skip >= 0)) return null;
    for (let t = 0; t < n; t++) {
      if (t === skip) continue;
      const e = trace[t - Number(skip >= 0 && t > skip)];
      if (t !== j && t !== j + 1 && e.i !== main[t].i) return null;
      if (t < j && e.after !== main[t].after) return null;
      if (t < n - 1 && e.pass) return null;
    }
  }
  const a = main[j],
    b = main[j + 1],
    c = main[k];
  if (
    x[j].i === a.i ||
    y[j + 1].i === b.i ||
    x[j + 1].i !== b.i ||
    y[j].i !== a.i ||
    xy[j].i !== x[j].i ||
    xy[j + 1].i !== y[j + 1].i ||
    noA[j].i !== b.i ||
    noB[j].i !== a.i
  )
    return null;
  if (
    [x, y, xy, noA, noB].some((t) => t[j].state !== a.state) ||
    y[j].after !== a.after ||
    x[j].after !== xy[j].after ||
    noB[j].after !== a.after
  )
    return null;
  const ab = mediation(b.effect, x[j + 1].effect, noA[j].effect);
  const bc = c.pass ? null : mediation(c.effect, y[k].effect, noB[k - 1].effect);
  const values = [main, x, y, xy].map((t) => Number(t.at(-1).pass));
  const interaction = values[0] - values[1] - values[2] + values[3];
  const necessary = values.slice(1).every((v) => !v) && !noA.at(-1).pass && !noB.at(-1).pass;
  return {
    ab,
    bc,
    values,
    interaction,
    necessary,
    terminal: c.pass,
    chain: !!(ab && necessary && (bc || c.pass)),
  };
}
export function choices(path, j, x, y) {
  return [
    path,
    path.with(j, x),
    path.with(j + 1, y),
    path.with(j, x).with(j + 1, y),
    path.toSpliced(j, 1),
    path.toSpliced(j + 1, 1),
  ];
}
