import { pushStep, type State } from '../../gsa/push-step.ts';
export type { State } from '../../gsa/push-step.ts';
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
  return {
    width,
    height: rows.length,
    cells,
    start,
    goals,
    directions,
    floor,
    step: pushStep(floor, directions),
    solved: (s: State) => s.boxes.every((p) => goals.includes(p)),
  };
}
export type Board = ReturnType<typeof board>;
