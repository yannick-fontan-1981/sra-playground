import { palette } from '../../../../src/games/signal/draw.ts';
// Synthetic observation fixture only. The solver sees neither the target
// colour nor the list of locations. A click sets one tile to the common ink.
export function peers(gameCode, vertical) {
  const [unlit, lit] = vertical ? [13, 11] : [2, 4];
  const values = [unlit, lit, lit, unlit];
  const boxes = values.map((_, i) => (vertical ? [27, 5 + 14 * i, 7, 9] : [6 + 14 * i, 16, 9, 7]));
  const observe = () => {
    const frame = Array.from({ length: 64 }, () => Array(64).fill(5));
    boxes.forEach(([x, y, w, h], i) => {
      for (let row = y; row < y + h; row++) frame[row].fill(values[i], x, x + w);
    });
    const done = values.every((v) => v === lit);
    return {
      gameCode,
      level: 1,
      levelCount: 1,
      levelsCompleted: +done,
      frame,
      frames: [frame],
      availableActionIds: done ? [] : [6],
      state: done ? 'WIN' : 'NOT_FINISHED',
      palette: [...palette],
      canUndo: false,
      defaultFps: 24,
      canSelectLevel: false,
    };
  };
  return {
    observe,
    click({ x, y }) {
      const i = boxes.findIndex(([l, t, w, h]) => x >= l && y >= t && x < l + w && y < t + h);
      if (i >= 0) values[i] = lit;
      return observe();
    },
  };
}
