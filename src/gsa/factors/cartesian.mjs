export const transpose = (rows) => rows[0].map((_, i) => rows.map((r) => r[i]));

// The model works in its own axes. Decisions, costs, command sequences
// and the return check stay paired with the public observation. Never
// hand a local click to the engine or mutate a shared board.
export function coordinates({ swap, reverseX, reverseY, evidence }, width, height) {
  const w = swap ? height : width,
    h = swap ? width : height;
  function point([i, j]) {
    const x = reverseX ? w - 1 - i : i,
      y = reverseY ? h - 1 - j : j;
    return swap ? [y, x] : [x, y];
  }
  const axis = (negative, positive, flipped) => (flipped ? [positive, negative] : [negative, positive]);
  const mapping = [
    0,
    ...axis(swap ? 3 : 1, swap ? 4 : 2, reverseY),
    ...axis(swap ? 1 : 3, swap ? 2 : 4, reverseX),
  ];
  const id = (d) => mapping[d] ?? d;
  const external = (v) => (Array.isArray(v) ? point(v) : id(v));
  function raster(original) {
    let rows = swap ? transpose(original) : original;
    if (reverseY) rows = rows.slice().reverse();
    if (reverseX) rows = rows.map((row) => row.slice().reverse());
    return rows;
  }
  function board(b) {
    const rows = raster(b.rows);
    const available_action_refs = b.o.available_action_refs
      .map((ref) => {
        const n = Number(ref.slice(6));
        return n >= 1 && n <= 4 ? 'ACTION' + mapping.indexOf(n) : ref;
      })
      .sort();
    return { rows, o: { ...b.o, available_action_refs }, left: b.left, inputs: [] };
  }
  function project(p) {
    if (!p) return;
    const d = Number(p.command.action_ref.slice(6));
    let data = p.command.data;
    if (d === 6) {
      const [x, y] = point([data.x, data.y]);
      data = { ...data, x, y };
    }
    const induction = { ...p.induction };
    for (const name of ['revision', 'strategy']) {
      const report = induction[name];
      if (!report) continue;
      // Model coordinates are intrinsic. The basis maps them back to the
      // public screen. Forecasts, unlike the model state, are public.
      induction[name] = {
        ...report,
        basis: { evidence, origin: point([0, 0]), directions: mapping.slice(1) },
        forecast: report.forecast.map(external),
      };
    }
    return {
      ...p,
      induction,
      command: { ...p.command, action_ref: 'ACTION' + id(d), data },
      test: p.test ? (after) => p.test(board(after)) : undefined,
    };
  }
  function internalPoint([x, y]) {
    const [i, j] = swap ? [y, x] : [x, y];
    return [reverseX ? w - 1 - i : i, reverseY ? h - 1 - j : j];
  }
  return { board, raster, project, point, external, publicPoint: point, internalPoint, width: w, height: h,
    toPublic: mapping.slice(), toInternal: mapping.map(n => mapping.indexOf(n)) };
}
