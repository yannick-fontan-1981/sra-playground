import type { Layout } from './round.ts';

type Grid = number[][];
export type Beat = { frame: Grid; ms: number };

// Each action is resolved synchronously by the game. A viewer only has to
// play the returned rasters and keep the final one until the next action.
export function advanceFrames(board: Layout, solved: Grid, next: Grid, final: boolean): Beat[] {
  const beats: Beat[] = [{ frame: solved, ms: 180 }];
  const horizontal = board.kind === 'RSRV';
  // A wave starts at the completed targets, following their colours, then
  // crosses the controls. The following board is revealed behind the wave.
  for (let step = 0; step < 16; step++) {
    const front = step * 5;
    const frame = solved.map((row, y) => row.map((pixel, x) => {
      const along = horizontal ? x : y;
      const across = horizontal ? y : x;
      const lane = Math.floor(across * board.colors.length / 64);
      const distance = front - along - Math.abs(lane - Math.floor(board.colors.length / 2));
      if (distance < 0) return pixel;
      if (distance < 2) return 4;
      if (distance < 6) return board.colors[lane]!;
      if (distance < 9) return 1;
      return next[y]![x]!;
    }));
    beats.push({frame, ms: 46});
  }
  if (final) beats.push({frame: next, ms: 180});
  return beats;
}

// One pulse, with a collapsing red rim and empty slots before the refill.
// No second input, timer callback or knowledge of the browser is needed.
export function depletedFrames(empty: Grid, retry?: Grid): Beat[] {
  const beats: Beat[] = [];
  for (const width of [2, 5, 8, 5, 2]) {
    const frame = empty.map((row, y) => row.map((v, x) => {
      const edge = Math.min(x, y, 63 - x, 63 - y);
      if (edge < width) return 7;
      if (width === 8 && v > 1) return 7;
      return v;
    }));
    beats.push({frame, ms: width === 8 ? 155 : 65});
  }
  if (retry) {
    for (let i = 1; i <= 7; i++) {
      const frame = empty.map((row, y) => row.map((v, x) => {
        const d = Math.max(Math.abs(31.5 - x), Math.abs(31.5 - y));
        return d < 32 - 4 * i ? v : retry[y]![x]!;
      }));
      beats.push({frame, ms: 45});
    }
  }
  return beats;
}
