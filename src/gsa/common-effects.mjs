// Public raster transitions. A shared outcome is not a do-nothing intervention.
export function edits(before, after) {
  if (before.length !== after.length || before.some((r, y) => r.length !== after[y].length)) return null;
  const result = [];
  for (let y = 0; y < before.length; y++)
    for (let x = 0; x < before[y].length; x++) {
      const a = before[y][x],
        b = after[y][x];
      if (a !== b) result.push({ x, y, a, b });
    }
  return result;
}
const key = (e) => [e.x, e.y, e.a, e.b].join('/');
export function shared(rows) {
  const usable = rows.filter((r) => r.delta);
  if (new Set(usable.map((r) => r.i)).size < 2 || new Set(usable.map((r) => r.state)).size !== 1) return null;
  const sets = usable.slice(1).map((r) => new Set(r.delta.map(key)));
  return usable[0].delta.filter((e) => sets.every((s) => s.has(key(e))));
}
export function contrast(bg, delta) {
  if (!bg || !delta) return null;
  const a = new Set(bg.map(key)),
    b = new Set(delta.map(key));
  const missing = bg.filter((e) => !b.has(key(e))),
    residual = delta.filter((e) => !a.has(key(e)));
  return { missing, residual, common: !missing.length && !residual.length };
}
// A repeated result in two attempts is usable at the same step only
// while the observed local prerequisites of every changed cell still hold.
export function applicable(bg, frame) {
  return !!bg && bg.length > 0 && bg.every((e) => frame[e.y]?.[e.x] === e.a);
}
