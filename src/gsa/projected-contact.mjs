// Geometry from the current frame only. No palette index has a fixed meaning.
const palettes = new WeakMap();
function measure(frame) {
  if (palettes.has(frame)) return palettes.get(frame);
  const counts = new Map();
  for (const row of frame) for (const c of row) counts.set(c, (counts.get(c) ?? 0) + 1);
  const result = [...counts].sort((a, b) => b[1] - a[1])[0][0];
  palettes.set(frame, result);
  return result;
}
export function contact(frame, x) {
  const [[dx, dy], [rx, ry]] = x.limits;
  const x0 = -dx,
    y0 = -dy,
    x1 = frame[0].length - 1 - rx,
    y1 = frame.length - 1 - ry;
  const [u, v] = x.vectors.response;
  const bg = measure(frame),
    here = new Set(),
    dest = new Set(),
    path = new Set();
  const inside = (a, b) => a >= x0 && a <= x1 && b >= y0 && b <= y1;
  for (let b = y0; b <= y1; b++)
    for (let a = x0; a <= x1; a++) {
      here.add(frame[b][a]);
      const n = Math.max(Math.abs(u), Math.abs(v));
      for (let k = 1; k <= n; k++) {
        const y = b + Math.round((v * k) / n),
          z = a + Math.round((u * k) / n);
        if (inside(z, y) || frame[y]?.[z] == null) continue;
        path.add(frame[y][z]);
        if (k === n) dest.add(frame[y][z]);
      }
    }
  return {
    single: here.size === 1,
    filled: !here.has(bg),
    tiny: x1 === x0 && y1 === y0,
    contact: dest.size > 0 && !dest.has(bg),
    clear: dest.size === 1 && dest.has(bg),
    mixed: dest.size > 1,
    shared: [...dest].some((c) => here.has(c) && c !== bg),
    crosses: path.size > dest.size,
    obstacle: [...path].some((c) => c !== bg && !here.has(c)),
    long: Math.abs(u) > x1 - x0 + 1 || Math.abs(v) > y1 - y0 + 1,
    stride: Math.abs(u) === x1 - x0 + 1 || Math.abs(v) === y1 - y0 + 1,
  };
}
