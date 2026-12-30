export type State = { player: number; boxes: number[] };
export function board(text: string) {
  const rows = text.split('\n');
  const width = Math.max(...rows.map((row) => row.length));
  const cells = rows.map((row) => row.padEnd(width)).join('');
  const find = (symbols: string) =>
    Array.from(cells, (c, i) => (symbols.includes(c) ? i : -1)).filter((i) => i >= 0);
  const start = { player: find('@+')[0]!, boxes: find('$*') };
  const goals = find('.*+');
  const directions = [-width, width, -1, 1];
  const floor = new Set([start.player]);
  // The original drawings contain unbounded whitespace outside the walls.
  for (const p of floor) {
    if (!cells[p] || p % width === 0 || p % width === width - 1) throw Error('Open warehouse');
    for (const d of directions) if (cells[p + d] !== '#') floor.add(p + d);
  }
  if (goals.length !== start.boxes.length || find('@+').length !== 1) throw Error('Invalid board');
  function step(state: State, id: number): State {
    const d = directions[id - 1];
    if (!d) throw RangeError('Expected a direction');
    const player = state.player + d;
    if (!floor.has(player)) return state;
    if (!state.boxes.includes(player)) return { player, boxes: state.boxes };
    if (!floor.has(player + d) || state.boxes.includes(player + d)) return state;
    return { player, boxes: state.boxes.map((p) => (p === player ? p + d : p)) };
  }
  return {
    width,
    height: rows.length,
    cells,
    start,
    goals,
    directions,
    floor,
    step,
    solved: (s: State) => s.boxes.every((p) => goals.includes(p)),
  };
}
export type Board = ReturnType<typeof board>;
