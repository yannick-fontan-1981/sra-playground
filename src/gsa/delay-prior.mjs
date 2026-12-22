// Conditional on the first observation being unchanged. Select a
// response-memory hypothesis using the opening alone. Only aggregates
// of the shape inventory and available commands reach the distance.
export function signature(areas, commands) {
  const sizes = Object.values(areas),
    n = sizes.length;
  const ids = new Set(commands.map((c) => c.id));
  return [
    n === 0,
    n <= 2,
    n <= 5,
    n >= 10,
    n >= 20,
    sizes.includes(1),
    Math.max(0, ...sizes) > 64,
    new Set(sizes).size < n,
    ids.has(1) && ids.has(2),
    ids.has(3) && ids.has(4),
    ids.has(5),
    ids.has(6),
    ids.size >= 5,
  ];
}
export function delayPrior(x, examples, fold, scene) {
  if (fold == null || !scene) throw Error('missing exclusion');
  const neighbours = new Map();
  for (const e of examples) {
    if (e.fold === fold || e.scene === scene) continue;
    const distance = e.x.filter((v, i) => x[i] !== v).length;
    const old = neighbours.get(e.fold);
    if (!old || old.distance > distance)
      neighbours.set(e.fold, { distance, n: 1, positive: Number(e.change) });
    else if (distance === old.distance) {
      old.n++;
      old.positive += Number(e.change);
    }
  }
  const d = Math.min(...[...neighbours.values()].map((t) => t.distance));
  const closest = [...neighbours].filter(([, t]) => t.distance === d);
  return {
    families: closest.map(([f]) => f),
    p: closest.length ? closest.reduce((s, [, t]) => s + t.positive / t.n, 0) / closest.length : 0,
  };
}
