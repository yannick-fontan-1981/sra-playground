import { palette } from '../../../../src/games/signal/draw.ts';

export function world(code, variant, mode) {
  const values = variant
    ? [
        [14, 10],
        [4, 13],
      ]
    : [
        [2, 3],
        [11, 12],
      ];
  const size = variant ? 13 : 9;
  const coords = variant ? [22, 43] : [4, 21];
  const y = variant ? 12 : 4;
  let index = 0;
  const history = new Set([index]);
  const pairs = values[0].flatMap((a) => values[1].map((b) => [a, b]));
  function observe() {
    const frame = Array.from({ length: 64 }, () => Array(64).fill(5));
    function rect(x, y, w, h, c) {
      for (let i = y; i < y + h; i++) frame[i].fill(c, x, x + w);
    }
    coords.forEach((x, i) => {
      rect(x, y, size, size, 1);
      rect(x + 1, y + 1, size - 2, size - 2, pairs[index][i]);
      values[i].forEach((v, k) => rect(x + 1 + k * 5, y + size + 2, 2, 2, v));
    });
    pairs.forEach(([a, b], k) => {
      const x = 3 + k * 13;
      rect(x, 42, 6, 3, k === index ? 7 : history.has(k) ? 8 : 9);
      frame[43].splice(x + 1, 4, 6, a, 6, b);
    });
    const done = history.size === 4;
    return {
      gameCode: code,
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
  }
  return {
    observe,
    click({ x, y: row }) {
      const side = coords.findIndex((left) => x >= left && x < left + size && row >= y && row < y + size);
      if (side !== -1) {
        const both = mode === 'ambiguous' || (mode === 'refuted' && history.size >= 2);
        index ^= both ? 3 : 2 >> side;
        history.add(index);
      }
      return observe();
    },
  };
}
