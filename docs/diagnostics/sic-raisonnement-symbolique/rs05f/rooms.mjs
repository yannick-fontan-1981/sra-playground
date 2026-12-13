// Private test world. Only dispatch returns are available to the agent.
import { layout, begin, apply, complete } from '../../../../src/games/signal/round.ts';
import { draw, palette } from '../../../../src/games/signal/draw.ts';

export function room(code, level, seed, side, shift = 1) {
  const b = layout(code, level, seed);
  // Preserve each column's entire multiset, costs, feasibility and appearance.
  const original = b.cards;
  b.cards = original.map(([a], i) => [a, original[(i + shift) % original.length][1]]);
  b.side = side;
  let r = begin(b);
  const history = [];
  function observe() {
    const won = complete(b, r),
      frame = draw(b, r);
    const state = won ? 'WIN' : r.energy ? 'NOT_FINISHED' : 'GAME_OVER';
    return {
      gameCode: code,
      level: 1,
      levelCount: 1,
      levelsCompleted: +won,
      frame,
      frames: [frame],
      availableActionIds: state === 'NOT_FINISHED' ? [6] : [],
      state,
      palette: [...palette],
      canUndo: history.length > 0 && !won,
      defaultFps: 24,
      canSelectLevel: false,
    };
  }
  return {
    observe,
    click({ x, y }) {
      const i = b.points.findIndex(([l, t]) => x >= l && x < l + 13 && y >= t && y < t + 12);
      if (!r.available[i] || !r.energy) throw Error('Invalid action');
      history.push(r);
      r = apply(b, r, i);
      return observe();
    },
    undo() {
      if (!observe().canUndo) throw Error('Cannot undo');
      r = history.pop();
      return observe();
    },
  };
}
