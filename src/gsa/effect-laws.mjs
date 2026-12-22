// All coordinates and predicates are induced from a public transition.
// A program is indexed by the command, never by the game or level.
export function scene(frame) {
  const w = frame[0].length,
    h = frame.length,
    pixels = [],
    colors = new Map();
  for (const row of frame)
    for (const c of row) {
      const i = pixels.length;
      pixels.push(c);
      if (!colors.has(c)) colors.set(c, []);
      colors.get(c).push(i);
    }
  return { w, h, pixels, colors };
}
export function edits(a, b) {
  const out = new Map();
  for (let i = 0; i < a.pixels.length; i++) if (a.pixels[i] !== b.pixels[i]) out.set(i, b.pixels[i]);
  return out;
}
export const signature = (m) => JSON.stringify([...m].sort(([i], [j]) => i - j));
const at = (s, i, dx, dy) => {
  const x = (i % s.w) + dx,
    y = Math.floor(i / s.w) + dy;
  return x < 0 || x >= s.w || y < 0 || y >= s.h ? -1 : y * s.w + x;
};
// A colour footprint is an anchor only if the entire set translates rigidly.
export function shift(a, b, c) {
  const x = a.colors.get(c),
    y = b.colors.get(c);
  if (!x || x.length !== y?.length) return null;
  const dx = (y[0] % b.w) - (x[0] % a.w),
    dy = Math.floor(y[0] / b.w) - Math.floor(x[0] / a.w);
  return x.every((i, k) => at(a, i, dx, dy) === y[k]) ? [dx, dy] : null;
}
function guards(a, writes, offsets) {
  const groups = new Map();
  for (const [i, to] of writes) {
    const from = a.pixels[i];
    if (!groups.has(from)) groups.set(from, []);
    groups.get(from).push([i, to]);
  }
  const clauses = [];
  for (const [from, points] of groups) {
    let best = 0,
      clause;
    for (const [dx, dy] of offsets) {
      const test = new Map(),
        key = (i) => a.pixels[at(a, i, dx, dy)] ?? null;
      for (const [i, to] of points) test.set(key(i), to);
      // A single counterexample invalidates the corresponding colour rule.
      for (const i of a.colors.get(from)) {
        const k = key(i);
        if (test.has(k) && test.get(k) !== writes.get(i)) test.delete(k);
        if (!test.size) break;
      }
      const support = points.reduce((n, [i]) => n + Number(test.has(key(i))), 0);
      if (support > best) {
        clause = { from, dx, dy, test, support };
        best = support;
      }
      if (best === points.length) break;
    }
    if (clause) clauses.push(clause);
  }
  return clauses;
}
export function induceEffect(a, b) {
  const writes = edits(a, b);
  const mobile = [...a.colors.keys()]
    .flatMap((c) => {
      const v = shift(a, b, c);
      return v && v.some(Boolean) ? [{ c, v }] : [];
    })
    .sort((x, y) => a.colors.get(x.c).length - a.colors.get(y.c).length);
  const offsets = [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    ...[...mobile].slice(0, 4).flatMap(({ v }) => [v, v.map((n) => -n)]),
  ];
  const clauses = guards(a, writes, offsets);
  return { a, writes, clauses, mobile };
}
function guarded(program, s, v = [0, 0]) {
  const out = new Map();
  for (const [i, to] of program.writes) {
    const j = at(s, i, ...v);
    if (j >= 0 && s.pixels[j] === program.a.pixels[i]) out.set(j, to);
  }
  return out;
}
export function explain(program, s) {
  const fixed = guarded(program, s);
  const anchor = program.mobile.map(({ c }) => shift(program.a, s, c)).find(Boolean);
  const relative = anchor ? guarded(program, s, anchor) : fixed;
  const local = new Map();
  for (const { from, dx, dy, test } of program.clauses) {
    for (const i of s.colors.get(from) ?? []) {
      const key = s.pixels[at(s, i, dx, dy)] ?? null;
      if (test.has(key)) local.set(i, test.get(key));
    }
  }
  return { fixed, relative, local, still: new Map() };
}
// Both the support and the two resulting values must agree at every site.
export function signedContrast(a, b, s) {
  const out = new Map();
  for (const i of new Set([...a.keys(), ...b.keys()])) {
    const x = a.get(i) ?? s.pixels[i],
      y = b.get(i) ?? s.pixels[i];
    if (x !== y) out.set(i, [x, y]);
  }
  return out;
}
export function fit(a, b) {
  if (!a.size && !b.size) return 1;
  let shared = 0;
  for (const [i, v] of a) if (b.get(i) === v) shared++;
  return (2 * shared) / (a.size + b.size);
}
