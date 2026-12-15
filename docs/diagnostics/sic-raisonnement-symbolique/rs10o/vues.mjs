// The observed playing field and the two display compartments are
// transformed separately. The horizontal gauge keeps its reading direction.
export function transform(view) {
  const flip = view === 'mirror',
    reflect = view === 'vertical',
    shift = flip ? 3 : reflect ? 7 : 5;
  const actions = flip ? [0, 1, 2, 4, 3, 5] : reflect ? [0, 2, 1, 3, 4, 5] : [0, 3, 4, 1, 2, 5];
  const point = (x, y) => {
    for (const [a, b, size] of [
      [4, 1, 55],
      [43, 58, 5],
      [50, 58, 5],
    ]) {
      if (x < a || y < b || x >= a + size || y >= b + size) continue;
      const u = x - a,
        v = y - b;
      if (flip) return [a + size - u - 1, y];
      if (reflect) return [x, b + size - v - 1];
      return [a + v, b + u];
    }
    return [x, y];
  };
  const frame = (rows, n = 16) =>
    rows.map((row, y) =>
      row.map((_, x) => {
        const [a, b] = point(x, y);
        return (rows[b][a] + shift) % n;
      }),
    );
  return { frame, actions, shift };
}
